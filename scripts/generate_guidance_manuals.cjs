/**
 * HistoryStep — Guidance Manuals Generator (Dec 2026 Museum-Editorial Edition)
 *
 * Compiles 5 archival-grade A4 PDF standard operating procedures into
 * public/history_revision_hub_guidance/ with local self-hosted fonts,
 * inline vector architecture diagrams, ?school= customizer, 0px DOM overflow gate,
 * and pdf-parse physical page-count verification.
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const {
  startLocalStaticServer,
  getChromeExecutablePath,
  getDefaultSchoolName,
  escapeHtml,
  svgIcon,
  getDepartmentThemeCss,
  renderSchoolCustomizerScript,
  renderHtmlToVerifiedPdf,
} = require('./components/department_doc_theme.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const OUTPUT_DIR = path.join(PUBLIC_DIR, 'history_revision_hub_guidance');
const SCREENSHOT_DIR = path.join(ROOT_DIR, 'temp_qa_screenshots', 'guidance');

fs.mkdirSync(OUTPUT_DIR, { recursive: true });

const guides = [
  {
    id: 'guide_01',
    filename: 'Guide_01_The_Tripartite_Curriculum_Model.pdf',
    expectedPages: 1,
    screenshotPages: [1],
    title: 'Guide 01: The 4-Tier Curricular Separation-of-Concerns Model',
    subtitle: 'Synchronized 1-to-1 Alignment Across Textbooks, Workbooks, Retrieval Companions & The Web App',
    category: 'CURRICULUM ARCHITECTURE & SYSTEM DESIGN',
    content: `
      <div class="ed-callout">
        <strong>Executive Summary:</strong> HistoryStep separates reading, writing, spaced retrieval, and multimedia enquiry into four synchronized resources. Every lesson shares an identical <strong>5-Stage Chronological Spine (<code>Stage 1</code>–<code>Stage 5</code>)</strong> across screen and print—eliminating split-attention, preventing numbering drift, and cutting reprographics waste.
      </div>

      <div class="ed-grid-2">
        <div class="ed-card">
          <div class="ed-card-head"><span class="ed-num-pill">01</span>${svgIcon('book', 12)} Master Classroom Textbook (Reusable)</div>
          <div class="ed-card-body">
            <strong>Role:</strong> Durable classroom reading anthology (8p–28p saddle-stitch).
            <ul>
              <li>100% pure disciplinary narrative prose read verbatim from live unit JSON data.</li>
              <li>Balanced 2-column <code>Lora</code> serif measure at KS3/GCSE (single wide-margin column at KS2).</li>
              <li>Clean <code>[X.Y]</code> block headers with zero in-prose bracket pills, source boxes, or margin glossary clutter.</li>
              <li>Master Chronological Spine + back-cover Knowledge Retrieval Quiz (zero answers printed).</li>
            </ul>
          </div>
        </div>

        <div class="ed-card brass">
          <div class="ed-card-head"><span class="ed-num-pill">02</span>${svgIcon('pen', 12)} Pupil Workbook (Consumable)</div>
          <div class="ed-card-body">
            <strong>Role:</strong> Saddle-stitched A4 writing pack with pure <code>#000000</code> monochrome interiors.
            <ul>
              <li><strong>Open-Cornell Verso (Left):</strong> All-5-at-Top cue roadmap + borderless <code>8.5mm</code> classroom notes grid (<code>35mm</code> KS3 cue margin / open GCSE lines).</li>
              <li><strong>Recto (Right):</strong> Topic-led Deep Thinking Labs &amp; calibrated extended/exam writing with content-free connectives and zero factual giveaways.</li>
              <li><strong>Centrefold:</strong> Contrasting Artworks Audio Spread (KS3) / Specification Mind-Map Canvas + v2/v3 Editorial Back Cover.</li>
            </ul>
          </div>
        </div>

        <div class="ed-card emerald">
          <div class="ed-card-head"><span class="ed-num-pill">03</span>${svgIcon('qr', 12)} Gen-2 Slim Retrieval Companion ("Quiz Pack")</div>
          <div class="ed-card-body">
            <strong>Role:</strong> Compact spaced retrieval booklet (KS2 4–8p, KS3 8–12p, GCSE 8–24p).
            <ul>
              <li>Difficulty pips (<code>&rsaquo;</code> / <code>&rsaquo;&rsaquo;</code> / <code>&rsaquo;&rsaquo;&rsaquo;</code>) ramp from factual recall to causal reasoning and synoptic significance.</li>
              <li>Per-lesson QR codes deep-link straight to <code>#lesson-N</code> on the BDA-friendly Interactive Web Answer Key.</li>
              <li>Paired with a separate <code>&ge; 8pt</code> printable Answer Key PDF for staff and classroom folders.</li>
            </ul>
          </div>
        </div>

        <div class="ed-card indigo">
          <div class="ed-card-head"><span class="ed-num-pill">04</span>${svgIcon('monitor', 12)} Interactive Web App &amp; Visual Organisers</div>
          <div class="ed-card-body">
            <strong>Role:</strong> Multimedia classroom projector &amp; independent revision hub.
            <ul>
              <li>3-Mode Spaced-Retrieval <strong>Do Now</strong> engine (strictly prior lessons/units) + Studio Historian UK audio (<code>0.85x / 1.0x / 1.15x</code>).</li>
              <li>Collapsed <strong>7-Layout Visual Organiser Drawers</strong> + 5 rotated primary sources (<code>A–E</code>) ending in Class Discussion prompts.</li>
              <li>Causal Bridge Lab, Living Timelines, Dossier/Vocab popovers, 10-Beat Cinema Stories, Arcade &amp; Mock Exam Zone.</li>
            </ul>
          </div>
        </div>
      </div>

      <div class="ed-section-title">
        <span>4-Pillar Synchronized Architecture Diagram</span>
        <span class="ed-section-sub">SINGLE SOURCE OF TRUTH: data/&lt;unit&gt;.json</span>
      </div>

      <div class="ed-svg-box" style="padding: 8px 10px;">
        <svg viewBox="0 0 700 112" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="4-Pillar Synchronized Architecture Diagram">
          <rect x="205" y="4" width="290" height="24" rx="3" fill="#0f2440" />
          <text x="350" y="19" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="9.2" font-weight="800" letter-spacing="0.8">CANONICAL UNIT JSON + SHA-1 PROSE-HASH LOCK</text>
          <line x1="350" y1="28" x2="350" y2="42" stroke="#b45309" stroke-width="1.8" />
          <line x1="88" y1="42" x2="612" y2="42" stroke="#b45309" stroke-width="1.8" />
          <line x1="88" y1="42" x2="88" y2="54" stroke="#0f2440" stroke-width="1.5" />
          <line x1="262" y1="42" x2="262" y2="54" stroke="#b45309" stroke-width="1.5" />
          <line x1="438" y1="42" x2="438" y2="54" stroke="#065f46" stroke-width="1.5" />
          <line x1="612" y1="42" x2="612" y2="54" stroke="#3730a3" stroke-width="1.5" />

          <rect x="10" y="54" width="156" height="52" rx="3" fill="#ffffff" stroke="#0f2440" stroke-width="1.4" />
          <rect x="10" y="54" width="156" height="15" rx="2" fill="#0f2440" />
          <text x="88" y="64.5" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="7.8" font-weight="800">1. MASTER TEXTBOOK</text>
          <text x="88" y="80" text-anchor="middle" fill="#1e293b" font-family="Inter, sans-serif" font-size="7.4" font-weight="600">Pure 2-Col Lora Prose</text>
          <text x="88" y="92" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="7">Zero source/vocab clutter</text>
          <text x="88" y="102" text-anchor="middle" fill="#0f2440" font-family="Inter, sans-serif" font-size="6.8" font-weight="700">Stages 1–5 + Back Quiz</text>

          <rect x="184" y="54" width="156" height="52" rx="3" fill="#ffffff" stroke="#b45309" stroke-width="1.4" />
          <rect x="184" y="54" width="156" height="15" rx="2" fill="#b45309" />
          <text x="262" y="64.5" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="7.8" font-weight="800">2. PUPIL WORKBOOK</text>
          <text x="262" y="80" text-anchor="middle" fill="#1e293b" font-family="Inter, sans-serif" font-size="7.4" font-weight="600">Open 8.5mm Cornell Verso</text>
          <text x="262" y="92" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="7">Bespoke Recto + Centrefold</text>
          <text x="262" y="102" text-anchor="middle" fill="#b45309" font-family="Inter, sans-serif" font-size="6.8" font-weight="700">1-to-1 Stage Parity</text>

          <rect x="360" y="54" width="156" height="52" rx="3" fill="#ffffff" stroke="#065f46" stroke-width="1.4" />
          <rect x="360" y="54" width="156" height="15" rx="2" fill="#065f46" />
          <text x="438" y="64.5" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="7.8" font-weight="800">3. RETRIEVAL COMPANION</text>
          <text x="438" y="80" text-anchor="middle" fill="#1e293b" font-family="Inter, sans-serif" font-size="7.4" font-weight="600">Gen-2 Slim Quiz Booklet</text>
          <text x="438" y="92" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="7">Per-lesson QR &rarr; #lesson-N</text>
          <text x="438" y="102" text-anchor="middle" fill="#065f46" font-family="Inter, sans-serif" font-size="6.8" font-weight="700">Web Key + Printable Key</text>

          <rect x="534" y="54" width="156" height="52" rx="3" fill="#ffffff" stroke="#3730a3" stroke-width="1.4" />
          <rect x="534" y="54" width="156" height="15" rx="2" fill="#3730a3" />
          <text x="612" y="64.5" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="7.8" font-weight="800">4. INTERACTIVE WEB APP</text>
          <text x="612" y="80" text-anchor="middle" fill="#1e293b" font-family="Inter, sans-serif" font-size="7.4" font-weight="600">Studio Audio &amp; Visual Plates</text>
          <text x="612" y="92" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="7">7-Layout Visual Organisers</text>
          <text x="612" y="102" text-anchor="middle" fill="#3730a3" font-family="Inter, sans-serif" font-size="6.8" font-weight="700">Sources A–E + Mocks</text>
        </svg>
      </div>

      <div class="ed-callout navy" style="margin-bottom: 0;">
        <strong>1-to-1 Stage Synchronization Invariant:</strong> Every lesson's 5 narrative blocks, 5 Web App Chronology Spine cards, and 5 Printed Workbook Verso cues are locked by SHA-1 <code>prose_hash</code> verification (<code>npm run audit:stages</code> &amp; <code>audit_narrative_question_answerability.cjs --strict</code>). Plus <strong>Mock Exam Papers &amp; Mark Schemes</strong> deliver timed summative mocks, loose Source Booklets, and Grade 8/9 WAGOLLs.
      </div>
    `,
  },
  {
    id: 'guide_02',
    filename: 'Guide_02_The_Master_Cover_Engine_and_Customizer.pdf',
    expectedPages: 1,
    screenshotPages: [1],
    title: 'Guide 02: The Master Cover Engine & Commercial Customizer',
    subtitle: 'Dec 2026 Split-Column Covers, Cover Legibility Gate, Editorial Back Covers & Multi-School Hooks',
    category: 'DESIGN SYSTEM & INSTITUTIONAL NEUTRALITY',
    content: `
      <div class="ed-callout">
        <strong>Executive Summary:</strong> All printed pupil workbooks enforce the <strong>Dec 2026 Cover Architecture &amp; Cover Legibility Gate</strong>. Every front and back cover guarantees uncropped archival artwork, strict board-accurate topic checklists, zero jargon, and 100% institutional neutrality so any adopting school can stamp its department identity and grading scale cleanly.
      </div>

      <div class="ed-grid-2">
        <div class="ed-card">
          <div class="ed-card-head"><span class="ed-num-pill">01</span>${svgIcon('shield', 12)} Front Cover Architecture (Page 1)</div>
          <div class="ed-card-body">
            <ul>
              <li><strong>Split-Column Colour Showcase:</strong> Uncropped Eyes-First verified artwork (<code>object-fit: contain</code>) with dual-perspective balance on KS3 covers and museum accession metadata.</li>
              <li><strong>Cover Legibility Gate (<code>check_overflows.cjs --strict</code>):</strong> Enforces auto-sized <code>Lora</code> overview blurbs (<code>&ge; 9.0pt</code>), untruncated specification checklists (<code>&ge; 8.8pt</code> standard / <code>&ge; 7.8pt</code> dense), and <code>&ge; 7.5pt</code> minimum cover copy—zero bypass flags.</li>
              <li><strong>White-Label Brand Hook:</strong> Wraps <code>&lt;span class="school-brand-target"&gt;The History Department&lt;/span&gt;</code> inside <code>data-department-name</code> with optional <code>?logo=</code> support.</li>
              <li><strong>Neutral Pupil Identity Strip:</strong> Clean Name, Class, and blank Teacher signature line (zero school identifiers or legacy grading clutter).</li>
            </ul>
          </div>
        </div>

        <div class="ed-card brass">
          <div class="ed-card-head"><span class="ed-num-pill">02</span>${svgIcon('award', 12)} Editorial Back Covers (v2 GCSE &amp; v3 KS3)</div>
          <div class="ed-card-body">
            <ul>
              <li><strong>v2 GCSE Editorial Back Cover (<code>render_gcse_editorial_back_cover.cjs</code>):</strong> Rolled out across 26/26 GCSE units with optional blank <code>Exam Mark</code> column, auto-filled <code>8.5mm</code> <em>Strengths / WWW</em> &amp; <em>Priority Target / Next Step</em> lines, 3-card Exam Paper Quick-Guide, Six Anchor Dates, and Full Hub QR.</li>
              <li><strong>v3 KS3 Home Read-Aloud Passport (<code>render_ks3_editorial_back_cover.cjs</code>):</strong> Aligned <code>TARGET &rarr; WORKING BAND</code> columns tagged with <code>data-ks3-scale</code>, circleable <code>ATL A–E</code>, Home Read-Aloud Story Passport QRs, and zero redundant tables.</li>
              <li><strong>Automated Page-Budget Gate:</strong> Audited in headless Chromium to verify <code>&ge; 95%</code> vertical utilization and zero Skia spillover pages.</li>
            </ul>
          </div>
        </div>
      </div>

      <div class="ed-section-title">
        <span>Multi-School Commercial Customizer Hooks</span>
        <span class="ed-section-sub">ZERO HARDCODED SCHOOL NAMES • ALL BUILDS</span>
      </div>

      <div class="ed-code-box">
        1. <strong>School Name Query Param:</strong> <code>?school=St+Peters+Collegiate</code> (plus <code>?logo=/path/crest.png</code> on supported covers)<br>
        2. <strong>KS3 Grading Scale Switch:</strong> <code>?grading=5-band|9-1|mastery|blank</code> &amp; optional ATL toggle (<code>?atl=0</code>) via <code>data-ks3-scale</code><br>
        3. <strong>CLI Build Environment Variable:</strong> <code>SCHOOL_NAME="Oakridge Academy" node scripts/render_&lt;unit&gt;_workbook.cjs</code><br>
        4. <strong>Verification Gate:</strong> <code>node scripts/verify_sanitization.cjs</code> &amp; <code>npm run audit:security</code> block all institutional leakage.
      </div>

      <table class="ed-table" style="margin-bottom: 0;">
        <thead>
          <tr>
            <th style="width: 24%;">Cover Element</th>
            <th style="width: 26%;">Strict Typography Floor</th>
            <th style="width: 50%;">Automated Gate &amp; Commercial Rule</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Historical Overview Blurb</strong></td>
            <td><code>Lora</code> serif &ge; <code>9.0pt</code></td>
            <td>Auto-fitted inside cover frame; zero ellipsis truncation or overflowing paragraphs.</td>
          </tr>
          <tr>
            <td><strong>Spec / PLC Checklist</strong></td>
            <td>&ge; <code>7.5pt</code> (<code>8.2pt</code> AQA / <code>8.0pt</code> dense)</td>
            <td>Board-verbatim topic names; verified via <code>check_overflows.cjs --strict</code> (zero bypasses).</td>
          </tr>
          <tr>
            <td><strong>Archival Cover Plates</strong></td>
            <td><code>object-fit: contain</code></td>
            <td>100% commercial-cleared (PD, CC0, CC BY-SA, OGL v3.0) &amp; synced in <code>master_rights_database.json</code>.</td>
          </tr>
        </tbody>
      </table>
    `,
  },
  {
    id: 'guide_03',
    filename: 'Guide_03_Reprographics_and_Print_Handbook.pdf',
    expectedPages: 1,
    screenshotPages: [1],
    title: 'Guide 03: Reprographics & Print Handbook',
    subtitle: 'Saddle-Stitch Imposition, Mirrored Margins, Pure #000000 Interiors & Exact Sheet Budgets',
    category: 'PRINT PRODUCTION & REPROGRAPHICS MANUAL',
    content: `
      <div class="ed-callout">
        <strong>Instructions for Reprographics &amp; Print Room Staff:</strong> Every textbook, pupil workbook, and Gen-2 Retrieval Companion is engineered as an <strong>A4 Portrait Saddle-Stitched Booklet</strong> in an exact multiple of 4 pages (<code>4</code>, <code>8</code>, <code>12</code>, <code>16</code>, <code>20</code>, <code>24</code>, <code>28</code>, or <code>36</code> pages — printed two-up on A3 sheets, folded and dual-stapled on the spine).
      </div>

      <div class="ed-grid-2">
        <div class="ed-card emerald">
          <div class="ed-card-head"><span class="ed-num-pill">01</span>${svgIcon('printer', 12)} Photocopier / RISO Machine Settings</div>
          <div class="ed-card-body">
            <ul>
              <li><strong>Original Document Size:</strong> A4 Portrait (210mm &times; 297mm).</li>
              <li><strong>Target Paper Size:</strong> A3 Landscape (420mm &times; 297mm).</li>
              <li><strong>Layout Mode:</strong> Booklet / 2-Up Saddle-Stitch (Left Binding).</li>
              <li><strong>Duplexing:</strong> 2-Sided &rarr; 2-Sided (<strong>Flip on Short Edge</strong>).</li>
              <li><strong>Finishing / Stapling:</strong> Centre Saddle-Stitch (Dual Spine Staples).</li>
              <li><strong>Scaling:</strong> <strong>100% Actual Size</strong> (do NOT select "Fit to Printable Area" — mirrored margins are pre-calibrated).</li>
            </ul>
          </div>
        </div>

        <div class="ed-card">
          <div class="ed-card-head"><span class="ed-num-pill">02</span>${svgIcon('ruler', 12)} Mirrored Margins, Monochrome Ink &amp; Paper Stock</div>
          <div class="ed-card-body">
            <ul>
              <li><strong>Single-Layer Mirrored Narrow Margins:</strong> <code>@page { margin: 0 }</code> with <code>9mm</code> inner spine gutter, <code>6mm</code> outer trim, and <code>7mm</code> top/bottom—maximizing writing width while keeping text safe from the fold.</li>
              <li><strong>Pure <code>#000000</code> Interior Ink:</strong> Workbook interiors use crisp black ink and borderless <code>8.5mm</code> writing lines so school photocopiers produce zero grey dither.</li>
              <li><strong>Recommended Paper Stock:</strong> 120–160gsm Silk/Matt Card (Cover, Colour) + 80–90gsm Uncoated White (Interior sheets, zero pen bleed-through).</li>
            </ul>
          </div>
        </div>
      </div>

      <div class="ed-section-title">
        <span>A3 Landscape 2-Up Imposition (16-Page / 4-Sheet Example)</span>
        <span class="ed-section-sub">ZERO BLANK PAGES &bull; FLAT FACING SPREADS</span>
      </div>

      <div class="ed-svg-box" style="padding: 8px 10px;">
        <svg viewBox="0 0 700 130" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A3 Landscape 2-Up Saddle-Stitch Imposition Diagram">
          <!-- Sheet 1 -->
          <g transform="translate(8, 6)">
            <text x="78" y="10" text-anchor="middle" fill="#0f2440" font-family="Inter, sans-serif" font-size="8" font-weight="800">SHEET 1 (OUTER COVER)</text>
            <rect x="0" y="16" width="76" height="44" fill="#faf8f5" stroke="#0f2440" stroke-width="1.2" />
            <rect x="80" y="16" width="76" height="44" fill="#eef2ff" stroke="#0f2440" stroke-width="1.2" />
            <line x1="78" y1="14" x2="78" y2="62" stroke="#b45309" stroke-width="1.6" stroke-dasharray="3,2" />
            <text x="38" y="36" text-anchor="middle" fill="#0f2440" font-family="Inter, sans-serif" font-size="8.2" font-weight="800">p. 16</text>
            <text x="38" y="48" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="6.8">Back Cover</text>
            <text x="118" y="36" text-anchor="middle" fill="#0f2440" font-family="Inter, sans-serif" font-size="8.2" font-weight="800">p. 1</text>
            <text x="118" y="48" text-anchor="middle" fill="#b45309" font-family="Inter, sans-serif" font-size="6.8" font-weight="700">Front Cover</text>
            <rect x="0" y="68" width="76" height="44" fill="#ffffff" stroke="#64748b" stroke-width="1" />
            <rect x="80" y="68" width="76" height="44" fill="#ffffff" stroke="#64748b" stroke-width="1" />
            <text x="38" y="88" text-anchor="middle" fill="#0f172a" font-family="Inter, sans-serif" font-size="8" font-weight="700">p. 2 (Verso)</text>
            <text x="38" y="100" text-anchor="middle" fill="#64748b" font-family="Inter, sans-serif" font-size="6.8">Enquiry 1</text>
            <text x="118" y="88" text-anchor="middle" fill="#0f172a" font-family="Inter, sans-serif" font-size="8" font-weight="700">p. 15</text>
            <text x="118" y="100" text-anchor="middle" fill="#64748b" font-family="Inter, sans-serif" font-size="6.8">Synthesis Notes</text>
          </g>
          <!-- Sheet 2 -->
          <g transform="translate(182, 6)">
            <text x="78" y="10" text-anchor="middle" fill="#0f2440" font-family="Inter, sans-serif" font-size="8" font-weight="800">SHEET 2</text>
            <rect x="0" y="16" width="76" height="44" fill="#ffffff" stroke="#0f2440" stroke-width="1.2" />
            <rect x="80" y="16" width="76" height="44" fill="#ffffff" stroke="#0f2440" stroke-width="1.2" />
            <line x1="78" y1="14" x2="78" y2="62" stroke="#b45309" stroke-width="1.6" stroke-dasharray="3,2" />
            <text x="38" y="36" text-anchor="middle" fill="#0f2440" font-family="Inter, sans-serif" font-size="8.2" font-weight="800">p. 14</text>
            <text x="38" y="48" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="6.8">Notes Verso</text>
            <text x="118" y="36" text-anchor="middle" fill="#0f2440" font-family="Inter, sans-serif" font-size="8.2" font-weight="800">p. 3 (Recto)</text>
            <text x="118" y="48" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="6.8">Thinking Lab 1</text>
            <rect x="0" y="68" width="76" height="44" fill="#ffffff" stroke="#64748b" stroke-width="1" />
            <rect x="80" y="68" width="76" height="44" fill="#ffffff" stroke="#64748b" stroke-width="1" />
            <text x="38" y="88" text-anchor="middle" fill="#0f172a" font-family="Inter, sans-serif" font-size="8" font-weight="700">p. 4</text>
            <text x="38" y="100" text-anchor="middle" fill="#64748b" font-family="Inter, sans-serif" font-size="6.8">Enquiry 2</text>
            <text x="118" y="88" text-anchor="middle" fill="#0f172a" font-family="Inter, sans-serif" font-size="8" font-weight="700">p. 13</text>
            <text x="118" y="100" text-anchor="middle" fill="#64748b" font-family="Inter, sans-serif" font-size="6.8">Write-Up</text>
          </g>
          <!-- Sheet 3 -->
          <g transform="translate(356, 6)">
            <text x="78" y="10" text-anchor="middle" fill="#0f2440" font-family="Inter, sans-serif" font-size="8" font-weight="800">SHEET 3</text>
            <rect x="0" y="16" width="76" height="44" fill="#ffffff" stroke="#0f2440" stroke-width="1.2" />
            <rect x="80" y="16" width="76" height="44" fill="#ffffff" stroke="#0f2440" stroke-width="1.2" />
            <line x1="78" y1="14" x2="78" y2="62" stroke="#b45309" stroke-width="1.6" stroke-dasharray="3,2" />
            <text x="38" y="36" text-anchor="middle" fill="#0f2440" font-family="Inter, sans-serif" font-size="8.2" font-weight="800">p. 12</text>
            <text x="38" y="48" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="6.8">Enquiry 5</text>
            <text x="118" y="36" text-anchor="middle" fill="#0f2440" font-family="Inter, sans-serif" font-size="8.2" font-weight="800">p. 5</text>
            <text x="118" y="48" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="6.8">Lab 2</text>
            <rect x="0" y="68" width="76" height="44" fill="#ffffff" stroke="#64748b" stroke-width="1" />
            <rect x="80" y="68" width="76" height="44" fill="#ffffff" stroke="#64748b" stroke-width="1" />
            <text x="38" y="88" text-anchor="middle" fill="#0f172a" font-family="Inter, sans-serif" font-size="8" font-weight="700">p. 6</text>
            <text x="38" y="100" text-anchor="middle" fill="#64748b" font-family="Inter, sans-serif" font-size="6.8">Enquiry 3</text>
            <text x="118" y="88" text-anchor="middle" fill="#0f172a" font-family="Inter, sans-serif" font-size="8" font-weight="700">p. 11</text>
            <text x="118" y="100" text-anchor="middle" fill="#64748b" font-family="Inter, sans-serif" font-size="6.8">Lab 4</text>
          </g>
          <!-- Sheet 4 -->
          <g transform="translate(530, 6)">
            <text x="78" y="10" text-anchor="middle" fill="#b45309" font-family="Inter, sans-serif" font-size="8" font-weight="800">SHEET 4 (CENTREFOLD)</text>
            <rect x="0" y="16" width="76" height="44" fill="#ffffff" stroke="#0f2440" stroke-width="1.2" />
            <rect x="80" y="16" width="76" height="44" fill="#ffffff" stroke="#0f2440" stroke-width="1.2" />
            <line x1="78" y1="14" x2="78" y2="62" stroke="#b45309" stroke-width="1.6" stroke-dasharray="3,2" />
            <text x="38" y="36" text-anchor="middle" fill="#0f2440" font-family="Inter, sans-serif" font-size="8.2" font-weight="800">p. 10</text>
            <text x="38" y="48" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="6.8">Enquiry 4</text>
            <text x="118" y="36" text-anchor="middle" fill="#0f2440" font-family="Inter, sans-serif" font-size="8.2" font-weight="800">p. 7</text>
            <text x="118" y="48" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="6.8">Lab 3</text>
            <rect x="0" y="68" width="76" height="44" fill="#faf8f5" stroke="#b45309" stroke-width="1.4" />
            <rect x="80" y="68" width="76" height="44" fill="#faf8f5" stroke="#b45309" stroke-width="1.4" />
            <text x="38" y="88" text-anchor="middle" fill="#b45309" font-family="Inter, sans-serif" font-size="8.2" font-weight="800">p. 8 (Staple)</text>
            <text x="38" y="100" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="6.6">Centrefold Left</text>
            <text x="118" y="88" text-anchor="middle" fill="#b45309" font-family="Inter, sans-serif" font-size="8.2" font-weight="800">p. 9 (Staple)</text>
            <text x="118" y="100" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="6.6">Centrefold Right</text>
          </g>
        </svg>
      </div>

      <table class="ed-table" style="margin-bottom: 0;">
        <thead>
          <tr>
            <th style="width: 28%;">Publication Type</th>
            <th style="width: 22%;">Exact Page Budget</th>
            <th style="width: 18%;">A3 Sheets</th>
            <th style="width: 32%;">Print &amp; Binding Standard</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Master Textbooks</strong> (KS2 / KS3 / GCSE)</td>
            <td><code>8p</code> / <code>12p</code> / <code>16p</code> / <code>28p</code></td>
            <td>2 / 3 / 4 / 7 A3</td>
            <td>Full colour reusable class set (120gsm cover, 90gsm inside).</td>
          </tr>
          <tr>
            <td><strong>Pupil Workbooks</strong> (KS2 / KS3 / GCSE)</td>
            <td><code>12p</code>–<code>36p</code> (KT / Unit)</td>
            <td>3–9 A3</td>
            <td>Colour outer cover + pure <code>#000000</code> monochrome interior; 4p sliced PDFs also included.</td>
          </tr>
          <tr>
            <td><strong>Gen-2 Slim Retrieval Companions</strong></td>
            <td><code>4p</code>–<code>24p</code> (<code>28.2%</code> slimmer)</td>
            <td>1–6 A3</td>
            <td>Pupil booklet with QR codes; separate <code>&ge; 8pt</code> Answer Key PDF (<code>*_retrieval_answer_key.pdf</code>).</td>
          </tr>
        </tbody>
      </table>
    `,
  },
  {
    id: 'guide_04',
    filename: 'Guide_04_Disciplinary_Pedagogy_and_Research_Evidence.pdf',
    expectedPages: 4,
    screenshotPages: [1, 4],
    title: 'Guide 04: Disciplinary Pedagogy & Research Evidence',
    subtitle: 'Institutional Foundations: Ofsted (2023), EEF Literacy & Cognitive Science, Ofqual AO1–AO4 & BDA (2023)',
    category: 'EVIDENCE-INFORMED PEDAGOGICAL BLUEPRINT',
    pages: [
      {
        subtitle:
          'Part I: Foundational Pillars — Narrative Coherence, Explicit Literacy, Writing Craft & Cognitive Load',
        content: `
          <div class="ed-callout">
            <strong>Academic Rationale:</strong> Every live feature in HistoryStep is grounded in UK institutional guidance and cognitive science—combining <strong>authentic disciplinary enquiry</strong> with <strong>low-extraneous-load scaffolding</strong> across Key Stage 2, Key Stage 3, and GCSE (Edexcel, AQA &amp; OCR).
          </div>

          <div class="ed-grid-2">
            <div class="ed-card">
              <div class="ed-card-head"><span class="ed-num-pill">01</span>Story-First 3-Layer Enquiry &amp; 5-Stage Narrative</div>
              <div class="ed-card-body">
                <strong>Core Concept:</strong> Substantive historical facts only endure as long-term schema when carried inside a coherent causal narrative answering a genuine enquiry question.<br><br>
                <strong>Live Platform Implementation:</strong>
                <ul>
                  <li><strong>5-Stage Narrative Spine (<code>[X.1]</code>–<code>[X.5]</code>):</strong> Each lesson unfolds across 5 structured two-paragraph narrative blocks—eliminating disjointed worksheet trivia.</li>
                  <li><strong>Alternating Archival Visual Plates:</strong> 2–3 authentic visual plates flank the narrative prose with academic captions and zero clutter.</li>
                  <li><strong>5 Rotated Primary Sources (<code>Sources A–E</code>):</strong> Collapsible drawers using layered inference—artefact-grounded deduction, natural 1–2 sentence model answers, and Class Discussion prompts (saving formal exam stems for the Exam Practice tab).</li>
                </ul>
                <div class="ed-citation">
                  <strong>Standards:</strong> Ofsted (2023). <em>Rich Encounters with the Past</em> &bull; DfE National Curriculum.<br>
                  <a href="https://www.history.org.uk/secondary/categories/436/module/8702/teaching-history" target="_blank">www.history.org.uk (Historical Association)</a>
                </div>
              </div>
            </div>

            <div class="ed-card brass">
              <div class="ed-card-head"><span class="ed-num-pill">02</span>Closing the Vocabulary Gap Without Margin Clutter</div>
              <div class="ed-card-body">
                <strong>Core Concept:</strong> Explicit Tier-2/3 vocabulary support unlocks comprehension, provided definitions do not crowd printed reading margins.<br><br>
                <strong>Live Platform Implementation:</strong>
                <ul>
                  <li><strong>Ambient In-Text Vocabulary Popovers:</strong> Dotted underlines (once per root term per lesson) open age-calibrated definitions and spoken audio in place on hover/tap (click-only in KS2).</li>
                  <li><strong>Inline Dossier Quick-Peek Pills:</strong> First mentions of historical actors open contextual <code>[Person]</code> and <code>[Organisation]</code> biographical popovers.</li>
                  <li><strong>Tap-Tile Summary Cloze &amp; Lexical Banks:</strong> Every lesson ends with an interactive Consolidate summary cloze (<code>+2</code> adjacent-lesson decoys) plus Flashcard decks.</li>
                </ul>
                <div class="ed-citation">
                  <strong>Standards:</strong> EEF (2019/2021). <em>Improving Literacy in Secondary Schools</em>.<br>
                  <a href="https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/literacy-ks3-ks4" target="_blank">educationendowmentfoundation.org.uk/.../literacy-ks3-ks4</a>
                </div>
              </div>
            </div>

            <div class="ed-card emerald">
              <div class="ed-card-head"><span class="ed-num-pill">03</span>Zero-Giveaway Analytical Sentence &amp; Writing Scaffolds</div>
              <div class="ed-card-body">
                <strong>Core Concept:</strong> Writing scaffolds must support sentence structure and genre mechanics without leaking factual answers ("memory follows active thought").<br><br>
                <strong>Live Platform Implementation:</strong>
                <ul>
                  <li><strong>Split <code>[Word Bank]</code> + <code>[Sentence Starters]</code> Toolbar:</strong> Digital writing panels separate unassigned Tier-3 terms from structural sentence openers.</li>
                  <li><strong>Content-Free Workbook Connectives:</strong> Printed Recto pages provide structural transitions (<em>"One key consequence was that..."</em>) with zero factual giveaways.</li>
                  <li><strong>Post-Writing Exemplar Reveal:</strong> Complete high-tariff Model Answers and Mark Schemes stay hidden in digital drawers until after independent writing.</li>
                </ul>
                <div class="ed-citation">
                  <strong>Standards:</strong> EEF Secondary Literacy (Recommendations 3 &amp; 4) &bull; Ofqual AO1/AO2.<br>
                  <a href="https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/literacy-ks3-ks4" target="_blank">educationendowmentfoundation.org.uk/.../literacy-ks3-ks4</a>
                </div>
              </div>
            </div>

            <div class="ed-card indigo">
              <div class="ed-card-head"><span class="ed-num-pill">04</span>Cognitive Load Management &amp; Typographic Ergonomics</div>
              <div class="ed-card-body">
                <strong>Core Concept:</strong> Working memory is strictly limited; eliminating visual clutter and spatial split-attention preserves bandwidth for causal reasoning.<br><br>
                <strong>Live Platform Implementation:</strong>
                <ul>
                  <li><strong>Pure 2-Column Textbooks (<code>Lora</code> Serif):</strong> Constrains line length to 50–65 characters with zero sidebars, zero vocab ribbons, and zero in-prose bracket pills.</li>
                  <li><strong>Flat Facing Double-Page Workbooks:</strong> Every lesson sits on a single open Verso + Recto spread—never forcing page-flipping to answer questions.</li>
                  <li><strong>Automated Page-Budget Gate:</strong> Headless Chromium and <code>pdf-parse</code> audits enforce <code>0px</code> overflow across all saddle-stitched booklets.</li>
                </ul>
                <div class="ed-citation">
                  <strong>Standards:</strong> EEF (2021). <em>Cognitive Science Approaches in the Classroom</em> &bull; BDA (2023).<br>
                  <a href="https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/cognitive-science-approaches-in-the-classroom" target="_blank">educationendowmentfoundation.org.uk</a>
                </div>
              </div>
            </div>
          </div>
        `,
      },
      {
        subtitle:
          'Part II: SEND Accessibility by Design, Spaced Retrieval Isolation & Low-Workload Formative Feedback',
        content: `
          <div class="ed-grid-2">
            <div class="ed-card crimson">
              <div class="ed-card-head"><span class="ed-num-pill">05</span>SEND &amp; Inclusive Accessibility by Design</div>
              <div class="ed-card-body">
                <strong>Core Concept:</strong> High visual predictability and multimodal scaffolding—never dumbed-down content—make rigorous history accessible to neurodiverse learners.<br><br>
                <strong>Enforced Across Platform &amp; Print:</strong>
                <ul>
                  <li><strong>Age-Calibrated 2-Paragraph Blocks:</strong> Budgeted strictly by cohort (<code>50–75w</code> KS2, <code>65–90w</code> KS3, <code>75–100w</code> GCSE) to prevent wall-of-text tracking fatigue.</li>
                  <li><strong>Persistent Visual-Stress Overlays:</strong> Tinted screen overlays restore instantly on load with zero white flash for visual-stress readers (<em>Page Tint</em> &amp; <em>Calm Read</em> in KS2).</li>
                  <li><strong>1-Page Visual Story Sheets:</strong> Studio-voiced 6-card (4-card KS2) archival storyboards accompany every single lesson across all units.</li>
                  <li><strong><code>8.5mm</code> Monochrome Ruled Lines:</strong> Generous full-width borderless handwriting pitch supports dysgraphic and fine-motor needs.</li>
                </ul>
                <div class="ed-citation">
                  <strong>Standards:</strong> EEF (2020). <em>SEN in Mainstream Schools</em> &bull; British Dyslexia Association Style Guide.<br>
                  <a href="https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/send" target="_blank">educationendowmentfoundation.org.uk/.../send</a>
                </div>
              </div>
            </div>

            <div class="ed-card teal">
              <div class="ed-card-head"><span class="ed-num-pill">06</span>Spaced Recall Isolation &amp; Class Discussion Prompts</div>
              <div class="ed-card-body">
                <strong>Core Concept:</strong> Daily retrieval strengthens long-term schema only when starters test previously taught material rather than forcing guesses on untaught topics.<br><br>
                <strong>Live Platform Implementation:</strong>
                <ul>
                  <li><strong>Zero Self-Testing Rule:</strong> Digital Do Now starters are strictly forbidden from testing today's new lesson content.</li>
                  <li><strong>3-Mode Spaced Retrieval Deck:</strong> Toggles cleanly between <em>Last Lesson</em>, <em>Earlier in Unit</em> interleaving, and <em>Synoptic Prior Units</em> with a single-row timer.</li>
                  <li><strong>Targeted Class Discussion Prompts:</strong> Embedded at the end of every primary source context and Teacher Note objective to check understanding mid-lesson.</li>
                </ul>
                <div class="ed-citation">
                  <strong>Standards:</strong> EEF (2021). <em>Cognitive Science Approaches (Spaced Retrieval)</em> &bull; Ofsted (2023).<br>
                  <a href="https://educationendowmentfoundation.org.uk/education-evidence/evidence-reviews/cognitive-science-approaches-in-the-classroom" target="_blank">educationendowmentfoundation.org.uk (Cognitive Science)</a>
                </div>
              </div>
            </div>

            <div class="ed-card indigo">
              <div class="ed-card-head"><span class="ed-num-pill">07</span>Low-Workload Formative Feedback &amp; Assessment</div>
              <div class="ed-card-body">
                <strong>Core Concept:</strong> Feedback must generate more thinking for the pupil than marking hours for the teacher.<br><br>
                <strong>Live Platform Implementation:</strong>
                <ul>
                  <li><strong>Self-Marking Lesson Quizzes &amp; Weak Spots:</strong> 15–20 traceable MCQs per lesson give immediate feedback and silently log missed items for review.</li>
                  <li><strong>3-Tier Retrieval Companion Pips (<code>&rsaquo;</code> / <code>&rsaquo;&rsaquo;</code> / <code>&rsaquo;&rsaquo;&rsaquo;</code>):</strong> Slim Quiz Packs ramp from factual recall to causal reasoning and synoptic significance, paired with per-lesson QR Web Answer Keys.</li>
                  <li><strong>Editorial Back-Cover Assessment Ledger:</strong> Tracks WWW/EBI targets on <code>8.5mm</code> lines without excessive margin scribbling.</li>
                </ul>
                <div class="ed-citation">
                  <strong>Standards:</strong> EEF (2021). <em>Teacher Feedback to Improve Pupil Learning</em> &bull; EEF (2016) <em>Written Marking</em>.<br>
                  <a href="https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/feedback" target="_blank">educationendowmentfoundation.org.uk/.../feedback</a>
                </div>
              </div>
            </div>

            <div class="ed-card slate">
              <div class="ed-card-head"><span class="ed-num-pill">08</span>Official UK Curriculum &amp; Evidence Directory</div>
              <div class="ed-card-body">
                <strong>Primary Institutional &amp; Statutory Frameworks:</strong>
                <ul>
                  <li><strong>Ofsted History Subject Report (2023):</strong> <a href="https://www.gov.uk/government/publications/subject-report-series-history/rich-encounters-with-the-past-history-subject-report" target="_blank">gov.uk (Rich Encounters with the Past)</a></li>
                  <li><strong>Education Endowment Foundation (EEF):</strong> <a href="https://educationendowmentfoundation.org.uk" target="_blank">educationendowmentfoundation.org.uk</a></li>
                  <li><strong>Historical Association (Secondary History):</strong> <a href="https://www.history.org.uk" target="_blank">www.history.org.uk</a></li>
                  <li><strong>DfE Reading Framework (2023):</strong> <a href="https://www.gov.uk/government/publications/the-reading-framework-teaching-the-foundations-of-literacy" target="_blank">gov.uk (DfE Reading Framework)</a></li>
                  <li><strong>British Dyslexia Association (BDA 2023):</strong> <a href="https://www.bdadyslexia.org.uk" target="_blank">www.bdadyslexia.org.uk</a></li>
                  <li><strong>Chartered College of Teaching:</strong> <a href="https://chartered.college/" target="_blank">chartered.college</a></li>
                </ul>
                <div class="ed-citation" style="margin-top: 8px;">
                  Full institutional briefings and classroom protocols are accessible in the Department Portal (<code>src/pedagogy_data.js</code>).
                </div>
              </div>
            </div>
          </div>
        `,
      },
      {
        subtitle:
          'Part III: Studio Prosody, Anti-Simplification, Guided Reading & Dual-Coding Consolidation',
        content: `
          <div class="ed-grid-2">
            <div class="ed-card brass">
              <div class="ed-card-head"><span class="ed-num-pill">09</span>The Anti-Simplification Standard (High Challenge, High Support)</div>
              <div class="ed-card-body">
                <strong>Core Concept:</strong> Stripping academic vocabulary out of historical texts widens the literacy gap. Pupils progress faster when complex prose is scaffolded rather than simplified.<br><br>
                <strong>Why We Reject "Simplify Text" Toggles:</strong>
                <ul>
                  <li><strong>Preserve Causal Connectives:</strong> Deleting Tier-2 connectives (<em>consequently, despite, whereas</em>) destroys historical cause-and-effect logic.</li>
                  <li><strong>Preserve Specification Nouns:</strong> Replacing precise terms with vague synonyms leaves pupils unable to access exam questions or primary sources.</li>
                  <li><strong>Our Standard:</strong> Calibrate sentence length cleanly (<code>audit_readability.cjs --strict</code>) while keeping authentic vocabulary supported by audio prosody and hover popovers.</li>
                </ul>
                <div class="ed-citation">
                  <strong>Standards:</strong> EEF Secondary Literacy Guidance &bull; DfE Reading Framework (2023).<br>
                  <a href="https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/literacy-ks3-ks4" target="_blank">educationendowmentfoundation.org.uk/.../literacy-ks3-ks4</a>
                </div>
              </div>
            </div>

            <div class="ed-card">
              <div class="ed-card-head"><span class="ed-num-pill">10</span>Built-In Platform Feature: Studio Voices &amp; Guided Reading</div>
              <div class="ed-card-body">
                <strong>Core Concept:</strong> Hearing fluent adult prosody while tracking printed text frees working memory from decoding strain.<br><br>
                <strong>Built Directly Into the Web App:</strong>
                <ul>
                  <li><strong>Multi-Speed Studio Historian Audio (<code>0.85x / 1.0x / 1.15x</code>):</strong> Pitch-preserved British documentary narration across every lesson block and Visual Story Sheet with zero-reflow sentence highlighting and click-any-sentence seeking.</li>
                  <li><strong>KS2 &amp; KS3 Literary Companions:</strong> Provenance-labelled primary &amp; literary extracts structured as <em>Step 1 (Key Words) &rarr; Step 2 (Studio Read-Aloud) &rarr; Step 3 (3-Min Discussion + Answer Guides)</em>.</li>
                  <li><strong>GCSE Paper 3 Two-Historian Audio Clashes:</strong> Contrasting male/female studio voices bring <em>Interpretation 1 vs 2</em> debates alive.</li>
                </ul>
                <div class="ed-citation">
                  <strong>Standards:</strong> EEF Secondary Literacy Guidance &bull; BDA (2023) Audio &amp; Visual Accessibility.
                </div>
              </div>
            </div>

            <div class="ed-card emerald">
              <div class="ed-card-head"><span class="ed-num-pill">11</span>Recommended Teacher Routine: Shared Reading Delivery</div>
              <div class="ed-card-body">
                <strong>Optional Classroom Protocol Alongside Textbook / App:</strong><br>
                <em>(Suggested in our 2-Lesson Delivery Plans — teacher-led, not automated):</em>
                <ol style="padding-left: 16px; margin: 4px 0;">
                  <li><strong>Pre-Teach 2 Barrier Terms (90s):</strong> Preview two Tier-3 words from the lesson Vocabulary Bank before reading begins.</li>
                  <li><strong>80/20 Expert Prosody:</strong> Teacher (or the 1.0x Studio Player) models 80% of the passage so causal pacing stays brisk.</li>
                  <li><strong>Spotlight Micro-Turns:</strong> Invite developing readers to read a punchy 1–2 sentence conclusion rather than cold round-robin paragraphs.</li>
                  <li><strong>Pause &amp; Synthesise:</strong> Pause at each Stage Question cue for 60–90s of full-sentence Verso note-making.</li>
                </ol>
                <div class="ed-citation">
                  <strong>Standards:</strong> DfE Reading Framework (2023) &bull; EEF Improving Literacy Guidance (<a href="https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/literacy-ks3-ks4" target="_blank">educationendowmentfoundation.org.uk</a>).
                </div>
              </div>
            </div>

            <div class="ed-card indigo">
              <div class="ed-card-head"><span class="ed-num-pill">12</span>Dual-Coding Organisers &amp; Propositional Concept Maps</div>
              <div class="ed-card-body">
                <strong>Core Concept:</strong> Propositional concept maps with labelled linking verbs and closed-book <code>Map &rarr; Prose</code> retrieval outperform passive trees and open-book copying.<br><br>
                <strong>Live Platform &amp; Print Architecture:</strong>
                <ul>
                  <li><strong>7-Layout Visual Organiser Drawers:</strong> Collapsed full-width lesson drawers (<code>clash, domino, matrix, pyramid, continuity, ripple, scale</code>) with <em>Step-by-Step</em> &amp; <em>Test Me</em> modes.</li>
                  <li><strong>Genre-Adaptive Propositional Concept Maps:</strong> Era &times; Factor matrices, causal spines, convergent depth webs, site maps &amp; KS2/KS3 ladders (15–25 focal nodes; on-demand 2–6 cross-link lenses; BDA 12–14pt modular A3/A4 blurt packs).</li>
                  <li><strong>Pure <code>#000000</code> Workbook Centrefold:</strong> Monochrome chronological spine with open branching space and zero pre-printed giveaways.</li>
                </ul>
                <div class="ed-citation">
                  <strong>Standards:</strong> EEF (2021). <em>Cognitive Science Approaches</em> &bull; BDA (2023) &bull; Ofsted (2023).
                </div>
              </div>
            </div>
          </div>
        `,
      },
      {
        subtitle:
          'Part IV: 5-Tier Stage Question Progression, Open-Cornell Workbooks & Platform Truth Matrix',
        content: `
          <div class="ed-grid-2">
            <div class="ed-card teal">
              <div class="ed-card-head"><span class="ed-num-pill">13</span>The 5-Tier Cognitive Question Ladder (KS2 &rarr; GCSE)</div>
              <div class="ed-card-body">
                <strong>Core Principle:</strong> Every narrative block question (<code>&le; 82 chars</code> single-line fit) scales progressively across age cohorts while remaining 100% answerable from its paired prose block:<br><br>
                <ul>
                  <li><strong>KS2 (Y5–6) &amp; Year 7:</strong> &le; 13 words, &le; 2 complex common words — concrete actors, actions, and immediate reactions.</li>
                  <li><strong>Year 8:</strong> &le; 14 words, &le; 3 complex common words — multi-step causal chains and contrasting perspectives.</li>
                  <li><strong>Year 9:</strong> &le; 15 words, &le; 4 complex common words — systemic shifts, turning points, and ideology.</li>
                  <li><strong>GCSE (Y10–11):</strong> &le; 15 words, &le; 5 complex common words — specification-precise mechanisms (open <em>"To what extent..."</em> essays reserved for Recto tasks).</li>
                </ul>
                <div class="ed-citation">
                  <strong>Standards:</strong> DfE National Curriculum Progression &bull; Ofsted (2023) &bull; Ofqual AO1–AO4.
                </div>
              </div>
            </div>

            <div class="ed-card">
              <div class="ed-card-head"><span class="ed-num-pill">14</span>Open-Cornell Verso Workbooks &amp; Prose-Hash Sustainability</div>
              <div class="ed-card-body">
                <strong>Eliminating Split-Attention &amp; Curriculum Drift Across All Units:</strong>
                <ul>
                  <li><strong>All-5-at-Top Open <code>8.5mm</code> Verso:</strong> Groups all 5 canonical Stage cues cleanly at the top above an open borderless <code>8.5mm</code> notes grid—eliminating cramped boxes and preventing 2-word fragment copying.</li>
                  <li><strong>1-to-1 App &harr; Print Parity:</strong> Identical canonical Stage Questions appear across Web App slim stage banners, Chronology Spine cards, and Printed Pupil Workbooks while preserving noun-phrase milestone titles for Arcade timelines.</li>
                  <li><strong>Automated SHA-1 Prose-Hash Gate:</strong> Editing any narrative block automatically enforces stage-question answerability checks during <code>sync_unit.cjs</code> and <code>npm run audit:stages</code>.</li>
                </ul>
                <div class="ed-citation">
                  <strong>Standards:</strong> EEF (2021). <em>Cognitive Science Approaches (Split-Attention Control)</em> &bull; BDA (2023).
                </div>
              </div>
            </div>
          </div>

          <div class="ed-section-title">
            <span>At-a-Glance Verification Matrix: Where Every Pedagogical Element Lives</span>
            <span class="ed-section-sub">5-LAYER ECOSYSTEM TRUTH</span>
          </div>
          <div class="ed-callout navy" style="margin-bottom: 0; font-size: 7.7pt; line-height: 1.42;">
            <strong>1. Classroom Textbook:</strong> Pure 2-column <code>Lora</code> narrative (<code>[X.Y]</code> headers) + Master Chronological Spine + Back-Cover Oral Recall Quiz (zero clutter).<br>
            <strong>2. Pupil Workbook:</strong> Open-Cornell <code>8.5mm</code> Verso (All-5-at-Top cues) + Topic-Led Recto Thinking Labs &amp; Exam Tasks + Contrasting Artworks Centrefold + Editorial Back Cover.<br>
            <strong>3. Retrieval Companion:</strong> Gen-2 Slim Booklet with 3-Tier Difficulty Pips (<code>&rsaquo;</code> / <code>&rsaquo;&rsaquo;</code> / <code>&rsaquo;&rsaquo;&rsaquo;</code>) + Per-Lesson QR to Interactive Web Answer Key + Printable Answer Key PDF.<br>
            <strong>4. Web Application:</strong> Spaced Do Now + Studio Audio &amp; Visual-Stress Overlays + 7-Layout Visual Organisers + Layer 3 Sources (<code>A–E</code>) with Class Discussion prompts + Dossier/Vocab Popovers + 10-Beat Cinema Stories, Consolidate Cloze, Quizzes, Arcade &amp; Exam Practice Zone.<br>
            <strong>5. Living Timelines, Concept Maps &amp; Research Labs:</strong> 3-beat causal timelines, genre-adaptive propositional Concept Maps (BDA 2023), and deterministic <em>"Claim &rarr; Complicate"</em> Labs (4-chunk cap, fadeable scaffolds, ethical restraint).
          </div>
        `,
      },
    ],
  },
  {
    id: 'guide_06',
    filename: 'Guide_06_The_Hyperlinked_Diagnostic_Retrieval_Engine.pdf',
    expectedPages: 2,
    screenshotPages: [1, 2],
    title: 'Guide 06: Diagnostic Retrieval & Gen-2 QR Answer Key Engine',
    subtitle: 'Spaced Do Now 2.0, Micro-Context Deep-Links & Gen-2 Slim Retrieval Companions',
    category: 'PEDAGOGICAL ARCHITECTURE & RETRIEVAL SCIENCE',
    pages: [
      {
        subtitle:
          'Part I: Spaced Retrieval Science, 3-Mode Do Now Matrix & Quality Gates',
        content: `
          <div class="ed-callout">
            <strong>Executive Summary:</strong> HistoryStep unifies classroom retrieval across screen and print. Digital starters operate as an <strong>active diagnostic feedback loop</strong> pairing 10-question spaced retrieval with micro-context drawers and multi-tab narrative deep-links, while printed <strong>Gen-2 Slim Retrieval Companions</strong> link every lesson by QR code to an interactive Web Answer Key and separate printable staff Answer Key PDF.
          </div>

          <div class="ed-section-title">
            <span>Cognitive Science &amp; Disciplinary Foundations</span>
            <span class="ed-section-sub">SPACED RETRIEVAL • INTERLEAVING • NARRATIVE ANCHOR</span>
          </div>
          <div class="ed-grid-3">
            <div class="ed-card">
              <div class="ed-card-head"><span class="ed-num-pill">01</span>Daily &amp; Spaced Review</div>
              <div class="ed-card-body">
                <strong>Retrieval Isolation:</strong> Regular retrieval of prior knowledge strengthens memory traces and automates foundational schema, freeing working memory for causal analysis.
              </div>
            </div>
            <div class="ed-card brass">
              <div class="ed-card-head"><span class="ed-num-pill">02</span>Effortful Interleaving</div>
              <div class="ed-card-body">
                <strong>Spaced Interleaving:</strong> Blocking questions by single lessons creates illusions of mastery. Interleaving across prior enquiries forces active discrimination between mechanisms and dates.
              </div>
            </div>
            <div class="ed-card emerald">
              <div class="ed-card-head"><span class="ed-num-pill">03</span>Story-First Narrative Anchor</div>
              <div class="ed-card-body">
                <strong>Contextualized Recall:</strong> Historical facts are causal dominoes, not isolated trivia. Deep-linking missed questions straight to the paired narrative block re-anchors them in context.
              </div>
            </div>
          </div>

          <div class="ed-section-title">
            <span>The 3-Mode Digital Retrieval Matrix</span>
            <span class="ed-section-sub">STRICTLY PRIOR-KNOWLEDGE ISOLATED</span>
          </div>
          <table class="ed-table">
            <thead>
              <tr>
                <th style="width: 24%;">Retrieval Mode</th>
                <th style="width: 38%;">Sampling Architecture &amp; Scope</th>
                <th style="width: 38%;">Classroom Purpose &amp; Cognitive Goal</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Mode 1: Last Lesson</strong><br><span style="color: #0f2440; font-weight: 700;">Immediate Prior Recall</span></td>
                <td>10 questions sampled strictly from Lesson <em>N-1</em>, drawn from verified lesson quizzes and flashcards.</td>
                <td>Consolidates yesterday’s content, checks homework retention, and primes schema before new causal material.</td>
              </tr>
              <tr>
                <td><strong>Mode 2: Unit Interleave</strong><br><span style="color: #b45309; font-weight: 700;">Spiral Topic Recall</span></td>
                <td>10 questions interleaved proportionally across all earlier lessons in the active unit (Lessons 1 to <em>N-1</em>).</td>
                <td>Prevents early-unit decay and trains pupils to distinguish between related treaties, dates, and actors.</td>
              </tr>
              <tr>
                <td><strong>Mode 3: Synoptic "All"</strong><br><span style="color: #065f46; font-weight: 700;">Multi-Unit Revision</span></td>
                <td>10 synoptic questions cross-sampled across earlier Key Topics or units with cohort-safe safeguarding filters.</td>
                <td>Builds durable long-term schema and prepares GCSE pupils for synoptic paper shifts.</td>
              </tr>
            </tbody>
          </table>

          <div class="ed-section-title">
            <span>Gen-2 Retrieval Companion &rarr; QR Scan &rarr; Interactive Answer Key Workflow</span>
            <span class="ed-section-sub">28.2% PAPER SAVING • 56/56 UNITS</span>
          </div>
          <div class="ed-svg-box" style="padding: 7px 9px;">
            <svg viewBox="0 0 700 84" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Gen-2 Retrieval Companion to QR Answer Key Workflow">
              <rect x="8" y="8" width="196" height="68" rx="3" fill="#ffffff" stroke="#0f2440" stroke-width="1.3" />
              <text x="106" y="24" text-anchor="middle" fill="#0f2440" font-family="Inter, sans-serif" font-size="8.4" font-weight="800">1. SLIM PUPIL QUIZ PACK</text>
              <text x="106" y="38" text-anchor="middle" fill="#334155" font-family="Inter, sans-serif" font-size="7.3">KS2 4–8p • KS3 8–12p • GCSE 8–24p</text>
              <text x="106" y="51" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="7">Tiered Pips (&rsaquo; / &rsaquo;&rsaquo; / &rsaquo;&rsaquo;&rsaquo;) + Spaced Throwbacks</text>
              <text x="106" y="64" text-anchor="middle" fill="#b45309" font-family="Inter, sans-serif" font-size="7" font-weight="700">Zero printed answers inside booklet</text>

              <line x1="206" y1="42" x2="246" y2="42" stroke="#b45309" stroke-width="2" />
              <polygon points="246,38 254,42 246,46" fill="#b45309" />

              <rect x="256" y="8" width="188" height="68" rx="3" fill="#ffffff" stroke="#b45309" stroke-width="1.3" />
              <text x="350" y="24" text-anchor="middle" fill="#b45309" font-family="Inter, sans-serif" font-size="8.4" font-weight="800">2. PER-LESSON QR CODE</text>
              <text x="350" y="38" text-anchor="middle" fill="#334155" font-family="Inter, sans-serif" font-size="7.3">Printed on each Lesson Header</text>
              <text x="350" y="51" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="7">Routes straight to #lesson-N</text>
              <text x="350" y="64" text-anchor="middle" fill="#0f2440" font-family="Inter, sans-serif" font-size="7" font-weight="700">1-Tap Smartboard or Mobile Scan</text>

              <line x1="446" y1="42" x2="486" y2="42" stroke="#065f46" stroke-width="2" />
              <polygon points="486,38 494,42 486,46" fill="#065f46" />

              <rect x="496" y="8" width="196" height="68" rx="3" fill="#ffffff" stroke="#065f46" stroke-width="1.3" />
              <text x="594" y="24" text-anchor="middle" fill="#065f46" font-family="Inter, sans-serif" font-size="8.4" font-weight="800">3. INTERACTIVE + PRINT KEYS</text>
              <text x="594" y="38" text-anchor="middle" fill="#334155" font-family="Inter, sans-serif" font-size="7.3">retrieval_answers.html (BDA Cream)</text>
              <text x="594" y="51" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="7">Tap-to-Reveal, Reveal All, A+ Toggle</text>
              <text x="594" y="64" text-anchor="middle" fill="#065f46" font-family="Inter, sans-serif" font-size="7" font-weight="700">+ Separate &ge; 8pt Printable Answer Key PDF</text>
            </svg>
          </div>

          <div class="ed-callout emerald" style="margin-bottom: 0;">
            <strong>Strict Pedagogical Quality Gates:</strong> (1) <strong>Zero Same-Lesson Self-Testing:</strong> Do Now starters never test today’s unlearned lesson. (2) <strong>Programmatic Source Exclusion:</strong> Questions requiring Source A–E stimuli are excluded from blind recall starters. (3) <strong>Mandatory <code>pdf-parse</code> Spillover Gate:</strong> Every compiled Retrieval Companion asserts its exact physical page count with zero Skia ghost pages.
          </div>
        `,
      },
      {
        subtitle:
          'Part II: Multi-Window Deep-Linking, DOM Spotlight & Classroom Standard Operating Procedures',
        content: `
          <div class="ed-section-title" style="margin-top: 0;">
            <span>Ergonomic Multi-Window Architecture (Zero Lost Position)</span>
            <span class="ed-section-sub">NON-DESTRUCTIVE CONTEXT RE-ANCHOR</span>
          </div>
          <div class="ed-grid-2">
            <div class="ed-card brass">
              <div class="ed-card-head"><span class="ed-num-pill">A</span>The Legacy In-Page Navigation Trap</div>
              <div class="ed-card-body">
                Navigating inside the active tab erased classroom starter state:
                <ul>
                  <li><strong>State Erasure:</strong> Unloaded the active starter, wiping revealed answers and pupil scores.</li>
                  <li><strong>Timer Disruption:</strong> Killed active 3-minute or 5-minute countdown timers mid-starter.</li>
                  <li><strong>Scroll Disorientation:</strong> Returning required hitting Back and re-scrolling to the missed item.</li>
                </ul>
              </div>
            </div>

            <div class="ed-card emerald">
              <div class="ed-card-head"><span class="ed-num-pill">B</span>The Native Multi-Window Solution</div>
              <div class="ed-card-body">
                All jump pills and drawer links enforce semantic <code>&lt;a target="_blank" rel="noopener noreferrer"&gt;</code>:
                <ul>
                  <li><strong>100% Frozen State:</strong> The primary Do Now starter remains completely undisturbed in the main tab.</li>
                  <li><strong>Side-by-Side Reading:</strong> Target lesson opens in a secondary tab, auto-scrolled to the exact stage.</li>
                  <li><strong>Instant Dismissal:</strong> Pupils read the 2-paragraph block, press <code>Ctrl+W</code>, and resume immediately.</li>
                </ul>
              </div>
            </div>
          </div>

          <div class="ed-section-title">
            <span>Deep URL Routing &amp; Dynamic In-Memory DOM Spotlight</span>
            <span class="ed-section-sub">EXACT PARAGRAPH TARGETING</span>
          </div>
          <div class="ed-code-box">
            // Standard Lesson Deep-Link &amp; Retrieval Answer Key Routing:<br>
            https://historystep.co.uk/?view=lessons&amp;unit=cme_new&amp;lesson=9&amp;stage=4<br>
            https://historystep.co.uk/units/&lt;unit_id&gt;/retrieval_answers.html#lesson-N<br>
            &bull; <strong>unit / lesson / stage:</strong> Targets exact <code>#para-[stage]</code> container centered with highlight pulse.<br>
            &bull; <strong>retrieval_answers.html:</strong> Public BDA-cream Web Answer Key linked via per-lesson QR; Staff PDF key stays staff-gated.
          </div>

          <div class="ed-callout navy">
            <strong>Automated In-Memory Spotlight:</strong> On target page load, <code>src/engine/lesson_renderer.js</code> reads <code>stage</code>, locates <code>#para-[stage]</code>, runs <code>scrollIntoView({ behavior: 'smooth', block: 'center' })</code>, and applies a 3.5-second high-contrast spotlight outline without disturbing any reading overlays.
          </div>

          <div class="ed-section-title">
            <span>Classroom Standard Operating Procedures (SOP)</span>
            <span class="ed-section-sub">PROJECTOR • 1:1 DEVICE • SEND</span>
          </div>
          <div class="ed-grid-3" style="margin-bottom: 0;">
            <div class="ed-card">
              <div class="ed-card-head"><span class="ed-num-pill">01</span>Whole-Class Smartboard</div>
              <div class="ed-card-body">
                <ul>
                  <li>Project Do Now or scan the Lesson QR on the Retrieval Companion.</li>
                  <li>Launch the 5m countdown timer while pupils write in workbooks or mini-whiteboards.</li>
                  <li>Tap rows to reveal answers and expand context drawers to address whole-class gaps.</li>
                </ul>
              </div>
            </div>

            <div class="ed-card indigo">
              <div class="ed-card-head"><span class="ed-num-pill">02</span>1:1 Device / Independent</div>
              <div class="ed-card-body">
                <ul>
                  <li>Pupil completes quiz pack or digital drill independently.</li>
                  <li>On missed items, tap <code>[Lesson X &bull; Stage Y]</code> or scan the QR for tap-to-reveal feedback.</li>
                  <li>Re-read the paired block in a secondary tab and close (<code>Ctrl+W</code>) with zero lost progress.</li>
                </ul>
              </div>
            </div>

            <div class="ed-card slate">
              <div class="ed-card-head"><span class="ed-num-pill">03</span>SEND &amp; Stretch Protocols</div>
              <div class="ed-card-body">
                <ul>
                  <li><strong>Access &amp; BDA Support:</strong> Warm cream Web Answer Key background + <code>A+</code> large-type toggle + uncluttered answer pills.</li>
                  <li><strong>Higher Attainers:</strong> Directed to open Stage links and review surrounding causal mechanisms and <code>&rsaquo;&rsaquo;&rsaquo;</code> synoptic items.</li>
                </ul>
              </div>
            </div>
          </div>
        `,
      },
    ],
  },
];

function generateGuideHtml(guide, defaultSchool) {
  const pages = guide.pages || [{ content: guide.content, subtitle: guide.subtitle }];
  const totalPages = pages.length;

  const pagesHtml = pages
    .map(
      (p, idx) => `
    <div class="ed-page">
      <div class="ed-page-body">
        <div class="ed-masthead" data-department-name="${escapeHtml(defaultSchool)}">
          <span class="ed-masthead-brand">HISTORYSTEP &bull; <span class="school-brand-target">${escapeHtml(defaultSchool)}</span></span>
          <span class="ed-masthead-meta">Departmental Operations &bull; Standard Operating Procedure</span>
        </div>

        <div class="ed-hero">
          <div class="ed-hero-top">
            <span class="ed-hero-kicker">${guide.category}</span>
            <span class="ed-hero-pill">2026–2027 Edition &bull; ${totalPages > 1 ? `Page ${idx + 1} of ${totalPages}` : 'Single-Sheet SOP'}</span>
          </div>
          <h1>${guide.title}</h1>
          <div class="ed-hero-sub">${p.subtitle || guide.subtitle}</div>
        </div>

        ${p.content}
      </div>

      <div class="ed-footer">
        <span>HistoryStep &bull; Official Department Documentation</span>
        <span>Strict Institutional Neutrality &bull; <span class="ed-page-pill">Page ${idx + 1} of ${totalPages}</span></span>
      </div>
    </div>`,
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(guide.title)}</title>
  <style>
    ${getDepartmentThemeCss({ pageSize: 'A4 portrait', margin: '0mm' })}
  </style>
</head>
<body class="ed-screen-preview">
  ${pagesHtml}
  ${renderSchoolCustomizerScript()}
</body>
</html>`;
}

(async () => {
  console.log('Compiling HistoryStep Guidance Manuals (Dec 2026 Editorial Theme)...');
  const defaultSchool = getDefaultSchoolName();
  const staticServer = await startLocalStaticServer(PUBLIC_DIR);
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: getChromeExecutablePath(),
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    for (const guide of guides) {
      const html = generateGuideHtml(guide, defaultSchool);
      const htmlPath = path.join(OUTPUT_DIR, guide.filename.replace('.pdf', '.html'));
      const pdfPath = path.join(OUTPUT_DIR, guide.filename);

      const res = await renderHtmlToVerifiedPdf({
        browser,
        publicDir: PUBLIC_DIR,
        baseUrl: staticServer.baseUrl,
        html,
        htmlOutPath: htmlPath,
        pdfOutPath: pdfPath,
        expectedPages: guide.expectedPages,
        pageSelector: '.ed-page',
        screenshotDir: SCREENSHOT_DIR,
        screenshotPrefix: guide.id,
        screenshotPages: guide.screenshotPages,
      });

      console.log(
        `  [OK] ${guide.filename} (${res.numpages}/${guide.expectedPages}p, ${(res.bytes / 1024).toFixed(1)} KB, 0px overflow)`,
      );
    }
    console.log('All 5 Guidance Manuals compiled and verified with 0px overflow.');
  } finally {
    await browser.close();
    await staticServer.close();
  }
})();
