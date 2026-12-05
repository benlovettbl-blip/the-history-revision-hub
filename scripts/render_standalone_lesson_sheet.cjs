/**
 * scripts/render_standalone_lesson_sheet.cjs
 *
 * Universal Standalone 2-Page A4 Double-Sided Lesson Sheet Compiler (KS3 & GCSE)
 *
 * Usage:
 *   node scripts/render_standalone_lesson_sheet.cjs <unit_id> <lesson_index_1based> [--out <pdfPath>] [--png-dir <dir>]
 *
 * Example:
 *   node scripts/render_standalone_lesson_sheet.cjs first_british_empire 1 --out public/pdfs/samples/ks3_first_british_empire_lesson_01_sheet.pdf
 *   node scripts/render_standalone_lesson_sheet.cjs gcse_cold_war 1 --out public/pdfs/samples/gcse_cold_war_lesson_01_sheet.pdf
 *
 * Reprographic Standards Enforced:
 *  - Strictly 2 physical A4 pages (Front + Back, Flip Long Edge), asserted via pdf-parse
 *  - Pure #000000 monochrome photocopier interior (zero ink-wasting solid fills)
 *  - Single-layer clean margins (@page { margin: 0 }, 7mm top/bottom, 8mm left/right)
 *  - Uniform 8.5mm British exercise-book handwriting pitch across Page 1 & Page 2
 *  - Borderless open ruled writing lines (zero vertical outer walls around writing lines)
 *  - 14mm scannable vector QR code linking directly to the lesson's online audio & quiz
 *  - 100% school anonymity & independent commercial publisher notice
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { renderVersoLessonQr } = require('./components/render_verso_lesson_qr.cjs');

const ROOT = path.resolve(__dirname, '..');

function escHtml(str = '') {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripHtml(str = '') {
  return String(str || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanQuestionText(str = '') {
  return stripHtml(str)
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\s*->\s*/g, ' → ')
    .trim();
}

function pickWrittenOrBestSource(sources = []) {
  if (!Array.isArray(sources) || sources.length === 0) return null;
  // Prefer a written eyewitness/primary source with rich text for a monochrome handout
  const written = sources.find(
    (s) => s && (s.type === 'written' || (!s.image && (s.text || s.content || s.quote))) && (s.text || s.content || s.quote),
  );
  if (written) return written;
  const withText = sources.find((s) => s && (s.text || s.content || s.quote));
  return withText || sources[0];
}

function extractSourceQuoteAndGloss(source) {
  const raw = String(source?.text || source?.quote || source?.content || '').trim();
  const glossMatch = raw.match(/\[Plain-English Gloss:\s*([\s\S]*?)\]/i);
  const gloss = glossMatch ? cleanQuestionText(glossMatch[1]) : '';
  const mainQuote = cleanQuestionText(raw.replace(/\[Plain-English Gloss:[\s\S]*?\]/gi, '').trim());
  return { mainQuote, gloss };
}

function pickVocabTerms(lesson, maxCount = 10) {
  const raw = lesson.vocab || lesson.vocabulary || [];
  const seen = new Set();
  const terms = [];
  for (const item of raw) {
    const t = typeof item === 'string' ? item : item?.term || item?.word || '';
    const cleaned = t.trim();
    if (!cleaned || seen.has(cleaned.toLowerCase())) continue;
    seen.add(cleaned.toLowerCase());
    terms.push(cleaned);
    if (terms.length >= maxCount) break;
  }
  return terms;
}

function pickGcseQuestions(lesson) {
  const qs = Array.isArray(lesson?.exam_practice?.questions)
    ? lesson.exam_practice.questions
    : Array.isArray(lesson?.exam_practice)
      ? lesson.exam_practice
      : [];
  const inWb = qs.filter((q) => q && q.inWorkbook !== false);
  const pool = inWb.length >= 2 ? inWb : qs;
  const shortQ = pool.find((q) => Number(q.marks) <= 4) || pool[0] || null;
  const extendedQ = pool.find((q) => q !== shortQ && Number(q.marks) >= 8) || pool.find((q) => q !== shortQ) || null;
  return { shortQ, extendedQ };
}

