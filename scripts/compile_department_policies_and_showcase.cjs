/**
 * History Revision Hub — Department Policies & Open Evening Showcase Compiler
 *
 * Compiles & verifies:
 *  1. public/marking_policy_v2.html -> public/pdfs/history_marking_and_feedback_policy_v2.pdf (4p A4 Portrait)
 *  2. public/open_evening_display.html -> public/pdfs/history_department_open_evening_a3.pdf (1p A3 Landscape)
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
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
const PDF_DIR = path.join(PUBLIC_DIR, 'pdfs');
const SCREENSHOT_DIR = path.join(ROOT_DIR, 'temp_qa_screenshots', 'policies_showcase');

function buildMarkingPolicyHtml(defaultSchool) {
  const pageHeader = (partLabel, pageNum, totalPages) => `
    <div class="ed-masthead" data-department-name="${escapeHtml(defaultSchool)}">
      <span class="ed-masthead-brand">THE HISTORY REVISION HUB &bull; <span class="school-brand-target">${escapeHtml(defaultSchool)}</span></span>
      <span class="ed-masthead-meta">Marking Policy v2 &bull; ${partLabel}</span>
    </div>`;

  const pageFooter = (pageNum, totalPages) => `
    <div class="ed-footer">
      <span>The History Revision Hub &bull; Marking &amp; Formative Feedback Policy (v2)</span>
      <span>Strict Institutional Neutrality &bull; <span class="ed-page-pill">Page ${pageNum} of ${totalPages}</span></span>
    </div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>The History Department - Marking &amp; Feedback Policy (Dec 2026 Standard)</title>
  <style>
    ${getDepartmentThemeCss({ pageSize: 'A4 portrait', margin: '0mm' })}
    .symbol-pill {
      display: inline-block;
      font-family: 'JetBrains Mono', monospace;
      font-weight: 700;
      color: #0f2440;
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      padding: 1px 6px;
      border-radius: 3px;
      font-size: 7.5pt;
    }
    .symbol-pill.good {
      color: #065f46;
      background: #ecfdf5;
      border-color: #a7f3d0;
    }
    .band-tag {
      display: inline-block;
      font-weight: 800;
      font-size: 7pt;
      padding: 1.5px 6px;
      border-radius: 2px;
      color: #ffffff;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
  </style>
</head>
<body class="ed-screen-preview">

  <!-- PAGE 1: MUSEUM-EDITORIAL COVER -->
  <div class="ed-page ed-cover">
    <div class="ed-cover-inner" data-department-name="${escapeHtml(defaultSchool)}">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1.5px solid #0f2440; padding-bottom: 6px;">
        <span style="font-size: 8.5pt; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: #0f2440;" class="school-brand-target">${escapeHtml(defaultSchool)}</span>
        <span style="font-size: 7.5pt; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #b45309;">Academic Year 2026–2027</span>
      </div>

      <div style="text-align: center; padding: 14mm 4mm;">
        <span class="ed-cover-kicker">Official Departmental Policy &bull; Version 2.0</span>
        <h1 class="ed-cover-title" style="font-size: 33pt; margin-top: 16px;">Marking &amp; Formative<br>Feedback Policy</h1>
        <div class="ed-cover-sub">High-Impact Coaching, Live DIRT &amp; Workload-Efficient Assessment</div>
        <div class="ed-cover-rule"></div>
        <p class="ed-prose" style="max-width: 128mm; margin: 0 auto 14px auto; font-size: 10pt; line-height: 1.55; color: #334155;">
          Establishing a disciplined, low-workload feedback culture across Key Stage 3 and GCSE: replacing performative margin scribbling with live circulating coaching, self-marking Gen-2 QR Retrieval Companions, and high-yield Editorial Back-Cover targets.
        </p>

        <div class="ed-grid-2" style="max-width: 140mm; margin: 14px auto 0 auto; text-align: left;">
          <div class="ed-card">
            <div class="ed-card-head"><span class="ed-num-pill">01</span>${svgIcon('book', 12)} Master Textbooks</div>
            <div class="ed-card-body">Pure 2-column <code>Lora</code> narrative anthologies (zero task clutter during reading).</div>
          </div>
          <div class="ed-card brass">
            <div class="ed-card-head"><span class="ed-num-pill">02</span>${svgIcon('pen', 12)} Open-Cornell Workbooks</div>
            <div class="ed-card-body">Pure <code>#000000</code> interiors with <code>8.5mm</code> writing lines and Editorial Back Covers.</div>
          </div>
          <div class="ed-card emerald">
            <div class="ed-card-head"><span class="ed-num-pill">03</span>${svgIcon('qr', 12)} Gen-2 Retrieval Packs</div>
            <div class="ed-card-body">Slim spaced-recall booklets with per-lesson QR codes to Interactive Web Answer Keys.</div>
          </div>
          <div class="ed-card indigo">
            <div class="ed-card-head"><span class="ed-num-pill">04</span>${svgIcon('award', 12)} Mock Papers &amp; Mark Schemes</div>
            <div class="ed-card-body">Timed summative exams, loose Source Booklets, and Grade 8/9 WAGOLL banks.</div>
          </div>
        </div>
      </div>

      <div style="border-top: 1px solid #cbd5e1; padding-top: 8px; display: flex; justify-content: space-between; align-items: center; font-size: 7.4pt; color: #475569; font-weight: 700;">
        <span>THE HISTORY REVISION HUB &bull; CURRICULAR PILLAR STANDARD</span>
        <span>STRICT INSTITUTIONAL NEUTRALITY &bull; PAGE 1 OF 4</span>
      </div>
    </div>
  </div>

  <!-- PAGE 2: PART 1 — RATIONALE, FEEDBACK CYCLE & FREQUENCY -->
  <div class="ed-page">
    <div class="ed-page-body">
      ${pageHeader('Part 1: Rationale & Frequency', 2, 4)}

      <div class="ed-hero">
        <div class="ed-hero-top">
          <span class="ed-hero-kicker">Part 1 &bull; Principles &amp; Classroom Workflow</span>
          <span class="ed-hero-pill">EEF &amp; Wiliam Evidence-Informed</span>
        </div>
        <h1>Departmental Rationale &amp; Low-Workload Feedback Cycle</h1>
        <div class="ed-hero-sub">Feedback should create more cognitive work for the pupil than administrative hours for the teacher.</div>
      </div>

      <div class="ed-callout">
        <strong>Core Commitment:</strong> <span class="school-brand-target">${escapeHtml(defaultSchool)}</span> prioritises meaningful, manageable, and motivating feedback. We reject performative red-pen box-ticking in favour of live in-lesson intervention, whole-class exemplar modelling, immediate QR self-marking retrieval, and focused Editorial Back-Cover WWW/EBI targets.
      </div>

      <div class="ed-section-title">
        <span>The 4-Stage Low-Workload Classroom Feedback Cycle</span>
        <span class="ed-section-sub">LIVE COACHING &rarr; QR RETRIEVAL &rarr; DIRT</span>
      </div>

      <div class="ed-svg-box" style="padding: 8px 10px;">
        <svg viewBox="0 0 700 92" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="4-Stage Low-Workload Feedback Cycle">
          <rect x="6" y="8" width="154" height="74" rx="3" fill="#ffffff" stroke="#0f2440" stroke-width="1.3" />
          <rect x="6" y="8" width="154" height="16" rx="2" fill="#0f2440" />
          <text x="83" y="19" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="7.4" font-weight="800">1. LIVE PERIMETER CHECK</text>
          <text x="83" y="36" text-anchor="middle" fill="#1e293b" font-family="Inter, sans-serif" font-size="7.1">Circulate during Recto writing</text>
          <text x="83" y="49" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="6.9">Highlight strong Tier-3 terms;</text>
          <text x="83" y="61" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="6.9">correct causal gaps verbally</text>
          <text x="83" y="74" text-anchor="middle" fill="#b45309" font-family="Inter, sans-serif" font-size="6.8" font-weight="700">Zero retrospective essay sprawl</text>

          <line x1="162" y1="45" x2="180" y2="45" stroke="#b45309" stroke-width="1.8" />
          <polygon points="180,41.5 186,45 180,48.5" fill="#b45309" />

          <rect x="187" y="8" width="154" height="74" rx="3" fill="#ffffff" stroke="#065f46" stroke-width="1.3" />
          <rect x="187" y="8" width="154" height="16" rx="2" fill="#065f46" />
          <text x="264" y="19" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="7.4" font-weight="800">2. QR SELF-SCORING</text>
          <text x="264" y="36" text-anchor="middle" fill="#1e293b" font-family="Inter, sans-serif" font-size="7.1">Gen-2 Slim Retrieval Companion</text>
          <text x="264" y="49" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="6.9">Scan #lesson-N QR to Web Key</text>
          <text x="264" y="61" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="6.9">or project Answer Key PDF</text>
          <text x="264" y="74" text-anchor="middle" fill="#065f46" font-family="Inter, sans-serif" font-size="6.8" font-weight="700">Immediate green-pen check</text>

          <line x1="343" y1="45" x2="361" y2="45" stroke="#b45309" stroke-width="1.8" />
          <polygon points="361,41.5 367,45 361,48.5" fill="#b45309" />

          <rect x="368" y="8" width="154" height="74" rx="3" fill="#ffffff" stroke="#b45309" stroke-width="1.3" />
          <rect x="368" y="8" width="154" height="16" rx="2" fill="#b45309" />
          <text x="445" y="19" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="7.4" font-weight="800">3. EDITORIAL BACK COVER</text>
          <text x="445" y="36" text-anchor="middle" fill="#1e293b" font-family="Inter, sans-serif" font-size="7.1">Half-termly formal check</text>
          <text x="445" y="49" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="6.9">Strengths (WWW) &amp; Next Step (EBI)</text>
          <text x="445" y="61" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="6.9">logged on 8.5mm back-cover lines</text>
          <text x="445" y="74" text-anchor="middle" fill="#b45309" font-family="Inter, sans-serif" font-size="6.8" font-weight="700">Band / Grade recorded cleanly</text>

          <line x1="524" y1="45" x2="542" y2="45" stroke="#b45309" stroke-width="1.8" />
          <polygon points="542,41.5 548,45 542,48.5" fill="#b45309" />

          <rect x="549" y="8" width="145" height="74" rx="3" fill="#ffffff" stroke="#3730a3" stroke-width="1.3" />
          <rect x="549" y="8" width="145" height="16" rx="2" fill="#3730a3" />
          <text x="621" y="19" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="7.4" font-weight="800">4. DIRT &amp; WAGOLL REBUILD</text>
          <text x="621" y="36" text-anchor="middle" fill="#1e293b" font-family="Inter, sans-serif" font-size="7.1">Dedicated Improvement Time</text>
          <text x="621" y="49" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="6.9">Pupils upgrade one paragraph</text>
          <text x="621" y="61" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="6.9">using Grade 8/9 WAGOLL models</text>
          <text x="621" y="74" text-anchor="middle" fill="#3730a3" font-family="Inter, sans-serif" font-size="6.8" font-weight="700">Whole-class misconception reset</text>
        </svg>
      </div>

      <div class="ed-grid-2">
        <div class="ed-card">
          <div class="ed-card-head"><span class="ed-num-pill">A</span>Zero Knowledge Giveaways in Scaffolds</div>
          <div class="ed-card-body">
            Sentence starters and analytical connectives in printed pupil workbooks supply strictly structural scaffolding—never factual answers. Key Terms banks list Tier-3 vocabulary (e.g. <em>Diktat, Article 231, Reparations</em>), while connectives stay content-free (e.g. <em>"A decisive turning point occurred because..."</em>), compelling pupils to retrieve evidence from memory.
          </div>
        </div>
        <div class="ed-card brass">
          <div class="ed-card-head"><span class="ed-num-pill">B</span>Centring Pupil Voice &amp; Live Metacognition</div>
          <div class="ed-card-body">
            Feedback is an active classroom dialogue, not a retrospective teacher chore. Circulating live coaching prompts pupils to justify causal claims verbally, refine misconceptions immediately in green pen, and record their own Home Read-Aloud / ATL reflections on the workbook back cover.
          </div>
        </div>
      </div>

      <div class="ed-section-title">
        <span>Marking &amp; Assessment Frequency by Key Stage</span>
        <span class="ed-section-sub">PROPORTIONATE • SUSTAINABLE</span>
      </div>
      <div class="ed-grid-2" style="margin-bottom: 0;">
        <div class="ed-card teal">
          <div class="ed-card-head"><span class="ed-num-pill">KS3</span>Key Stage 3 (Years 7–9)</div>
          <div class="ed-card-body">
            Routine Open-Cornell Verso notes and Recto Thinking Labs are reviewed via live circulating coaching and self-marked via Gen-2 Retrieval Companions. Teachers formally assess <strong>one extended disciplinary piece per half term</strong> using the 5 Progress Categories (<code>Emerging</code> &rarr; <code>Greater Depth</code>) and record concise WWW/EBI targets on the Editorial Back Cover.
          </div>
        </div>
        <div class="ed-card indigo">
          <div class="ed-card-head"><span class="ed-num-pill">KS4</span>Key Stage 4 (GCSE Papers 1–3)</div>
          <div class="ed-card-body">
            Frequent timed exam rehearsals aligned verbatim to board specifications (Edexcel <code>1HI0</code>, AQA <code>8145</code>, OCR <code>J198</code>). Teachers model live WAGOLLs and formally mark timed mock/exam-style responses using page-matched Workbook Mark Schemes and official 9–1 level descriptors.
          </div>
        </div>
      </div>
    </div>
    ${pageFooter(2, 4)}
  </div>

  <!-- PAGE 3: PART 2 — STANDARDS, SPAG SYMBOLS & GRADING FRAMEWORK -->
  <div class="ed-page">
    <div class="ed-page-body">
      ${pageHeader('Part 2: Standards & Grading', 3, 4)}

      <div class="ed-hero">
        <div class="ed-hero-top">
          <span class="ed-hero-kicker">Part 2 &bull; Classroom Routines &amp; Assessment Scales</span>
          <span class="ed-hero-pill">SPaG &amp; Progress Categories</span>
        </div>
        <h1>Feedback Modalities, Literacy Codes &amp; Grading Benchmarks</h1>
        <div class="ed-hero-sub">Consistent literacy expectations and transparent progression criteria across Years 7–11.</div>
      </div>

      <div class="ed-section-title" style="margin-top: 2px;">
        <span>Four Core Types of Marking &amp; Feedback</span>
        <span class="ed-section-sub">BLENDED DIGITAL + PRINT</span>
      </div>
      <div class="ed-grid-2">
        <div class="ed-card">
          <div class="ed-card-head"><span class="ed-num-pill">01</span>Live In-The-Moment Coaching</div>
          <div class="ed-card-body">
            Teacher circulates during independent Recto writing on <code>8.5mm</code> ruled lines, highlighting precise Tier-3 vocabulary and intervening immediately with verbal prompts and crisp margin codes.
          </div>
        </div>
        <div class="ed-card emerald">
          <div class="ed-card-head"><span class="ed-num-pill">02</span>QR Retrieval Companion Self-Scoring</div>
          <div class="ed-card-body">
            Pupils complete slim Quiz Pack drills from memory, then scan the per-lesson QR code to open the BDA-friendly Web Answer Key (<code>#lesson-N</code>) or use the separate printable Answer Key PDF.
          </div>
        </div>
        <div class="ed-card brass">
          <div class="ed-card-head"><span class="ed-num-pill">03</span>Editorial Back-Cover Assessment</div>
          <div class="ed-card-body">
            Formal extended essays and exam questions are graded against KS3 Progress Categories or GCSE 9–1 levels and logged once per booklet on the back-cover WWW/EBI ledger.
          </div>
        </div>
        <div class="ed-card indigo">
          <div class="ed-card-head"><span class="ed-num-pill">04</span>Automated App Quizzing &amp; Weak Spots</div>
          <div class="ed-card-body">
            20-question digital lesson quizzes provide instant explanatory feedback and silently queue missed concepts into the pupil's Review Mistakes deck.
          </div>
        </div>
      </div>

      <div class="ed-section-title">
        <span>Spelling, Punctuation &amp; Grammar (SPaG) Margin Codes</span>
        <span class="ed-section-sub">CONSISTENT DEPARTMENT LITERACY KEY</span>
      </div>
      <table class="ed-table">
        <thead>
          <tr>
            <th style="width: 14%;">Symbol</th>
            <th style="width: 36%;">Meaning &amp; Pupil Action</th>
            <th style="width: 14%;">Symbol</th>
            <th style="width: 36%;">Meaning &amp; Pupil Action</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><span class="symbol-pill">Sp</span></td>
            <td>Incorrect spelling (write corrected word 3&times; in margin)</td>
            <td><span class="symbol-pill">^</span></td>
            <td>Word or causal connective omitted</td>
          </tr>
          <tr>
            <td><span class="symbol-pill">P</span></td>
            <td>Punctuation error (<code>. , ! ?</code>)</td>
            <td><span class="symbol-pill">?</span></td>
            <td>Meaning unclear / historical confusion</td>
          </tr>
          <tr>
            <td><span class="symbol-pill">G</span></td>
            <td>Grammar error / tense shift (keep past tense)</td>
            <td><span class="symbol-pill">!</span></td>
            <td>Factual or chronological inaccuracy</td>
          </tr>
          <tr>
            <td><span class="symbol-pill">C</span></td>
            <td>Capital letter required (proper noun / treaty / month)</td>
            <td><span class="symbol-pill good">&#10003;</span></td>
            <td>Valid historical evidence / explanation</td>
          </tr>
          <tr>
            <td><span class="symbol-pill">//</span></td>
            <td>New PEEL paragraph required</td>
            <td><span class="symbol-pill good">&#10003;&#10003;</span></td>
            <td>Exceptional analytical judgement / causal link</td>
          </tr>
        </tbody>
      </table>

      <div class="ed-section-title">
        <span>Key Stage 3 Progress Categories &amp; GCSE Flight Paths</span>
        <span class="ed-section-sub">ALIGNED WITH WORKBOOK BACK COVERS</span>
      </div>
      <table class="ed-table" style="margin-bottom: 0;">
        <thead>
          <tr>
            <th style="width: 24%;">Progress Category</th>
            <th style="width: 17%;">Indicative %</th>
            <th style="width: 21%;">GCSE Flight Path</th>
            <th>Disciplinary Writing &amp; Knowledge Standard</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><span class="band-tag" style="background:#0f2440;">Greater Depth</span></td>
            <td><strong>90% +</strong></td>
            <td>Grades 8 – 9</td>
            <td>Sustained causal argument, conceptual hierarchy, and nuanced evaluation across enquiries.</td>
          </tr>
          <tr>
            <td><span class="band-tag" style="background:#b45309;">Expected +</span></td>
            <td><strong>80% – 89%</strong></td>
            <td>Grades 6 – 7</td>
            <td>Consistent analytical structure, weighing factors with precise evidence and clear causal links.</td>
          </tr>
          <tr>
            <td><span class="band-tag" style="background:#0f766e;">Expected</span></td>
            <td><strong>65% – 79%</strong></td>
            <td>Grades 4 – 5</td>
            <td>Accurate historical knowledge, structured PEEL paragraphs, and relevant dates/terms.</td>
          </tr>
          <tr>
            <td><span class="band-tag" style="background:#0284c7;">Emerging +</span></td>
            <td><strong>50% – 64%</strong></td>
            <td>Grades 3 – 4</td>
            <td>Clear narrative descriptions with emerging causal explanation and basic supporting facts.</td>
          </tr>
          <tr>
            <td><span class="band-tag" style="background:#64748b;">Emerging</span></td>
            <td><strong>35% – 49%</strong></td>
            <td>Grades 1 – 3</td>
            <td>Simple descriptive statements and key-term recall supported by structured writing frames.</td>
          </tr>
        </tbody>
      </table>
    </div>
    ${pageFooter(3, 4)}
  </div>

  <!-- PAGE 4: PART 3 — DEC 2026 WORKBOOK, RETRIEVAL & EXAM MARKING BLUEPRINT -->
  <div class="ed-page">
    <div class="ed-page-body">
      ${pageHeader('Part 3: Dec 2026 Implementation', 4, 4)}

      <div class="ed-hero">
        <div class="ed-hero-top">
          <span class="ed-hero-kicker">Part 3 &bull; Print &amp; Assessment Architecture</span>
          <span class="ed-hero-pill">Dec 2026 Gold Standard</span>
        </div>
        <h1>Exemplar Workbook, Retrieval &amp; Exam Marking Blueprint</h1>
        <div class="ed-hero-sub">How Open-Cornell spreads, Gen-2 QR Answer Keys, and Board-Aligned Mark Schemes cut teacher workload.</div>
      </div>

      <div class="ed-section-title" style="margin-top: 2px;">
        <span>Standardised Double-Page Workbook Spread &amp; Editorial Back Cover</span>
        <span class="ed-section-sub">PURE #000000 INTERIOR • 8.5MM PITCH</span>
      </div>

      <div class="ed-svg-box" style="padding: 8px 10px;">
        <svg viewBox="0 0 700 138" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Dec 2026 Double-Page Spread and Editorial Back Cover Blueprint">
          <!-- Verso -->
          <rect x="6" y="6" width="218" height="124" rx="3" fill="#ffffff" stroke="#0f2440" stroke-width="1.3" />
          <rect x="6" y="6" width="218" height="16" rx="2" fill="#0f2440" />
          <text x="115" y="17" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="7.2" font-weight="800">VERSO (LEFT): ALL-5-AT-TOP OPEN CORNELL</text>
          <rect x="14" y="27" width="202" height="32" fill="#faf8f5" stroke="#94a3b8" stroke-width="0.9" />
          <text x="20" y="37" fill="#0f2440" font-family="Inter, sans-serif" font-size="6.4" font-weight="800">STAGE 1–5 CANONICAL CUES (&le; 82 CHARS)</text>
          <text x="20" y="47" fill="#475569" font-family="Inter, sans-serif" font-size="6.1">1-to-1 with Web App Narrative Blocks</text>
          <text x="20" y="55" fill="#b45309" font-family="Inter, sans-serif" font-size="6.0" font-weight="700">Stage 1 worked shorthand on Lesson 1 p. 2/4 only</text>
          <line x1="68" y1="64" x2="68" y2="124" stroke="#64748b" stroke-width="0.9" />
          <text x="37" y="75" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="6" font-weight="700">35mm CUE</text>
          <line x1="14" y1="78" x2="216" y2="78" stroke="#cbd5e1" stroke-width="0.8" />
          <line x1="14" y1="90" x2="216" y2="90" stroke="#cbd5e1" stroke-width="0.8" />
          <line x1="14" y1="102" x2="216" y2="102" stroke="#cbd5e1" stroke-width="0.8" />
          <line x1="14" y1="114" x2="216" y2="114" stroke="#cbd5e1" stroke-width="0.8" />
          <text x="142" y="123" text-anchor="middle" fill="#64748b" font-family="Inter, sans-serif" font-size="6.1">Borderless 8.5mm Pure #000000 Lines</text>

          <!-- Recto -->
          <rect x="240" y="6" width="218" height="124" rx="3" fill="#ffffff" stroke="#b45309" stroke-width="1.3" />
          <rect x="240" y="6" width="218" height="16" rx="2" fill="#b45309" />
          <text x="349" y="17" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="7.2" font-weight="800">RECTO (RIGHT): THINKING LAB + WRITE-UP</text>
          <rect x="248" y="27" width="202" height="40" fill="#f8fafc" stroke="#94a3b8" stroke-width="0.9" />
          <text x="349" y="42" text-anchor="middle" fill="#0f2440" font-family="Inter, sans-serif" font-size="6.8" font-weight="800">TOPIC-LED VISUAL / EXAM STIMULUS</text>
          <text x="349" y="53" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="6.1">KS3: Causal Pie, Tension Graph, d3-geo Map, Pyramid</text>
          <text x="349" y="62" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="6.1">GCSE: Verbatim Board Stem + Source/Interpretation</text>
          <rect x="248" y="72" width="202" height="16" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.8" />
          <text x="254" y="82.5" fill="#0f172a" font-family="Inter, sans-serif" font-size="6.1"><tspan font-weight="700">Connectives &amp; Key Terms:</tspan> Zero factual giveaways</text>
          <line x1="248" y1="98" x2="450" y2="98" stroke="#cbd5e1" stroke-width="0.8" />
          <line x1="248" y1="110" x2="450" y2="110" stroke="#cbd5e1" stroke-width="0.8" />
          <line x1="248" y1="122" x2="450" y2="122" stroke="#cbd5e1" stroke-width="0.8" />

          <!-- Editorial Back Cover -->
          <rect x="474" y="6" width="220" height="124" rx="3" fill="#faf8f5" stroke="#065f46" stroke-width="1.3" />
          <rect x="474" y="6" width="220" height="16" rx="2" fill="#065f46" />
          <text x="584" y="17" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="7.2" font-weight="800">EDITORIAL BACK COVER (DIRT LEDGER)</text>
          <rect x="482" y="27" width="204" height="32" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.9" />
          <text x="488" y="38" fill="#0f2440" font-family="Inter, sans-serif" font-size="6.5" font-weight="800">ASSESSMENT RECORD &amp; TARGET BANDS</text>
          <text x="488" y="48" fill="#475569" font-family="Inter, sans-serif" font-size="6.1">KS3: Target &rarr; Working Band + Circleable ATL A–E</text>
          <text x="488" y="56" fill="#475569" font-family="Inter, sans-serif" font-size="6.1">GCSE: Blank Exam Mark + 3-Card Paper Quick-Guide</text>
          <rect x="482" y="64" width="204" height="38" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.9" />
          <text x="488" y="75" fill="#065f46" font-family="Inter, sans-serif" font-size="6.4" font-weight="800">STRENGTHS (WWW) &amp; PRIORITY TARGET (EBI)</text>
          <line x1="488" y1="84" x2="680" y2="84" stroke="#cbd5e1" stroke-width="0.8" />
          <line x1="488" y1="94" x2="680" y2="94" stroke="#cbd5e1" stroke-width="0.8" />
          <text x="584" y="114" text-anchor="middle" fill="#0f2440" font-family="Inter, sans-serif" font-size="6.4" font-weight="700">6 Anchor Dates + Hub / Read-Aloud QR Codes</text>
          <text x="584" y="124" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="6">White-label ?school= &amp; ?grading= supported</text>
        </svg>
      </div>

      <div class="ed-grid-2">
        <div class="ed-card">
          <div class="ed-card-head"><span class="ed-num-pill">KS3</span>Dual-Pathway &amp; Centrefold Protocol</div>
          <div class="ed-card-body">
            <ul>
              <li><strong>Contrasting Artworks Centrefold:</strong> Two authentic historical artworks/engravings face across the staple with QR Guided Audio Tours and <em>Look &rarr; Listen &rarr; Compare</em> analysis.</li>
              <li><strong>Mind-Map Spine:</strong> Open white canvas anchored by a central chronological timeline—zero pre-printed essay summaries.</li>
              <li><strong>White-Label Grading:</strong> Back cover band columns carry <code>data-ks3-scale</code> (<code>5-band | 9-1 | mastery | blank</code>) for multi-school adoption.</li>
            </ul>
          </div>
        </div>

        <div class="ed-card brass">
          <div class="ed-card-head"><span class="ed-num-pill">GCSE</span>Board-Aligned Question &amp; Mark Scheme Parity</div>
          <div class="ed-card-body">
            <ul>
              <li><strong>100% Verbatim Board Tariffs:</strong> Enforced across Edexcel <code>1HI0</code> (Papers 1–3), AQA <code>8145</code> (<code>Q1–Q4</code>), and OCR <code>J198</code> (<code>Q1–Q5*</code>) with zero cross-board bleed.</li>
              <li><strong>27/27 Page-Matched Mark Schemes:</strong> Every GCSE booklet pairs with an identical page-referenced Teacher Mark Scheme and Grade 8/9 WAGOLL exemplar.</li>
              <li><strong>Medicine Paper 1 Utility Support:</strong> Only Paper 1 Historic Environment <em>"How useful"</em> enquiries carry explicit provenance cues.</li>
            </ul>
          </div>
        </div>
      </div>

      <div class="ed-callout emerald" style="margin-bottom: 0;">
        <strong>Annual Department Quality Assurance:</strong> During half-termly book looks, leadership samples 4 books per class to verify (1) clean <code>8.5mm</code> Open-Cornell Verso notes, (2) green-pen self-marking in Retrieval Companions, (3) WWW/EBI feedback logged on the Editorial Back Cover, and (4) visible DIRT pupil paragraph upgrades.
      </div>
    </div>
    ${pageFooter(4, 4)}
  </div>

  ${renderSchoolCustomizerScript()}
</body>
</html>`;
}

(async () => {
  console.log('Compiling Department Marking Policy v2 & Open Evening A3 Showcase...');
  const defaultSchool = getDefaultSchoolName();
  const staticServer = await startLocalStaticServer(PUBLIC_DIR);
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: getChromeExecutablePath(),
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    // 1. Marking & Feedback Policy v2 (4p A4 Portrait)
    const markingHtml = buildMarkingPolicyHtml(defaultSchool);
    const markingRes = await renderHtmlToVerifiedPdf({
      browser,
      publicDir: PUBLIC_DIR,
      baseUrl: staticServer.baseUrl,
      html: markingHtml,
      htmlOutPath: path.join(PUBLIC_DIR, 'marking_policy_v2.html'),
      pdfOutPath: path.join(PDF_DIR, 'history_marking_and_feedback_policy_v2.pdf'),
      expectedPages: 4,
      pageSelector: '.ed-page',
      screenshotDir: SCREENSHOT_DIR,
      screenshotPrefix: 'marking_policy',
      screenshotPages: [1, 2, 3, 4],
    });
    console.log(
      `  [OK] history_marking_and_feedback_policy_v2.pdf (${markingRes.numpages}/4p, ${(markingRes.bytes / 1024).toFixed(1)} KB, 0px overflow)`,
    );

    // 2. Open Evening A3 Landscape Showcase (1p A3 Landscape)
    const openHtmlPath = path.join(PUBLIC_DIR, 'open_evening_display.html');
    const openPdfPath = path.join(PDF_DIR, 'history_department_open_evening_a3.pdf');
    const page = await browser.newPage();
    try {
      await page.setViewport({ width: 1587, height: 1123, deviceScaleFactor: 1.5 });
      await page.goto(`${staticServer.baseUrl}/open_evening_display.html`, { waitUntil: 'networkidle0' });
      await page.evaluate(async () => {
        if (document.fonts && document.fonts.ready) {
          await document.fonts.ready;
        }
      });

      const boardAudit = await page.evaluate(() => {
        const board = document.getElementById('a3Board');
        return {
          scrollHeight: board ? board.scrollHeight : 0,
          clientHeight: board ? board.clientHeight : 0,
          overflowPx: board ? Math.max(0, board.scrollHeight - board.clientHeight) : 0,
        };
      });
      if (boardAudit.overflowPx > 2) {
        throw new Error(
          `Open Evening A3 board overflowed by +${boardAudit.overflowPx}px (${boardAudit.scrollHeight} > ${boardAudit.clientHeight})`,
        );
      }

      fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
      const boardEl = await page.$('#a3Board');
      if (boardEl) {
        await boardEl.screenshot({ path: path.join(SCREENSHOT_DIR, 'open_evening_a3_p1.png') });
      }

      await page.pdf({
        path: openPdfPath,
        width: '420mm',
        height: '297mm',
        printBackground: true,
        margin: { top: '0mm', bottom: '0mm', left: '0mm', right: '0mm' },
      });

      const openBuf = fs.readFileSync(openPdfPath);
      const openParsed = await pdfParse(openBuf);
      if (openParsed.numpages !== 1) {
        throw new Error(
          `Open Evening A3 PDF page-count mismatch: expected 1, got ${openParsed.numpages}`,
        );
      }
      console.log(
        `  [OK] history_department_open_evening_a3.pdf (${openParsed.numpages}/1p A3, ${(openBuf.length / 1024).toFixed(1)} KB, overflow=${boardAudit.overflowPx}px)`,
      );
    } finally {
      await page.close();
    }
  } finally {
    await browser.close();
    await staticServer.close();
  }
})();
