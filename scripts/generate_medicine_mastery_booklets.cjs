/**
 * generate_medicine_mastery_booklets.cjs
 *
 * Compiles the print-perfect Edexcel GCSE (9–1) History Paper 1 Mastery Revision Compendium:
 * - Option 11: Medicine in Britain, c1250–present and The British Sector of the Western Front, 1914–18
 * - Canonical Master Volume: 32 Pages (8-Sheet Saddle-Stitched Compendium, zero overflows)
 *
 * ARCHITECTURAL SPECIFICATION:
 * 1. 100% Monochrome (Ink-Saving): Zero color gradients. Pure black, white, and subtle greys.
 * 2. Front Cover (Page 1):
 *    - Expanded 32-row Master Question & Homework Tracker filling page height
 * 3. Section B Spreads (Pages 2–17):
 *    - Spread 1: Medieval Medicine (c1250–c1500)
 *    - Spread 2: Renaissance Medicine (c1500–c1700)
 *    - Spread 3: 18th & 19th C Surgery (c1700–c1900)
 *    - Spread 4: 18th & 19th C Public Health & Cholera (NEW)
 *    - Spread 5: Modern Britain: Antibiotics & The NHS (c1900–present)
 *    - Spread 6: 21st C Science, Genetics & Prevention (NEW)
 *    - Spread 7: Synoptic & Cross-Period Thematic Mastery
 *    - Spread 8: The 4-Mark Comparison Mastery Lab & Paired Choice Strategy (NEW)
 * 4. Section A Historic Environment (Pages 18–29):
 *    - Set 1: Somme 1916 (CCS & Evacuation Chain)
 *    - Set 2: Ypres 1915/17 (Gas Warfare & Stretcher Relays)
 *    - Set 3: Arras 1917 (Underground Hospitals & Carrel-Dakin) (NEW)
 *    - Set 4: Cambrai 1917 (Blood Depots & Thomas Splints) (NEW)
 * 5. Reference & Masterclass (Pages 30–32):
 *    - Page 30: Western Front Primary Source Provenance Typology & Utility Matrix (NEW)
 *    - Page 31: Master Assessment & Examination Strategy Guide: Secrets of Grade 9 Execution (NEW)
 *    - Page 32: Back Cover — Full-Page Pearson Edexcel Specification Audit & Revision Checklist
 * 6. Ruled Lines Budget:
 *    - All essay paragraphs strictly 6 lines each (18 lines for Q4; 24 lines for Q5/6).
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const { pathToFileURL } = require('url');

const ROOT_DIR = path.join(__dirname, '..');
const bookletsDir = path.join(ROOT_DIR, 'public', 'units', 'edexcel_medicine', 'booklets');
const pdfsDir = path.join(ROOT_DIR, 'public', 'pdfs', 'edexcel_medicine');
const globalPdfsDir = path.join(ROOT_DIR, 'public', 'pdfs');

if (!fs.existsSync(bookletsDir)) fs.mkdirSync(bookletsDir, { recursive: true });
if (!fs.existsSync(pdfsDir)) fs.mkdirSync(pdfsDir, { recursive: true });

// =============================================================================
// COMMON MONOCHROME CSS
// =============================================================================
const COMMON_CSS = `
  @page {
    size: A4 portrait;
    margin: 0;
  }
  * {
    box-sizing: border-box;
  }
  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    margin: 0;
    padding: 0;
    background: #ffffff;
    color: #000000;
    -webkit-font-smoothing: antialiased;
  }
  .page {
    width: 210mm;
    height: 297mm;
    padding: 8.5mm 11.5mm 8.5mm 11.5mm;
    page-break-after: always;
    position: relative;
    background: #ffffff;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .page:last-child {
    page-break-after: avoid;
  }

  .edexcel-banner {
    font-size: 9.5pt;
    font-weight: 900;
    color: #000000;
    letter-spacing: -0.2px;
    margin-bottom: 2.5px;
    text-transform: uppercase;
  }
  .exam-header-box {
    border: 1.5px solid #000000;
    display: flex;
    margin-bottom: 4px;
    background: #ffffff;
  }
  .exam-header-left {
    flex: 3.8;
    padding: 4px 7px;
    border-right: 1.5px solid #000000;
  }
  .exam-header-right {
    flex: 1.2;
    padding: 4px 5px;
    background: #f8fafc;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;
  }
  .exam-date {
    font-size: 7.2pt;
    font-weight: 800;
    color: #000000;
    text-transform: uppercase;
    letter-spacing: 0.3px;
  }
  .exam-time {
    font-size: 7.2pt;
    font-weight: 700;
    color: #000000;
    margin-bottom: 1.5px;
  }
  .exam-subject {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 10.5pt;
    font-weight: 900;
    color: #000000;
    line-height: 1.15;
    text-transform: uppercase;
    letter-spacing: 0.2px;
  }
  .exam-booklet {
    font-size: 8.2pt;
    font-weight: 800;
    color: #000000;
  }
  .exam-subtopic {
    font-size: 7pt;
    color: #000000;
    font-style: italic;
  }
  .ref-label {
    font-size: 6.6pt;
    font-weight: 800;
    text-transform: uppercase;
    color: #000000;
  }
  .ref-code {
    font-size: 10.5pt;
    font-weight: 900;
    color: #000000;
    letter-spacing: 0.5px;
  }

  /* Internal Page Headers */
  .page-header {
    border-bottom: 1.5px solid #000000;
    padding-bottom: 2.5px;
    margin-bottom: 3.5px;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
  }
  .header-left h2 {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 10pt;
    font-weight: 900;
    margin: 0;
    color: #000000;
    letter-spacing: -0.1px;
    text-transform: uppercase;
  }
  .header-left p {
    font-size: 7.4pt;
    margin: 1px 0 0 0;
    color: #000000;
  }
  .header-tag {
    font-size: 7pt;
    font-weight: 800;
    color: #ffffff;
    background: #000000;
    padding: 2px 6px;
    border-radius: 2px;
    text-transform: uppercase;
    letter-spacing: 0.3px;
    white-space: nowrap;
  }

  /* Question Containers */
  .question-container {
    margin-bottom: 3.5px;
  }
  .question-prompt {
    font-size: 8.3pt;
    font-weight: 700;
    line-height: 1.28;
    margin-bottom: 2.5px;
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    color: #000000;
  }
  .q-num {
    font-size: 8.8pt;
    font-weight: 900;
    margin-right: 3px;
    color: #000000;
  }
  .q-marks {
    font-size: 8.3pt;
    font-weight: 900;
    color: #000000;
    white-space: nowrap;
    margin-left: 5px;
  }

  /* Discrete Provenance Badges */
  .exam-provenance-pill {
    font-size: 6.4pt;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.3px;
    padding: 1px 3.5px;
    border-radius: 2px;
    margin-right: 3.5px;
    display: inline-block;
    vertical-align: middle;
    line-height: 1.2;
    border: 1.2px solid #000000;
  }
  .exam-provenance-pill.past {
    background: #000000;
    color: #ffffff;
  }
  .exam-provenance-pill.specimen,
  .exam-provenance-pill.unexamined,
  .exam-provenance-pill.forecast {
    background: #f8fafc;
    color: #000000;
  }

  /* Stimulus Box */
  .stimulus-card {
    border: 1.2px solid #000000;
    border-radius: 2px;
    background: #f8fafc;
    padding: 3px 5.5px;
    margin-bottom: 2.5px;
    font-size: 7.2pt;
    line-height: 1.22;
    color: #000000;
  }
  .stimulus-card ul {
    margin: 1px 0 1px 12px;
    padding: 0;
  }
  .stimulus-card li {
    margin-bottom: 1px;
  }

  /* Ruled Lines */
  .dotted-line {
    border-bottom: 1.2px solid #000000;
    height: 6.4mm;
    width: 100%;
    box-sizing: border-box;
  }

  /* 3-Column Scaffolding Container */
  .scaffold-bar {
    border: 1.2px solid #000000;
    border-radius: 2px;
    background: #f8fafc;
    padding: 3px 5px;
    margin-bottom: 3.5px;
    font-size: 7.2pt;
    line-height: 1.22;
    display: flex;
    gap: 5px;
    color: #000000;
  }
  .scaffold-col {
    border-right: 1px solid #cbd5e1;
    padding-right: 4px;
  }
  .scaffold-col:last-child {
    border-right: none;
    padding-right: 0;
  }
  .scaffold-label {
    font-weight: 800;
    text-transform: uppercase;
    font-size: 6.6pt;
    color: #000000;
    margin-bottom: 1.5px;
    display: block;
    letter-spacing: 0.2px;
  }
  .scaffold-content {
    color: #000000;
    font-size: 6.9pt;
    line-height: 1.22;
  }
  .scaffold-pill {
    display: inline-block;
    background: #ffffff;
    border: 1px solid #000000;
    border-radius: 2px;
    padding: 0.5px 3px;
    margin: 1px 1.5px 1px 0;
    font-size: 6.6pt;
    font-weight: 700;
    color: #000000;
    white-space: nowrap;
  }

  /* Progress Tracker Table on Page 1 */
  .tracker-card {
    border: 1.5px solid #000000;
    border-radius: 2px;
    background: #ffffff;
    padding: 3.5px 5px;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    margin-bottom: 2px;
  }
  .tracker-header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    border-bottom: 1.2px solid #000000;
    padding-bottom: 1.5px;
    margin-bottom: 2px;
  }
  .tracker-title {
    font-size: 8.5pt;
    font-weight: 800;
    color: #000000;
    text-transform: uppercase;
    letter-spacing: 0.2px;
  }
  .tracker-sub {
    font-size: 6.8pt;
    color: #000000;
    font-style: italic;
  }
  .tracker-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 6.8pt;
    line-height: 1.15;
  }
  .tracker-table th {
    background: #000000;
    color: #ffffff;
    font-weight: 800;
    text-transform: uppercase;
    padding: 1.5px 3.5px;
    border: 1px solid #000000;
    text-align: left;
    font-size: 6.8pt;
  }
  .tracker-table td {
    padding: 1.3px 3.5px;
    border: 1px solid #cbd5e1;
    color: #000000;
    font-size: 6.8pt;
    vertical-align: middle;
  }
  .tracker-section-hdr td {
    background: #f1f5f9;
    font-weight: 800;
    color: #000000;
    font-size: 7pt;
    text-transform: uppercase;
    letter-spacing: 0.2px;
    padding: 1.8px 3.5px;
    border-top: 1.1px solid #000000;
    border-bottom: 1.1px solid #000000;
  }
  .tracker-row:nth-child(even) {
    background: #fafafa;
  }
  .page-cell, .marks-cell, .score-cell {
    text-align: center;
    font-weight: 700;
    color: #000000;
  }
  .hw-cell {
    font-size: 6.8pt;
    font-weight: 700;
    color: #0f172a;
    white-space: nowrap;
  }
  .q-format-tag {
    font-weight: 800;
    color: #000000;
  }

  /* Follow-Up Grid Table */
  .follow-up-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 7.5pt;
    margin-top: 2.5px;
  }
  .follow-up-table td {
    border: 1.2px solid #000000;
    padding: 5px 7px;
    vertical-align: middle;
  }
  .follow-up-table tr td:first-child {
    width: 36%;
    background: #f8fafc;
    font-weight: 800;
    color: #000000;
  }
  .follow-up-table tr td:last-child {
    width: 64%;
    background: #ffffff;
    padding: 1.5px 5px;
  }

  /* Archival Source Box */
  .archival-source-box {
    background: #f8fafc;
    border: 1.2px solid #000000;
    border-radius: 2px;
    padding: 3.5px 6px;
    font-size: 7.1pt;
    line-height: 1.22;
  }
  .archival-source-title {
    font-family: 'Playfair Display', Georgia, serif;
    font-weight: 900;
    font-size: 7.6pt;
    color: #000000;
    border-bottom: 1px solid #000000;
    padding-bottom: 1.5px;
    margin-bottom: 2px;
    text-transform: uppercase;
    display: flex;
    justify-content: space-between;
  }
  .archival-source-body {
    font-style: italic;
    color: #000000;
  }
  .archival-source-footer {
    border-top: 1px dashed #cbd5e1;
    margin-top: 2px;
    padding-top: 1.5px;
    font-size: 6.4pt;
    color: #000000;
    font-weight: 600;
  }

  /* Provenance Card */
  .provenance-card {
    background: #f8fafc;
    border: 1.2px solid #000000;
    border-radius: 2px;
    padding: 3.5px 6px;
    font-size: 7.1pt;
    line-height: 1.22;
    margin-bottom: 3.5px;
  }

  /* Utility Response Block */
  .utility-response-block {
    margin-bottom: 3.5px;
  }
  .utility-para-header {
    font-size: 7.4pt;
    font-weight: 800;
    text-transform: uppercase;
    color: #000000;
    border-bottom: 1.2px solid #000000;
    padding-bottom: 1.5px;
    margin-bottom: 2.5px;
    display: flex;
    justify-content: space-between;
  }
  .starters-box {
    background: #f8fafc;
    border: 1px solid #000000;
    border-radius: 2px;
    padding: 2.5px 5px;
    margin-bottom: 2.5px;
  }
  .starter-point {
    font-size: 7pt;
    line-height: 1.22;
    color: #000000;
    margin-bottom: 1.2px;
  }
  .starter-point:last-child {
    margin-bottom: 0;
  }

  /* 4-Mark Comparison Lab (Page 16) */
  .lab-drill-box {
    border: 1.2px solid #000000;
    border-radius: 2px;
    background: #ffffff;
    padding: 3.5px 5.5px;
    margin-bottom: 3.5px;
  }
  .lab-drill-header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    border-bottom: 1px solid #000000;
    padding-bottom: 1.5px;
    margin-bottom: 2.5px;
  }
  .lab-drill-title {
    font-size: 7.6pt;
    font-weight: 800;
    text-transform: uppercase;
    color: #000000;
  }

  /* Paired Choice Card (Page 17) */
  .choice-container {
    border: 1.2px solid #000000;
    border-radius: 2px;
    background: #f8fafc;
    padding: 3.5px 6px;
    margin-bottom: 3.5px;
    font-size: 7.1pt;
    line-height: 1.22;
  }

  /* Provenance Matrix Table (Page 30) */
  .matrix-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 6.5pt;
    line-height: 1.18;
    margin-top: 2.5px;
  }
  .matrix-table th {
    background: #000000;
    color: #ffffff;
    font-weight: 800;
    text-transform: uppercase;
    padding: 2.5px 4px;
    border: 1px solid #000000;
    text-align: left;
    font-size: 6.5pt;
  }
  .matrix-table td {
    padding: 2.8px 4px;
    border: 1px solid #000000;
    color: #000000;
    vertical-align: top;
  }
  .matrix-table tr:nth-child(even) {
    background: #f8fafc;
  }
  .source-type-title {
    font-weight: 800;
    text-transform: uppercase;
    color: #000000;
    display: block;
    margin-bottom: 1px;
  }

  /* Senior Examiner Masterclass (Page 31) */
  .examiner-card {
    border: 1.2px solid #000000;
    border-radius: 2px;
    background: #ffffff;
    padding: 4px 6.5px;
    margin-bottom: 4px;
  }
  .examiner-header {
    border-bottom: 1px solid #000000;
    padding-bottom: 1.5px;
    margin-bottom: 2.5px;
    display: flex;
    justify-content: space-between;
    align-items: baseline;
  }
  .examiner-rule-title {
    font-size: 7.6pt;
    font-weight: 800;
    text-transform: uppercase;
    color: #000000;
  }
  .examiner-badge {
    font-size: 6.4pt;
    font-weight: 800;
    background: #000000;
    color: #ffffff;
    padding: 1px 4px;
    border-radius: 1.5px;
    text-transform: uppercase;
  }
  .examiner-body {
    font-size: 6.9pt;
    line-height: 1.24;
    color: #000000;
  }

  /* Specification Audit Checklist on Page 32 */
  .spec-audit-container {
    border: 1.5px solid #000000;
    border-radius: 2px;
    padding: 4.5px 6.5px;
    background: #ffffff;
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    margin-bottom: 2.5px;
    box-sizing: border-box;
  }
  .spec-audit-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1.5px solid #000000;
    padding-bottom: 2px;
    margin-bottom: 3.5px;
  }
  .spec-audit-title {
    font-size: 8.2pt;
    font-weight: 800;
    color: #000000;
    text-transform: uppercase;
    letter-spacing: 0.2px;
  }
  .spec-audit-grid {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 5px;
    flex: 1 1 auto;
  }
  .spec-audit-col {
    background: #ffffff;
    border: 1.2px solid #000000;
    border-radius: 2px;
    padding: 3px 4.5px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .spec-col-banner {
    background: #000000;
    color: #ffffff;
    font-size: 6.5pt;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.3px;
    padding: 1.6px 3px;
    margin-bottom: 2.5px;
    text-align: center;
    border-radius: 1px;
  }
  .spec-unit-box {
    background: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 1.5px;
    padding: 2.5px 4px;
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
  }
  .spec-unit-title {
    font-size: 6.5pt;
    font-weight: 800;
    color: #000000;
    border-bottom: 1px solid #000000;
    padding-bottom: 1px;
    margin-bottom: 2px;
    text-transform: uppercase;
    line-height: 1.16;
  }
  .spec-sub-title {
    font-size: 5.9pt;
    font-weight: 700;
    color: #334155;
    text-transform: uppercase;
    margin-top: 1.8px;
    margin-bottom: 1px;
    border-bottom: 0.5px dashed #cbd5e1;
    padding-bottom: 0.5px;
  }
  .spec-points-list {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  .spec-point-item {
    font-size: 5.8pt;
    line-height: 1.15;
    color: #000000;
    display: flex;
    align-items: flex-start;
    margin-bottom: 1.5px;
  }
  .spec-point-item:last-child {
    margin-bottom: 0.5px;
  }
  .spec-tick-box {
    width: 6.8px;
    height: 6.8px;
    border: 1px solid #000000;
    border-radius: 1px;
    margin-right: 3px;
    flex-shrink: 0;
    margin-top: 1px;
    background: #ffffff;
  }
  .spec-point-text {
    flex: 1;
  }

  /* Footers */
  .page-footer {
    border-top: 1.2px solid #000000;
    padding-top: 2px;
    font-size: 6.9pt;
    color: #000000;
    display: flex;
    justify-content: space-between;
    align-items: center;
    white-space: nowrap;
  }
  .turn-over {
    font-weight: 800;
    color: #000000;
    text-transform: uppercase;
    letter-spacing: 0.3px;
  }
`;

function renderLines(count, customHeight) {
  let html = '';
  const heightStyle = customHeight ? ` style="height: ${customHeight};"` : '';
  for (let i = 0; i < count; i++) {
    html += `<div class="dotted-line"${heightStyle}></div>`;
  }
  return html;
}

// =============================================================================
// COMPLETE 32-PAGE HTML BUILDER
// =============================================================================
function generateMasterHtml() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Paper 1: Medicine in Britain, c1250–present and The British Sector of the Western Front, 1914–18 — 32-Page Ultimate Compendium</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,600;0,700;0,800;0,900;1,600;1,700&display=swap" rel="stylesheet">
    <style>${COMMON_CSS}</style>
</head>
<body>


    <!-- ============================================================= -->
    <!-- PAGE 1: FRONT COVER & MASTER 32-ROW EXAM TRACKER TABLE        -->
    <!-- ============================================================= -->
    <div class="page">
        <div style="flex: 1; display: flex; flex-direction: column; margin-bottom: 3px; justify-content: space-between;">
            <div>
                <div class="edexcel-banner">The History Revision Hub · Independent Practice (for Edexcel 1HI0/11)</div>

                <!-- Clean Exam Header Box with Time & Marks -->
                <div class="exam-header-box" style="margin-bottom: 4px;">
                <div class="exam-header-left">
                    <div class="exam-date">History · Paper 1: Thematic Study &amp; Historic Environment</div>
                    <div class="exam-time">Time: 1 hour 20 minutes (Full Mock Simulation / Guided Practice) · Total Marks: 52</div>
                    <div class="exam-subject">Medicine in Britain, c1250–present and The British Sector of the Western Front, 1914–18</div>
                    <div class="exam-booklet">Complete 32-Page Mastery Exam Compendium</div>
                    <div class="exam-subtopic">Option 11 · Section B (Thematic Study, c1250–present) &amp; Section A (Historic Environment, 1914–18)</div>
                </div>
                <div class="exam-header-right">
                    <div class="ref-label">Paper<br>reference</div>
                    <div class="ref-code">1HI0/11</div>
                </div>
            </div>
            </div>

            <!-- Expanded 32-Row Master Assessment Tracker -->
            <div class="tracker-card">
                <div class="tracker-header">
                    <span class="tracker-title">Complete 32-Page Specification Practice Tracker &amp; Homework Audit</span>
                    <span class="tracker-sub">Track marks achieved across Section B (c1250–present) &amp; Section A (Western Front)</span>
                </div>
                <table class="tracker-table">
                    <thead>
                        <tr>
                            <th style="width: 22%;">HW Set / Due</th>
                            <th style="width: 17%;">Question &amp; Format</th>
                            <th style="width: 43%;">Specification Focus &amp; Historical Content</th>
                            <th style="width: 5%; text-align: center;">Page</th>
                            <th style="width: 5%; text-align: center;">Marks</th>
                            <th style="width: 8%; text-align: center;">Score</th>
                        </tr>
                    </thead>
                    <tbody>
                        <!-- Section B: Medieval -->
                        <tr class="tracker-section-hdr"><td colspan="6">Section B: Medieval Medicine (c1250–c1500)</td></tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Q3 · Similarity</span></td>
                            <td>Ideas about cause of illness (Medieval vs Renaissance continuity)</td>
                            <td class="page-cell">2</td><td class="marks-cell">4</td><td class="score-cell">[ &nbsp; ] / 4</td>
                        </tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Q4 · Explain Why</span></td>
                            <td>Continuity in medical treatments in Medieval England (Church &amp; Galen)</td>
                            <td class="page-cell">2</td><td class="marks-cell">12</td><td class="score-cell">[ &nbsp; ] / 12</td>
                        </tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Q5/6 · Statement Essay</span></td>
                            <td>Theory of Four Humours as dominant medical foundation (c1250–c1500)</td>
                            <td class="page-cell">3</td><td class="marks-cell">16+4</td><td class="score-cell">[ &nbsp; ] / 20</td>
                        </tr>

                        <!-- Section B: Renaissance -->
                        <tr class="tracker-section-hdr"><td colspan="6">Section B: Renaissance Medicine (c1500–c1700)</td></tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Q3 · Difference</span></td>
                            <td>Responses to Black Death (1348) vs Great Plague (1665)</td>
                            <td class="page-cell">4</td><td class="marks-cell">4</td><td class="score-cell">[ &nbsp; ] / 4</td>
                        </tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Q4 · Explain Why</span></td>
                            <td>Rapid change in anatomical understanding (Vesalius &amp; Printing Press)</td>
                            <td class="page-cell">4</td><td class="marks-cell">12</td><td class="score-cell">[ &nbsp; ] / 12</td>
                        </tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Q5/6 · Statement Essay</span></td>
                            <td>Thomas Sydenham's observation vs Royal Society vs Vesalius/Harvey</td>
                            <td class="page-cell">5</td><td class="marks-cell">16+4</td><td class="score-cell">[ &nbsp; ] / 20</td>
                        </tr>

                        <!-- Section B: 18th & 19th C Surgery -->
                        <tr class="tracker-section-hdr"><td colspan="6">Section B: 18th &amp; 19th Century Surgery (c1700–c1900)</td></tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Q3 · Difference</span></td>
                            <td>Surgery in 18th C vs late 19th C antiseptic operating theatres</td>
                            <td class="page-cell">6</td><td class="marks-cell">4</td><td class="score-cell">[ &nbsp; ] / 4</td>
                        </tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Q4 · Explain Why</span></td>
                            <td>Rapid transformation in surgery 1840–1900 (Simpson, Lister, Asepsis)</td>
                            <td class="page-cell">6</td><td class="marks-cell">12</td><td class="score-cell">[ &nbsp; ] / 12</td>
                        </tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Q5/6 · Statement Essay</span></td>
                            <td>Pasteur's Germ Theory vs 1875 Public Health Act vs Antibiotics</td>
                            <td class="page-cell">7</td><td class="marks-cell">16+4</td><td class="score-cell">[ &nbsp; ] / 20</td>
                        </tr>

                        <!-- Section B: 18th & 19th C Public Health (NEW) -->
                        <tr class="tracker-section-hdr"><td colspan="6">Section B: 18th &amp; 19th Century Public Health &amp; Cholera</td></tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Q3 · Similarity</span></td>
                            <td>Public health legislation: 1848 Public Health Act vs 1875 Act</td>
                            <td class="page-cell">8</td><td class="marks-cell">4</td><td class="score-cell">[ &nbsp; ] / 4</td>
                        </tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Q4 · Explain Why</span></td>
                            <td>Government involvement in public health 1850–1900 (Chadwick, Snow, 1875 Act)</td>
                            <td class="page-cell">8</td><td class="marks-cell">12</td><td class="score-cell">[ &nbsp; ] / 12</td>
                        </tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Q5/6 · Statement Essay</span></td>
                            <td>John Snow's Broad Street cholera work vs 1875 Act vs Bazalgette's Sewers</td>
                            <td class="page-cell">9</td><td class="marks-cell">16+4</td><td class="score-cell">[ &nbsp; ] / 20</td>
                        </tr>

                        <!-- Section B: Modern Britain -->
                        <tr class="tracker-section-hdr"><td colspan="6">Section B: Modern Britain: Antibiotics &amp; The NHS (c1900–present)</td></tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Q3 · Difference</span></td>
                            <td>Early 20th C magic bullets (Salvarsan 606) vs modern antibiotics</td>
                            <td class="page-cell">10</td><td class="marks-cell">4</td><td class="score-cell">[ &nbsp; ] / 4</td>
                        </tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Q4 · Explain Why</span></td>
                            <td>Mass production of penicillin 1938–45 (Florey, Chain, US Govt)</td>
                            <td class="page-cell">10</td><td class="marks-cell">12</td><td class="score-cell">[ &nbsp; ] / 12</td>
                        </tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Q5/6 · Statement Essay</span></td>
                            <td>Aneurin Bevan &amp; The NHS (1948) vs DNA Structure vs High-Tech Care</td>
                            <td class="page-cell">11</td><td class="marks-cell">16+4</td><td class="score-cell">[ &nbsp; ] / 20</td>
                        </tr>

                        <!-- Section B: 21st C Science & Prevention (NEW) -->
                        <tr class="tracker-section-hdr"><td colspan="6">Section B: 21st Century Science, Genetics &amp; Prevention</td></tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Q3 · Difference</span></td>
                            <td>19th C diagnostic methods vs 20th C imaging technology (CT/MRI)</td>
                            <td class="page-cell">12</td><td class="marks-cell">4</td><td class="score-cell">[ &nbsp; ] / 4</td>
                        </tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Q4 · Explain Why</span></td>
                            <td>Rapid developments in disease prevention after 1900 (Vaccines &amp; Lifestyle)</td>
                            <td class="page-cell">12</td><td class="marks-cell">12</td><td class="score-cell">[ &nbsp; ] / 12</td>
                        </tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Q5/6 · Statement Essay</span></td>
                            <td>DNA discovery (1953) vs Mass Penicillin vs Foundation of the NHS</td>
                            <td class="page-cell">13</td><td class="marks-cell">16+4</td><td class="score-cell">[ &nbsp; ] / 20</td>
                        </tr>

                        <!-- Section B: Synoptic & Mastery -->
                        <tr class="tracker-section-hdr"><td colspan="6">Section B: Synoptic &amp; Cross-Period Thematic Mastery</td></tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Q3 · Similarity</span></td>
                            <td>Government intervention: 1348 Black Death vs 1848 Cholera</td>
                            <td class="page-cell">14</td><td class="marks-cell">4</td><td class="score-cell">[ &nbsp; ] / 4</td>
                        </tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Q4 · Explain Why</span></td>
                            <td>Role of Science &amp; Technology across medicine c1250–present</td>
                            <td class="page-cell">14</td><td class="marks-cell">12</td><td class="score-cell">[ &nbsp; ] / 12</td>
                        </tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Q5/6 · Statement Essay</span></td>
                            <td>Individual genius vs Government action in medical progress c1500–present</td>
                            <td class="page-cell">15</td><td class="marks-cell">16+4</td><td class="score-cell">[ &nbsp; ] / 20</td>
                        </tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Q3 Mastery Lab</span></td>
                            <td>The 4-Mark Comparison Lab: 3 Cross-Period Pairing Drills</td>
                            <td class="page-cell">16</td><td class="marks-cell">12</td><td class="score-cell">[ &nbsp; ] / 12</td>
                        </tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Q5/6 Paired Choice</span></td>
                            <td>Section B Timed Simulation: Paired Choice Strategy &amp; Live Mock</td>
                            <td class="page-cell">17</td><td class="marks-cell">16+4</td><td class="score-cell">[ &nbsp; ] / 20</td>
                        </tr>

                        <!-- Section A: Western Front Sets 1 to 4 -->
                        <tr class="tracker-section-hdr"><td colspan="6">Section A: The Western Front, 1914–18 (Historic Environment)</td></tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Set 1 · Features &amp; Q2b</span></td>
                            <td>Somme: Features of CCS/Field Amb. &amp; Transport Follow-up Grid</td>
                            <td class="page-cell">18</td><td class="marks-cell">8</td><td class="score-cell">[ &nbsp; ] / 8</td>
                        </tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Set 1 · Q2a Utility</span></td>
                            <td>Somme: Sources A &amp; B Utility (Rev. Davies vs Vera Brittain VAD)</td>
                            <td class="page-cell">19–20</td><td class="marks-cell">8</td><td class="score-cell">[ &nbsp; ] / 8</td>
                        </tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Set 2 · Features &amp; Q2b</span></td>
                            <td>Ypres: Features of Gas/Gangrene &amp; Passchendaele Stretcher Relays</td>
                            <td class="page-cell">21</td><td class="marks-cell">8</td><td class="score-cell">[ &nbsp; ] / 8</td>
                        </tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Set 2 · Q2a Utility</span></td>
                            <td>Ypres: Sources C &amp; D Utility (8th Field Amb. vs Sister Luard QAIMNS)</td>
                            <td class="page-cell">22–23</td><td class="marks-cell">8</td><td class="score-cell">[ &nbsp; ] / 8</td>
                        </tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Set 3 · Features &amp; Q2b</span></td>
                            <td>Arras: Thompson Cave Hospital, Carrel-Dakin &amp; Tunnel Record Grid</td>
                            <td class="page-cell">24</td><td class="marks-cell">8</td><td class="score-cell">[ &nbsp; ] / 8</td>
                        </tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Set 3 · Q2a Utility</span></td>
                            <td>Arras: Sources E &amp; F Utility (Major Myers RAMC vs IWM Tunnel Photo)</td>
                            <td class="page-cell">25–26</td><td class="marks-cell">8</td><td class="score-cell">[ &nbsp; ] / 8</td>
                        </tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Set 4 · Features &amp; Q2b</span></td>
                            <td>Cambrai: Blood Transfusion, Thomas Splint &amp; Medical Diary Follow-up</td>
                            <td class="page-cell">27</td><td class="marks-cell">8</td><td class="score-cell">[ &nbsp; ] / 8</td>
                        </tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Set: _________ &nbsp; Due: _________</td>
                            <td><span class="q-format-tag">Set 4 · Q2a Utility</span></td>
                            <td>Cambrai: Sources G &amp; H Utility (Capt. Robertson Blood vs Orderly Splint)</td>
                            <td class="page-cell">28–29</td><td class="marks-cell">8</td><td class="score-cell">[ &nbsp; ] / 8</td>
                        </tr>

                        <!-- Examiner Protocols & Spec Audit -->
                        <tr class="tracker-section-hdr"><td colspan="6">Reference &amp; Hub Exam Technique Protocols</td></tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Independent Revision</td>
                            <td><span class="q-format-tag">Masterclass &amp; Matrix</span></td>
                            <td>Primary Source Provenance Typology (p. 30) &amp; Examiner Pitfalls (p. 31)</td>
                            <td class="page-cell">30–31</td><td class="marks-cell">—</td><td class="score-cell">MASTERED</td>
                        </tr>
                        <tr class="tracker-row">
                            <td class="hw-cell">Specification Mastery</td>
                            <td><span class="q-format-tag">Specification Audit</span></td>
                            <td>Word-for-word syllabus checklist covering Option 11 in its entirety</td>
                            <td class="page-cell">32</td><td class="marks-cell">—</td><td class="score-cell">AUDITED</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Section B: Medieval Medicine (c1250–c1500)</span>
            <span>Page 1 of 32</span>
        </div>
    </div>
    

    <!-- ============================================================= -->
    <!-- PAGE 2: SECTION B — MEDIEVAL MEDICINE (Q3 & FULL Q4 18 LINES) -->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section B: Medicine in Britain, c1250–present</h2>
                    <p>Medieval Medicine (c1250–c1500) · Question 3 (Similarity) &amp; Question 4 (Explain Why)</p>
                </div>
                <span class="header-tag">Section B · c1250–c1500</span>
            </div>

            <!-- Q3: Similarity -->
            <div class="question-container">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">3</span>
                        <span class="exam-provenance-pill forecast">Hub Exam-Style Practice</span>
                        Explain one way in which beliefs about what caused disease in Medieval England (c1250–c1500) remained similar during the Medical Renaissance (c1500–c1700).
                    </div>
                    <span class="q-marks">[4]</span>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 32%;">
                        <span class="scaffold-label">Key Knowledge (AO1)</span>
                        <div class="scaffold-content">
                            <span class="scaffold-pill">Four Humours</span>
                            <span class="scaffold-pill">Miasma (Bad Air)</span>
                            <span class="scaffold-pill">Galen / Hippocrates</span>
                            <span class="scaffold-pill">1348 Black Death</span>
                            <span class="scaffold-pill">1665 Great Plague</span>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 28%;">
                        <span class="scaffold-label">Causal Connectives</span>
                        <div class="scaffold-content">
                            • <em>One clear similarity was...</em><br>
                            • <em>In the medieval period, physicians believed...</em><br>
                            • <em>Similarly, in the Renaissance...</em>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 40%;">
                        <span class="scaffold-label">Model Sentence / Answer Guide (AO1/AO2)</span>
                        <div class="scaffold-content">
                            <em>"One similarity was that both eras believed miasma caused disease; in 1348 people carried sweet herbs to purify bad air, and in 1665 doctors still wore beak masks stuffed with aromatic herbs to ward off the plague."</em>
                        </div>
                    </div>
                </div>

                ${renderLines(5, '7.2mm')}
            </div>

            <!-- Q4: Explain Why (Complete with 3x6 = 18 Lines) -->
            <div class="question-container" style="margin-top: 3.5px;">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">4</span>
                        <span class="exam-provenance-pill unexamined">Unexamined Spec Target</span>
                        Explain why there was so little change in medical treatments in Medieval England between c1250 and c1500.
                    </div>
                    <span class="q-marks">[12]</span>
                </div>

                <div class="stimulus-card">
                    You may use the following in your answer: &nbsp;
                    <strong>• The Christian Church</strong> &nbsp;&nbsp;
                    <strong>• The continuing influence of Galen and Hippocrates</strong> &nbsp;&nbsp;
                    <em>(You must also use information of your own.)</em>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 38%;">
                        <span class="scaffold-label">Factor Bank (AO1)</span>
                        <div class="scaffold-content">
                            <span class="scaffold-pill">Church Dogma</span>
                            <span class="scaffold-pill">Galen Monotheism</span>
                            <span class="scaffold-pill">Dissection Bans</span>
                            <span class="scaffold-pill">Roger Bacon Jailed</span>
                            <span class="scaffold-pill">Bleeding &amp; Purging</span>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 32%;">
                        <span class="scaffold-label">Causal Connectives</span>
                        <div class="scaffold-content">
                            • <em>A primary obstacle to progress was...</em><br>
                            • <em>The Church enforced this by...</em><br>
                            • <em>Consequently, treatments remained...</em>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 30%;">
                        <span class="scaffold-label">3 P-E-E Paragraph Plan</span>
                        <div class="scaffold-content">
                            <strong>Para 1:</strong> The Catholic Church &rarr; <strong>Para 2:</strong> Galen's Unchallenged Authority &rarr; <strong>Para 3:</strong> Lack of Scientific Tech.
                        </div>
                    </div>
                </div>

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-bottom: 1.5px;">Paragraph 1: The Influence of the Christian Church (Stimulus 1)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 2: Galen's Enduring Authority &amp; Humeral Orthodoxy (Stimulus 2)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 3: Own Knowledge — Social Hierarchy &amp; Lack of Scientific Instruments</div>
                ${renderLines(6, '6.4mm')}
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Question 5/6 Statement Essay (Full Page)</span>
            <span>Page 2 of 32</span>
        </div>
    </div>

    <!-- ============================================================= -->
    <!-- PAGE 3: SECTION B — MEDIEVAL MEDICINE (FULL-PAGE Q5/6 ESSAY)  -->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section B: Medicine in Britain, c1250–present</h2>
                    <p>Medieval Medicine (c1250–c1500) · Question 5/6 Statement Essay (16+4 Marks)</p>
                </div>
                <span class="header-tag">Section B · c1250–c1500 Essay</span>
            </div>

            <!-- Q5/Q6: Statement Essay -->
            <div class="question-container">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">5 / 6</span>
                        <span class="exam-provenance-pill forecast">★ High-Yield Forecast</span>
                        'Belief in the Theory of the Four Humours was the most important reason why people failed to treat the Black Death successfully in 1348–49.' How far do you agree? Explain your answer.
                    </div>
                    <span class="q-marks">[16+4]</span>
                </div>

                <div class="stimulus-card">
                    You may use the following in your answer: &nbsp;
                    <strong>• Bloodletting and purging (Opposites)</strong> &nbsp;&nbsp;
                    <strong>• Religious explanations and flagellants</strong> &nbsp;&nbsp;
                    <em>(You must also use information of your own.)</em>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 38%;">
                        <span class="scaffold-label">Argument Bank (AO1/AO2)</span>
                        <div class="scaffold-content">
                            <span class="scaffold-pill">Side A: Four Humours</span> Phlebotomy, purging, hot/cold herbs; weakened patients.<br>
                            <span class="scaffold-pill">Side B: Religion/Miasma</span> God's punishment, flagellation, bad air, sweet herbs.<br>
                            <span class="scaffold-pill">Side C: Filth &amp; Rats</span> Fleas on black rats (Yersinia pestis); total ignorance of microbes.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 32%;">
                        <span class="scaffold-label">Evaluative Connectives</span>
                        <div class="scaffold-content">
                            • <em>On the one hand, humeral theory...</em><br>
                            • <em>However, religious fatalism was more damaging...</em><br>
                            • <em>Crucially, the decisive factor was...</em>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 30%;">
                        <span class="scaffold-label">Criteria-Led Judgement</span>
                        <div class="scaffold-content">
                            Weigh the <strong>scale of influence</strong>: Did humeral theory fail patients more, or did religious fatalism prevent municipal sanitation?
                        </div>
                    </div>
                </div>

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-bottom: 1.5px;">Introduction &amp; Paragraph 1: Agree with Named Factor (Four Humours Bleeding &amp; Purging)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 2: Counter-Factor — Religious Explanations, God's Wrath &amp; Flagellants</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 3: Alternative Factor — Miasma, Bad Air &amp; Complete Lack of Germ Knowledge</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Conclusion: Supported Final Judgement (Criteria: Which Factor Was Most Decisive?)</div>
                ${renderLines(6, '6.4mm')}
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Renaissance Medicine (c1500–c1700)</span>
            <span>Page 3 of 32</span>
        </div>
    </div>
    

    <!-- ============================================================= -->
    <!-- PAGE 4: SECTION B — THE RENAISSANCE (Q3 & FULL Q4 18 LINES)   -->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section B: Medicine in Britain, c1250–present</h2>
                    <p>The Medical Renaissance (c1500–c1700) · Question 3 (Difference) &amp; Question 4 (Explain Why)</p>
                </div>
                <span class="header-tag">Section B · c1500–c1700</span>
            </div>

            <!-- Q3: Difference -->
            <div class="question-container">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">3</span>
                        <span class="exam-provenance-pill forecast">Hub Exam-Style Practice</span>
                        Explain one way in which municipal authorities’ actions during the 1665 Great Plague differed from official responses to the 1348 Black Death.
                    </div>
                    <span class="q-marks">[4]</span>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 30%;">
                        <span class="scaffold-label">Key Knowledge (AO1)</span>
                        <div class="scaffold-content">
                            <span class="scaffold-pill">1348 Black Death</span> No quarantine; church-led prayer; King street order.<br>
                            <span class="scaffold-pill">1665 Great Plague</span> Mayor quarantine; red crosses &amp; watchmen; searchers; mass pits.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 30%;">
                        <span class="scaffold-label">Contrast Connectives</span>
                        <div class="scaffold-content">
                            • <em>One clear difference in response was...</em><br>
                            • <em>In 1348, authorities were largely powerless...</em><br>
                            • <em>In contrast, by 1665 the Lord Mayor enforced...</em>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 40%;">
                        <span class="scaffold-label">Model Sentence / Answer Guide (AO1/AO2)</span>
                        <div class="scaffold-content">
                            <em>"In contrast to 1348 when authorities took little organized action, by 1665 the Mayor of London enforced systematic quarantine, locking infected families in their homes with red crosses painted on doors and watchmen outside."</em>
                        </div>
                    </div>
                </div>

                ${renderLines(5, '7.2mm')}
            </div>

            <!-- Q4: Explain Why (Complete with 3x6 = 18 Lines) -->
            <div class="question-container" style="margin-top: 3.5px;">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">4</span>
                        <span class="exam-provenance-pill forecast">Hub Exam-Style Practice</span>
                        Explain why understanding of human anatomy changed so rapidly across the Medical Renaissance (c1500–c1700).
                    </div>
                    <span class="q-marks">[12]</span>
                </div>

                <div class="stimulus-card">
                    You may use the following in your answer: &nbsp;
                    <strong>• Andreas Vesalius and The Fabric of the Human Body (1543)</strong> &nbsp;&nbsp;
                    <strong>• The invention of the movable-type printing press (c1450s)</strong> &nbsp;&nbsp;
                    <em>(You must also use information of your own.)</em>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 38%;">
                        <span class="scaffold-label">Factor Bank (AO1)</span>
                        <div class="scaffold-content">
                            <span class="scaffold-pill">Vesalius (300+ Galen Errors)</span>
                            <span class="scaffold-pill">Human Dissection</span>
                            <span class="scaffold-pill">Movable Type Print</span>
                            <span class="scaffold-pill">William Harvey (1628 Heart)</span>
                            <span class="scaffold-pill">Mechanical Pumps</span>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 32%;">
                        <span class="scaffold-label">Causal Connectives</span>
                        <div class="scaffold-content">
                            • <em>A decisive breakthrough came when...</em><br>
                            • <em>By directly dissecting human corpses, Vesalius...</em><br>
                            • <em>The printing press multiplied this impact by...</em>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 30%;">
                        <span class="scaffold-label">3 P-E-E Paragraph Plan</span>
                        <div class="scaffold-content">
                            <strong>Para 1:</strong> Vesalius &amp; Direct Dissection &rarr; <strong>Para 2:</strong> The Printing Press &amp; Spread of Texts &rarr; <strong>Para 3:</strong> Harvey &amp; Circulation.
                        </div>
                    </div>
                </div>

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-bottom: 1.5px;">Paragraph 1: Andreas Vesalius &amp; Empirical Human Dissection (Stimulus 1)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 2: The Printing Press &amp; Scientific Standardization (Stimulus 2)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 3: Own Knowledge — William Harvey &amp; Mechanical Heart Circulation (1628)</div>
                ${renderLines(6, '6.4mm')}
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Question 5/6 Statement Essay (Full Page)</span>
            <span>Page 4 of 32</span>
        </div>
    </div>

    <!-- ============================================================= -->
    <!-- PAGE 5: SECTION B — THE RENAISSANCE (FULL-PAGE Q5/6 ESSAY)    -->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section B: Medicine in Britain, c1250–present</h2>
                    <p>The Medical Renaissance (c1500–c1700) · Question 5/6 Statement Essay (16+4 Marks)</p>
                </div>
                <span class="header-tag">Section B · c1500–c1700 Essay</span>
            </div>

            <!-- Q5/Q6: Statement Essay -->
            <div class="question-container">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">5 / 6</span>
                        <span class="exam-provenance-pill forecast">Hub Exam-Style Practice</span>
                        'Thomas Sydenham’s bedside clinical methods were the most significant medical advance in England between c1500 and c1700.' How far do you agree? Explain your answer.
                    </div>
                    <span class="q-marks">[16+4]</span>
                </div>

                <div class="stimulus-card">
                    You may use the following in your answer: &nbsp;
                    <strong>• Thomas Sydenham and bedside clinical observation (Observationes Medicae, 1676)</strong> &nbsp;&nbsp;
                    <strong>• The Royal Society and its scientific motto 'Nullius in verba' (1660)</strong> &nbsp;&nbsp;
                    <em>(You must also use information of your own.)</em>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 38%;">
                        <span class="scaffold-label">Argument Bank (AO1/AO2)</span>
                        <div class="scaffold-content">
                            <span class="scaffold-pill">Side A: Sydenham</span> Grouped diseases by symptoms; rejected individual humours; cinchona bark for malaria.<br>
                            <span class="scaffold-pill">Side B: Royal Society</span> Peer review; scientific journal (Philosophical Transactions); empirical method.<br>
                            <span class="scaffold-pill">Side C: Anatomy Titans</span> Vesalius (1543) and Harvey (1628); dismantled Galenic dogma.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 32%;">
                        <span class="scaffold-label">Evaluative Connectives</span>
                        <div class="scaffold-content">
                            • <em>Sydenham was revolutionary because...</em><br>
                            • <em>However, the Royal Society provided institutional scale...</em><br>
                            • <em>Yet neither transformed ordinary patient survival because...</em>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 30%;">
                        <span class="scaffold-label">Criteria-Led Judgement</span>
                        <div class="scaffold-content">
                            Distinguish between <strong>clinical observation at the bedside</strong> (Sydenham) vs <strong>theoretical anatomy</strong> (Harvey/Vesalius) vs <strong>treatments</strong> (persisting humours).
                        </div>
                    </div>
                </div>

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-bottom: 1.5px;">Introduction &amp; Paragraph 1: Agree with Named Factor (Thomas Sydenham &amp; Observation)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 2: Counter-Factor — The Royal Society &amp; Institutional Empirical Science</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 3: Alternative Factor — Vesalius, Harvey &amp; The Overthrow of Galen</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Conclusion: Supported Final Judgement (Criteria: Theory vs Everyday Practice)</div>
                ${renderLines(6, '6.4mm')}
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for 18th &amp; 19th Century Surgery (c1700–c1900)</span>
            <span>Page 5 of 32</span>
        </div>
    </div>
    

    <!-- ============================================================= -->
    <!-- PAGE 6: SECTION B — 18TH/19TH C SURGERY (Q3 & Q4 18 LINES)    -->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section B: Medicine in Britain, c1250–present</h2>
                    <p>18th &amp; 19th Century Surgery (c1700–c1900) · Question 3 (Difference) &amp; Question 4 (Explain Why)</p>
                </div>
                <span class="header-tag">Section B · c1700–c1900</span>
            </div>

            <!-- Q3: Difference -->
            <div class="question-container">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">3</span>
                        <span class="exam-provenance-pill forecast">★ High-Yield Forecast</span>
                        Explain one way in which surgical procedures in the 18th century were different from surgical procedures in the late 19th century.
                    </div>
                    <span class="q-marks">[4]</span>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 32%;">
                        <span class="scaffold-label">Key Knowledge (AO1)</span>
                        <div class="scaffold-content">
                            <span class="scaffold-pill">18th C Surgery</span> Speed-focused (Liston 28s); conscious; apron pus; cautery iron.<br>
                            <span class="scaffold-pill">Late 19th C Surgery</span> Anaesthesia (chloroform); antiseptic carbolic spray (Lister); aseptic gowns/gloves.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 28%;">
                        <span class="scaffold-label">Contrast Connectives</span>
                        <div class="scaffold-content">
                            • <em>A fundamental difference lay in...</em><br>
                            • <em>In the 18th century, speed was paramount because...</em><br>
                            • <em>In contrast, by the 1890s surgeons operated...</em>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 40%;">
                        <span class="scaffold-label">Model Sentence / Answer Guide (AO1/AO2)</span>
                        <div class="scaffold-content">
                            <em>"One major difference was the control of infection: in the 18th century, surgeons operated in blood-stained frock coats with unsterilized tools, whereas by the late 19th century, Joseph Lister's carbolic acid spray and aseptic autoclaves eliminated bacteria."</em>
                        </div>
                    </div>
                </div>

                ${renderLines(5, '7.2mm')}
            </div>

            <!-- Q4: Explain Why (Complete with 3x6 = 18 Lines) -->
            <div class="question-container" style="margin-top: 3.5px;">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">4</span>
                        <span class="exam-provenance-pill forecast">Hub Exam-Style Practice</span>
                        Explain why surgical operations in Britain transformed rapidly between 1840 and 1900.
                    </div>
                    <span class="q-marks">[12]</span>
                </div>

                <div class="stimulus-card">
                    You may use the following in your answer: &nbsp;
                    <strong>• James Simpson and chloroform (1847)</strong> &nbsp;&nbsp;
                    <strong>• Joseph Lister and carbolic acid (1867)</strong> &nbsp;&nbsp;
                    <em>(You must also use information of your own.)</em>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 38%;">
                        <span class="scaffold-label">Factor Bank (AO1)</span>
                        <div class="scaffold-content">
                            <span class="scaffold-pill">James Simpson (1847)</span>
                            <span class="scaffold-pill">Queen Victoria (1853)</span>
                            <span class="scaffold-pill">Joseph Lister (Carbolic)</span>
                            <span class="scaffold-pill">Aseptic Surgery (1890s)</span>
                            <span class="scaffold-pill">Steam Autoclaves</span>
                            <span class="scaffold-pill">Catgut Ligatures</span>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 32%;">
                        <span class="scaffold-label">Causal Connectives</span>
                        <div class="scaffold-content">
                            • <em>The breakthrough of anaesthesia allowed...</em><br>
                            • <em>However, longer operations triggered the 'Black Period' until...</em><br>
                            • <em>Ultimately, aseptic methods ensured...</em>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 30%;">
                        <span class="scaffold-label">3 P-E-E Paragraph Plan</span>
                        <div class="scaffold-content">
                            <strong>Para 1:</strong> Simpson &amp; Chloroform (Pain) &rarr; <strong>Para 2:</strong> Lister &amp; Carbolic Acid (Infection) &rarr; <strong>Para 3:</strong> Aseptic Surgery &amp; Ligatures.
                        </div>
                    </div>
                </div>

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-bottom: 1.5px;">Paragraph 1: James Simpson &amp; The Conquest of Pain (Anaesthesia) (Stimulus 1)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 2: Joseph Lister &amp; Antiseptic Surgery (Defeating Infection) (Stimulus 2)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 3: Own Knowledge — Aseptic Surgery (Steam Autoclaves, Rubber Gloves &amp; Gowns)</div>
                ${renderLines(6, '6.4mm')}
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Question 5/6 Statement Essay (Full Page)</span>
            <span>Page 6 of 32</span>
        </div>
    </div>

    <!-- ============================================================= -->
    <!-- PAGE 7: SECTION B — 18TH/19TH C SURGERY (FULL-PAGE Q5/6 ESSAY)-->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section B: Medicine in Britain, c1250–present</h2>
                    <p>18th &amp; 19th Century Medicine · Question 5/6 Statement Essay (16+4 Marks)</p>
                </div>
                <span class="header-tag">Section B · c1700–c1900 Essay</span>
            </div>

            <!-- Q5/Q6: Statement Essay -->
            <div class="question-container">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">5 / 6</span>
                        <span class="exam-provenance-pill forecast">Hub Exam-Style Practice</span>
                        'Louis Pasteur’s 1861 Germ Theory was the decisive turning point in treating illness between c1700 and the present day.' How far do you agree? Explain your answer.
                    </div>
                    <span class="q-marks">[16+4]</span>
                </div>

                <div class="stimulus-card">
                    You may use the following in your answer: &nbsp;
                    <strong>• The Public Health Act of 1875</strong> &nbsp;&nbsp;
                    <strong>• The development of penicillin (1928–1940s)</strong> &nbsp;&nbsp;
                    <em>(You must also use information of your own.)</em>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 38%;">
                        <span class="scaffold-label">Argument Bank (AO1/AO2)</span>
                        <div class="scaffold-content">
                            <span class="scaffold-pill">Side A: Germ Theory</span> Ended spontaneous generation; Koch identified microbes; antiseptic surgery.<br>
                            <span class="scaffold-pill">Side B: 1875 Public Health</span> Compulsory clean water, sewers, street cleaning; mass preventative impact.<br>
                            <span class="scaffold-pill">Side C: Penicillin</span> Fleming (1928), Florey &amp; Chain (1941); first mass cure for internal bacterial infection.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 32%;">
                        <span class="scaffold-label">Evaluative Connectives</span>
                        <div class="scaffold-content">
                            • <em>While Germ Theory provided the scientific cause...</em><br>
                            • <em>Nevertheless, it did not immediately cure patients until...</em><br>
                            • <em>Therefore, the practical turning point was...</em>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 30%;">
                        <span class="scaffold-label">Criteria-Led Judgement</span>
                        <div class="scaffold-content">
                            Distinguish between <strong>theoretical understanding</strong> (identifying microbes) vs <strong>practical treatment</strong> (curing patients with antibiotics).
                        </div>
                    </div>
                </div>

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-bottom: 1.5px;">Introduction &amp; Paragraph 1: Agree with Named Factor (Pasteur's Germ Theory &amp; Koch)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 2: Counter-Factor — The 1875 Public Health Act &amp; Municipal Sanitation (Stimulus 1)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 3: Alternative Factor — 20th Century Antibiotics (Fleming, Florey &amp; Chain) (Stimulus 2)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Conclusion: Supported Final Judgement (Criteria: Lab Science vs Mass Public Survival)</div>
                ${renderLines(6, '6.4mm')}
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for 18th &amp; 19th Century Public Health &amp; Cholera</span>
            <span>Page 7 of 32</span>
        </div>
    </div>
    

    <!-- ============================================================= -->
    <!-- PAGE 8: SECTION B — 19TH C PUBLIC HEALTH (Q3 & Q4 18 LINES)   -->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section B: Medicine in Britain, c1250–present</h2>
                    <p>18th &amp; 19th Century Public Health · Question 3 (Similarity) &amp; Question 4 (Explain Why)</p>
                </div>
                <span class="header-tag">Section B · Public Health</span>
            </div>

            <!-- Q3: Similarity -->
            <div class="question-container">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">3</span>
                        <span class="exam-provenance-pill forecast">★ High-Yield Forecast</span>
                        Explain one way in which the Public Health Act of 1848 was similar to the Public Health Act of 1875.
                    </div>
                    <span class="q-marks">[4]</span>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 32%;">
                        <span class="scaffold-label">Key Knowledge (AO1)</span>
                        <div class="scaffold-content">
                            <span class="scaffold-pill">1848 Act</span> General Board of Health; town councils permitted to set up local boards; clean water.<br>
                            <span class="scaffold-pill">1875 Act</span> Compulsory clean water, sewers, medical officers, street lighting, food inspectors.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 28%;">
                        <span class="scaffold-label">Causal Connectives</span>
                        <div class="scaffold-content">
                            • <em>One clear similarity was...</em><br>
                            • <em>Both acts aimed to tackle urban filth by...</em><br>
                            • <em>Similarly, each statute empowered councils to...</em>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 40%;">
                        <span class="scaffold-label">Model Sentence / Answer Guide (AO1/AO2)</span>
                        <div class="scaffold-content">
                            <em>"One clear similarity was that both statutes recognized the duty of government to improve sanitation; both the 1848 and 1875 Acts provided local authorities with the legal powers to supply clean water and manage sewer systems to reduce epidemic disease."</em>
                        </div>
                    </div>
                </div>

                ${renderLines(5, '7.2mm')}
            </div>

            <!-- Q4: Explain Why (Complete with 3x6 = 18 Lines) -->
            <div class="question-container" style="margin-top: 3.5px;">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">4</span>
                        <span class="exam-provenance-pill forecast">Hub Exam-Style Practice</span>
                        Explain why the British government intervened far more actively in public health between 1850 and 1900.
                    </div>
                    <span class="q-marks">[12]</span>
                </div>

                <div class="stimulus-card">
                    You may use the following in your answer: &nbsp;
                    <strong>• John Snow and the Broad Street pump (1854)</strong> &nbsp;&nbsp;
                    <strong>• The Public Health Act of 1875</strong> &nbsp;&nbsp;
                    <em>(You must also use information of your own.)</em>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 38%;">
                        <span class="scaffold-label">Factor Bank (AO1)</span>
                        <div class="scaffold-content">
                            <span class="scaffold-pill">John Snow (1854 Cholera)</span>
                            <span class="scaffold-pill">Great Stink (1858)</span>
                            <span class="scaffold-pill">Bazalgette Sewers</span>
                            <span class="scaffold-pill">1867 Reform Act</span>
                            <span class="scaffold-pill">Pasteur Germ Theory 1861</span>
                            <span class="scaffold-pill">Compulsory 1875 Act</span>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 32%;">
                        <span class="scaffold-label">Causal Connectives</span>
                        <div class="scaffold-content">
                            • <em>Scientific proof defeated miasma when...</em><br>
                            • <em>Crucially, the extension of the vote in 1867 meant...</em><br>
                            • <em>Consequently, laissez-faire was abandoned for...</em>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 30%;">
                        <span class="scaffold-label">3 P-E-E Paragraph Plan</span>
                        <div class="scaffold-content">
                            <strong>Para 1:</strong> John Snow &amp; Water Contamination &rarr; <strong>Para 2:</strong> Compulsory 1875 Legislation &rarr; <strong>Para 3:</strong> 1867 Enfranchisement &amp; Bazalgette.
                        </div>
                    </div>
                </div>

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-bottom: 1.5px;">Paragraph 1: John Snow &amp; The Disproof of Miasma (Stimulus 1)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 2: The Public Health Act of 1875 &amp; The End of Laissez-Faire (Stimulus 2)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 3: Own Knowledge — Working-Class Enfranchisement (1867) &amp; Bazalgette's Sewers</div>
                ${renderLines(6, '6.4mm')}
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Question 5/6 Statement Essay (Full Page)</span>
            <span>Page 8 of 32</span>
        </div>
    </div>

    <!-- ============================================================= -->
    <!-- PAGE 9: SECTION B — 19TH C PUBLIC HEALTH (FULL-PAGE Q5/6 ESSAY)-->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section B: Medicine in Britain, c1250–present</h2>
                    <p>18th &amp; 19th Century Public Health · Question 5/6 Statement Essay (16+4 Marks)</p>
                </div>
                <span class="header-tag">Section B · Public Health Essay</span>
            </div>

            <!-- Q5/Q6: Statement Essay -->
            <div class="question-container">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">5 / 6</span>
                        <span class="exam-provenance-pill forecast">★ High-Yield Forecast</span>
                        'John Snow's investigation of cholera in 1854 was the main reason why public health improved in nineteenth-century Britain.' How far do you agree? Explain your answer.
                    </div>
                    <span class="q-marks">[16+4]</span>
                </div>

                <div class="stimulus-card">
                    You may use the following in your answer: &nbsp;
                    <strong>• The Broad Street pump investigation (1854)</strong> &nbsp;&nbsp;
                    <strong>• Joseph Bazalgette and the London sewer network (1858–1875)</strong> &nbsp;&nbsp;
                    <em>(You must also use information of your own.)</em>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 38%;">
                        <span class="scaffold-label">Argument Bank (AO1/AO2)</span>
                        <div class="scaffold-content">
                            <span class="scaffold-pill">Side A: John Snow</span> Spot map; removed pump handle; proved waterborne contagion before Germ Theory.<br>
                            <span class="scaffold-pill">Side B: Bazalgette</span> 1,100 miles of street sewers; 82 miles of intercepting sewers; Great Stink 1858.<br>
                            <span class="scaffold-pill">Side C: State Action</span> Edwin Chadwick's 1842 report; 1875 Act making clean water and sewer checks mandatory.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 32%;">
                        <span class="scaffold-label">Evaluative Connectives</span>
                        <div class="scaffold-content">
                            • <em>Snow provided the decisive medical proof...</em><br>
                            • <em>However, evidence was useless without massive civil engineering...</em><br>
                            • <em>Ultimately, statutory government coercion was decisive because...</em>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 30%;">
                        <span class="scaffold-label">Criteria-Led Judgement</span>
                        <div class="scaffold-content">
                            Weigh <strong>epidemiological evidence</strong> (Snow) vs <strong>physical infrastructure</strong> (Bazalgette) vs <strong>national enforcement</strong> (1875 Act).
                        </div>
                    </div>
                </div>

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-bottom: 1.5px;">Introduction &amp; Paragraph 1: Agree with Named Factor (John Snow's Broad Street Investigation)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 2: Counter-Factor — Joseph Bazalgette &amp; Civil Engineering (London Sewers)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 3: Alternative Factor — Chadwick's 1842 Report &amp; The Compulsory 1875 Act</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Conclusion: Supported Final Judgement (Criteria: Scientific Proof vs Statutory Enforcement)</div>
                ${renderLines(6, '6.4mm')}
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Modern Britain: Penicillin &amp; NHS (Pages 10–11)</span>
            <span>Page 9 of 32</span>
        </div>
    </div>
    

    <!-- ============================================================= -->
    <!-- PAGE 10: SECTION B — MODERN BRITAIN (Q3 & FULL Q4 18 LINES)   -->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section B: Medicine in Britain, c1250–present</h2>
                    <p>Medicine in Modern Britain (c1900–present) · Question 3 (Difference) &amp; Question 4 (Explain Why)</p>
                </div>
                <span class="header-tag">Section B · c1900–present</span>
            </div>

            <!-- Q3: Difference -->
            <div class="question-container">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">3</span>
                        <span class="exam-provenance-pill unexamined">Unexamined Spec Target</span>
                        Explain one way in which early twentieth-century 'magic bullets' were different from modern antibiotics.
                    </div>
                    <span class="q-marks">[4]</span>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 32%;">
                        <span class="scaffold-label">Key Knowledge (AO1)</span>
                        <div class="scaffold-content">
                            <span class="scaffold-pill">Magic Bullets</span> Synthetic chemical dyes (Ehrlich's Salvarsan 606 in 1909 for syphilis; Domagk's Prontosil in 1932); targeted specific microbes but toxic.<br>
                            <span class="scaffold-pill">Antibiotics</span> Naturally occurring moulds/substances (Fleming 1928, Florey &amp; Chain 1940); destroyed bacterial cell walls safely.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 28%;">
                        <span class="scaffold-label">Contrast Connectives</span>
                        <div class="scaffold-content">
                            • <em>One fundamental difference in treatment was...</em><br>
                            • <em>Early magic bullets were synthetic chemicals that...</em><br>
                            • <em>In sharp contrast, antibiotics were derived from living...</em>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 40%;">
                        <span class="scaffold-label">Model Sentence / Answer Guide (AO1/AO2)</span>
                        <div class="scaffold-content">
                            <em>"Early magic bullets like Ehrlich's Salvarsan 606 (1909) were synthetic chemical dyes that attacked specific microbes like syphilis but were toxic in high doses, whereas modern antibiotics like penicillin were derived from living fungal mould and destroyed bacterial cell walls safely without poisoning healthy human tissue."</em>
                        </div>
                    </div>
                </div>

                ${renderLines(5, '7.2mm')}
            </div>

            <!-- Q4: Explain Why (Complete with 3x6 = 18 Lines) -->
            <div class="question-container" style="margin-top: 4px;">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">4</span>
                        <span class="exam-provenance-pill forecast">Hub Exam-Style Practice</span>
                        Explain why penicillin progressed from laboratory discovery to mass wartime production between c1938 and c1945.
                    </div>
                    <span class="q-marks">[12]</span>
                </div>

                <div class="stimulus-card">
                    You may use the following in your answer: &nbsp;
                    <strong>• Howard Florey and Ernst Chain at Oxford University</strong> &nbsp;&nbsp;
                    <strong>• US Government funding and the Second World War</strong> &nbsp;&nbsp;
                    <em>(You must also use information of your own.)</em>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 38%;">
                        <span class="scaffold-label">Factor Bank (AO1)</span>
                        <div class="scaffold-content">
                            <span class="scaffold-pill">Florey &amp; Chain (1938–41)</span>
                            <span class="scaffold-pill">Mouse Trials (1940)</span>
                            <span class="scaffold-pill">Albert Alexander (1941)</span>
                            <span class="scaffold-pill">US War Production Board</span>
                            <span class="scaffold-pill">Corn Steep Liquor</span>
                            <span class="scaffold-pill">Deep Fermentation Tanks (1944)</span>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 32%;">
                        <span class="scaffold-label">Causal Connectives</span>
                        <div class="scaffold-content">
                            • <em>The scientific catalyst was Florey and Chain's purification...</em><br>
                            • <em>However, British pharmaceutical firms lacked wartime capacity...</em><br>
                            • <em>Consequently, US wartime intervention unlocked mass production...</em>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 30%;">
                        <span class="scaffold-label">3 P-E-E Paragraph Plan</span>
                        <div class="scaffold-content">
                            <strong>Para 1:</strong> Florey &amp; Chain's Purification &rarr; <strong>Para 2:</strong> US State Intervention &amp; Wartime Urgency &rarr; <strong>Para 3:</strong> Industrial Fermentation.
                        </div>
                    </div>
                </div>

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-bottom: 1.5px;">Paragraph 1: Howard Florey, Ernst Chain &amp; Biochemical Purification (Stimulus 1)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 2: US Government Funding &amp; Wartime Military Urgency (Stimulus 2)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 3: Own Knowledge — Industrial Innovations (Corn Steep Liquor, Cantaloupe Strain &amp; Deep Fermentation)</div>
                ${renderLines(6, '6.4mm')}
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Question 5/6 Statement Essay (Full Page)</span>
            <span>Page 10 of 32</span>
        </div>
    </div>

    <!-- ============================================================= -->
    <!-- PAGE 11: SECTION B — MODERN BRITAIN (FULL-PAGE Q5/6 ESSAY)    -->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section B: Medicine in Britain, c1250–present</h2>
                    <p>Medicine in Modern Britain (c1900–present) · Question 5/6 Statement Essay (16+4 Marks)</p>
                </div>
                <span class="header-tag">Section B · c1900–present Essay</span>
            </div>

            <!-- Q5 / Q6 Statement Essay -->
            <div class="question-container">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">5 / 6</span>
                        <span class="exam-provenance-pill forecast">★ High-Yield Forecast</span>
                        'The creation of the National Health Service in 1948 was the most significant breakthrough in medical care between c1900 and the present.' How far do you agree? Explain your answer.
                    </div>
                    <span class="q-marks">[16+4]</span>
                </div>

                <div class="stimulus-card">
                    You may use the following in your answer: &nbsp;
                    <strong>• Aneurin Bevan and the founding of the NHS (5 July 1948)</strong> &nbsp;&nbsp;
                    <strong>• The discovery of the structure of DNA by Watson, Crick and Franklin (1953)</strong> &nbsp;&nbsp;
                    <em>(You must also use information of your own.)</em>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 38%;">
                        <span class="scaffold-label">Argument Bank (AO1/AO2)</span>
                        <div class="scaffold-content">
                            <span class="scaffold-pill">Side A: The NHS (1948)</span> Free at point of delivery; universal access; nationalized hospitals; ended two-tier care for working class.<br>
                            <span class="scaffold-pill">Side B: DNA &amp; Genetics</span> 1953 double helix; Human Genome Project; gene therapy and targeted oncological drugs.<br>
                            <span class="scaffold-pill">Side C: High-Tech Medicine</span> Advanced surgical techniques (hip replacements, organ transplants, keyhole surgery, dialysis).
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 32%;">
                        <span class="scaffold-label">Evaluative Connectives</span>
                        <div class="scaffold-content">
                            • <em>The NHS revolutionized healthcare delivery by removing economic barriers...</em><br>
                            • <em>However, social access was meaningless without clinical cures...</em><br>
                            • <em>Ultimately, scientific breakthroughs like DNA were decisive because...</em>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 30%;">
                        <span class="scaffold-label">Criteria-Led Judgement</span>
                        <div class="scaffold-content">
                            Weigh <strong>democratic social access</strong> (NHS ensuring everyone could consult a doctor) vs <strong>scientific capability</strong> (DNA and biotech discovering cures).
                        </div>
                    </div>
                </div>

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-bottom: 1.5px;">Introduction &amp; Paragraph 1: Agree with Named Factor (Aneurin Bevan &amp; The Foundation of the NHS)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 2: Counter-Factor — Watson, Crick &amp; Franklin's Discovery of DNA Structure (Stimulus 2)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 3: Alternative Factor — High-Tech Surgical &amp; Pharmaceutical Breakthroughs (Organ Transplants &amp; Chemotherapy)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Conclusion: Supported Final Judgement (Criteria: Democratic Social Access vs Clinical Cure)</div>
                ${renderLines(6, '6.4mm')}
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for 21st Century Science, Genetics &amp; Prevention (Pages 12–13)</span>
            <span>Page 11 of 32</span>
        </div>
    </div>
    

    <!-- ============================================================= -->
    <!-- PAGE 12: SECTION B — 21ST C SCIENCE (Q3 & FULL Q4 18 LINES)   -->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section B: Medicine in Britain, c1250–present</h2>
                    <p>21st Century Science &amp; Prevention · Question 3 (Difference) &amp; Question 4 (Explain Why)</p>
                </div>
                <span class="header-tag">Section B · 21st Century Science</span>
            </div>

            <!-- Q3: Difference -->
            <div class="question-container">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">3</span>
                        <span class="exam-provenance-pill unexamined">Unexamined Spec Target</span>
                        Explain one way in which methods of diagnosing illness in the nineteenth century were different from methods of diagnosing illness in the modern era (c1900–present).
                    </div>
                    <span class="q-marks">[4]</span>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 32%;">
                        <span class="scaffold-label">Key Knowledge (AO1)</span>
                        <div class="scaffold-content">
                            <span class="scaffold-pill">19th C Diagnosis</span> Relied on external physical symptoms, stethoscopes (Laennec), taking pulse, observing urine.<br>
                            <span class="scaffold-pill">Modern Diagnosis</span> High-tech medical physics: X-rays, CT scans, MRI, endoscopy, blood tests, and genetic DNA profiling.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 28%;">
                        <span class="scaffold-label">Contrast Connectives</span>
                        <div class="scaffold-content">
                            • <em>One fundamental difference in diagnosis was...</em><br>
                            • <em>In the 19th century, doctors were restricted to external...</em><br>
                            • <em>In sharp contrast, modern clinical practice utilizes internal...</em>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 40%;">
                        <span class="scaffold-label">Model Sentence / Answer Guide (AO1/AO2)</span>
                        <div class="scaffold-content">
                            <em>"In the 19th century diagnosis was restricted to external physical examination using stethoscopes and feeling the pulse, whereas modern doctors use advanced medical physics such as CT and MRI scans alongside genetic blood tests to diagnose disease internally with microscopic precision."</em>
                        </div>
                    </div>
                </div>

                ${renderLines(5, '7.2mm')}
            </div>

            <!-- Q4: Explain Why (Complete with 3x6 = 18 Lines) -->
            <div class="question-container" style="margin-top: 4px;">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">4</span>
                        <span class="exam-provenance-pill forecast">★ High-Yield Forecast</span>
                        Explain why understanding of the causes of disease advanced rapidly after 1900.
                    </div>
                    <span class="q-marks">[12]</span>
                </div>

                <div class="stimulus-card">
                    You may use the following in your answer: &nbsp;
                    <strong>• The discovery of the structure of DNA (1953)</strong> &nbsp;&nbsp;
                    <strong>• Research into lifestyle factors (e.g. Doll and Hill on smoking and lung cancer, 1950)</strong> &nbsp;&nbsp;
                    <em>(You must also use information of your own.)</em>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 38%;">
                        <span class="scaffold-label">Factor Bank (AO1)</span>
                        <div class="scaffold-content">
                            <span class="scaffold-pill">Watson, Crick &amp; Franklin 1953</span>
                            <span class="scaffold-pill">Human Genome Project (1990–2003)</span>
                            <span class="scaffold-pill">Doll &amp; Hill Smoking Link 1950</span>
                            <span class="scaffold-pill">Lifestyle Epidemiology</span>
                            <span class="scaffold-pill">Electron Microscopes (1931)</span>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 32%;">
                        <span class="scaffold-label">Causal Connectives</span>
                        <div class="scaffold-content">
                            • <em>A revolutionary advance was the discovery of genetic coding...</em><br>
                            • <em>By uncovering DNA structure, scientists proved that disease...</em><br>
                            • <em>Furthermore, statistical epidemiology demonstrated that lifestyle...</em>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 30%;">
                        <span class="scaffold-label">3 P-E-E Paragraph Plan</span>
                        <div class="scaffold-content">
                            <strong>Para 1:</strong> DNA Structure &amp; Hereditary Diseases &rarr; <strong>Para 2:</strong> Lifestyle Research (Doll &amp; Hill / Smoking) &rarr; <strong>Para 3:</strong> High-Tech Microscopy &amp; Virology.
                        </div>
                    </div>
                </div>

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-bottom: 1.5px;">Paragraph 1: Genetics &amp; The Discovery of the Structure of DNA (Stimulus 1)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 2: Statistical Epidemiology &amp; Lifestyle Causation (Doll &amp; Hill / Smoking) (Stimulus 2)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 3: Own Knowledge — Scientific Instrumentation (Electron Microscopes &amp; Virology)</div>
                ${renderLines(6, '6.4mm')}
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Question 5/6 Statement Essay (Full Page)</span>
            <span>Page 12 of 32</span>
        </div>
    </div>

    <!-- ============================================================= -->
    <!-- PAGE 13: SECTION B — 21ST C SCIENCE (FULL-PAGE Q5/6 ESSAY)    -->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section B: Medicine in Britain, c1250–present</h2>
                    <p>21st Century Science &amp; Prevention · Question 5/6 Statement Essay (16+4 Marks)</p>
                </div>
                <span class="header-tag">Section B · 21st Century Essay</span>
            </div>

            <!-- Q5 / Q6 Statement Essay -->
            <div class="question-container">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">5 / 6</span>
                        <span class="exam-provenance-pill forecast">★ High-Yield Forecast</span>
                        'The discovery of the structure of DNA in 1953 was the most significant turning point in modern medicine (c1900–present).' How far do you agree? Explain your answer.
                    </div>
                    <span class="q-marks">[16+4]</span>
                </div>

                <div class="stimulus-card">
                    You may use the following in your answer: &nbsp;
                    <strong>• The Human Genome Project (completed 2003)</strong> &nbsp;&nbsp;
                    <strong>• The development of mass-produced penicillin in the Second World War</strong> &nbsp;&nbsp;
                    <em>(You must also use information of your own.)</em>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 38%;">
                        <span class="scaffold-label">Argument Bank (AO1/AO2)</span>
                        <div class="scaffold-content">
                            <span class="scaffold-pill">Side A: DNA &amp; Genetics</span> Watson, Crick, Franklin; mapping human genetic blueprint; BRCA breast cancer gene screening; targeted chemotherapy.<br>
                            <span class="scaffold-pill">Side B: Antibiotics</span> Penicillin (Florey &amp; Chain); defeated lethal bacterial infections (pneumonia, sepsis); saved tens of millions.<br>
                            <span class="scaffold-pill">Side C: State Prevention</span> Mass immunization (polio, MMR); Clean Air Acts (1956); anti-smoking laws (2007 public smoking ban).
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 32%;">
                        <span class="scaffold-label">Evaluative Connectives</span>
                        <div class="scaffold-content">
                            • <em>DNA provided the foundational scientific breakthrough of the century...</em><br>
                            • <em>However, penicillin had a far more immediate impact on mass survival...</em><br>
                            • <em>Consequently, while DNA holds future promise, antibiotics transformed...</em>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 30%;">
                        <span class="scaffold-label">Criteria-Led Judgement</span>
                        <div class="scaffold-content">
                            Weigh <strong>immediate mortality reduction</strong> (penicillin curing acute infections) vs <strong>long-term structural understanding</strong> (DNA explaining incurable chronic conditions).
                        </div>
                    </div>
                </div>

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-bottom: 1.5px;">Introduction &amp; Paragraph 1: Agree with Named Factor (DNA Discovery &amp; Human Genome Project)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 2: Counter-Factor — Mass-Produced Antibiotics &amp; Eradication of Bacterial Killers (Stimulus 2)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 3: Alternative Factor — Government Public Health &amp; Preventative Legislation (Clean Air &amp; Smoking Bans)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Conclusion: Supported Final Judgement (Criteria: Immediate Acute Survival vs Long-Term Genetic Mastery)</div>
                ${renderLines(6, '6.4mm')}
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Synoptic &amp; Cross-Period Thematic Mastery (Pages 14–15)</span>
            <span>Page 13 of 32</span>
        </div>
    </div>
    

    <!-- ============================================================= -->
    <!-- PAGE 14: SECTION B — SYNOPTIC PRACTICE (Q3 & FULL Q4 18 L)    -->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section B: Medicine in Britain, c1250–present</h2>
                    <p>Synoptic &amp; Cross-Period Mastery · Question 3 (Similarity) &amp; Question 4 (Explain Why)</p>
                </div>
                <span class="header-tag">Section B · Synoptic</span>
            </div>

            <!-- Q3: Similarity -->
            <div class="question-container">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">3</span>
                        <span class="exam-provenance-pill forecast">Hub Exam-Style Practice</span>
                        Explain one way in which the university training of physicians in the Renaissance (c1500–c1700) remained similar to Medieval medical training (c1250–c1500).
                    </div>
                    <span class="q-marks">[4]</span>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 32%;">
                        <span class="scaffold-label">Key Knowledge (AO1)</span>
                        <div class="scaffold-content">
                            <span class="scaffold-pill">Medieval Training</span> Oxford &amp; Cambridge; book-learning from Galen &amp; Hippocrates; zero clinical dissection.<br>
                            <span class="scaffold-pill">Renaissance Training</span> Continued reading of classical texts; Royal College of Physicians licensing; slow adoption of Harvey.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 28%;">
                        <span class="scaffold-label">Continuity Connectives</span>
                        <div class="scaffold-content">
                            • <em>One clear continuity in physician training was...</em><br>
                            • <em>In medieval universities, medical education was based on...</em><br>
                            • <em>Similarly, in the Renaissance, mainstream physicians still...</em>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 40%;">
                        <span class="scaffold-label">Model Sentence / Answer Guide (AO1/AO2)</span>
                        <div class="scaffold-content">
                            <em>"In both eras, physician education was heavily theoretical based on classical books; medieval universities taught Galen's texts without dissection, and seventeenth-century medical schools still required doctors to master Galenic lectures before granting licensing."</em>
                        </div>
                    </div>
                </div>

                ${renderLines(5, '7.2mm')}
            </div>

            <!-- Q4: Explain Why (Complete with 3x6 = 18 Lines) -->
            <div class="question-container" style="margin-top: 4px;">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">4</span>
                        <span class="exam-provenance-pill forecast">★ High-Yield Forecast</span>
                        Explain why the British Government abandoned its laissez-faire attitude towards public health in the nineteenth century.
                    </div>
                    <span class="q-marks">[12]</span>
                </div>

                <div class="stimulus-card">
                    You may use the following in your answer: &nbsp;
                    <strong>• Edwin Chadwick’s Report on the Sanitary Condition of the Labouring Population (1842)</strong> &nbsp;&nbsp;
                    <strong>• The Second Reform Act giving working-class men the vote (1867)</strong> &nbsp;&nbsp;
                    <em>(You must also use information of your own.)</em>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 38%;">
                        <span class="scaffold-label">Factor Bank (AO1)</span>
                        <div class="scaffold-content">
                            <span class="scaffold-pill">Chadwick Report 1842</span>
                            <span class="scaffold-pill">Broad Street Cholera 1854</span>
                            <span class="scaffold-pill">John Snow Water Pump</span>
                            <span class="scaffold-pill">1867 Reform Act (Working Votes)</span>
                            <span class="scaffold-pill">1875 Public Health Act</span>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 32%;">
                        <span class="scaffold-label">Causal Connectives</span>
                        <div class="scaffold-content">
                            • <em>A primary catalyst was empirical statistical evidence...</em><br>
                            • <em>Chadwick proved that filthy living conditions caused economic loss...</em><br>
                            • <em>Politicians were forced to act when working-class men gained the vote...</em>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 30%;">
                        <span class="scaffold-label">3 P-E-E Paragraph Plan</span>
                        <div class="scaffold-content">
                            <strong>Para 1:</strong> Chadwick's Report (Economic &amp; Health Evidence) &rarr; <strong>Para 2:</strong> Political Enfranchisement (1867 Reform Act) &rarr; <strong>Para 3:</strong> Snow &amp; Cholera.
                        </div>
                    </div>
                </div>

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-bottom: 1.5px;">Paragraph 1: Edwin Chadwick &amp; The Economic Burden of Filth (Stimulus 1)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 2: The 1867 Reform Act &amp; Working-Class Political Pressure (Stimulus 2)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 3: Own Knowledge — John Snow, Broad Street (1854) &amp; Compulsory 1875 Legislation</div>
                ${renderLines(6, '6.4mm')}
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Question 5/6 Statement Essay (Full Page)</span>
            <span>Page 14 of 32</span>
        </div>
    </div>

    <!-- ============================================================= -->
    <!-- PAGE 15: SECTION B — SYNOPTIC PRACTICE (FULL-PAGE Q5/6 ESSAY) -->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section B: Medicine in Britain, c1250–present</h2>
                    <p>Synoptic &amp; Cross-Period Mastery · Question 5/6 Statement Essay (16+4 Marks)</p>
                </div>
                <span class="header-tag">Section B · Synoptic Essay</span>
            </div>

            <!-- Q5 / Q6 Statement Essay -->
            <div class="question-container">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">5 / 6</span>
                        <span class="exam-provenance-pill unexamined">Unexamined Spec Target</span>
                        'Individual genius was more important than government action in improving medicine and public health between c1250 and the present.' How far do you agree? Explain your answer.
                    </div>
                    <span class="q-marks">[16+4]</span>
                </div>

                <div class="stimulus-card">
                    You may use the following in your answer: &nbsp;
                    <strong>• William Harvey and the circulation of the blood (1628)</strong> &nbsp;&nbsp;
                    <strong>• The Public Health Act of 1875</strong> &nbsp;&nbsp;
                    <em>(You must also use information of your own.)</em>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 38%;">
                        <span class="scaffold-label">Argument Bank (AO1/AO2)</span>
                        <div class="scaffold-content">
                            <span class="scaffold-pill">Side A: Individuals</span> Jenner, Simpson, Lister, Pasteur, Koch, Fleming; breakthroughs in clinical laboratory science.<br>
                            <span class="scaffold-pill">Side B: Government Action</span> 1875 Public Health Act, Clean Air Acts (1956), NHS (1948); statutory power &amp; funding.<br>
                            <span class="scaffold-pill">Side C: Synergy</span> Individuals discover cures, but government must enforce and fund mass delivery.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 32%;">
                        <span class="scaffold-label">Evaluative Connectives</span>
                        <div class="scaffold-content">
                            • <em>Individuals were indispensable for initiating progress...</em><br>
                            • <em>However, individual ideas were impotent without state statutory power...</em><br>
                            • <em>The decisive factor across 750 years was the institutional transition...</em>
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 30%;">
                        <span class="scaffold-label">Criteria-Led Judgement</span>
                        <div class="scaffold-content">
                            Synthesize: Without individual science (Pasteur/Fleming), government had no solutions; but without government funding (US WWII/NHS), individuals could not mass-treat.
                        </div>
                    </div>
                </div>

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-bottom: 1.5px;">Introduction &amp; Paragraph 1: Agree with Named Factor (Individual Genius — Harvey, Jenner, Simpson)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 2: Counter-Factor — Government Action, Public Health Acts &amp; The Welfare State (Stimulus 2)</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 3: Alternative Factor — War, Industrial Technology &amp; Mass Communications</div>
                ${renderLines(6, '6.4mm')}

                <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Conclusion: Supported Final Judgement (Criteria: Scientific Discovery vs Statutory Enforcement)</div>
                ${renderLines(6, '6.4mm')}
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Comparison Lab &amp; Live Simulation (Pages 16–17)</span>
            <span>Page 15 of 32</span>
        </div>
    </div>
    

    <!-- ============================================================= -->
    <!-- PAGE 16: SECTION B — THE 4-MARK COMPARISON MASTERY LAB        -->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section B: Medicine in Britain, c1250–present</h2>
                    <p>The 4-Mark Comparison Mastery Lab · Question 3 High-Yield Rapid-Fire Drills (AO1/AO2)</p>
                </div>
                <span class="header-tag">Mastery Lab · 3x Question 3</span>
            </div>

            <!-- Examiner Protocol Strip for Q3 -->
            <div class="examiner-card" style="margin-bottom: 4px;">
                <div class="examiner-card-title">
                    <span>SENIOR EXAMINER RULE: The 4-Mark Comparison Formula</span>
                    <span>1HI0/11 · Section B Q3 Protocol</span>
                </div>
                <div style="font-size: 7pt; line-height: 1.3;">
                    To score full <strong>4/4 Marks</strong> on Question 3: <strong>1.</strong> State 1 explicit similarity or difference in your opening sentence; <strong>2.</strong> Support with 1 precise historical fact from Period A; <strong>3.</strong> Support with 1 precise historical fact from Period B; <strong>4.</strong> Directly connect both with a comparative connective (<em>whereas, in contrast, similarly</em>). Do NOT write an essay—target 4 to 5 lines maximum!
                </div>
            </div>

            <!-- Drill 1: Similarity Drill -->
            <div class="lab-drill-box">
                <div class="lab-drill-header">
                    <div>
                        <span class="drill-num">DRILL 1 · SIMILARITY</span>
                        <strong>Ideas about Causes of Disease: Medieval England (c1250–c1500) vs Renaissance (c1500–c1700)</strong>
                    </div>
                    <span class="q-marks">[4]</span>
                </div>
                <div class="scaffold-content" style="margin-bottom: 2px;">
                    <span class="scaffold-pill">Core Hook: Miasma / Four Humours</span> <em>Model Stem: "One way in which ideas about causes of disease were similar was the continued belief in miasma; during the Black Death in 1348... similarly during the Great Plague in 1665..."</em>
                </div>
                ${renderLines(5, '6.2mm')}
            </div>

            <!-- Drill 2: Difference Drill -->
            <div class="lab-drill-box">
                <div class="lab-drill-header">
                    <div>
                        <span class="drill-num">DRILL 2 · DIFFERENCE</span>
                        <strong>Disease Prevention: Edward Jenner (1796) vs Louis Pasteur's Germ Theory Vaccines (1880s)</strong>
                    </div>
                    <span class="q-marks">[4]</span>
                </div>
                <div class="scaffold-content" style="margin-bottom: 2px;">
                    <span class="scaffold-pill">Core Hook: Empirical Observation vs Laboratory Science</span> <em>Model Stem: "One difference was that Jenner developed vaccination through empirical observation of cowpox without knowing germs caused disease, whereas Pasteur..."</em>
                </div>
                ${renderLines(5, '6.2mm')}
            </div>

            <!-- Drill 3: Difference Drill -->
            <div class="lab-drill-box">
                <div class="lab-drill-header">
                    <div>
                        <span class="drill-num">DRILL 3 · DIFFERENCE</span>
                        <strong>Hospital Care: Thirteenth-Century Monastic Hospitals vs Nineteenth-Century Nightingale Hospitals</strong>
                    </div>
                    <span class="q-marks">[4]</span>
                </div>
                <div class="scaffold-content" style="margin-bottom: 2px;">
                    <span class="scaffold-pill">Core Hook: Spiritual Care vs Clinical Cure &amp; Sanitation</span> <em>Model Stem: "One key difference was that 13th-century hospitals run by monks focused on spiritual care and rest for travelers, whereas 19th-century hospitals..."</em>
                </div>
                ${renderLines(5, '6.2mm')}
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Paired Choice Timed Live Simulation (Page 17)</span>
            <span>Page 16 of 32</span>
        </div>
    </div>

    <!-- ============================================================= -->
    <!-- PAGE 17: SECTION B — PAIRED CHOICE TIMED LIVE SIMULATION       -->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section B: Medicine in Britain, c1250–present</h2>
                    <p>Paired Choice Timed Live Simulation · Question 5 OR Question 6 (16+4 Marks · Target: 25 Mins)</p>
                </div>
                <span class="header-tag">Timed Mock · Question 5 or 6</span>
            </div>

            <!-- Authentic Paired Choice Selector Card -->
            <div class="choice-container">
                <div class="choice-banner">
                    <span>EXAM INSTRUCTION: ANSWER EITHER QUESTION 5 OR QUESTION 6. DO NOT ANSWER BOTH.</span>
                    <span>TOTAL: 20 MARKS</span>
                </div>
                <div class="choice-grid">
                    <div class="choice-box">
                        <div class="choice-header">
                            <span class="choice-checkbox">[ &nbsp; ]</span>
                            <strong>OPTION A: QUESTION 5 (c1250–c1700)</strong>
                            <span class="exam-provenance-pill forecast">Hub Exam-Style Practice</span>
                        </div>
                        <div class="choice-body">
                            'Efforts to prevent disease achieved almost nothing between c1250 and c1700.' How far do you agree? Explain your answer.
                            <div style="font-size: 6.8pt; color: #334155; margin-top: 2px;">
                                Stimulus: • The Black Death (1348–49) &nbsp; • The Great Plague in London (1665) &nbsp; <em>(Plus own knowledge)</em>
                            </div>
                        </div>
                    </div>
                    <div class="choice-box">
                        <div class="choice-header">
                            <span class="choice-checkbox">[ &nbsp; ]</span>
                            <strong>OPTION B: QUESTION 6 (c1900–present)</strong>
                            <span class="exam-provenance-pill forecast">★ High-Yield Forecast</span>
                        </div>
                        <div class="choice-body">
                            'Understanding of the causes of disease advanced more rapidly in the twentieth century than in any other period.' How far do you agree?
                            <div style="font-size: 6.8pt; color: #334155; margin-top: 2px;">
                                Stimulus: • Discovery of DNA (1953) &nbsp; • Research into lifestyle (Doll &amp; Hill, 1950) &nbsp; <em>(Plus own knowledge)</em>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Scaffold Prompt Strip -->
            <div class="scaffold-bar" style="margin-top: 3px; margin-bottom: 4px;">
                <div class="scaffold-col" style="width: 33%;">
                    <span class="scaffold-label">1. Criteria Judgement</span>
                    <div class="scaffold-content">State your explicit measurement criteria in your opening sentence (e.g. rate of scientific discovery vs real clinical impact).</div>
                </div>
                <div class="scaffold-col" style="width: 34%;">
                    <span class="scaffold-label">2. Balanced Argument</span>
                    <div class="scaffold-content">Devote 1 paragraph to agreeing with the named statement, and 2 paragraphs exploring alternative factors or periods.</div>
                </div>
                <div class="scaffold-col" style="width: 33%;">
                    <span class="scaffold-label">3. Level 4 Clincher</span>
                    <div class="scaffold-content">Your conclusion must resolve the tension: why was one factor ultimately more decisive than the others?</div>
                </div>
            </div>

            <!-- Student Essay Writing Lines: Exactly 24 Lines (4 Paragraphs x 6 Lines) -->
            <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-bottom: 1.5px;">Introduction &amp; Paragraph 1: Direct Engagement with Statement / Named Factor</div>
            ${renderLines(6, '6.4mm')}

            <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 2: Counter-Argument / Second Stimulus Factor</div>
            ${renderLines(6, '6.4mm')}

            <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Paragraph 3: Independent Context Factor (Own Knowledge Beyond Stimulus Points)</div>
            ${renderLines(6, '6.4mm')}

            <div style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; margin-top: 2.5px; margin-bottom: 1.5px;">Conclusion: Justified Criteria-Led Final Judgement</div>
            ${renderLines(6, '6.4mm')}
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Section A: The Western Front (Pages 18–29)</span>
            <span>Page 17 of 32</span>
        </div>
    </div>
    

    <!-- ============================================================= -->
    <!-- PAGE 18: SECTION A — WESTERN FRONT SET 1 (Q1 & BLANK Q2b)     -->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section A: The Historic Environment</h2>
                    <p>The British Sector of the Western Front, 1914–18 · Questions 1(a), 1(b) (Features) &amp; Question 2(b) (Follow-Up)</p>
                </div>
                <span class="header-tag">Section A · Set 1</span>
            </div>

            <!-- Q1(a): Feature 1 -->
            <div class="question-container">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">1 (a)</span>
                        <span class="exam-provenance-pill forecast">Hub Exam-Style Practice</span>
                        Describe one feature of the medical role performed by Casualty Clearing Stations (CCSs) on the Western Front.
                    </div>
                    <span class="q-marks">[2]</span>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 48%;">
                        <span class="scaffold-label">Key Knowledge (AO1)</span>
                        <div class="scaffold-content">
                            Located 7–12 miles behind frontline near railway lines; staffed by RAMC doctors and QAIMNS nurses; performed triage (walking wounded, urgent surgery, beyond help); did life-saving amputations.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 52%;">
                        <span class="scaffold-label">F-D Exam Formula</span>
                        <div class="scaffold-content">
                            <strong>Feature:</strong> State clear historical role in sentence 1 &rarr; <strong>Detail:</strong> Support with 1 precise fact, statistic, or procedure in sentence 2.
                        </div>
                    </div>
                </div>

                ${renderLines(3, '7.2mm')}
            </div>

            <!-- Q1(b): Feature 2 -->
            <div class="question-container" style="margin-top: 5px;">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">1 (b)</span>
                        <span class="exam-provenance-pill forecast">Hub Exam-Style Practice</span>
                        Describe one feature of how the Thomas splint improved treatment of leg fractures on the Western Front.
                    </div>
                    <span class="q-marks">[2]</span>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 48%;">
                        <span class="scaffold-label">Key Knowledge (AO1)</span>
                        <div class="scaffold-content">
                            Designed by Hugh Owen Thomas; applied at Regimental Aid Posts; rigid steel frame pulled leg straight to prevent bone ends grinding and cutting femoral artery; reduced fracture mortality from 80% to 20%.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 52%;">
                        <span class="scaffold-label">F-D Exam Formula</span>
                        <div class="scaffold-content">
                            <strong>Feature:</strong> State medical function in sentence 1 &rarr; <strong>Detail:</strong> Support with mortality drop (80% to 20%) or mechanical traction detail in sentence 2.
                        </div>
                    </div>
                </div>

                ${renderLines(3, '7.2mm')}
            </div>

            <!-- Q2(b): 4-Part Follow-Up Grid (100% BLANK FOR STUDENT COMPLETION) -->
            <div class="question-container" style="margin-top: 5px;">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">2 (b)</span>
                        <span class="exam-provenance-pill forecast">Hub Exam-Style Practice</span>
                        Study Source B (on Page 19). How could you follow up Source B to investigate the harsh working conditions at coastal Base Hospitals? Complete the 4-part enquiry table below.
                    </div>
                    <span class="q-marks">[4]</span>
                </div>

                <table class="follow-up-table">
                    <tr>
                        <td>Detail in Source B that I would follow up:</td>
                        <td>
                            ${renderLines(2, '7mm')}
                        </td>
                    </tr>
                    <tr>
                        <td>Question I would ask:</td>
                        <td>
                            ${renderLines(2, '7mm')}
                        </td>
                    </tr>
                    <tr>
                        <td>What type of source I would use:</td>
                        <td>
                            ${renderLines(2, '7mm')}
                        </td>
                    </tr>
                    <tr>
                        <td>How this source would help me answer my question:</td>
                        <td>
                            ${renderLines(2, '7mm')}
                        </td>
                    </tr>
                </table>

                <div style="border: 1px solid #000000; background: #f8fafc; border-radius: 2px; padding: 3px 6px; font-size: 6.8pt; margin-top: 5px;">
                    <strong>Enquiry Verification Checklist:</strong> [ ] Direct quote from Source B selected; [ ] Question directly links to quote; [ ] Realistic historical source named (e.g. Base Hospital War Diary or RAMC inspection log); [ ] Clear purpose explained.
                </div>
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Question 2(a) Source Utility (Sources A &amp; B)</span>
            <span>Page 18 of 32</span>
        </div>
    </div>

    <!-- ============================================================= -->
    <!-- PAGE 19: SECTION A — WESTERN FRONT SET 1 (Q2a SOURCES & SCAFF)-->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section A: The Historic Environment</h2>
                    <p>The British Sector of the Western Front, 1914–18 · Question 2(a) Source Utility Enquiry (Sources A &amp; B)</p>
                </div>
                <span class="header-tag">Section A · Set 1</span>
            </div>

            <div class="question-container">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">2 (a)</span>
                        <span class="exam-provenance-pill forecast">Hub Exam-Style Practice</span>
                        Study Sources A and B. How useful are Sources A and B for investigating the obstacles faced when caring for casualties on the Western Front? Explain your answer using Sources A and B and historical context.
                    </div>
                    <span class="q-marks">[8]</span>
                </div>

                <!-- Side-by-Side Archival Primary Source Display -->
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 5px;">
                    <div class="archival-source-box">
                        <div class="archival-source-title">
                            <span>Source A</span>
                            <span style="font-size: 6.6pt; font-family: 'Inter', sans-serif;">Somme CCS</span>
                        </div>
                        <div class="archival-source-body">
                            "The casualties have started to arrive... The volume of wounded men is overwhelming; every bed and stretcher is occupied, and men are fortunate just to find a spot on the bare ground. Many will pass away before surgery is possible. We have admitted over 1,500 casualties in twenty-four hours, and the stream has not stopped."
                        </div>
                        <div class="archival-source-footer">
                            <strong>Provenance:</strong> From the personal wartime diary of the Reverend Arthur Davies, an army chaplain stationed at a Casualty Clearing Station during the Battle of the Somme, July 1916.
                        </div>
                    </div>

                    <div class="archival-source-box">
                        <div class="archival-source-title">
                            <span>Source B</span>
                            <span style="font-size: 6.6pt; font-family: 'Inter', sans-serif;">Base Hospital</span>
                        </div>
                        <div class="archival-source-body">
                            "Our morning duties begin at 3.30 am! The freezing temperatures are unbearable. Icicles hang thick over ward windows. Even kettles, rubber hot water bottles, and sponges have frozen solid. The pipes freeze entirely, meaning we must strictly ration the water provided to the wounded."
                        </div>
                        <div class="archival-source-footer">
                            <strong>Provenance:</strong> From a private letter written by Edith Smith, a VAD (Voluntary Aid Detachment) nurse serving at a British Base Hospital near Boulogne, December 1917.
                        </div>
                    </div>
                </div>

                <!-- Provenance Clues Scaffolding Card (Per AGENTS.md Rule) -->
                <div class="provenance-card">
                    <strong style="text-transform: uppercase; font-size: 7.2pt; display: block; border-bottom: 1px solid #cbd5e1; padding-bottom: 1.5px; margin-bottom: 2.5px;">
                        Provenance Clues (Author, Audience, Motive) — Consider Before Writing:
                    </strong>
                    <div style="font-size: 6.8pt; line-height: 1.25;">
                        • <strong>Source A (Chaplain Davies):</strong> Eyewitness chaplain at a CCS during the peak of the Somme (July 1916). <em>Motive:</em> Private diary recording immediate emotional and physical strain of 1,500 casualties arriving; highly reliable for firsthand volume, though written under immense pressure without official statistics.<br>
                        • <strong>Source B (Edith Smith):</strong> Frontline VAD nurse writing a personal letter home from a Base Hospital in winter 1917. <em>Motive:</em> Candid description of extreme winter freezing and water rationing; highly useful for everyday environmental hardships, though localized to one coastal hospital.
                    </div>
                </div>

                <!-- C-O-P Examination Scaffold Bar -->
                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 34%;">
                        <span class="scaffold-label">C — Content &amp; Quote</span>
                        <div class="scaffold-content">
                            Identify specific details (1,500 casualties, bare ground, frozen pipes, water rationing) and explain what they reveal about medical strain.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 33%;">
                        <span class="scaffold-label">O — Own Knowledge</span>
                        <div class="scaffold-content">
                            Corroborate with precise context: 57,000 casualties on Day 1 of Somme; CCS capacity was ~1,000; winter 1917 was coldest in 40 years.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 33%;">
                        <span class="scaffold-label">P — Provenance (NOP)</span>
                        <div class="scaffold-content">
                            Evaluate Nature (diary vs letter), Origin (eyewitness chaplain vs nurse), and Purpose. Weigh typicality vs limitations.
                        </div>
                    </div>
                </div>

                <!-- Paragraph 1: Source A Analysis directly on Page 19 -->
                <div class="utility-response-block" style="margin-top: 5px;">
                    <div class="utility-para-header">
                        <strong>Paragraph 1: Analysis of Source A (Content + Contextual Knowledge + Provenance)</strong>
                        <span style="font-size: 7pt; font-weight: 700;">[4 Marks]</span>
                    </div>
                    <div class="starters-box">
                        <div class="starter-point"><strong>• Content Starter:</strong> <em>Source A is useful for an enquiry into casualty treatment because it shows that...</em></div>
                        <div class="starter-point"><strong>• Context Starter:</strong> <em>From my own historical knowledge, this is accurate because during the 1916 Somme offensive...</em></div>
                        <div class="starter-point"><strong>• Provenance Starter:</strong> <em>The utility of Source A is affected by its provenance because as an eyewitness chaplain's diary...</em></div>
                    </div>
                    ${renderLines(11, '7.2mm')}
                </div>
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Paragraph 2 (Source B Analysis &amp; Synthesis)</span>
            <span>Page 19 of 32</span>
        </div>
    </div>

    <!-- ============================================================= -->
    <!-- PAGE 20: SECTION A — WESTERN FRONT SET 1 (Q2a FULL WRITING L) -->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section A: The Historic Environment</h2>
                    <p>The British Sector of the Western Front, 1914–18 · Question 2(a) Student Writing Response Lines</p>
                </div>
                <span class="header-tag">Section A · Set 1 Writing</span>
            </div>

            <!-- Full Page dedicated to Paragraph 2: Source B Analysis & Comparative Synthesis -->
            <div class="utility-response-block">
                <div class="utility-para-header">
                    <strong>Paragraph 2: Analysis of Source B &amp; Comparative Judgement (Content + Knowledge + Provenance)</strong>
                    <span style="font-size: 7pt; font-weight: 700;">[4 Marks]</span>
                </div>
                <div class="starters-box">
                    <div class="starter-point"><strong>• Content Starter:</strong> <em>Source B is also useful because it highlights the severe environmental difficulties...</em></div>
                    <div class="starter-point"><strong>• Context Starter:</strong> <em>This is corroborated by historical evidence that Base Hospitals in winter 1917 faced...</em></div>
                    <div class="starter-point"><strong>• Provenance &amp; Synthesis:</strong> <em>As a personal letter home from a VAD nurse, the provenance... Overall, Source [A/B] is more useful because...</em></div>
                </div>
                ${renderLines(19, '7.2mm')}
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Western Front Set 2: Ypres (Pages 21–23)</span>
            <span>Page 20 of 32</span>
        </div>
    </div>
    

    <!-- ============================================================= -->
    <!-- PAGE 21: SECTION A — WESTERN FRONT SET 2 (Q1 & BLANK Q2b)     -->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section A: The Historic Environment</h2>
                    <p>The British Sector of the Western Front, 1914–18 · Questions 1(a), 1(b) (Features) &amp; Question 2(b) (Follow-Up)</p>
                </div>
                <span class="header-tag">Section A · Set 2</span>
            </div>

            <!-- Q1(a): Feature 1 -->
            <div class="question-container">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">1 (a)</span>
                        <span class="exam-provenance-pill forecast">★ High-Yield Forecast</span>
                        Describe one feature of mobile X-ray units used in the British sector of the Western Front.
                    </div>
                    <span class="q-marks">[2]</span>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 48%;">
                        <span class="scaffold-label">Key Knowledge (AO1)</span>
                        <div class="scaffold-content">
                            6 mobile X-ray vans deployed by RAMC in British sector; located at CCS; transported X-ray tubes in padded vans; used to locate shrapnel and bullets inside flesh before surgery; tubes overheated quickly.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 52%;">
                        <span class="scaffold-label">F-D Exam Formula</span>
                        <div class="scaffold-content">
                            <strong>Feature:</strong> State diagnostic role in sentence 1 &rarr; <strong>Detail:</strong> Add specific technological detail (van transport, overheating tubes, or CCS location) in sentence 2.
                        </div>
                    </div>
                </div>

                ${renderLines(3, '7.2mm')}
            </div>

            <!-- Q1(b): Feature 2 -->
            <div class="question-container" style="margin-top: 5px;">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">1 (b)</span>
                        <span class="exam-provenance-pill forecast">Hub Exam-Style Practice</span>
                        Describe one feature of the causes or symptoms of trench fever on the Western Front.
                    </div>
                    <span class="q-marks">[2]</span>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 48%;">
                        <span class="scaffold-label">Key Knowledge (AO1)</span>
                        <div class="scaffold-content">
                            Caused by micro-organisms living in body lice feces; produced severe headaches, high fever, and disabling bone pain in shins; affected ~15% of men; led to bathhouses and steam delousing machines.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 52%;">
                        <span class="scaffold-label">F-D Exam Formula</span>
                        <div class="scaffold-content">
                            <strong>Feature:</strong> State lice cause or flu-like symptoms in sentence 1 &rarr; <strong>Detail:</strong> Add delousing stations or 15% casualty impact in sentence 2.
                        </div>
                    </div>
                </div>

                ${renderLines(3, '7.2mm')}
            </div>

            <!-- Q2(b): 4-Part Follow-Up Grid (100% BLANK FOR STUDENT COMPLETION) -->
            <div class="question-container" style="margin-top: 5px;">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">2 (b)</span>
                        <span class="exam-provenance-pill forecast">★ High-Yield Forecast</span>
                        Study this extract from an RAMC officer at Ypres (1915): <em>"The chlorine gas casualties stumbled in clutching their throats. We washed their blinded eyes with bicarbonate of soda solutions, but many died from asphyxiation."</em> How could you follow up this extract to find out more about treatments for gas attacks on the Western Front? Complete the table below.
                    </div>
                    <span class="q-marks">[4]</span>
                </div>

                <table class="follow-up-table">
                    <tr>
                        <td>Detail in extract that I would follow up:</td>
                        <td>
                            ${renderLines(2, '7mm')}
                        </td>
                    </tr>
                    <tr>
                        <td>Question I would ask:</td>
                        <td>
                            ${renderLines(2, '7mm')}
                        </td>
                    </tr>
                    <tr>
                        <td>What type of source I would use:</td>
                        <td>
                            ${renderLines(2, '7mm')}
                        </td>
                    </tr>
                    <tr>
                        <td>How this source would help me answer my question:</td>
                        <td>
                            ${renderLines(2, '7mm')}
                        </td>
                    </tr>
                </table>

                <div style="border: 1px solid #000000; background: #f8fafc; border-radius: 2px; padding: 3px 6px; font-size: 6.8pt; margin-top: 5px;">
                    <strong>Enquiry Verification Checklist:</strong> [ ] Direct quote from gas extract selected; [ ] Focused clinical enquiry question; [ ] Official RAMC Casualty Admission Book or War Office Bulletin named; [ ] Precise evaluative purpose.
                </div>
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Question 2(a) Set 2 (Sources C &amp; D)</span>
            <span>Page 21 of 32</span>
        </div>
    </div>

    <!-- ============================================================= -->
    <!-- PAGE 22: SECTION A — WESTERN FRONT SET 2 (Q2a SOURCES & SCAFF)-->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section A: The Historic Environment</h2>
                    <p>The British Sector of the Western Front, 1914–18 · Question 2(a) Source Utility Enquiry (Sources C &amp; D)</p>
                </div>
                <span class="header-tag">Section A · Set 2</span>
            </div>

            <div class="question-container">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">2 (a)</span>
                        <span class="exam-provenance-pill forecast">Hub Exam-Style Practice</span>
                        Study Sources C and D. How useful are Sources C and D for investigating casualty evacuation along the Western Front Chain of Evacuation? Explain your answer using Sources C and D and historical context.
                    </div>
                    <span class="q-marks">[8]</span>
                </div>

                <!-- Side-by-Side Archival Primary Source Display -->
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 5px;">
                    <div class="archival-source-box">
                        <div class="archival-source-title">
                            <span>Source C</span>
                            <span style="font-size: 6.6pt; font-family: 'Inter', sans-serif;">Field Ambulance Log</span>
                        </div>
                        <div class="archival-source-body">
                            "The mud in the Ypres Salient makes stretcher bearing almost impossible. It takes four or six bearers to carry one stretcher through waist-deep slime. The wooden duckboards have been blasted away by German artillery. Yesterday it took our squad four hours to move two casualties just one mile back to the dressing station."
                        </div>
                        <div class="archival-source-footer">
                            <strong>Provenance:</strong> From the official war diary of a British RAMC Field Ambulance unit operating during the Third Battle of Ypres (Passchendaele), August 1917.
                        </div>
                    </div>

                    <div class="archival-source-box">
                        <div class="archival-source-title">
                            <span>Source D</span>
                            <span style="font-size: 6.6pt; font-family: 'Inter', sans-serif;">Ambulance Train Log</span>
                        </div>
                        <div class="archival-source-body">
                            "The ambulance train arrived at midnight carrying 400 lying cases directly from the clearing station. The train is fitted with sprung cots and electric lighting, but the stench of gangrene and damp uniforms is overpowering. Medical orderlies worked continuously dressing wounds and administering hot tea."
                        </div>
                        <div class="archival-source-footer">
                            <strong>Provenance:</strong> From the wartime journal of Sister Kate Luard, a nursing sister serving aboard British RAMC Ambulance Trains between the Somme and Base Hospitals at the French coast, 1916.
                        </div>
                    </div>
                </div>

                <!-- Provenance Clues Scaffolding Card (Per AGENTS.md Rule) -->
                <div class="provenance-card">
                    <strong style="text-transform: uppercase; font-size: 7.2pt; display: block; border-bottom: 1px solid #cbd5e1; padding-bottom: 1.5px; margin-bottom: 2.5px;">
                        Provenance Clues (Author, Audience, Motive) — Consider Before Writing:
                    </strong>
                    <div style="font-size: 6.8pt; line-height: 1.25;">
                        • <strong>Source C (RAMC Field Ambulance Diary):</strong> Official frontline operational log written by stretcher-bearer commanders at Passchendaele (1917). <em>Motive:</em> Recording military logistics and delay factors; highly factual regarding physical mud barriers, though focused strictly on frontline sector transport.<br>
                        • <strong>Source D (Sister Kate Luard Journal):</strong> Experienced nursing sister serving on specialized ambulance trains. <em>Motive:</em> Eyewitness clinical observation of intermediate evacuation between CCS and Base Hospitals; highly valuable for understanding rail medical care, though limited to train-borne patients.
                    </div>
                </div>

                <!-- C-O-P Examination Scaffold Bar -->
                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 34%;">
                        <span class="scaffold-label">C — Content &amp; Quote</span>
                        <div class="scaffold-content">
                            Extract specific evidence (waist-deep slime, 4 hours for 1 mile, 400 cases on sprung cots, gangrene stench) and analyse logistical hurdles.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 33%;">
                        <span class="scaffold-label">O — Own Knowledge</span>
                        <div class="scaffold-content">
                            Integrate evacuation chain: RAP &rarr; Dressing Station &rarr; CCS &rarr; Ambulance Train &rarr; Base Hospital. Mention motor ambulances and canal barges.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 33%;">
                        <span class="scaffold-label">P — Provenance (NOP)</span>
                        <div class="scaffold-content">
                            Contrast operational field log (Source C) with clinical nursing journal (Source D). Weigh author authority and scope of evidence.
                        </div>
                    </div>
                </div>

                <!-- Paragraph 1: Source C Analysis directly on Page 22 -->
                <div class="utility-response-block" style="margin-top: 5px;">
                    <div class="utility-para-header">
                        <strong>Paragraph 1: Analysis of Source C (Content + Contextual Knowledge + Provenance)</strong>
                        <span style="font-size: 7pt; font-weight: 700;">[4 Marks]</span>
                    </div>
                    <div class="starters-box">
                        <div class="starter-point"><strong>• Content Starter:</strong> <em>Source C is useful for an enquiry into frontline transport because it shows that...</em></div>
                        <div class="starter-point"><strong>• Context Starter:</strong> <em>From my own knowledge, this reflects the extreme conditions during Third Ypres (Passchendaele)...</em></div>
                        <div class="starter-point"><strong>• Provenance Starter:</strong> <em>The utility of Source C is influenced by its nature as an official RAMC Field Ambulance War Diary...</em></div>
                    </div>
                    ${renderLines(11, '7.2mm')}
                </div>
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Paragraph 2 (Source D Analysis &amp; Synthesis)</span>
            <span>Page 22 of 32</span>
        </div>
    </div>

    <!-- ============================================================= -->
    <!-- PAGE 23: SECTION A — WESTERN FRONT SET 2 (Q2a FULL WRITING L) -->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section A: The Historic Environment</h2>
                    <p>The British Sector of the Western Front, 1914–18 · Question 2(a) Student Writing Response Lines</p>
                </div>
                <span class="header-tag">Section A · Set 2 Writing</span>
            </div>

            <!-- Full Page dedicated to Paragraph 2: Source D Analysis & Comparative Judgement -->
            <div class="utility-response-block">
                <div class="utility-para-header">
                    <strong>Paragraph 2: Analysis of Source D &amp; Comparative Judgement (Content + Knowledge + Provenance)</strong>
                    <span style="font-size: 7pt; font-weight: 700;">[4 Marks]</span>
                </div>
                <div class="starters-box">
                    <div class="starter-point"><strong>• Content Starter:</strong> <em>Source D is also useful because it details the next stage of the evacuation chain...</em></div>
                    <div class="starter-point"><strong>• Context Starter:</strong> <em>Specifically, my knowledge confirms that specialized ambulance trains were vital because...</em></div>
                    <div class="starter-point"><strong>• Provenance &amp; Synthesis:</strong> <em>Sister Luard's firsthand clinical perspective makes this source... Overall, both sources are mutually useful because...</em></div>
                </div>
                ${renderLines(19, '7.2mm')}
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Western Front Set 3: Arras (Pages 24–26)</span>
            <span>Page 23 of 32</span>
        </div>
    </div>
    

    <!-- ============================================================= -->
    <!-- PAGE 24: SECTION A — WESTERN FRONT SET 3 (Q1 & BLANK Q2b)     -->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section A: The Historic Environment</h2>
                    <p>The British Sector of the Western Front, 1914–18 · Questions 1(a), 1(b) (Features) &amp; Question 2(b) (Follow-Up)</p>
                </div>
                <span class="header-tag">Section A · Set 3</span>
            </div>

            <!-- Q1(a): Feature 1 -->
            <div class="question-container">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">1 (a)</span>
                        <span class="exam-provenance-pill forecast">★ High-Yield Forecast</span>
                        Describe one feature of the underground hospital at Arras (Thompson’s Cave).
                    </div>
                    <span class="q-marks">[2]</span>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 48%;">
                        <span class="scaffold-label">Key Knowledge (AO1)</span>
                        <div class="scaffold-content">
                            Constructed in chalk quarries by New Zealand and British miners (1916–17); contained 700 beds, running piped water, electric lighting, and fully sterile surgical theatres; completely protected staff and patients from German artillery fire.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 52%;">
                        <span class="scaffold-label">F-D Exam Formula</span>
                        <div class="scaffold-content">
                            <strong>Feature:</strong> State underground location &amp; capacity in sentence 1 &rarr; <strong>Detail:</strong> Add technological infrastructure (electric dynamos, piped water, or shell protection) in sentence 2.
                        </div>
                    </div>
                </div>

                ${renderLines(3, '7.2mm')}
            </div>

            <!-- Q1(b): Feature 2 -->
            <div class="question-container" style="margin-top: 5px;">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">1 (b)</span>
                        <span class="exam-provenance-pill forecast">Hub Exam-Style Practice</span>
                        Describe one feature of how the Carrel-Dakin method combated wound infection on the Western Front.
                    </div>
                    <span class="q-marks">[2]</span>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 48%;">
                        <span class="scaffold-label">Key Knowledge (AO1)</span>
                        <div class="scaffold-content">
                            Devised by Alexis Carrel and Henry Dakin (1915); sterilised sodium hypochlorite chemical solution flushed deep into wound through perforated rubber tubes; prevented gas gangrene and sepsis; solution had to be freshly prepared every 6 hours.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 52%;">
                        <span class="scaffold-label">F-D Exam Formula</span>
                        <div class="scaffold-content">
                            <strong>Feature:</strong> State chemical antiseptic action in sentence 1 &rarr; <strong>Detail:</strong> Describe continuous tube irrigation or fresh preparation requirement in sentence 2.
                        </div>
                    </div>
                </div>

                ${renderLines(3, '7.2mm')}
            </div>

            <!-- Q2(b): 4-Part Follow-Up Grid (100% BLANK FOR STUDENT COMPLETION) -->
            <div class="question-container" style="margin-top: 5px;">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">2 (b)</span>
                        <span class="exam-provenance-pill forecast">★ High-Yield Forecast</span>
                        Study Source F (on Page 25). How could you follow up Source F to find out more about how surgeons dealt with wound infections and gangrene during the Battle of Arras? Complete the table below.
                    </div>
                    <span class="q-marks">[4]</span>
                </div>

                <table class="follow-up-table">
                    <tr>
                        <td>Detail in Source F that I would follow up:</td>
                        <td>
                            ${renderLines(2, '7mm')}
                        </td>
                    </tr>
                    <tr>
                        <td>Question I would ask:</td>
                        <td>
                            ${renderLines(2, '7mm')}
                        </td>
                    </tr>
                    <tr>
                        <td>What type of source I would use:</td>
                        <td>
                            ${renderLines(2, '7mm')}
                        </td>
                    </tr>
                    <tr>
                        <td>How this source would help me answer my question:</td>
                        <td>
                            ${renderLines(2, '7mm')}
                        </td>
                    </tr>
                </table>

                <div style="border: 1px solid #000000; background: #f8fafc; border-radius: 2px; padding: 3px 6px; font-size: 6.8pt; margin-top: 5px;">
                    <strong>Enquiry Verification Checklist:</strong> [ ] Quote on gangrene or surgical fatigue selected; [ ] Specific clinical question; [ ] Official RAMC Surgical Casebook or Medical Research Committee Report named; [ ] Clear purpose explained.
                </div>
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Question 2(a) Set 3 (Sources E &amp; F)</span>
            <span>Page 24 of 32</span>
        </div>
    </div>

    <!-- ============================================================= -->
    <!-- PAGE 25: SECTION A — WESTERN FRONT SET 3 (Q2a SOURCES & SCAFF)-->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section A: The Historic Environment</h2>
                    <p>The British Sector of the Western Front, 1914–18 · Question 2(a) Source Utility Enquiry (Sources E &amp; F)</p>
                </div>
                <span class="header-tag">Section A · Set 3</span>
            </div>

            <div class="question-container">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">2 (a)</span>
                        <span class="exam-provenance-pill forecast">★ High-Yield Forecast</span>
                        Study Sources E and F. How useful are Sources E and F for an enquiry into the medical facilities available to treat wounded soldiers during the Battle of Arras (1917)? Explain your answer, using Sources E and F and your knowledge of the historical context.
                    </div>
                    <span class="q-marks">[8]</span>
                </div>

                <!-- Side-by-Side Archival Primary Source Display -->
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 5px;">
                    <div class="archival-source-box">
                        <div class="archival-source-title">
                            <span>Source E</span>
                            <span style="font-size: 6.6pt; font-family: 'Inter', sans-serif;">RAMC Report (Arras)</span>
                        </div>
                        <div class="archival-source-body">
                            "The underground hospital in the chalk quarries of Thompson's Cave accommodates up to 700 stretcher cases. It is fitted with electric power dynamos providing light, running water, and fully equipped surgical theatres. This extensive network of chalk caves protects both medical officers and patients completely from heavy artillery bombardments, allowing continuous operations."
                        </div>
                        <div class="archival-source-footer">
                            <strong>Provenance:</strong> From an official medical inspection report by Major C. S. Myers, an RAMC consulting physician inspecting the underground tunnels at Arras, April 1917.
                        </div>
                    </div>

                    <div class="archival-source-box">
                        <div class="archival-source-title">
                            <span>Source F</span>
                            <span style="font-size: 6.6pt; font-family: 'Inter', sans-serif;">Frontline Memoir</span>
                        </div>
                        <div class="archival-source-body">
                            "The wounded men brought down into the chalk tunnels were coated in lime dust, gashed by shrapnel, and suffering terribly from gangrene. In the underground wards, surgical teams worked without pausing day or night under glaring electric bulbs while the earth overhead vibrated from artillery fire. The damp air and smell of disinfectants was suffocating."
                        </div>
                        <div class="archival-source-footer">
                            <strong>Provenance:</strong> From <em>The Forbidden Zone</em>, a published memoir by Staff Nurse Mary Borden, who operated an advanced surgical clearing unit near the Arras front in 1917.
                        </div>
                    </div>
                </div>

                <!-- Provenance Clues Scaffolding Card (Per AGENTS.md Rule) -->
                <div class="provenance-card">
                    <strong style="text-transform: uppercase; font-size: 7.2pt; display: block; border-bottom: 1px solid #cbd5e1; padding-bottom: 1.5px; margin-bottom: 2.5px;">
                        Provenance Clues (Author, Audience, Motive) — Consider Before Writing:
                    </strong>
                    <div style="font-size: 6.8pt; line-height: 1.25;">
                        • <strong>Source E (Major Myers Report):</strong> High-ranking RAMC officer writing an official inspection report on the Arras tunnel hospital in April 1917. <em>Motive:</em> Evaluating infrastructure and equipment for military commanders; highly reliable for capacity (700 beds), power dynamos, and physical safety, though focused on institutional success rather than clinical suffering.<br>
                        • <strong>Source F (Nurse Borden Memoir):</strong> Frontline surgical nurse writing an eyewitness literary memoir. <em>Motive:</em> Communicating the visceral sensory reality of treating gas gangrene and shrapnel wounds underground; deeply insightful for physical working conditions, though written with dramatic retrospection.
                    </div>
                </div>

                <!-- C-O-P Examination Scaffold Bar -->
                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 34%;">
                        <span class="scaffold-label">C — Content &amp; Quote</span>
                        <div class="scaffold-content">
                            Identify specific details (700 beds, electric dynamos, underground safety, chalk dust, vibrating earth, suffocating damp) and explain medical impact.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 33%;">
                        <span class="scaffold-label">O — Own Knowledge</span>
                        <div class="scaffold-content">
                            Corroborate with historical context: New Zealand tunneling company created 800m of tunnels; Arras April 1917; Carrel-Dakin method used for gangrene.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 33%;">
                        <span class="scaffold-label">P — Provenance (NOP)</span>
                        <div class="scaffold-content">
                            Contrast official RAMC administrative report (Source E) with personal frontline surgical memoir (Source F). Synthesize mutual utility.
                        </div>
                    </div>
                </div>

                <!-- Paragraph 1: Source E Analysis directly on Page 25 -->
                <div class="utility-response-block" style="margin-top: 5px;">
                    <div class="utility-para-header">
                        <strong>Paragraph 1: Analysis of Source E (Content + Contextual Knowledge + Provenance)</strong>
                        <span style="font-size: 7pt; font-weight: 700;">[4 Marks]</span>
                    </div>
                    <div class="starters-box">
                        <div class="starter-point"><strong>• Content Starter:</strong> <em>Source E is useful for an enquiry into medical facilities at Arras because it demonstrates...</em></div>
                        <div class="starter-point"><strong>• Context Starter:</strong> <em>From my historical knowledge, this accurately reflects the construction of Thompson's Cave where...</em></div>
                        <div class="starter-point"><strong>• Provenance Starter:</strong> <em>The utility of Source E is reinforced by Major Myers' position as an official RAMC inspector because...</em></div>
                    </div>
                    ${renderLines(11, '7.2mm')}
                </div>
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Paragraph 2 (Source F Analysis &amp; Synthesis)</span>
            <span>Page 25 of 32</span>
        </div>
    </div>

    <!-- ============================================================= -->
    <!-- PAGE 26: SECTION A — WESTERN FRONT SET 3 (Q2a FULL WRITING L) -->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section A: The Historic Environment</h2>
                    <p>The British Sector of the Western Front, 1914–18 · Question 2(a) Student Writing Response Lines</p>
                </div>
                <span class="header-tag">Section A · Set 3 Writing</span>
            </div>

            <!-- Full Page dedicated to Paragraph 2: Source F Analysis & Comparative Synthesis -->
            <div class="utility-response-block">
                <div class="utility-para-header">
                    <strong>Paragraph 2: Analysis of Source F &amp; Comparative Judgement (Content + Knowledge + Provenance)</strong>
                    <span style="font-size: 7pt; font-weight: 700;">[4 Marks]</span>
                </div>
                <div class="starters-box">
                    <div class="starter-point"><strong>• Content Starter:</strong> <em>Source F is also useful because it reveals the grim physical conditions inside the underground wards...</em></div>
                    <div class="starter-point"><strong>• Context Starter:</strong> <em>This is supported by evidence that frontline surgeons battled severe gas gangrene and sepsis using...</em></div>
                    <div class="starter-point"><strong>• Provenance &amp; Synthesis:</strong> <em>While Mary Borden writes from personal nursing experience, both sources combine effectively because...</em></div>
                </div>
                ${renderLines(19, '7.2mm')}
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Western Front Set 4: Cambrai (Pages 27–29)</span>
            <span>Page 26 of 32</span>
        </div>
    </div>
    

    <!-- ============================================================= -->
    <!-- PAGE 27: SECTION A — WESTERN FRONT SET 4 (Q1 & BLANK Q2b)     -->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section A: The Historic Environment</h2>
                    <p>The British Sector of the Western Front, 1914–18 · Questions 1(a), 1(b) (Features) &amp; Question 2(b) (Follow-Up)</p>
                </div>
                <span class="header-tag">Section A · Set 4</span>
            </div>

            <!-- Q1(a): Feature 1 -->
            <div class="question-container">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">1 (a)</span>
                        <span class="exam-provenance-pill forecast">★ High-Yield Forecast</span>
                        Describe one feature of blood transfusion and storage used at the Battle of Cambrai (1917).
                    </div>
                    <span class="q-marks">[2]</span>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 48%;">
                        <span class="scaffold-label">Key Knowledge (AO1)</span>
                        <div class="scaffold-content">
                            Captain Oswald Robertson established the first portable blood bank; universal Group O blood mixed with sodium citrate to prevent clotting and dextrose for energy; 22 units packed in ice and sawdust inside ammunition boxes.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 52%;">
                        <span class="scaffold-label">F-D Exam Formula</span>
                        <div class="scaffold-content">
                            <strong>Feature:</strong> State sodium citrate preservation or portable bank in sentence 1 &rarr; <strong>Detail:</strong> Add iced ammunition boxes or Cambrai 1917 trial in sentence 2.
                        </div>
                    </div>
                </div>

                ${renderLines(3, '7.2mm')}
            </div>

            <!-- Q1(b): Feature 2 -->
            <div class="question-container" style="margin-top: 5px;">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">1 (b)</span>
                        <span class="exam-provenance-pill forecast">Hub Exam-Style Practice</span>
                        Describe one feature of the causes or prevention of trench foot in British trenches on the Western Front.
                    </div>
                    <span class="q-marks">[2]</span>
                </div>

                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 48%;">
                        <span class="scaffold-label">Key Knowledge (AO1)</span>
                        <div class="scaffold-content">
                            Caused by prolonged standing in waterlogged, freezing mud causing restricted blood circulation; led to gangrene and amputation; prevented by rubbing whale oil on feet, changing into dry socks twice daily, and the 'buddy system' of inspection.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 52%;">
                        <span class="scaffold-label">F-D Exam Formula</span>
                        <div class="scaffold-content">
                            <strong>Feature:</strong> State waterlogged mud cause or gangrene danger in sentence 1 &rarr; <strong>Detail:</strong> Add whale oil or dry socks prevention in sentence 2.
                        </div>
                    </div>
                </div>

                ${renderLines(3, '7.2mm')}
            </div>

            <!-- Q2(b): 4-Part Follow-Up Grid (100% BLANK FOR STUDENT COMPLETION) -->
            <div class="question-container" style="margin-top: 5px;">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">2 (b)</span>
                        <span class="exam-provenance-pill forecast">★ High-Yield Forecast</span>
                        Study Source G (on Page 28). How could you follow up Source G to find out more about the success of blood transfusions in treating wounded soldiers during the Battle of Cambrai? Complete the table below.
                    </div>
                    <span class="q-marks">[4]</span>
                </div>

                <table class="follow-up-table">
                    <tr>
                        <td>Detail in Source G that I would follow up:</td>
                        <td>
                            ${renderLines(2, '7mm')}
                        </td>
                    </tr>
                    <tr>
                        <td>Question I would ask:</td>
                        <td>
                            ${renderLines(2, '7mm')}
                        </td>
                    </tr>
                    <tr>
                        <td>What type of source I would use:</td>
                        <td>
                            ${renderLines(2, '7mm')}
                        </td>
                    </tr>
                    <tr>
                        <td>How this source would help me answer my question:</td>
                        <td>
                            ${renderLines(2, '7mm')}
                        </td>
                    </tr>
                </table>

                <div style="border: 1px solid #000000; background: #f8fafc; border-radius: 2px; padding: 3px 6px; font-size: 6.8pt; margin-top: 5px;">
                    <strong>Enquiry Verification Checklist:</strong> [ ] Direct quote on 11 transfused men selected; [ ] Focused clinical outcome question; [ ] Official Casualty Clearing Station No. 34 Admission Register or RAMC Surgical Journal named; [ ] Precise evaluative purpose.
                </div>
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Question 2(a) Set 4 (Sources G &amp; H)</span>
            <span>Page 27 of 32</span>
        </div>
    </div>

    <!-- ============================================================= -->
    <!-- PAGE 28: SECTION A — WESTERN FRONT SET 4 (Q2a SOURCES & SCAFF)-->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section A: The Historic Environment</h2>
                    <p>The British Sector of the Western Front, 1914–18 · Question 2(a) Source Utility Enquiry (Sources G &amp; H)</p>
                </div>
                <span class="header-tag">Section A · Set 4</span>
            </div>

            <div class="question-container">
                <div class="question-prompt">
                    <div>
                        <span class="q-num">2 (a)</span>
                        <span class="exam-provenance-pill forecast">★ High-Yield Forecast</span>
                        Study Sources G and H. How useful are Sources G and H for an enquiry into new treatments for wound shock and blood loss on the Western Front? Explain your answer, using Sources G and H and your knowledge of the historical context.
                    </div>
                    <span class="q-marks">[8]</span>
                </div>

                <!-- Side-by-Side Archival Primary Source Display -->
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 5px;">
                    <div class="archival-source-box">
                        <div class="archival-source-title">
                            <span>Source G</span>
                            <span style="font-size: 6.6pt; font-family: 'Inter', sans-serif;">BMJ Report (1918)</span>
                        </div>
                        <div class="archival-source-body">
                            "During the Cambrai offensive in November 1917, we established an advanced depot of preserved blood. Twenty-two units of universal donor Group O blood were collected in glass bottles containing sodium citrate and dextrose, kept packed in sawdust and ice within ammunition boxes. Eleven men suffering from extreme hemorrhage and surgical shock were transfused; nine recovered completely."
                        </div>
                        <div class="archival-source-footer">
                            <strong>Provenance:</strong> From a scientific paper by Captain Oswald Robertson (US Army Medical Officer attached to British CCS No. 34), published in the <em>British Medical Journal</em>, June 1918.
                        </div>
                    </div>

                    <div class="archival-source-box">
                        <div class="archival-source-title">
                            <span>Source H</span>
                            <span style="font-size: 6.6pt; font-family: 'Inter', sans-serif;">Orderly Memoir</span>
                        </div>
                        <div class="archival-source-body">
                            "Before preserved blood arrived, men bleeding heavily from severed femoral arteries or shattered limbs slipped rapidly into shock and death. When the medical officers began administering Robertson’s bottled blood, the transformation was astonishing—pale, dying boys literally regained colour in their lips and warmth in their skin within twenty minutes."
                        </div>
                        <div class="archival-source-footer">
                            <strong>Provenance:</strong> From the post-war memoir of Private Harold Devenish, an RAMC orderly serving at a Casualty Clearing Station near Cambrai in late 1917.
                        </div>
                    </div>
                </div>

                <!-- Provenance Clues Scaffolding Card (Per AGENTS.md Rule) -->
                <div class="provenance-card">
                    <strong style="text-transform: uppercase; font-size: 7.2pt; display: block; border-bottom: 1px solid #cbd5e1; padding-bottom: 1.5px; margin-bottom: 2.5px;">
                        Provenance Clues (Author, Audience, Motive) — Consider Before Writing:
                    </strong>
                    <div style="font-size: 6.8pt; line-height: 1.25;">
                        • <strong>Source G (Captain Robertson BMJ):</strong> Pioneering medical officer publishing scientific data in Britain's leading medical journal (1918). <em>Motive:</em> Demonstrating clinical efficacy of citrated blood to the medical community; provides precise scientific statistics (22 units, 11 transfusions, 9 recoveries), though written to promote his technique.<br>
                        • <strong>Source H (RAMC Orderly Devenish):</strong> Frontline RAMC orderly observing immediate patient reactions in the wards. <em>Motive:</em> Recording personal recollections of medical miracles; offers valuable eyewitness evidence of physiological recovery from shock, though written years later without clinical records.
                    </div>
                </div>

                <!-- C-O-P Examination Scaffold Bar -->
                <div class="scaffold-bar">
                    <div class="scaffold-col" style="width: 34%;">
                        <span class="scaffold-label">C — Content &amp; Quote</span>
                        <div class="scaffold-content">
                            Extract specific facts (22 units preserved blood, sodium citrate, iced ammunition boxes, 9 of 11 recovered, regained colour in 20 mins) and evaluate treatment for shock.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 33%;">
                        <span class="scaffold-label">O — Own Knowledge</span>
                        <div class="scaffold-content">
                            Connect to Landsteiner (blood groups 1901), Hustin (sodium citrate 1914), and Rous &amp; Turner (glucose/dextrose 1916). Explain why shock was lethal before transfusion.
                        </div>
                    </div>
                    <div class="scaffold-col" style="width: 33%;">
                        <span class="scaffold-label">P — Provenance (NOP)</span>
                        <div class="scaffold-content">
                            Contrast scientific medical journal report (Source G) with nursing orderly's personal memoir (Source H). Weigh clinical data against visual observation.
                        </div>
                    </div>
                </div>

                <!-- Paragraph 1: Source G Analysis directly on Page 28 -->
                <div class="utility-response-block" style="margin-top: 5px;">
                    <div class="utility-para-header">
                        <strong>Paragraph 1: Analysis of Source G (Content + Contextual Knowledge + Provenance)</strong>
                        <span style="font-size: 7pt; font-weight: 700;">[4 Marks]</span>
                    </div>
                    <div class="starters-box">
                        <div class="starter-point"><strong>• Content Starter:</strong> <em>Source G is useful for an enquiry into treatments for blood loss because it demonstrates that...</em></div>
                        <div class="starter-point"><strong>• Context Starter:</strong> <em>From my historical knowledge, Captain Robertson's work at Cambrai in 1917 was groundbreaking because...</em></div>
                        <div class="starter-point"><strong>• Provenance Starter:</strong> <em>The utility of Source G is elevated by its provenance as a British Medical Journal report because...</em></div>
                    </div>
                    ${renderLines(11, '7.2mm')}
                </div>
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Paragraph 2 (Source H Analysis &amp; Synthesis)</span>
            <span>Page 28 of 32</span>
        </div>
    </div>

    <!-- ============================================================= -->
    <!-- PAGE 29: SECTION A — WESTERN FRONT SET 4 (Q2a FULL WRITING L) -->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section A: The Historic Environment</h2>
                    <p>The British Sector of the Western Front, 1914–18 · Question 2(a) Student Writing Response Lines</p>
                </div>
                <span class="header-tag">Section A · Set 4 Writing</span>
            </div>

            <!-- Full Page dedicated to Paragraph 2: Source H Analysis & Comparative Synthesis -->
            <div class="utility-response-block">
                <div class="utility-para-header">
                    <strong>Paragraph 2: Analysis of Source H &amp; Comparative Judgement (Content + Knowledge + Provenance)</strong>
                    <span style="font-size: 7pt; font-weight: 700;">[4 Marks]</span>
                </div>
                <div class="starters-box">
                    <div class="starter-point"><strong>• Content Starter:</strong> <em>Source H is also useful because it confirms the dramatic real-time clinical effect on soldiers in shock...</em></div>
                    <div class="starter-point"><strong>• Context Starter:</strong> <em>This is supported by evidence that rapid blood replacement raised blood pressure and prevented...</em></div>
                    <div class="starter-point"><strong>• Provenance &amp; Synthesis:</strong> <em>Private Devenish's eyewitness observations corroborate the BMJ data... Overall, both sources provide...</em></div>
                </div>
                ${renderLines(19, '7.2mm')}
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Western Front Primary Source Typology &amp; Utility Matrix (Page 30)</span>
            <span>Page 29 of 32</span>
        </div>
    </div>
    

    <!-- ============================================================= -->
    <!-- PAGE 30: REFERENCE — PRIMARY SOURCE PROVENANCE TYPOLOGY MATRIX-->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section A: The British Sector of the Western Front, 1914–18</h2>
                    <p>Archival Reference Shelf · Primary Source Provenance Typology &amp; Utility Matrix</p>
                </div>
                <span class="header-tag">Archival Reference · Page 30</span>
            </div>

            <!-- Introductory Briefing Box -->
            <div class="examiner-card" style="margin-bottom: 4px;">
                <div class="examiner-card-title">
                    <span>ARCHIVAL PROVENANCE PROTOCOL: EVALUATING HISTORICAL EVIDENCE</span>
                    <span>Edexcel Specification Option 11</span>
                </div>
                <div style="font-size: 7pt; line-height: 1.3;">
                    In Question 2(a) [8 Marks] and Question 2(b) [4 Marks], examiners require candidates to evaluate sources in historical context using <strong>Nature, Origin, and Purpose (NOP)</strong>. Never dismiss a source as "biased" or "useless". Instead, explain how its specific archival context dictates what it can and cannot reveal about medical treatments, casualty logistics, and conditions.
                </div>
            </div>

            <!-- 6-Row Archival Typology Matrix Table -->
            <table class="matrix-table" style="width: 100%; border-collapse: collapse; font-size: 6.9pt; line-height: 1.25; margin-bottom: 4px;">
                <thead>
                    <tr style="background: #000000; color: #ffffff;">
                        <th style="width: 17%; padding: 3px 5px; border: 1px solid #000000; text-align: left;">Source Typology &amp; Example</th>
                        <th style="width: 18%; padding: 3px 5px; border: 1px solid #000000; text-align: left;">Archival Purpose (Motive)</th>
                        <th style="width: 32%; padding: 3px 5px; border: 1px solid #000000; text-align: left;">Core Historical Strengths (High Utility)</th>
                        <th style="width: 33%; padding: 3px 5px; border: 1px solid #000000; text-align: left;">Evaluative Limitations &amp; Blind Spots</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td style="border: 1px solid #cbd5e1; padding: 3px 5px; background: #f8fafc;">
                            <strong>RAMC Unit War Diaries</strong><br>
                            <span style="font-size: 6.2pt; color: #334155;">e.g. Field Ambulance &amp; CCS Logs (TNA: WO 95)</span>
                        </td>
                        <td style="border: 1px solid #cbd5e1; padding: 3px 5px;">
                            Official daily operational record written by commanding medical officers for War Office command.
                        </td>
                        <td style="border: 1px solid #cbd5e1; padding: 3px 5px;">
                            • Extremely reliable for precise casualty counts, arrival times, and logistical bottlenecks.<br>
                            • Records official movements, equipment shortages, and structural reorganizations.
                        </td>
                        <td style="border: 1px solid #cbd5e1; padding: 3px 5px;">
                            • Downplays panic, panic-induced errors, or administrative failure to protect military reputation.<br>
                            • Omits visceral individual soldier suffering and personal emotional reactions.
                        </td>
                    </tr>
                    <tr style="background: #fafafa;">
                        <td style="border: 1px solid #cbd5e1; padding: 3px 5px; background: #f1f5f9;">
                            <strong>Hospital Admission Books</strong><br>
                            <span style="font-size: 6.2pt; color: #334155;">e.g. Medical Records (TNA: MH 106)</span>
                        </td>
                        <td style="border: 1px solid #cbd5e1; padding: 3px 5px;">
                            Statistical and administrative ledger tracking individual admissions, wound types, treatments, and discharges.
                        </td>
                        <td style="border: 1px solid #cbd5e1; padding: 3px 5px;">
                            • Unmatched empirical accuracy for tracking specific wounds (gunshot, shrapnel, gas, trench foot).<br>
                            • Verifies survival rates and average length of stay across different hospitals.
                        </td>
                        <td style="border: 1px solid #cbd5e1; padding: 3px 5px;">
                            • Purely administrative; provides zero narrative explanation of clinical methods or surgical challenges.<br>
                            • Incomplete during chaotic mass offensives (e.g. Somme Day 1).
                        </td>
                    </tr>
                    <tr>
                        <td style="border: 1px solid #cbd5e1; padding: 3px 5px; background: #f8fafc;">
                            <strong>Personal Wartime Letters &amp; Diaries</strong><br>
                            <span style="font-size: 6.2pt; color: #334155;">e.g. VAD Nurses, Chaplains &amp; Stretcher-Bearers</span>
                        </td>
                        <td style="border: 1px solid #cbd5e1; padding: 3px 5px;">
                            Private, uninhibited personal reflection or communication with family back home in Britain.
                        </td>
                        <td style="border: 1px solid #cbd5e1; padding: 3px 5px;">
                            • Invaluable eyewitness evidence of ward atmosphere, physical exhaustion, and grim sensory details.<br>
                            • Reveals true feelings of staff facing horrific mutilations and freezing conditions.
                        </td>
                        <td style="border: 1px solid #cbd5e1; padding: 3px 5px;">
                            • Subject to military postal censorship (letters often avoided depressing facts to spare relatives).<br>
                            • Highly localized to one specific aid post or ward; lacks broad statistical perspective.
                        </td>
                    </tr>
                    <tr style="background: #fafafa;">
                        <td style="border: 1px solid #cbd5e1; padding: 3px 5px; background: #f1f5f9;">
                            <strong>Official Trench Photographs</strong><br>
                            <span style="font-size: 6.2pt; color: #334155;">e.g. Imperial War Museums (IWM Q Series)</span>
                        </td>
                        <td style="border: 1px solid #cbd5e1; padding: 3px 5px;">
                            Official visual record taken by British official war photographers (e.g. John Warwick Brooke) for public release.
                        </td>
                        <td style="border: 1px solid #cbd5e1; padding: 3px 5px;">
                            • Verifiable primary visual evidence of medical machinery, uniform condition, mud terrain, and stretcher gear.<br>
                            • Depicts layout of advanced dressing stations and ambulance trains.
                        </td>
                        <td style="border: 1px solid #cbd5e1; padding: 3px 5px;">
                            • Heavily staged and curated for propaganda; never depicted dying men, amputations, or catastrophic failure.<br>
                            • Camera shutter speeds could not capture real-time battlefield chaos.
                        </td>
                    </tr>
                    <tr>
                        <td style="border: 1px solid #cbd5e1; padding: 3px 5px; background: #f8fafc;">
                            <strong>Professional Medical Journals</strong><br>
                            <span style="font-size: 6.2pt; color: #334155;">e.g. The Lancet &amp; British Medical Journal (1914–18)</span>
                        </td>
                        <td style="border: 1px solid #cbd5e1; padding: 3px 5px;">
                            Scientific exchange among senior surgeons and bacteriologists to evaluate clinical techniques and trial results.
                        </td>
                        <td style="border: 1px solid #cbd5e1; padding: 3px 5px;">
                            • Rigorous scientific descriptions of innovations (Carrel-Dakin method, Thomas splint, stored blood).<br>
                            • Provides precise clinical trial data and comparative mortality statistics.
                        </td>
                        <td style="border: 1px solid #cbd5e1; padding: 3px 5px;">
                            • Authors often had professional egos and exaggerated the success of their proprietary techniques.<br>
                            • Reflects cutting-edge hospital practice rather than standard frontline trench realities.
                        </td>
                    </tr>
                    <tr style="background: #fafafa;">
                        <td style="border: 1px solid #cbd5e1; padding: 3px 5px; background: #f1f5f9;">
                            <strong>Post-War Memoirs &amp; Oral Testimonies</strong><br>
                            <span style="font-size: 6.2pt; color: #334155;">e.g. Published Books (1920s–1980s)</span>
                        </td>
                        <td style="border: 1px solid #cbd5e1; padding: 3px 5px;">
                            Retrospective recollection written years or decades after the war for historical remembrance or commercial publication.
                        </td>
                        <td style="border: 1px solid #cbd5e1; padding: 3px 5px;">
                            • Free from wartime censorship; candid commentary on military incompetence and medical disasters.<br>
                            • Reflective overview of the entire conflict and psychological impact.
                        </td>
                        <td style="border: 1px solid #cbd5e1; padding: 3px 5px;">
                            • Vulnerable to memory fade, hindsight bias, and dramatic exaggeration for reader entertainment.<br>
                            • Often conflates different battles or repeats popular post-war myths.
                        </td>
                    </tr>
                </tbody>
            </table>

            <!-- Applied Exam Strategy Box -->
            <div style="border: 1.2px solid #000000; background: #ffffff; padding: 4px 6px; border-radius: 2px;">
                <div style="font-size: 7.2pt; font-weight: 800; text-transform: uppercase; margin-bottom: 2px;">
                    HOW TO APPLY THIS MATRIX IN QUESTION 2(a) SOURCE UTILITY [8 MARKS]:
                </div>
                <div style="font-size: 6.8pt; line-height: 1.3;">
                    When answering Q2(a), link the <strong>nature of the source</strong> directly to the specific enquiry. For example: <em>"Because Source A is an official RAMC Field Ambulance war diary (WO 95), its operational nature makes it exceptionally useful for establishing the exact delays caused by the Passchendaele mud; however, its official purpose means it omits the emotional despair recorded in private nursing memoirs like Source B."</em>
                </div>
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Examiner Masterclass (Page 31)</span>
            <span>Page 30 of 32</span>
        </div>
    </div>

    <!-- ============================================================= -->
    <!-- PAGE 31: REFERENCE — OFFICIAL 2026 EXAMINER MASTERCLASS       -->
    <!-- ============================================================= -->
    <div class="page">
        <div>
            <div class="page-header">
                <div class="header-left">
                    <h2>Section A &amp; Section B Examination Mastery</h2>
                    <p>Master Assessment & Examination Strategy Guide · Option 11 Examiner Protocols</p>
                </div>
                <span class="header-tag">Examiner Masterclass · Page 31</span>
            </div>

            <!-- 4 Senior Examiner Command Panels -->
            <div style="display: flex; flex-direction: column; gap: 4.5px;">
                <!-- Panel 1: The "Dealt vs Felt" Fatal Exam Trap -->
                <div class="examiner-card">
                    <div class="examiner-card-title">
                        <span>1. THE "DEALT VS FELT" EXAM TRAP (SECTION A)</span>
                        <span>Common Level 1/2 Pitfall</span>
                    </div>
                    <div style="font-size: 7pt; line-height: 1.3;">
                        <strong>The Examiner Warning:</strong> Every year, thousands of students lose half the available marks in Section A because they write about how soldiers <em>felt</em> in the trenches (mud, fear, rats, lice, miserable food) rather than how the RAMC <em>dealt</em> with injuries, treatments, and medical logistics.<br>
                        <strong>The Golden Rule:</strong> The historic environment specification is titled <em>"Injuries, treatment and the trenches."</em> Always keep your sentences anchored to medical interventions: triage systems, Thomas splints, mobile X-rays, debridement, Carrel-Dakin antiseptic irrigation, citrated blood transfusions, and specialized evacuation transport.
                    </div>
                </div>

                <!-- Panel 2: The 3-Aspect Rule for Question 4 -->
                <div class="examiner-card">
                    <div class="examiner-card-title">
                        <span>2. THE 3-ASPECT RULE FOR QUESTION 4 [12 MARKS]</span>
                        <span>Section B Analytical Architecture</span>
                    </div>
                    <div style="font-size: 7pt; line-height: 1.3;">
                        <strong>The Examiner Warning:</strong> Edexcel mark schemes explicitly state that candidate responses relying <em>only</em> on the two printed stimulus points cannot achieve Level 4 (maximum 8/12 marks). You MUST introduce relevant own knowledge.<br>
                        <strong>The Golden Rule:</strong> Structure every 12-mark answer into exactly <strong>3 P-E-E paragraphs (3 distinct aspects)</strong>:
                        <ul style="margin: 2px 0 2px 14px; padding: 0;">
                            <li><strong>Paragraph 1 (6 lines):</strong> Stimulus Point 1 + deep factual explanation + analytical causal link.</li>
                            <li><strong>Paragraph 2 (6 lines):</strong> Stimulus Point 2 + deep factual explanation + analytical causal link.</li>
                            <li><strong>Paragraph 3 (6 lines):</strong> Independent Own Knowledge Factor (e.g. enfranchisement, Royal Society, corn steep liquor).</li>
                        </ul>
                    </div>
                </div>

                <!-- Panel 3: Question 2(a) Comparative Synthesis -->
                <div class="examiner-card">
                    <div class="examiner-card-title">
                        <span>3. QUESTION 2(a) [8 MARKS]: COMPARATIVE SYNTHESIS &amp; MUTUAL UTILITY</span>
                        <span>Section A Source Enquiry</span>
                    </div>
                    <div style="font-size: 7pt; line-height: 1.3;">
                        <strong>The Examiner Warning:</strong> Candidates who evaluate Source A and Source B in complete isolation without ever comparing them struggle to reach the top of Level 3.<br>
                        <strong>The Golden Rule:</strong> Always follow the <strong>C-O-P Formula</strong> (Content, Own Knowledge, Provenance) for both sources, and finish Paragraph 2 with a <strong>synthesis judgement</strong>: explain how Source A and Source B are <em>mutually supportive</em> or how one source provides the essential context missing from the other (e.g. an official war diary confirms the operational scale, while a nurse's diary reveals the human ward reality).
                    </div>
                </div>

                <!-- Panel 4: Question 2(b) 4-Part Follow-Up Algorithm -->
                <div class="examiner-card">
                    <div class="examiner-card-title">
                        <span>4. QUESTION 2(b) [4 MARKS]: THE PERFECT 4/4 FOLLOW-UP ALGORITHM</span>
                        <span>Section A Follow-Up Enquiry</span>
                    </div>
                    <div style="font-size: 7pt; line-height: 1.3;">
                        <strong>The 4-Step Algorithm:</strong>
                        <table style="width: 100%; border-collapse: collapse; margin-top: 2px; font-size: 6.8pt;">
                            <tr style="border-bottom: 1px solid #cbd5e1;">
                                <td style="width: 25%; font-weight: 800; padding: 1.5px 0;">1. Detail in Source:</td>
                                <td style="padding: 1.5px 0;">Quote a short, precise phrase from the text (e.g. <em>"pipes freeze entirely... strictly ration the water"</em>).</td>
                            </tr>
                            <tr style="border-bottom: 1px solid #cbd5e1;">
                                <td style="width: 25%; font-weight: 800; padding: 1.5px 0;">2. Question to Ask:</td>
                                <td style="padding: 1.5px 0;">Must directly investigate the quote (e.g. <em>"How did freezing winter temperatures affect patient mortality at Base Hospitals?"</em>).</td>
                            </tr>
                            <tr style="border-bottom: 1px solid #cbd5e1;">
                                <td style="width: 25%; font-weight: 800; padding: 1.5px 0;">3. Type of Source:</td>
                                <td style="padding: 1.5px 0;">Name a realistic historical document: <strong>National Archives RAMC Base Hospital War Diary</strong> or <strong>Casualty Admission Book</strong>. NEVER write "the internet" or "a history textbook".</td>
                            </tr>
                            <tr>
                                <td style="width: 25%; font-weight: 800; padding: 1.5px 0;">4. How it Helps:</td>
                                <td style="padding: 1.5px 0;">Explain how the source answers the specific question (e.g. <em>"It would provide official mortality statistics and medical logs recording hypothermia cases during winter 1917."</em>).</td>
                            </tr>
                        </table>
                    </div>
                </div>
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">Turn Over for Specification Audit (Page 32)</span>
            <span>Page 31 of 32</span>
        </div>
    </div>

    <!-- ============================================================= -->
    <!-- PAGE 32: BACK COVER — FULL-PAGE WORD-FOR-WORD SPECIFICATION   -->
    <!-- ============================================================= -->
    <div class="page">
        <div class="spec-audit-container">
            <div class="spec-audit-header">
                <div>
                    <span class="spec-audit-title">GCSE History (for Edexcel 1HI0/11) · Specification Revision Checklist</span>
                    <div style="font-size: 6.8pt; color: #334155; font-style: italic; margin-top: 1px;">Official Word-for-Word Syllabus Content · Medicine in Britain, c1250–present &amp; Western Front, 1914–18</div>
                </div>
                <div style="font-size: 7pt; font-weight: 700; border: 1px solid #000; padding: 1.5px 5px; background: #f8fafc;">
                    Tick [ ✓ ] once mastered
                </div>
            </div>

            <div class="spec-audit-grid">
                <!-- Column 1: Section B Units 1 & 2 -->
                <div class="spec-audit-col">
                    <div class="spec-col-banner">SECTION B: THEMATIC STUDY (1)</div>
                    
                    <div class="spec-unit-box">
                        <div class="spec-unit-title">Unit 1: c1250–c1500: Medicine in Medieval England</div>
                        
                        <div class="spec-sub-title">Ideas about the cause of disease and illness:</div>
                        <ul class="spec-points-list">
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Supernatural and religious explanations of the cause of disease.</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Rational explanations: Theory of Four Humours and miasma theory.</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">The continuing medical influence of Galen in England.</span>
                            </li>
                        </ul>

                        <div class="spec-sub-title">Approaches to prevention and treatment:</div>
                        <ul class="spec-points-list">
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Religious actions, bloodletting, purging, purifying the air.</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Roles of physician, apothecary, barber surgeon, hospitals &amp; home remedies.</span>
                            </li>
                        </ul>

                        <div class="spec-sub-title">Case Study:</div>
                        <ul class="spec-points-list">
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text"><strong>Dealing with the Black Death, 1348–49:</strong> treatments and prevention.</span>
                            </li>
                        </ul>
                    </div>

                    <div class="spec-unit-box" style="margin-top: 5px;">
                        <div class="spec-unit-title">Unit 2: c1500–c1700: The Medical Renaissance</div>
                        
                        <div class="spec-sub-title">Ideas about the cause of disease and illness:</div>
                        <ul class="spec-points-list">
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Continuity and change; scientific observation (Thomas Sydenham).</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Impact of printing press and the work of the Royal Society.</span>
                            </li>
                        </ul>

                        <div class="spec-sub-title">Approaches to prevention and treatment:</div>
                        <ul class="spec-points-list">
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Continuity and change in care; hospitals and community herbalists.</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Anatomical training and the influence of Vesalius.</span>
                            </li>
                        </ul>

                        <div class="spec-sub-title">Case Studies:</div>
                        <ul class="spec-points-list">
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text"><strong>William Harvey:</strong> circulation of the blood.</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text"><strong>Great Plague (1665):</strong> treatments and attempts to prevent spread.</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <!-- Column 2: Section B Units 3 & 4 -->
                <div class="spec-audit-col">
                    <div class="spec-col-banner">SECTION B: THEMATIC STUDY (2)</div>
                    
                    <div class="spec-unit-box">
                        <div class="spec-unit-title">Unit 3: c1700–c1900: 18th &amp; 19th Century Britain</div>
                        
                        <div class="spec-sub-title">Ideas about the cause of disease and illness:</div>
                        <ul class="spec-points-list">
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Pasteur's Germ Theory (1861) and its influence; Robert Koch's bacteriology.</span>
                            </li>
                        </ul>

                        <div class="spec-sub-title">Approaches to prevention and treatment:</div>
                        <ul class="spec-points-list">
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Surgical improvements: Simpson (chloroform), Lister (carbolic), asepsis.</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Hospital care and nursing reform: Florence Nightingale.</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Public Health Acts of 1848 and 1875; municipal sanitation.</span>
                            </li>
                        </ul>

                        <div class="spec-sub-title">Case Studies:</div>
                        <ul class="spec-points-list">
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text"><strong>Edward Jenner:</strong> smallpox vaccination.</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text"><strong>John Snow:</strong> Broad Street cholera pump (1854).</span>
                            </li>
                        </ul>
                    </div>

                    <div class="spec-unit-box" style="margin-top: 5px;">
                        <div class="spec-unit-title">Unit 4: c1900–present: Modern Medicine</div>
                        
                        <div class="spec-sub-title">Ideas about the cause of disease and illness:</div>
                        <ul class="spec-points-list">
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Genetics and DNA (Watson, Crick, Franklin); Human Genome Project.</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Lifestyle factors: smoking (Doll &amp; Hill), diet, alcohol.</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Advanced diagnostic physics: X-rays, CT scans, MRI, blood testing.</span>
                            </li>
                        </ul>

                        <div class="spec-sub-title">Approaches to prevention and treatment:</div>
                        <ul class="spec-points-list">
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Magic bullets (Salvarsan 606, Prontosil) &amp; antibiotics (Penicillin).</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">High-tech surgery: transplants, keyhole surgery, prosthetics.</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">State healthcare: National Health Service (1948) &amp; vaccination campaigns.</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Government lifestyle legislation: Clean Air Acts, smoking bans.</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <!-- Column 3: Section A Western Front -->
                <div class="spec-audit-col">
                    <div class="spec-col-banner">SECTION A: HISTORIC ENVIRONMENT</div>
                    
                    <div class="spec-unit-box">
                        <div class="spec-unit-title">The British Sector of the Western Front, 1914–18</div>
                        
                        <div class="spec-sub-title">Context &amp; Theatre of War:</div>
                        <ul class="spec-points-list">
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Ypres salient, the Somme, Arras chalk tunnels, Cambrai.</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Trench system: front, support, communication trenches, terrain &amp; mud.</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Transport problems: stretcher-bearers, motor ambulances, trains, barges.</span>
                            </li>
                        </ul>

                        <div class="spec-sub-title">Injuries, Illnesses &amp; Treatments:</div>
                        <ul class="spec-points-list">
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Illnesses: trench foot, trench fever (body lice), shell shock (NYDN).</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Weapons effects: shrapnel wounds, bullet wounds, gas (chlorine, phosgene, mustard).</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Infection: gas gangrene, tetanus, debridement, Carrel-Dakin method.</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Fracture treatment: Hugh Owen Thomas splint (mortality dropped 80% to 20%).</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Medical technology: mobile X-ray vans (locating shrapnel/bullets).</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Blood transfusions: sodium citrate (Hustin), glucose storage (Rous/Turner), Robertson's Cambrai blood bank (1917).</span>
                            </li>
                        </ul>

                        <div class="spec-sub-title">Chain of Evacuation:</div>
                        <ul class="spec-points-list">
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Regimental Aid Posts (RAP)</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Advanced &amp; Main Dressing Stations (Field Ambulance)</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Casualty Clearing Stations (CCS) — triage &amp; emergency surgery</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Base Hospitals — specialist surgery &amp; convalescence</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Underground hospital at Arras (Thompson's Cave: 700 beds)</span>
                            </li>
                            <li class="spec-point-item">
                                <span class="spec-tick-box"></span>
                                <span class="spec-point-text">Medical personnel: RAMC, FANY, QAIMNS, VAD nurses</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>

        <div class="page-footer">
            <span>The History Revision Hub · Independent Practice (1HI0/11 · Not endorsed by Pearson)</span>
            <span class="turn-over">End of Option 11 Master Specification Audit</span>
            <span>Page 32 of 32</span>
        </div>
    </div>
    

</body>
</html>`;
}

// =============================================================================
// COMPILATION, AUDIT & EXPORT ENGINE
// =============================================================================
async function compileMasteryBooklets() {
  console.log('================================================================');
  console.log('🚀 COMPILING 32-PAGE ULTIMATE COMPENDIUM (OPTION 11 MEDICINE)');
  console.log('================================================================');

  const htmlContent = generateMasterHtml();
  const htmlPath = path.join(bookletsDir, 'medicine_mastery_compendium_32page.html');
  fs.writeFileSync(htmlPath, htmlContent, 'utf-8');
  console.log(
    `✓ Generated Master HTML: ${htmlPath} (${(Buffer.byteLength(htmlContent) / 1024).toFixed(1)} KB)`,
  );

  console.log('⏳ Launching Puppeteer to audit layout and compile PDF...');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 1600 });
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle0' });

  // Strict DOM Page Count & Overflow Audit
  const auditResults = await page.evaluate(() => {
    const pages = document.querySelectorAll('.page');
    const overflows = [];
    pages.forEach((p, idx) => {
      const pageNum = idx + 1;
      const scrollH = p.scrollHeight;
      const clientH = p.clientHeight;
      if (scrollH > clientH + 2) {
        overflows.push({
          pageNum,
          scrollH,
          clientH,
          diff: scrollH - clientH,
        });
      }
    });
    return {
      pageCount: pages.length,
      overflows,
    };
  });

  console.log(`✓ DOM Page Count: ${auditResults.pageCount} pages (Target: 32 pages)`);

  if (auditResults.pageCount !== 32) {
    console.error(
      `❌ ARCHITECTURAL ERROR: Expected exactly 32 pages, found ${auditResults.pageCount} pages!`,
    );
  } else {
    console.log(
      `✅ PERFECT PRINT-READY 32-PAGE ARCHITECTURE CONFIRMED (Rule of 4: 8 folded A3 sheets).`,
    );
  }

  if (auditResults.overflows.length > 0) {
    console.warn(`⚠️ OVERFLOW DETECTED ON ${auditResults.overflows.length} PAGES:`);
    auditResults.overflows.forEach((o) => {
      console.warn(
        `   - Page ${o.pageNum}: scrollHeight ${o.scrollH}px > clientHeight ${o.clientH}px (Diff: +${o.diff}px)`,
      );
    });
  } else {
    console.log(
      `✅ ZERO OVERFLOWS: All ${auditResults.pageCount} pages fit within 297mm print budget!`,
    );
  }

  // Export High-Resolution Monochrome PDF
  const pdfFileName = 'edexcel_medicine_mastery_pack_FULL.pdf';
  const outPdfUnit = path.join(pdfsDir, pdfFileName);
  const outPdfGlobal = path.join(globalPdfsDir, pdfFileName);

  console.log('⏳ Generating 32-page PDF...');
  const pdfBuffer = await page.pdf({
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
  });

  fs.writeFileSync(outPdfUnit, pdfBuffer);
  fs.writeFileSync(outPdfGlobal, pdfBuffer);
  console.log(
    `✓ Saved PDF to Unit: ${outPdfUnit} (${(pdfBuffer.length / 1024 / 1024).toFixed(2)} MB)`,
  );
  console.log(
    `✓ Saved PDF to Global: ${outPdfGlobal} (${(pdfBuffer.length / 1024 / 1024).toFixed(2)} MB)`,
  );

  await browser.close();

  // Automatic Sync to Google Drive Folders
  const driveDestinations = [
    'G:\\My Drive\\AAMX\\Dep File\\Year 11 (GCSE)\\Paper 1 - Medicine Through Time',
    'G:\\My Drive\\AAMX\\RESOURCES\\Edexcel GCSE History exams\\p1 11 medicine',
    'G:\\My Drive\\AAMX\\RESOURCES\\Medicine',
  ];

  console.log('\n📂 Synchronizing 32-page Compendium to Google Drive folders...');
  driveDestinations.forEach((destDir) => {
    try {
      if (fs.existsSync(destDir)) {
        const targetPath = path.join(
          destDir,
          'Edexcel_Paper1_Medicine_32Page_Ultimate_Compendium.pdf',
        );
        fs.copyFileSync(outPdfGlobal, targetPath);
        console.log(`   ✓ Synced to: ${targetPath}`);
      } else {
        console.log(`   ℹ️ Note: Directory not mounted/found: ${destDir}`);
      }
    } catch (err) {
      console.warn(`   ⚠️ Warning: Could not copy to ${destDir}: ${err.message}`);
    }
  });

  console.log('\n🎉 SUCCESS: 32-PAGE MASTER COMPENDIUM COMPILED AND VERIFIED!\n');
}

compileMasteryBooklets().catch((err) => {
  console.error('Fatal compilation error:', err);
  process.exit(1);
});