function getStageMeta(unitData, unitId) {
  const isGcse =
    String(unitData.keyStage || unitData.key_stage || unitData.category || '').toUpperCase().includes('GCSE') ||
    /^(edexcel_|gcse_|aqa_|ocr_|eee|cme_new|weimar_nazi_germany|usa|crime_punishment|migrants_britain|warfare_british_society|henry_viii_ministers|anglo_saxon_norman|american_west)/.test(
      unitId,
    );
  const board = String(unitData.exam_board || unitData.subtitle || unitData.edition || '').trim();
  let badge = 'KEY STAGE 3 • LESSON SHEET';
  let footerNotice = 'The History Revision Hub • Independent Educational Publication';
  if (isGcse) {
    if (/aqa/i.test(board) || unitId.startsWith('aqa_')) {
      badge = 'AQA GCSE (9–1) • LESSON SHEET';
      footerNotice = 'The History Revision Hub • Independent Publication (Not endorsed by AQA)';
    } else if (/ocr/i.test(board) || unitId.startsWith('ocr_')) {
      badge = 'OCR GCSE ANCIENT HISTORY • LESSON SHEET';
      footerNotice = 'The History Revision Hub • Independent Publication (Not endorsed by OCR)';
    } else {
      badge = 'EDEXCEL GCSE (9–1) • LESSON SHEET';
      footerNotice = 'The History Revision Hub • Independent Publication (Not endorsed by Pearson)';
    }
  } else if (unitData.year_group || unitData.yearGroup) {
    badge = `${String(unitData.year_group || unitData.yearGroup).toUpperCase()} • LESSON SHEET`;
  }
  return { isGcse, board, badge, footerNotice };
}

function buildPage2Ks3Html(lesson, unitData, lessonNum) {
  const source = pickWrittenOrBestSource(lesson.sources || []);
  const { mainQuote, gloss } = extractSourceQuoteAndGloss(source);
  const sourceQuestion = cleanQuestionText(
    source?.question || source?.enquiry_question || 'What does this source reveal about the enquiry question?',
  );
  const sourceTitle = cleanQuestionText(source?.title || 'Primary Source Evidence');
  const sourceCitation = cleanQuestionText(source?.caption || source?.citation || source?.provenance || '');
  const sourceBadge = cleanQuestionText(source?.question_badge || source?.disciplinary_focus || 'PRIMARY EVIDENCE');

  const enquiryQ = cleanQuestionText(
    lesson.enquiry_question || lesson.enquiryQuestion || lesson.enquiry || lesson.title,
  );

  // Use a self-contained analytical writing prompt that never depends on a separate workbook diagram
  const rawTaskQ = cleanQuestionText(lesson.tasks?.[0]?.question || '');
  const dependsOnExternalChart = /pie chart|slice|table on page|above diagram/i.test(rawTaskQ);
  const extendedPrompt =
    rawTaskQ && !dependsOnExternalChart
      ? rawTaskQ
      : `${enquiryQ} Explain two linked causes or developments, using specific names, dates, and evidence from Page 1.`;

  return `
    <!-- Running Header -->
    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4.5px; flex-shrink: 0;">
      <span style="font-size: 7.4pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
        Page 2 &bull; Enquiry ${lessonNum} &bull; Primary Evidence &amp; Extended Writing
      </span>
      <span style="font-size: 7.1pt; font-weight: 800; color: #000000;">
        ${escHtml(unitData.short_title || unitData.title)}
      </span>
    </div>

    <!-- Task 1: Primary Source Enquiry -->
    <div style="border: 1.3px solid #000000; border-left: 3.5px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 3px; background: #ffffff; flex-shrink: 0;">
      <div style="padding: 3px 7px; border-bottom: 1px solid #000000; display: flex; justify-content: space-between; align-items: center; gap: 8px; background: #f4f4f5;">
        <strong style="font-size: 7.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
          Task 1 &bull; Primary Evidence Enquiry (${escHtml(sourceBadge)})
        </strong>
        <span style="font-size: 6.7pt; font-weight: 800; text-transform: uppercase;">5–8 Mins</span>
      </div>
      <div style="padding: 4px 8px;">
        <div style="font-size: 7.5pt; font-weight: 800; margin-bottom: 2px; line-height: 1.2;">
          ${escHtml(sourceTitle)}
        </div>
        ${
          mainQuote
            ? `<blockquote style="margin: 2px 0 3px 0; padding: 3px 7px; border-left: 2px solid #000000; font-family: 'Georgia', serif; font-size: 8.1pt; line-height: 1.3; font-style: italic; background: #fafafa;">${escHtml(mainQuote)}</blockquote>`
            : ''
        }
        ${
          gloss
            ? `<div style="font-size: 7.0pt; line-height: 1.25; margin-bottom: 2px;"><strong>Context:</strong> ${escHtml(gloss)}</div>`
            : ''
        }
        ${
          sourceCitation
            ? `<div style="font-size: 6.3pt; color: #27272a; margin-bottom: 3px; line-height: 1.18;">${escHtml(sourceCitation)}</div>`
            : ''
        }
        <div style="border-top: 0.9px dashed #000000; padding-top: 2.5px; font-family: 'Playfair Display', Georgia, serif; font-size: 9.6pt; font-weight: 800; line-height: 1.22;">
          ${escHtml(sourceQuestion)}
        </div>
      </div>
    </div>

    <!-- Fixed 5 Open Exercise-Book Lines for Task 1 -->
    <div style="flex-shrink: 0; margin-bottom: 6px;">
      <div class="task-line"></div>
      <div class="task-line"></div>
      <div class="task-line"></div>
      <div class="task-line"></div>
      <div class="task-line"></div>
    </div>

    <!-- Task 2: Structured Extended Enquiry Writing -->
    <div style="border: 1.3px solid #000000; border-left: 3.5px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 3px; background: #ffffff; flex-shrink: 0;">
      <div style="padding: 3.5px 7px; border-bottom: 1px solid #000000;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
          <strong style="font-size: 7.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
            Task 2 &bull; Extended Enquiry Response (2 Structured Paragraphs)
          </strong>
          <span style="font-size: 6.7pt; font-weight: 800; text-transform: uppercase;">10–12 Mins</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.0pt; font-weight: 800; line-height: 1.22;">
          ${escHtml(extendedPrompt)}
        </div>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid #000000; background: #f4f4f5;">
        <div style="padding: 2.5px 6px; border-right: 1px solid #000000; font-size: 6.5pt; line-height: 1.18;">
          <strong style="display: block; text-transform: uppercase;">Paragraph 1 &bull; Main Factor or Turning Point</strong>
          <span>State your clear point &rarr; prove with 2–3 exact names/dates from Page 1 &rarr; explain <em>how</em> this drove change.</span>
        </div>
        <div style="padding: 2.5px 6px; font-size: 6.5pt; line-height: 1.18;">
          <strong style="display: block; text-transform: uppercase;">Paragraph 2 &bull; Linked Factor &amp; Judgement</strong>
          <span>Introduce a second distinct factor &rarr; show how it connected to Paragraph 1 &rarr; finish with a direct verdict.</span>
        </div>
      </div>
      <div style="padding: 2.2px 6px; background: #ffffff; font-size: 6.4pt; line-height: 1.18;">
        <strong>Analytical Connectives:</strong> <em>One decisive reason was... &bull; Specifically, in [date]... &bull; This meant that... &bull; Furthermore, this linked to... &bull; Overall, the most significant factor was...</em>
      </div>
    </div>

    <!-- Auto-Calibrated Open Exercise-Book Lines Filling Remaining Height -->
    <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 1px 0 4px 0;"></div>

    <!-- Bottom Self-Check Strip -->
    <div style="border: 1.2px solid #000000; border-radius: 2.5px; padding: 2.5px 7px; display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 6.4pt; font-weight: 700; flex-shrink: 0; margin-bottom: 2px; background: #f4f4f5;">
      <div style="display: flex; align-items: center; gap: 10px;">
        <span style="display: inline-flex; align-items: center; gap: 3px;"><span class="chk-box"></span> 3+ Key Terms Used</span>
        <span style="display: inline-flex; align-items: center; gap: 3px;"><span class="chk-box"></span> Exact Dates &amp; Names</span>
        <span style="display: inline-flex; align-items: center; gap: 3px;"><span class="chk-box"></span> Linked Two Factors</span>
      </div>
      <span style="font-weight: 800;">Scan Page 1 QR for Studio Audio &amp; 5-Min Quiz</span>
    </div>
  `;
}

