/**
 * scripts/components/render_ks2_nqt_sow_template.cjs
 *
 * Shared 6-Page NQT-Friendly Walk-In Primary Teacher Guide & Scheme of Work Template
 * for all 6-enquiry KS2 units (auto-fitted full-page fill, >= 9.2pt–11pt+ readable copy,
 * bolded scan anchors, Listen For discussion cues, and accurate 16p v4 textbook refs).
 */

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripTags(str) {
  return String(str ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function trimAtSentence(text, maxLen) {
  const clean = stripTags(text);
  if (clean.length <= maxLen) return clean;
  const sub = clean.slice(0, maxLen);
  const lastStop = Math.max(sub.lastIndexOf('. '), sub.lastIndexOf('! '), sub.lastIndexOf('? '));
  if (lastStop >= Math.floor(maxLen * 0.52)) {
    return sub.slice(0, lastStop + 1).trim();
  }
  const lastSpace = sub.lastIndexOf(' ');
  return (lastSpace > 40 ? sub.slice(0, lastSpace) : sub).replace(/[;,:\s]+$/, '').trim() + '…';
}

function highlightKs2Anchors(rawText, maxAnchors = 3) {
  const clean = stripTags(rawText);
  if (!clean) return '';
  const spans = [];
  const overlaps = (s, e) => spans.some((x) => s < x.e && e > x.s);
  const re = /\b(?:c\.\s*)?(?:\d{1,3}(?:,\d{3})+\s*(?:BC|AD)?|\d{3,4}\s*[–-]\s*\d{2,4}|\b(?:AD|BC)\s+\d{1,4}|\b\d{1,4}\s+(?:BC|AD)\b|\b1[0-9]\d{2}\b|\b20\d{2}\b|\d+\s+(?:million|thousand|miles|years|centuries|states|ships|legs|tons|days))/gi;
  let m;
  while ((m = re.exec(clean)) !== null) {
    if (spans.length >= maxAnchors) break;
    const s = m.index;
    const e = s + m[0].length;
    if (!overlaps(s, e)) spans.push({ s, e });
  }
  if (!spans.length) return escapeHtml(clean);
  spans.sort((a, b) => a.s - b.s);
  let out = '';
  let cur = 0;
  for (const { s, e } of spans) {
    if (s > cur) out += escapeHtml(clean.slice(cur, s));
    out += `<strong>${escapeHtml(clean.slice(s, e))}</strong>`;
    cur = e;
  }
  if (cur < clean.length) out += escapeHtml(clean.slice(cur));
  return out;
}

function shortTitle(title) {
  return stripTags(title).replace(/^Enquiry\s*\d+\s*[:–-]\s*/i, '').trim();
}

function buildListenForCue(lesson) {
  const tn = lesson.teacher_notes || {};
  const obj0 = (tn.objectives && tn.objectives[0]) || {};
  const objQ = stripTags(obj0.question || '').replace(/^(?:Hinge\s+Question|Class\s+Discussion)\s*:\s*/i, '');
  const srcA = (lesson.sources && lesson.sources[0]) || {};
  const ansText = stripTags(obj0.primer || srcA.model_answer || '');
  const cue = trimAtSentence(ansText, 260);
  return { question: trimAtSentence(objQ, 135), cue };
}

function renderKs2WalkInGuideHtml(opts) {
  const {
    unitId,
    shortTitle: unitShortTitle,
    bannerEyebrow,
    bannerTitle,
    bannerSubtitle,
    themePrimary,
    themeDark,
    themeAccent,
    ncHeading,
    ncBodyHtml,
    periods = [],
    lessons = [],
    chronoListHtml,
    finaleHeading,
    finaleBodyHtml,
    provenanceHtml,
  } = opts;

  function renderLessonPairPage(idxA, idxB, pgNum) {
    const cardsHtml = [idxA, idxB]
      .map((i) => {
        const l = lessons[i];
        if (!l) return '';
        const tn = l.teacher_notes || {};
        const objs = (tn.objectives || []).slice(0, 2);
        const primer = trimAtSentence(tn.primer || '', 580);
        const { question, cue } = buildListenForCue(l);
        const bigQTask =
          (l.tasks || []).find((t) => t.type === 'big_question') ||
          (l.tasks && l.tasks[2]) ||
          (l.tasks && l.tasks[l.tasks.length - 1]) ||
          {};
        const wagoll = trimAtSentence(bigQTask.model_answer || '', 440);

        return `
        <div class="sow-card">
          <div class="sow-card-head">
            <div>
              <span class="sow-num">ENQUIRY ${i + 1}${periods[i] ? ` (${escapeHtml(periods[i])})` : ''}</span>
              <span class="sow-title">${escapeHtml(shortTitle(l.title))}</span>
            </div>
            <span class="sow-ref">TB pp.${2 + i * 2}–${3 + i * 2} • WB pp.${3 + i * 2}–${4 + i * 2}</span>
          </div>
          <div class="sow-eq"><strong>Key Enquiry:</strong> ${escapeHtml(stripTags(l.enquiryQuestion || l.enquiry_question || ''))}</div>
          <div class="sow-primer"><strong>Subject Knowledge Primer:</strong> ${highlightKs2Anchors(primer, 3)}</div>
          <div class="sow-plan-grid">
            <div class="sow-step">
              <strong>Key Learning Objectives:</strong>
              <ul>
                ${objs.map((o) => `<li>${escapeHtml(trimAtSentence(o.objective || o, 140))}</li>`).join('')}
              </ul>
            </div>
            <div class="sow-step">
              <strong>Discussion &amp; Source Check${question ? ` (${escapeHtml(question)})` : ''}:</strong>
              <div class="listen-for">Listen For: ${highlightKs2Anchors(cue || 'Pupils cite concrete evidence from Source A and key dates from the spread.', 2)}</div>
            </div>
          </div>
          <div class="sow-wagoll"><strong>Model Big Question Answer (WAGOLL):</strong> ${highlightKs2Anchors(wagoll, 3)}</div>
        </div>`;
      })
      .join('\n');

    return `
    <div class="sow-page">
      <div class="sow-head">
        <span>WALK-IN LESSON PLANS • ENQUIRIES ${idxA + 1} &amp; ${idxB + 1}</span>
        <span>NON-SPECIALIST PRIMARY TEACHER GUIDE</span>
      </div>
      <div class="sow-pair-stack">
        ${cardsHtml}
      </div>
      <div class="sow-foot">
        <span>HistoryStep • Walk-In Primary Teacher Guide</span>
        <span class="sow-pill">Page ${pgNum} of 6</span>
      </div>
    </div>`;
  }

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>KS2 ${escapeHtml(unitShortTitle)} • Walk-In Teacher Guide &amp; 6-Lesson Scheme of Work</title>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;800;900&family=Inter:wght@400;600;700;800&family=Lora:ital,wght@0,400;1,400&display=swap" rel="stylesheet">
  <style>
    :root { --ink: #0f172a; --muted: #475569; --accent: ${themePrimary}; --dark: ${themeDark}; --gold: ${themeAccent}; }
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    @page { size: 210mm 297mm; margin: 0; }
    body { background: #cbd5e1; font-family: 'Inter', system-ui, sans-serif; color: var(--ink); display: flex; flex-direction: column; align-items: center; }
    .screen-toolbar { width: 100%; background: #0f172a; color: #ffffff; padding: 9px 20px; display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid var(--gold); position: sticky; top: 0; z-index: 50; }
    .screen-toolbar a, .screen-toolbar button { background: var(--accent); color: #ffffff; border: 1px solid var(--gold); padding: 5px 12px; border-radius: 5px; font-size: 8.5pt; font-weight: 700; text-decoration: none; cursor: pointer; margin-left: 6px; }
    .sow-page { --s: 1; width: 210mm; height: 297mm; max-height: 297mm; background: #ffffff; margin: 8mm auto; padding: 8.5mm 11mm 8mm 11mm; display: flex; flex-direction: column; justify-content: flex-start; overflow: hidden; page-break-after: always; break-after: page; box-shadow: 0 8px 24px rgba(15,23,42,0.15); }
    @media print { body { background: #ffffff; } .screen-toolbar { display: none !important; } .sow-page { margin: 0; box-shadow: none !important; } .sow-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; } }
    .sow-head { display: flex; justify-content: space-between; border-bottom: 1.5px solid var(--accent); padding-bottom: 1.5mm; margin-bottom: calc(3.0mm * var(--s)); font-size: 8.2pt; font-weight: 800; color: var(--accent); text-transform: uppercase; letter-spacing: 0.04em; flex-shrink: 0; }
    .sow-foot { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #cbd5e1; padding-top: 1.6mm; margin-top: auto; font-size: 8pt; color: #64748b; font-weight: 600; flex-shrink: 0; }
    .sow-pill { background: var(--accent); color: #ffffff; padding: 1.5px 8px; border-radius: 3px; font-weight: 800; }
    .banner { background: linear-gradient(135deg, var(--dark) 0%, var(--accent) 100%); color: #ffffff; border-radius: 6px; padding: calc(5.2mm * var(--s)) 6.5mm; border-bottom: 3px solid var(--gold); }
    .banner h1 { font-family: 'Cinzel', serif; font-size: calc(16.2pt * var(--s)); font-weight: 900; margin: calc(1.3mm * var(--s)) 0; }
    .banner p { font-family: 'Lora', serif; font-style: italic; font-size: calc(9.8pt * var(--s)); color: #fef3c7; }
    .panel { border: 1.2px solid #cbd5e1; border-left: 4px solid var(--accent); border-radius: 5px; padding: calc(3.8mm * var(--s)) 4.6mm; background: #f8fafc; }
    .panel.green { border-left-color: #15803d; background: #f0fdf4; }
    .panel.amber { border-left-color: #b45309; background: #fffbeb; }
    .panel.blue { border-left-color: #1d4ed8; background: #eff6ff; }
    .panel h3 { font-size: calc(10.6pt * var(--s)); font-weight: 800; margin-bottom: calc(1.6mm * var(--s)); color: var(--ink); }
    .panel p, .panel li { font-size: calc(9.6pt * var(--s)); line-height: 1.44; color: #1e293b; }
    .panel ul { padding-left: 4.8mm; }
    .panel li + li { margin-top: calc(1.0mm * var(--s)); }
    .p1-stack, .p2-stack, .p6-stack { flex: 0 0 auto; display: flex; flex-direction: column; justify-content: flex-start; gap: calc(4.8mm * var(--s)); }
    .qs-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; margin-top: calc(1.8mm * var(--s)); }
    .qs-card { background: #ffffff; border: 1px solid #cbd5e1; border-top: 3px solid var(--accent); border-radius: 5px; padding: calc(3.0mm * var(--s)) 3.4mm; }
    .qs-card.amber { border-top-color: #d97706; }
    .qs-card.green { border-top-color: #059669; }
    .qs-title { font-size: calc(9.0pt * var(--s)); font-weight: 800; color: var(--ink); margin-bottom: calc(1.1mm * var(--s)); text-transform: uppercase; letter-spacing: 0.03em; }
    .qs-card p { font-size: calc(9.2pt * var(--s)); line-height: 1.38; color: #334155; }
    .overview-table { width: 100%; border-collapse: collapse; font-size: calc(9.8pt * var(--s)); line-height: 1.38; }
    .overview-table th { background: #0f172a; color: #ffffff; padding: calc(3.0mm * var(--s)) 2.6mm; text-align: left; font-size: calc(9.2pt * var(--s)); }
    .overview-table td { border-bottom: 1px solid #cbd5e1; padding: calc(3.6mm * var(--s)) 2.6mm; vertical-align: top; }
    .overview-table tr:nth-child(even) td { background: #f8fafc; }
    .sow-pair-stack { flex: 0 0 auto; display: flex; flex-direction: column; justify-content: flex-start; gap: calc(5.4mm * var(--s)); }
    .sow-card { border: 1.2px solid #cbd5e1; border-top: 3.5px solid var(--accent); border-radius: 5px; padding: calc(3.6mm * var(--s)) 4.2mm; background: #ffffff; flex: 0 0 auto; display: flex; flex-direction: column; justify-content: flex-start; gap: calc(2.4mm * var(--s)); }
    .sow-card-head { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1px solid #e2e8f0; padding-bottom: calc(1.2mm * var(--s)); gap: 6px; }
    .sow-num { background: var(--accent); color: #ffffff; font-size: calc(8.4pt * var(--s)); font-weight: 800; padding: 1.5px 6px; border-radius: 3px; margin-right: 5px; display: inline-block; }
    .sow-title { font-size: calc(10.8pt * var(--s)); font-weight: 800; color: var(--ink); }
    .sow-ref { font-size: calc(8.4pt * var(--s)); font-weight: 700; color: #b45309; white-space: nowrap; }
    .sow-eq { font-family: 'Lora', serif; font-size: calc(9.6pt * var(--s)); line-height: 1.32; color: var(--accent); background: #fffbeb; padding: calc(1.6mm * var(--s)) 2.6mm; border-radius: 3px; }
    .sow-primer { background: #fdfbf7; border: 1px solid #fde68a; border-left: 3.5px solid #d97706; border-radius: 4px; padding: calc(2.0mm * var(--s)) 2.8mm; font-size: calc(9.4pt * var(--s)); line-height: 1.36; color: #1e293b; }
    .sow-plan-grid { display: grid; grid-template-columns: 1fr 1.15fr; gap: 2.6mm; }
    .sow-step { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 4px; padding: calc(1.9mm * var(--s)) 2.6mm; font-size: calc(9.2pt * var(--s)); line-height: 1.34; color: #0f172a; }
    .sow-step ul { padding-left: 4.2mm; margin-top: calc(0.8mm * var(--s)); }
    .sow-step li + li { margin-top: calc(0.6mm * var(--s)); }
    .listen-for { color: #065f46; font-weight: 600; margin-top: calc(0.8mm * var(--s)); }
    .sow-wagoll { background: #f8fafc; border-top: 1px dashed #cbd5e1; padding: calc(1.9mm * var(--s)) 2.6mm calc(0.6mm * var(--s)) 2.6mm; font-size: calc(9.2pt * var(--s)); line-height: 1.35; color: #0f172a; }
  </style>
</head>
<body>
  <div class="screen-toolbar">
    <div style="font-size:9pt;font-weight:700;">KS2 ${escapeHtml(unitShortTitle)} • Walk-In Teacher Guide &amp; 6-Lesson SOW</div>
    <div>
      <a href="/?view=lessons&unit=${escapeHtml(unitId)}">← Back to Unit Hub</a>
      <a href="/pdfs/${escapeHtml(unitId)}_scheme_of_work.pdf" download>⬇ Download PDF</a>
      <button onclick="window.print()">🖨 Print Teacher Guide</button>
    </div>
  </div>

  <!-- PAGE 1: OVERVIEW & DESK SETUP -->
  <div class="sow-page">
    <div class="p1-stack">
      <div class="banner">
        <div style="font-size:8pt; font-weight:800; color:#fde68a; text-transform:uppercase; letter-spacing:0.08em;">${escapeHtml(bannerEyebrow)}</div>
        <h1>${escapeHtml(bannerTitle)}</h1>
        <p>${escapeHtml(bannerSubtitle)}</p>
      </div>

      <div class="panel">
        <h3>${ncHeading}</h3>
        <p>${ncBodyHtml}</p>
      </div>

      <div class="panel green">
        <h3>2. Universal Single-Tier Historian Scaffolding Across Key Stage 2</h3>
        <ul>
          <li><strong>Phonetic Vocabulary &amp; Clear Primary Prose:</strong> Every enquiry opens with phonetic <strong>Syllable Key Words</strong> so every pupil can pronounce and use specialist historical terms confidently.</li>
          <li><strong>One Universal Scaffold for All Pupils:</strong> Every extended writing task provides <strong>1 universal Sentence Starter</strong> and <strong>1 Historian Word Bank</strong>, paired with an aspirational <strong>Model Historian Answer (WAGOLL)</strong> for whole-class feedback.</li>
        </ul>
      </div>

      <div class="panel amber">
        <h3>3. Quick-Start Classroom Setup &amp; Reprographics Checklist</h3>
        <div class="qs-grid">
          <div class="qs-card">
            <div class="qs-title">1. Print for Pupils</div>
            <p><strong>16-Page Illustrated Textbook</strong> (4 folded A3 sheets) + <strong>16-Page Illustrated Workbook</strong> (or 6 loose L01–L06 sheets) &amp; <strong>4p Retrieval Pack</strong>.</p>
          </div>
          <div class="qs-card amber">
            <div class="qs-title">2. Your Answer Book</div>
            <p>Keep the <strong>Illustrated Teacher Copy</strong> on your desk for full <strong>Tasks 1–5 answers &amp; WAGOLLs</strong>, alongside this Guide’s <strong>Listen For</strong> cues and Page 6 key.</p>
          </div>
          <div class="qs-card green">
            <div class="qs-title">3. On the Whiteboard</div>
            <p>Open <strong>HistoryStep</strong> for Studio Read-Aloud audio, <strong>Guided Source Tours</strong>, the interactive <strong>Chronology Slider</strong>, and the <strong>Oracy Arena</strong>.</p>
          </div>
        </div>
      </div>
    </div>

    <div class="sow-foot">
      <span>HistoryStep • Walk-In Primary Teacher Guide</span>
      <span class="sow-pill">Page 1 of 6</span>
    </div>
  </div>

  <!-- PAGE 2: 6-ENQUIRY SEQUENCE AT A GLANCE -->
  <div class="sow-page">
    <div class="sow-head">
      <span>6-ENQUIRY SEQUENCE AT A GLANCE</span>
      <span>CHRONOLOGICAL &amp; REPROGRAPHICS MAP</span>
    </div>

    <div class="p2-stack">
      <table class="overview-table">
        <thead>
          <tr>
            <th style="width:13mm;">No.</th>
            <th style="width:28mm;">Period</th>
            <th style="width:48mm;">Enquiry Title</th>
            <th>Central Enquiry Question</th>
            <th style="width:37mm;">Print Pages</th>
          </tr>
        </thead>
        <tbody>
          ${lessons
            .map(
              (l, i) => `
            <tr>
              <td><strong>L0${i + 1}</strong></td>
              <td>${escapeHtml(periods[i] || '')}</td>
              <td><strong>${escapeHtml(shortTitle(l.title))}</strong></td>
              <td>${escapeHtml(stripTags(l.enquiryQuestion || l.enquiry_question || ''))}</td>
              <td>TB pp.${2 + i * 2}–${3 + i * 2} • WB pp.${3 + i * 2}–${4 + i * 2}</td>
            </tr>`,
            )
            .join('')}
        </tbody>
      </table>

      <div class="panel">
        <h3>Curriculum Route &amp; Half-Term Teaching Map</h3>
        <div class="qs-grid">
          <div class="qs-card">
            <div class="qs-title">Part 1 • Enquiries 1–3</div>
            <p><strong>Foundations &amp; Turning Points:</strong> ${lessons.slice(0, 3).map((l, i) => `L0${i + 1} ${shortTitle(l.title)}`).join(' → ')}.</p>
          </div>
          <div class="qs-card amber">
            <div class="qs-title">Part 2 • Enquiries 4–6</div>
            <p><strong>Impact &amp; Legacy:</strong> ${lessons.slice(3, 6).map((l, i) => `L0${i + 4} ${shortTitle(l.title)}`).join(' → ')}.</p>
          </div>
          <div class="qs-card green">
            <div class="qs-title">Live Desk Answer Key</div>
            <p>Use <strong>Pages 3–5</strong> here for live <strong>Listen For</strong> cues and <strong>Page 6</strong> for instant Task 2 Chronology &amp; Page 15 Finale answers.</p>
          </div>
        </div>
      </div>
    </div>

    <div class="sow-foot">
      <span>HistoryStep • Walk-In Primary Teacher Guide</span>
      <span class="sow-pill">Page 2 of 6</span>
    </div>
  </div>

  ${renderLessonPairPage(0, 1, 3)}
  ${renderLessonPairPage(2, 3, 4)}
  ${renderLessonPairPage(4, 5, 5)}

  <!-- PAGE 6: QUICK-CHECK CHRONOLOGY & FINALE MARKING KEY -->
  <div class="sow-page">
    <div class="sow-head">
      <span>MASTER WORKSHEET CHRONOLOGY &amp; VOCABULARY KEY</span>
      <span>FAST CLASSROOM MARKING CRIB</span>
    </div>
    <div class="p6-stack">
      <div class="panel">
        <h3>Task 2 Chronology Challenge Correct Numbering (1 = Earliest, 4 = Latest)</h3>
        <ul>
          ${chronoListHtml}
        </ul>
      </div>
      <div class="panel blue">
        <h3>${finaleHeading}</h3>
        <p>${finaleBodyHtml}</p>
      </div>
      <div class="panel amber">
        <h3>Retrieval Companion &amp; Half-Term Teaching Check</h3>
        <p>Use the <strong>4-Page Retrieval Companion (24 Spaced Questions)</strong> for quick low-stakes quizzes across the half-term—every lesson includes a QR link to the interactive Web Answer Key plus a printable Teacher Answer Key PDF.</p>
      </div>
      <div class="panel green">
        <h3>Commercial Copyright &amp; Provenance Assurance</h3>
        <p>${provenanceHtml}</p>
      </div>
    </div>
    <div class="sow-foot">
      <span>HistoryStep • Walk-In Primary Teacher Guide</span>
      <span class="sow-pill">Page 6 of 6</span>
    </div>
  </div>
  <script>
    window.__autoFitSowPages = function () {
      document.querySelectorAll('.sow-page').forEach(function (pg) {
        var foot = pg.querySelector('.sow-foot');
        var contentEl = foot ? foot.previousElementSibling : null;
        if (!foot || !contentEl) return;
        var chosen = 0.80;
        for (var s = 1.28; s >= 0.80; s -= 0.015) {
          pg.style.setProperty('--s', s.toFixed(3));
          var footRect = foot.getBoundingClientRect();
          var contentRect = contentEl.getBoundingClientRect();
          var gapPx = footRect.top - contentRect.bottom;
          if (pg.scrollHeight <= pg.clientHeight && gapPx >= 10) {
            chosen = s;
            break;
          }
        }
        pg.style.setProperty('--s', chosen.toFixed(3));
        var topY = pg.getBoundingClientRect().top;
        var fTop = foot.getBoundingClientRect().top;
        var cBot = contentEl.getBoundingClientRect().bottom;
        pg.dataset.fitScale = chosen.toFixed(3);
        pg.dataset.fillPct = String(Math.round(((cBot - topY) / Math.max(1, fTop - topY)) * 100));
      });
    };
    window.__autoFitSowPages();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(window.__autoFitSowPages);
    }
  </script>
</body>
</html>`;
}

module.exports = { renderKs2WalkInGuideHtml };