function buildPage2GcseHtml(lesson, unitData, lessonNum) {
  const { shortQ, extendedQ } = pickGcseQuestions(lesson);
  const shortMarks = Number(shortQ?.marks) || 4;
  const extMarks = Number(extendedQ?.marks) || 8;
  const totalMarks = shortMarks + extMarks;
  const totalMins = Math.round(totalMarks * 1.45);
  const shortMins = Math.max(5, Math.round(shortMarks * 1.25));
  const extMins = Math.max(10, totalMins - shortMins);

  const isNarrative = /narrative/i.test(String(extendedQ?.type || extendedQ?.question || ''));
  const scaffoldHtml = isNarrative
    ? `
      <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; border-bottom: 1px solid #000000; background: #f4f4f5;">
        <div style="padding: 2.5px 6px; border-right: 1px solid #000000; font-size: 6.4pt; line-height: 1.16;">
          <strong style="display: block; text-transform: uppercase;">1. Beginning</strong>
          <span>Opening event + exact dates + why tension or change began</span>
        </div>
        <div style="padding: 2.5px 6px; border-right: 1px solid #000000; font-size: 6.4pt; line-height: 1.16;">
          <strong style="display: block; text-transform: uppercase;">2. Development</strong>
          <span>Middle turning point + own knowledge + causal link forward</span>
        </div>
        <div style="padding: 2.5px 6px; font-size: 6.4pt; line-height: 1.16;">
          <strong style="display: block; text-transform: uppercase;">3. Outcome</strong>
          <span>Final decisive shift + direct consequence for the period</span>
        </div>
      </div>
      <div style="padding: 2.2px 6px; background: #ffffff; font-size: 6.4pt; line-height: 1.16;">
        <strong>Causal Connectives:</strong> <em>Initially... &bull; This directly led to... &bull; As a consequence... &bull; This worsened tensions because... &bull; Ultimately, by [date]...</em>
      </div>`
    : `
      <div style="display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid #000000; background: #f4f4f5;">
        <div style="padding: 2.5px 6px; border-right: 1px solid #000000; font-size: 6.5pt; line-height: 1.16;">
          <strong style="display: block; text-transform: uppercase;">Paragraph 1 &bull; First Analytical Point</strong>
          <span>Clear argument + specific dates/facts + explain <em>why</em> this mattered for the question focus</span>
        </div>
        <div style="padding: 2.5px 6px; font-size: 6.5pt; line-height: 1.16;">
          <strong style="display: block; text-transform: uppercase;">Paragraph 2 &bull; Second Analytical Point</strong>
          <span>Second distinct reason + precise own knowledge + direct link back to the question stem</span>
        </div>
      </div>
      <div style="padding: 2.2px 6px; background: #ffffff; font-size: 6.4pt; line-height: 1.16;">
        <strong>Analytical Linkers:</strong> <em>This was significant because... &bull; Specifically, in [date]... &bull; Furthermore, this transformed... &bull; Without this development...</em>
      </div>`;

  const shortPrompt = cleanQuestionText(
    shortQ?.prompt || 'State one clear point -> support with a specific date, name, or fact -> explain what this directly led to.',
  );

  return `
    <!-- Running Header -->
    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4.5px; flex-shrink: 0;">
      <span style="font-size: 7.4pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
        Page 2 &bull; Lesson ${lessonNum} &bull; GCSE Exam Practice
      </span>
      <span style="font-size: 7.1pt; font-weight: 800; text-transform: uppercase; color: #000000;">
        ${totalMarks} Marks Total &bull; ${totalMins} Minutes
      </span>
    </div>

    ${
      shortQ
        ? `
      <!-- Question 1: Short Tariff -->
      <div style="border: 1.3px solid #000000; border-left: 3.5px solid #000000; border-radius: 3px; padding: 3.5px 7px; margin-bottom: 2.5px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
          <strong style="font-size: 7.4pt; font-weight: 900; text-transform: uppercase;">
            Part A &bull; Short Response (${shortMarks} Marks &bull; ${shortMins} Mins)
          </strong>
          <span style="font-size: 7.4pt; font-weight: 900; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / ${shortMarks}
          </span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; font-weight: 800; line-height: 1.2; margin-bottom: 2.5px;">
          ${escHtml(cleanQuestionText(shortQ.question))}
        </div>
        <div style="font-size: 6.4pt; border-top: 0.8px dashed #000000; padding-top: 1.8px; line-height: 1.2;">
          <strong>Method:</strong> ${escHtml(shortPrompt)}
        </div>
      </div>
      <div style="flex-shrink: 0; margin-bottom: 6px;">
        <div class="task-line"></div>
        <div class="task-line"></div>
        <div class="task-line"></div>
        <div class="task-line"></div>
        <div class="task-line"></div>
      </div>
    `
        : ''
    }

    ${
      extendedQ
        ? `
      <!-- Question 2: Extended Tariff -->
      <div style="border: 1.3px solid #000000; border-left: 3.5px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 2.5px; background: #ffffff; flex-shrink: 0;">
        <div style="padding: 3.5px 7px; border-bottom: 1px solid #000000; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
            <strong style="font-size: 7.4pt; font-weight: 900; text-transform: uppercase;">
              Part B &bull; Extended Exam Practice (${extMarks} Marks &bull; ${extMins} Mins)
            </strong>
            <span style="font-size: 7.4pt; font-weight: 900; white-space: nowrap;">
              Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / ${extMarks}
            </span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.3pt; font-weight: 800; line-height: 1.2;">
            ${escHtml(cleanQuestionText(extendedQ.question))}
          </div>
        </div>
        ${scaffoldHtml}
      </div>
    `
        : ''
    }

    <!-- Auto-Calibrated Open Exercise-Book Lines Filling Remaining Height -->
    <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 1px 0 4px 0;"></div>

    <!-- Bottom Self-Check & Digital Retrieval Strip -->
    <div style="border: 1.2px solid #000000; border-radius: 2.5px; padding: 2.5px 7px; display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 6.4pt; font-weight: 700; flex-shrink: 0; margin-bottom: 2px; background: #f4f4f5;">
      <div style="display: flex; align-items: center; gap: 10px;">
        <span style="display: inline-flex; align-items: center; gap: 3px;"><span class="chk-box"></span> Spec Terms &amp; Dates</span>
        <span style="display: inline-flex; align-items: center; gap: 3px;"><span class="chk-box"></span> Clear Causal Links</span>
        <span style="display: inline-flex; align-items: center; gap: 3px;"><span class="chk-box"></span> Direct Question Focus</span>
      </div>
      <span style="font-weight: 800;">Scan Page 1 QR for Audio, Quiz &amp; Model Answers</span>
    </div>
  `;
}

function buildStandaloneLessonSheetHtml(unitData, unitId, lesson, lessonIndex) {
  const { isGcse, badge, footerNotice } = getStageMeta(unitData, unitId);
  const lessonNum = lessonIndex + 1;
  const lessonId = lesson.id || `lesson_${lessonNum}`;
  const enquiryQ = cleanQuestionText(
    lesson.enquiry_question || lesson.enquiryQuestion || lesson.enquiry || lesson.title,
  );
  const lessonTitle = cleanQuestionText(lesson.title || `Lesson ${lessonNum}`);

  const stages = (lesson.workbook_stages || []).slice(0, 5);
  const vocabTerms = pickVocabTerms(lesson, 10);
  const vocabCols = vocabTerms.length <= 6 ? 3 : vocabTerms.length <= 8 ? 4 : 5;

  const qrHtml = renderVersoLessonQr({
    unitId,
    lessonId,
    label: 'Audio &bull; Quiz',
    sizeMm: 13.5,
  });

  const stageRowsHtml = stages
    .map((st, idx) => {
      const dateStr = cleanQuestionText(st.date || st.dates || '');
      const qStr = cleanQuestionText(st.question || st.questionHeading || st.heading || st.title || '');
      const borderStyle = idx === stages.length - 1 ? 'border-bottom: none; padding-bottom: 0;' : 'border-bottom: 0.65px dotted #71717a; padding-bottom: 1.6px;';
      return `
        <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.1pt; line-height: 1.22; ${borderStyle}">
          <span style="font-weight: 900; font-size: 7.7pt; min-width: 19px; color: #000000;">Q${idx + 1}.</span>
          <span style="font-weight: 800; font-size: 7.4pt; min-width: 60px; color: #000000; white-space: nowrap;">${escHtml(dateStr)}</span>
          <span style="font-weight: 700; color: #000000; flex: 1;">${escHtml(qStr)}</span>
        </div>`;
    })
    .join('');

  const vocabGridHtml = vocabTerms
    .map(
      (term) => `
        <div style="display: flex; align-items: center; gap: 3.5px; font-size: 6.4pt; font-weight: 700; color: #000000; line-height: 1.15; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
          <span class="chk-box"></span>
          <span>${escHtml(term)}</span>
        </div>`,
    )
    .join('');

  const page2Body = isGcse
    ? buildPage2GcseHtml(lesson, unitData, lessonNum)
    : buildPage2Ks3Html(lesson, unitData, lessonNum);

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8" />
  <title>${escHtml(lessonTitle)} — 2-Page Lesson Sheet | The History Revision Hub</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700&display=swap" rel="stylesheet">
  <style>
    @page {
      size: A4 portrait;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    svg g { opacity: 1 !important; }
    html, body {
      margin: 0;
      padding: 0;
      background: #cbd5e1;
      color: #000000;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    }
    @media screen {
      body { padding: 14px 0; }
      .page {
        margin: 0 auto 18px auto;
        box-shadow: 0 8px 24px rgba(15, 23, 42, 0.18);
      }
    }
    @media print {
      html, body { background: #ffffff; padding: 0; }
      .page {
        margin: 0 !important;
        box-shadow: none !important;
        page-break-after: always;
        break-after: page;
      }
      .page:last-of-type {
        page-break-after: avoid !important;
        break-after: avoid !important;
      }
    }
    .page {
      width: 210mm;
      height: 297mm;
      max-height: 297mm;
      background: #ffffff;
      padding: 7mm 8mm;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .page-body-full {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    /* Uniform 8.5mm British Exercise-Book Handwriting Pitch (Borderless Open Lines) */
    .task-line, .ruled-line {
      height: 8.5mm;
      min-height: 8.5mm;
      max-height: 8.5mm;
      flex: none;
      width: 100%;
      border-bottom: 0.85px solid #000000;
    }
    .cornell-row {
      height: 8.5mm;
      min-height: 8.5mm;
      max-height: 8.5mm;
      flex: none;
      width: 100%;
      display: flex;
      border-bottom: 0.85px solid #000000;
    }
    .cornell-cue {
      width: 19mm;
      flex-shrink: 0;
      border-right: 1.2px solid #000000;
    }
    .cornell-note {
      flex: 1;
    }
    .chk-box {
      display: inline-block;
      width: 8.5px;
      height: 8.5px;
      border: 1.2px solid #000000;
      border-radius: 1px;
      flex-shrink: 0;
      background: #ffffff;
    }
    .page-footer-strip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid #000000;
      padding-top: 2px;
      margin-top: 2px;
      font-size: 6.4pt;
      line-height: 1.15;
      color: #000000;
      flex-shrink: 0;
    }
    .footer-page-num {
      font-weight: 900;
      white-space: nowrap;
    }
    [data-department-name]:not([data-department-name=""]):not([data-department-name="The History Department"]) .school-brand-target {
      display: inline-block;
      font-size: 0 !important;
    }
    [data-department-name]:not([data-department-name=""]):not([data-department-name="The History Department"]) .school-brand-target::after {
      content: attr(data-department-name);
      font-size: 8.2pt !important;
      letter-spacing: 0.9px;
    }
  </style>
</head>
<body>

  <!-- ====================================================================
       PAGE 1 (FRONT): PUPIL ID, LESSON ROADMAP, 8.5MM NOTES & KEY TERMS
       ==================================================================== -->
  <div class="page page-container" id="page-1">
    <div class="page-body-full">

      <!-- Compact Single-Row Department & Pupil Identification Bar -->
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; border-bottom: 1.4px solid #000000; padding-bottom: 3px; margin-bottom: 4px; flex-shrink: 0;">
        <div data-department-name="The History Department" style="white-space: nowrap;">
          <span class="school-brand-target" style="font-size: 8.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.9px;">The History Department</span>
        </div>
        <div style="display: grid; grid-template-columns: 2.1fr 0.9fr 1fr; gap: 10px; flex: 1; font-size: 7.4pt;">
          <div style="display: flex; align-items: baseline; gap: 4px;">
            <strong style="text-transform: uppercase; font-size: 6.9pt; font-weight: 900;">Name:</strong>
            <span style="flex: 1; border-bottom: 1.1px solid #000000; height: 11px;"></span>
          </div>
          <div style="display: flex; align-items: baseline; gap: 4px;">
            <strong style="text-transform: uppercase; font-size: 6.9pt; font-weight: 900;">Class:</strong>
            <span style="flex: 1; border-bottom: 1.1px solid #000000; height: 11px;"></span>
          </div>
          <div style="display: flex; align-items: baseline; gap: 4px;">
            <strong style="text-transform: uppercase; font-size: 6.9pt; font-weight: 900;">Date:</strong>
            <span style="flex: 1; border-bottom: 1.1px solid #000000; height: 11px;"></span>
          </div>
        </div>
      </div>

      <!-- Lesson Title Header + Scannable Audio/Quiz QR -->
      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; border-bottom: 2px solid #000000; padding-bottom: 3.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px; flex-wrap: wrap;">
            <span style="font-size: 6.9pt; font-weight: 900; letter-spacing: 0.45px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.2px 6.5px; border-radius: 2px;">
              ${escHtml(badge)}
            </span>
            <span style="font-size: 6.8pt; font-weight: 800; color: #000000; border: 1.1px solid #000000; padding: 0.6px 5.5px; border-radius: 2px; background: #f4f4f5;">
              ${escHtml(unitData.short_title || unitData.title)}
            </span>
          </div>
          <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.4pt; color: #000000; margin: 0 0 1.5px 0; font-weight: 900; line-height: 1.16;">
            ${escHtml(enquiryQ)}
          </h1>
          <div style="font-size: 7.2pt; font-weight: 700; color: #000000; line-height: 1.18;">
            Lesson ${lessonNum}: ${escHtml(lessonTitle)}
          </div>
        </div>
        <div style="flex-shrink: 0;">
          ${qrHtml}
        </div>
      </div>

      <!-- 5-Stage Narrative Questions Roadmap -->
      <div style="border: 1.4px solid #000000; border-radius: 3px; margin-bottom: 4px; background: #ffffff; overflow: hidden; flex-shrink: 0;">
        <div style="background: #000000; color: #ffffff; padding: 2.2px 7px; display: flex; justify-content: space-between; align-items: center; font-size: 6.7pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px;">
          <span>5-Stage Narrative Roadmap &bull; Q1–Q5</span>
          <span>Write Q1–Q5 &amp; Dates in Margin &bull; Notes on Right</span>
        </div>
        <div style="padding: 3.5px 7px; display: flex; flex-direction: column; gap: 1.8px;">
          ${stageRowsHtml}
        </div>
      </div>

      <!-- Borderless Open 8.5mm Cornell Note-Taking Canvas -->
      <div style="flex: 1; min-height: 0; background: #ffffff; display: flex; flex-direction: column; overflow: hidden; margin-bottom: 4px;">
        <div style="display: flex; border-top: 1.2px solid #000000; border-bottom: 1.2px solid #000000; background: #f4f4f5; font-size: 6.4pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px; flex-shrink: 0;">
          <div style="width: 19mm; flex-shrink: 0; padding: 2px 4px; border-right: 1.2px solid #000000;">Q / Date</div>
          <div style="flex: 1; padding: 2px 6px;">Lesson Notes &bull; Key People, Dates, Causes &amp; Evidence</div>
        </div>
        <div data-auto-lines data-cornell="true" data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      <!-- Key Terms Checklist -->
      <div style="border: 1.3px solid #000000; border-radius: 2.5px; background: #ffffff; overflow: hidden; flex-shrink: 0; margin-bottom: 2px;">
        <div style="background: #000000; color: #ffffff; padding: 1.6px 6px; font-size: 6.1pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; display: flex; justify-content: space-between;">
          <span>Key Terms Checklist &bull; Tick Each Term Used in Your Notes</span>
          <span>${vocabTerms.length} Core Terms</span>
        </div>
        <div style="padding: 3px 6px; display: grid; grid-template-columns: repeat(${vocabCols}, 1fr); gap: 2.5px 6px;">
          ${vocabGridHtml}
        </div>
      </div>

      <!-- Page 1 Footer -->
      <div class="page-footer-strip">
        <span class="footer-page-num">Page 1 of 2 &bull; Turn Over for ${isGcse ? 'Exam Practice' : 'Evidence &amp; Writing'} &#10132;</span>
        <span>${escHtml(footerNotice)} &bull; Print A4 Double-Sided (Flip Long Edge)</span>
      </div>
    </div>
  </div>

  <!-- ====================================================================
       PAGE 2 (BACK): EVIDENCE / EXAM PRACTICE & EXTENDED WRITING
       ==================================================================== -->
  <div class="page page-container" id="page-2">
    <div class="page-body-full">
      ${page2Body}
      <div class="page-footer-strip">
        <span>${escHtml(footerNotice)}</span>
        <span class="footer-page-num">Page 2 of 2</span>
      </div>
    </div>
  </div>

  <script>
    // Deterministic 8.5mm Exercise-Book Line Generator (0px overflow guarantee)
    (function fillAutoLines() {
      const MM_TO_PX = 96 / 25.4;
      document.querySelectorAll('[data-auto-lines]').forEach((box) => {
        const pitchMm = parseFloat(box.getAttribute('data-line-height') || '8.5');
        const isCornell = box.getAttribute('data-cornell') === 'true';
        const pitchPx = pitchMm * MM_TO_PX;
        const availPx = box.clientHeight;
        const count = Math.max(4, Math.floor((availPx - 1) / pitchPx));
        box.innerHTML = '';
        for (let i = 0; i < count; i++) {
          if (isCornell) {
            const row = document.createElement('div');
            row.className = 'cornell-row';
            row.innerHTML = '<div class="cornell-cue"></div><div class="cornell-note"></div>';
            box.appendChild(row);
          } else {
            const line = document.createElement('div');
            line.className = 'ruled-line';
            box.appendChild(line);
          }
        }
      });
    })();
  </script>
</body>
</html>`;
}

async function compileLessonSheet(unitId, lessonIndex1Based, outPdfPath, pngDir) {
  const dataPath = path.join(ROOT, 'data', `${unitId}.json`);
  if (!fs.existsSync(dataPath)) {
    throw new Error(`Unit JSON not found: ${dataPath}`);
  }
  const unitData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const idx = lessonIndex1Based - 1;
  const lesson = (unitData.lessons || [])[idx];
  if (!lesson) {
    throw new Error(`Lesson ${lessonIndex1Based} not found in ${unitId}`);
  }

  const html = buildStandaloneLessonSheetHtml(unitData, unitId, lesson, idx);
  const resolvedPdfPath = path.isAbsolute(outPdfPath) ? outPdfPath : path.join(ROOT, outPdfPath);
  fs.mkdirSync(path.dirname(resolvedPdfPath), { recursive: true });

  const htmlPath = resolvedPdfPath.replace(/\.pdf$/i, '.html');
  fs.writeFileSync(htmlPath, html, 'utf8');

  const chromeCandidates = [
    process.env.PUPPETEER_EXECUTABLE_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ].filter(Boolean);
  const executablePath = chromeCandidates.find((p) => fs.existsSync(p));

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
    await page.goto(`file:///${htmlPath.replace(/\\/g, '/')}`, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);

    // Re-run line calculation after webfonts settle so pitch is mathematically exact
    const audit = await page.evaluate(() => {
      const MM_TO_PX = 96 / 25.4;
      document.querySelectorAll('[data-auto-lines]').forEach((box) => {
        const pitchMm = parseFloat(box.getAttribute('data-line-height') || '8.5');
        const isCornell = box.getAttribute('data-cornell') === 'true';
        const pitchPx = pitchMm * MM_TO_PX;
        const availPx = box.clientHeight;
        const count = Math.max(4, Math.floor((availPx - 1) / pitchPx));
        box.innerHTML = '';
        for (let i = 0; i < count; i++) {
          if (isCornell) {
            const row = document.createElement('div');
            row.className = 'cornell-row';
            row.innerHTML = '<div class="cornell-cue"></div><div class="cornell-note"></div>';
            box.appendChild(row);
          } else {
            const line = document.createElement('div');
            line.className = 'ruled-line';
            box.appendChild(line);
          }
        }
      });

      return Array.from(document.querySelectorAll('.page')).map((p, i) => {
        const lineCount = p.querySelectorAll('.ruled-line, .task-line, .cornell-row').length;
        const overflow = Math.max(0, Math.round(p.scrollHeight - p.clientHeight));
        const body = p.querySelector('.page-body-full');
        const bodyOverflow = body ? Math.max(0, Math.round(body.scrollHeight - body.clientHeight)) : 0;
        return {
          page: i + 1,
          overflow,
          bodyOverflow,
          lineCount,
        };
      });
    });

    for (const row of audit) {
      if (row.overflow > 0 || row.bodyOverflow > 0) {
        throw new Error(
          `Overflow detected on Page ${row.page} of ${unitId} L${lessonIndex1Based}: page=${row.overflow}px body=${row.bodyOverflow}px`,
        );
      }
    }

    if (pngDir) {
      fs.mkdirSync(pngDir, { recursive: true });
      const pages = await page.$$('.page');
      for (let i = 0; i < pages.length; i++) {
        const pngOut = path.join(pngDir, `${unitId}_L${lessonIndex1Based}_p${i + 1}.png`);
        await pages[i].screenshot({ path: pngOut });
      }
    }

    await page.pdf({
      path: resolvedPdfPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });

    const pdfBuf = fs.readFileSync(resolvedPdfPath);
    const parsed = await pdfParse(pdfBuf);
    if (parsed.numpages !== 2) {
      throw new Error(`Expected strictly 2 physical pages, got ${parsed.numpages} for ${resolvedPdfPath}`);
    }

    // Remove companion HTML next to PDF in public/pdfs/ so public/pdfs stays pure PDFs
    if (resolvedPdfPath.includes(`${path.sep}public${path.sep}pdfs${path.sep}`)) {
      fs.unlinkSync(htmlPath);
    }

    console.log(
      `✅ Compiled 2/2p Lesson Sheet: ${path.relative(ROOT, resolvedPdfPath)} | P1: ${audit[0].lineCount} lines (0px overflow) | P2: ${audit[1].lineCount} lines (0px overflow)`,
    );
    return { pdfPath: resolvedPdfPath, audit, pages: parsed.numpages };
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const unitId = args[0];
  const lessonNum = parseInt(args[1] || '1', 10);
  const outIdx = args.indexOf('--out');
  const pngIdx = args.indexOf('--png-dir');
  const outPdfPath =
    outIdx >= 0 && args[outIdx + 1]
      ? args[outIdx + 1]
      : path.join('public', 'pdfs', 'samples', `${unitId}_lesson_${String(lessonNum).padStart(2, '0')}_sheet.pdf`);
  const pngDir = pngIdx >= 0 && args[pngIdx + 1] ? args[pngIdx + 1] : null;

  if (!unitId || Number.isNaN(lessonNum)) {
    console.error('Usage: node scripts/render_standalone_lesson_sheet.cjs <unit_id> <lesson_1based> [--out <path>] [--png-dir <dir>]');
    process.exit(1);
  }

  compileLessonSheet(unitId, lessonNum, outPdfPath, pngDir).catch((err) => {
    console.error('❌ Lesson Sheet compilation failed:', err);
    process.exit(1);
  });
}

module.exports = {
  buildStandaloneLessonSheetHtml,
  compileLessonSheet,
};
