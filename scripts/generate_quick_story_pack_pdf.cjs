/**
 * scripts/generate_quick_story_pack_pdf.cjs
 *
 * Universal Saddle-Stitch Guided Quick Story Revision Pack PDF Compiler.
 * Compiles any unit's `visual_story_sheet` lessons into a monochrome-friendly,
 * A3-folded (A4 Portrait) Saddle-Stitch Guided Fill-in-the-Blank Revision Booklet
 * with:
 *   - Page 1: Master Cover + How to Use + Lesson Contents
 *   - Pages 2..N+1: 1 Guided Quick Story per A4 Portrait page (2x3 card grid,
 *     bare-bones Caviglioli SVGs + 2 iconic photos, first-letter handwriting blanks)
 *   - Back Pages: 2-Page Self-Marking Answer Key + Confidence Tracker Back Cover
 *   - Strict multiple-of-4 saddle-stitch page count verified via `pdf-parse` (0 spillover)
 *
 * Usage:
 *   node scripts/generate_quick_story_pack_pdf.cjs weimar_nazi_germany
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { renderCaviglioliSvg } = require('./sync_visual_story_sheets.cjs');

const ROOT = path.resolve(__dirname, '..');

function escHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function makePrintBlankCue(str) {
  const KEEP = new Set(['of', 'in', 'to', 'on', 'at', 'by', 'as', 'the', 'and', 'for', 'or']);
  const words = String(str || '').trim().split(/\s+/).filter(Boolean);
  return words
    .map((w) => {
      const m = w.match(/^([^A-Za-z0-9]*)([A-Za-z0-9][A-Za-z0-9'’.,%+-]*?)([^A-Za-z0-9%]*)$/);
      if (!m) return w;
      const [, pre, core, post] = m;
      if (KEEP.has(core.toLowerCase()) || (core.length <= 2 && !/^\d+$/.test(core))) return w;
      if (/^\d/.test(core)) {
        const pct = core.endsWith('%') ? '%' : '';
        if (core.length === 1) return `${pre}______${post}`;
        return `${pre}${core[0]}______${pct}${post}`;
      }
      const underscores = '_'.repeat(Math.min(10, Math.max(6, core.length + 1)));
      return `${pre}${core[0]}${underscores}${post}`;
    })
    .join(' ');
}

const FALLBACK_STOP_SINGLE = new Set([
  'The','A','An','In','On','At','By','To','From','For','With','Into','Onto','Upon',
  'After','Before','During','Under','Over','Through','Between','Within','Without','Across','Around','Against','Alongside','Amid','Among','Beyond','Behind','Beside',
  'Despite','Although','Though','While','When','Whenever','Where','Once','Since','Until','Unless','Because','As','If',
  'However','Meanwhile','Later','Soon','Then','There','Here','Thus','Yet','Still','Instead','Finally','Ultimately','Eventually','Gradually','Rapidly',
  'This','That','These','Those','His','Her','Their','Its','Our','My','Your','Such',
  'Both','All','Each','Every','Many','Most','Some','Several','Few','No','None','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten',
  'First','Second','Third','Fourth','Final','Early','Late','New','Old','Great','High','Low','Major','Key',
  'Born','Saved','Driven','Faced','Forced','Backed','Led','Built','Crowned','Stabbed','Defeated','Crushed','Seized','Sent','Left','Held','Made','Named','Called','Known','Seen','Told','Warned','Ordered','Asked','Hired','Paid','Joined','Fleeing','Using','Combining','Ruling','Writing','Drawing','Marching','Crossing','Landing','Returning','Turning','Claiming','Seeking','Hoping','Fearing','Refusing','Accepting','Rejecting',
  'According','Modern','Ancient','Royal','Imperial','Sacred','Volcanic','Regional','Local','Foreign','Civil','Public','Private','Political','Military','Economic','Religious','Cultural','Social',
  'King','Kings','Queen','Prince','Princess','Emperor','General','Consul','Book','Books','Chapter','Source','Sources',
]);

function applyPlainProseBlankFallback(html) {
  const parts = String(html || '').split(/(<[^>]+>)/g);
  const candidates = [];
  let globalOffset = 0;

  parts.forEach((part, pIdx) => {
    if (part.startsWith('<')) {
      globalOffset += part.length;
      return;
    }
    const re = /\b(\d{1,4}\s*(?:BC|BCE|AD)|AD\s*\d{1,4}|[A-Z][a-zA-Z’'-]+(?:\s+(?:[IVX]+|[A-Z][a-zA-Z’'-]+)){0,2})\b/g;
    let m;
    while ((m = re.exec(part)) !== null) {
      let raw = m[1];
      let startInPart = m.index;
      raw = raw.replace(/[’']s$/, '');
      if (raw.length < 4 || raw.length > 26) continue;

      const words = raw.split(/\s+/);
      if (words.length === 1 && FALLBACK_STOP_SINGLE.has(words[0])) continue;
      if (FALLBACK_STOP_SINGLE.has(words[0]) && words.length > 1 && !['King', 'Queen', 'Prince', 'Emperor', 'Consul', 'General', 'New', 'Old', 'Great'].includes(words[0])) {
        const trimmed = words.slice(1).join(' ');
        if (trimmed.length >= 4 && !(trimmed.split(/\s+/).length === 1 && FALLBACK_STOP_SINGLE.has(trimmed))) {
          startInPart += words[0].length + raw.slice(words[0].length).match(/^\s+/)[0].length;
          raw = trimmed;
        } else {
          continue;
        }
      }
      if (FALLBACK_STOP_SINGLE.has(raw)) continue;

      const beforeStr = String(html || '').slice(0, globalOffset + startInPart).replace(/<[^>]+>/g, '');
      const atSentStart = /^\s*$/.test(beforeStr) || /[.!?—–:]\s*["'“‘(]*$/.test(beforeStr);

      candidates.push({
        pIdx,
        startInPart,
        endInPart: startInPart + raw.length,
        text: raw,
        atSentStart,
        pos: globalOffset + startInPart,
      });
    }
    globalOffset += part.length;
  });

  const nonStart = candidates.filter((c) => !c.atSentStart);
  const pool = nonStart.length >= 2 ? nonStart : candidates;
  if (pool.length === 0) return { guidedHtml: String(html || ''), answers: [] };

  const chosen = [pool[0]];
  if (pool.length > 1) {
    const fLow = pool[0].text.toLowerCase();
    const isDistinct = (c) => {
      const cLow = c.text.toLowerCase();
      return cLow !== fLow && !cLow.includes(fLow) && !fLow.includes(cLow);
    };
    const midCandidate = pool.find((c, i) => i >= Math.floor(pool.length / 2) && isDistinct(c));
    const anyDistinct = midCandidate || pool.find(isDistinct);
    if (anyDistinct) chosen.push(anyDistinct);
  }
  chosen.sort((a, b) => a.pos - b.pos);

  // Splice from right to left so part indices stay exact
  const answers = chosen.map((c) => c.text);
  for (let i = chosen.length - 1; i >= 0; i--) {
    const c = chosen[i];
    const orig = parts[c.pIdx];
    parts[c.pIdx] =
      orig.slice(0, c.startInPart) +
      `<span class="write-blank">${escHtml(makePrintBlankCue(c.text))}</span>` +
      orig.slice(c.endInPart);
  }
  return { guidedHtml: parts.join(''), answers };
}

function convertProseToGuidedBlanks(html) {
  let blankIdx = 0;
  const answers = [];
  const guidedHtml = String(html || '').replace(/<(strong|b)>([\s\S]*?)<\/\1>/gi, (match, tag, inner) => {
    const plain = inner.replace(/<[^>]+>/g, '').trim();
    if (blankIdx < 2 && plain.length > 0) {
      blankIdx++;
      answers.push(plain);
      return `<span class="write-blank">${escHtml(makePrintBlankCue(plain))}</span>`;
    }
    return `<strong>${inner}</strong>`;
  });
  if (answers.length === 0) {
    return applyPlainProseBlankFallback(html);
  }
  return { guidedHtml, answers };
}

function renderPrintCardVisual(card) {
  if (card.mode === 'caviglioli_svg' && card.svgConfig) {
    return `<div class="p-visual p-svg">${renderCaviglioliSvg(card.svgConfig)}</div>`;
  }
  return `<div class="p-visual p-photo p-photo-contain"><img src="${card.img}" alt="${escHtml(card.heading)}" /></div>`;
}

function buildBookletHtml(unitId, unitTitle, dateRange, lessons) {
  const allAnswers = [];

  const lessonPagesHtml = lessons
    .map((lesson, idx) => {
      const s = lesson.visual_story_sheet;
      const pageNum = idx + 2;
      const lessonAns = [];

      const cardsHtml = (s.cards || [])
        .map((card, cIdx) => {
          const { guidedHtml, answers } = convertProseToGuidedBlanks(card.html);
          lessonAns.push({ stage: card.isOutcome ? 'Outcome' : `S${cIdx + 1}`, answers });
          return `
          <div class="p-card${card.isOutcome ? ' p-card-outcome' : ''}">
            <div class="p-card-top">
              <span class="p-badge">${escHtml(card.badge)}</span>
              <span class="p-date">${escHtml(card.date)}</span>
            </div>
            <div class="p-heading">${escHtml(card.heading)}</div>
            ${renderPrintCardVisual(card)}
            <div class="p-prose">${guidedHtml}</div>
          </div>`;
        })
        .join('');

      allAnswers.push({ num: idx + 1, title: lesson.title || s.title, items: lessonAns });

      const vocabHtml = (s.vocab || [])
        .slice(0, 3)
        .map((v) => {
          const term = Array.isArray(v) ? v[0] : v.term;
          const def = Array.isArray(v) ? v[1] : v.def || v.definition || '';
          return `<div class="p-vocab-item"><strong>${escHtml(term)}:</strong> ${escHtml(def)}</div>`;
        })
        .join('');

      return `
      <section class="a4-page lesson-page">
        <header class="p-header">
          <div class="p-header-left">
            <div class="p-eyebrow">${escHtml(s.ktBadge)} • ${escHtml(s.datesBadge)} • GUIDED QUICK STORY</div>
            <h2 class="p-title">${idx + 1}. ${escHtml(s.title)}</h2>
          </div>
          <div class="p-audio-tag">🎧 Listen &amp; Fill In</div>
        </header>

        <div class="p-grid${(s.cards || []).length === 4 ? ' p-grid-4' : ''}">
          ${cardsHtml}
        </div>

        <footer class="p-bottom">
          <div class="p-takeaway">
            <span class="p-bot-label">THE BIG STORY IN ONE SENTENCE</span>
            <p>${escHtml(s.takeaway)}</p>
          </div>
          <div class="p-vocab">
            <span class="p-bot-label">3 KEY WORDS TO KNOW</span>
            ${vocabHtml}
          </div>
        </footer>

        <div class="page-folio">
          <span>The History Revision Hub • ${escHtml(unitTitle)}</span>
          <span>Page ${pageNum}</span>
        </div>
      </section>`;
    })
    .join('');

  // Dynamically build 2–4 Key Topic / Specification Checklist cards for the Front Cover
  const isMegaUnit = lessons.length > 18;
  const groups = [];
  const groupCount = lessons.length <= 8 ? 2 : 4;
  for (let gIdx = 0; gIdx < groupCount; gIdx++) {
    const startIdx = isMegaUnit
      ? Math.round((gIdx * lessons.length) / groupCount)
      : gIdx * Math.ceil(lessons.length / groupCount);
    const endIdx = isMegaUnit
      ? Math.round(((gIdx + 1) * lessons.length) / groupCount)
      : Math.min(lessons.length, startIdx + Math.ceil(lessons.length / groupCount));
    const slice = lessons.slice(startIdx, endIdx);
    if (slice.length === 0) continue;
    const startPg = startIdx + 2;
    const endPg = startIdx + slice.length + 1;
    const firstKt = String(slice[0]?.visual_story_sheet?.ktBadge || `Part ${groups.length + 1}`).split('•')[0].trim();
    groups.push({
      tag: `Part ${groups.length + 1}`,
      pagesLabel: startPg === endPg ? `Page ${startPg}` : `Pages ${startPg}–${endPg}`,
      heading: slice[0]?.key_topic_title || firstKt,
      items: slice.map((l, j) => {
        const raw = String(l.title || l.visual_story_sheet?.title || '').replace(/^Enquiry\s+\d+:\s*/i, '');
        const clean = isMegaUnit ? raw.replace(/\s*\([^)]*\)\s*$/, '') : raw;
        return `${startIdx + j + 1}. ${clean}`;
      }),
    });
  }

  // Saddle-stitch multiple-of-4 page budget:
  // 1 Cover + N Lessons + (1, 2, or 4 Answer Key pages) + (optional 0–2 Revision Notes pages) + 1 Back Cover
  const ansPageCount = lessons.length <= 8 ? 1 : isMegaUnit ? 4 : 2;
  const basePages = 1 + lessons.length + ansPageCount + 1;
  const padNotesCount = (4 - (basePages % 4)) % 4;
  const totalPages = basePages + padNotesCount;
  const ansStartPg = lessons.length + 2;
  const ansEndPg = ansStartPg + ansPageCount - 1;
  const backCoverPageNum = totalPages;

  const ansGroups =
    ansPageCount === 1
      ? [allAnswers]
      : ansPageCount === 2
        ? [allAnswers.slice(0, Math.ceil(allAnswers.length / 2)), allAnswers.slice(Math.ceil(allAnswers.length / 2))]
        : Array.from({ length: ansPageCount }, (_, g) =>
            allAnswers.slice(
              Math.round((g * allAnswers.length) / ansPageCount),
              Math.round(((g + 1) * allAnswers.length) / ansPageCount),
            ),
          );
  const answerKeyPagesHtml = ansGroups
    .map((group, gIdx) => {
      const pageNum = ansStartPg + gIdx;
      const startL = group[0]?.num || 1;
      const endL = group[group.length - 1]?.num || lessons.length;
      return `
      <section class="a4-page answer-page">
        <header class="p-header">
          <div class="p-header-left">
            <div class="p-eyebrow">SELF-MARKING ANSWER KEY • LESSONS ${startL}–${endL}</div>
            <h2 class="p-title">Quick-Check Answers (Check Your Blanks)</h2>
          </div>
          <div class="p-audio-tag">✓ Self-Mark</div>
        </header>
        <div class="ans-grid">
          ${group
            .map(
              (la) => `
            <div class="ans-card">
              <div class="ans-card-title">L${la.num}: ${escHtml(la.title)}</div>
              ${la.items
                .map(
                  (st) => `<div class="ans-row"><strong>${escHtml(st.stage)}:</strong> ${st.answers.map((a) => escHtml(a)).join(' &nbsp;•&nbsp; ')}</div>`,
                )
                .join('')}
            </div>`,
            )
            .join('')}
        </div>
        <div class="page-folio">
          <span>The History Revision Hub • ${escHtml(unitTitle)}</span>
          <span>Page ${pageNum}</span>
        </div>
      </section>`;
    })
    .join('');

  const padNotesHtml = Array.from({ length: padNotesCount }, (_, pIdx) => {
    const pageNum = ansEndPg + 1 + pIdx;
    return `
      <section class="a4-page notes-page">
        <header class="p-header">
          <div class="p-header-left">
            <div class="p-eyebrow">EXTRA REVISION NOTES • ${escHtml(unitTitle.toUpperCase())}</div>
            <h2 class="p-title">My Extra Revision Notes &amp; Key Dates</h2>
          </div>
          <div class="p-audio-tag">✏️ Notes</div>
        </header>
        <div style="flex:1; display:flex; flex-direction:column; justify-content:space-between; padding:6px 0;">
          ${Array.from({ length: 24 }, () => `<div style="border-bottom:1px solid #94a3b8; height:9.5mm;"></div>`).join('')}
        </div>
        <div class="page-folio">
          <span>The History Revision Hub • ${escHtml(unitTitle)}</span>
          <span>Page ${pageNum}</span>
        </div>
      </section>`;
  }).join('');

  const coverCardsHtml = groups
    .map(
      (g) => `
          <div class="kt-card">
            <div class="kt-card-top"><span>${escHtml(g.tag)}</span><span>${escHtml(g.pagesLabel)}</span></div>
            <div class="kt-card-name">${escHtml(g.heading)}</div>
            <ul class="kt-spec-list">
              ${g.items.map((it) => `<li><span class="kt-spec-box">☐</span><span>${escHtml(it)}</span></li>`).join('')}
            </ul>
          </div>`,
    )
    .join('');

  const coverImg1 = lessons[0]?.visual_story_sheet?.cards?.[0]?.img || '';
  const midCards = lessons[Math.floor(lessons.length / 2)]?.visual_story_sheet?.cards || lessons[6]?.visual_story_sheet?.cards || [];
  const coverImg2 =
    [midCards[4], midCards[1], midCards[2], midCards[3], midCards[0]]
      .map((c) => c?.img)
      .find((img) => img && img !== coverImg1) ||
    midCards[0]?.img ||
    '';
  const lastCards = lessons[lessons.length - 1]?.visual_story_sheet?.cards || [];
  const coverImg3 =
    [lastCards[3], lastCards[1], lastCards[2], lastCards[0]]
      .map((c) => c?.img)
      .find((img) => img && img !== coverImg1 && img !== coverImg2) ||
    lastCards[0]?.img ||
    '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escHtml(unitTitle)} — Guided Quick Story Revision Pack</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Lora:wght@700&display=swap" rel="stylesheet">
  <style>
    @page { size: A4 portrait; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Inter', -apple-system, sans-serif; color: #0f172a; background: #ffffff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .a4-page {
      width: 210mm; height: 297mm; padding: 9mm 10mm 8mm;
      display: flex; flex-direction: column; justify-content: space-between;
      page-break-after: always; break-after: page; overflow: hidden; background: #ffffff;
    }
    .a4-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }

    /* Cover — Calm, Simple, High-Impact SEND Design */
    .cover-page { gap: 12px; }
    .cover-top {
      background: #0f172a; color: #ffffff; border-radius: 10px; padding: 20px 22px;
      border-bottom: 5px solid #f59e0b;
    }
    .cover-brand { font-size: 9.5pt; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #fbbf24; margin-bottom: 6px; }
    .cover-title { font-family: 'Lora', serif; font-size: 27pt; font-weight: 700; line-height: 1.12; margin-bottom: 6px; }
    .cover-sub { font-size: 12pt; font-weight: 600; color: #e2e8f0; }

    .cover-photo-strip {
      display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; height: 48mm;
    }
    .cover-photo-card {
      border: 1.6px solid #0f172a; border-radius: 8px; overflow: hidden; background: #1e293b;
      display: flex; align-items: center; justify-content: center; padding: 3px;
    }
    .cover-photo-card img {
      max-width: 100%; max-height: 100%; width: auto; height: 100%; object-fit: contain;
      filter: grayscale(100%) contrast(1.08); display: block;
    }

    .pupil-box {
      display: grid; grid-template-columns: 1.5fr 0.85fr; gap: 14px;
      border: 2px solid #0f172a; border-radius: 9px; padding: 14px 18px; background: #f8fafc;
    }
    .pupil-field { font-size: 10pt; font-weight: 900; color: #0f172a; display: flex; flex-direction: column; gap: 10px; letter-spacing: 0.03em; }
    .pupil-line { border-bottom: 1.6px solid #0f172a; height: 18px; }

    .steps-grid {
      display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px;
    }
    .step-card-cover {
      border: 1.6px solid #0f172a; border-top: 4px solid #0f172a; border-radius: 8px;
      padding: 12px 13px; background: #ffffff;
    }
    .step-num-pill {
      display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px;
      border-radius: 50%; background: #0f172a; color: #ffffff; font-size: 10pt; font-weight: 900; margin-bottom: 6px;
    }
    .step-card-cover h3 { font-size: 11pt; font-weight: 900; color: #0f172a; margin-bottom: 4px; }
    .step-card-cover p { font-size: 9.2pt; line-height: 1.42; color: #334155; font-weight: 500; }

    .kt-directory {
      border: 1.6px solid #cbd5e1; border-radius: 9px; padding: 14px 16px; background: #f8fafc;
      flex: 1; display: flex; flex-direction: column; justify-content: space-between;
    }
    .kt-dir-title {
      font-size: 10pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.05em;
      color: #0f172a; border-bottom: 1.8px solid #0f172a; padding-bottom: 5px; margin-bottom: 10px;
    }
    .kt-cards-grid {
      display: grid; grid-template-columns: 1fr 1fr; gap: 10px; flex: 1;
    }
    .kt-card {
      border: 1.4px solid #334155; border-left: 4.5px solid #0f172a; border-radius: 6px;
      padding: 8px 11px; background: #ffffff; display: flex; flex-direction: column; justify-content: flex-start; gap: 3px;
    }
    .kt-card-top { display: flex; justify-content: space-between; align-items: center; font-size: 7.8pt; font-weight: 900; color: #475569; text-transform: uppercase; }
    .kt-card-name { font-size: 10pt; font-weight: 900; color: #0f172a; line-height: 1.2; padding-bottom: 4px; border-bottom: 1px solid #e2e8f0; margin-bottom: 2px; }
    .kt-spec-list { list-style: none; display: flex; flex-direction: column; gap: 3.5px; }
    .kt-spec-list li { display: flex; align-items: flex-start; gap: 5px; font-size: 8.3pt; line-height: 1.28; color: #1e293b; font-weight: 600; }
    .kt-spec-box { font-size: 9.5pt; line-height: 1.1; color: #0f172a; font-weight: 800; flex-shrink: 0; }
    .kt-extra-row {
      display: flex; justify-content: space-between; margin-top: 10px; padding-top: 8px;
      border-top: 1px dashed #94a3b8; font-size: 9.2pt; font-weight: 700; color: #0f172a;
    }

    /* Lesson Guided Page */
    .p-header {
      display: flex; justify-content: space-between; align-items: center; gap: 10px;
      border-bottom: 2.2px solid #0f172a; padding-bottom: 5px; margin-bottom: 6px; flex-shrink: 0;
    }
    .p-eyebrow { font-size: 7pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #475569; }
    .p-title { font-family: 'Lora', serif; font-size: 12.2pt; font-weight: 700; color: #0f172a; line-height: 1.18; }
    .p-audio-tag {
      font-size: 7.5pt; font-weight: 800; border: 1.4px solid #0f172a; border-radius: 999px;
      padding: 3px 9px; white-space: nowrap; background: #f8fafc;
    }
    .p-grid {
      display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(3, 1fr);
      gap: 6px; flex: 1; min-height: 0;
    }
    .p-card {
      border: 1.4px solid #334155; border-top: 3.2px solid #0f172a; border-radius: 6px;
      display: flex; flex-direction: column; overflow: hidden; background: #ffffff;
    }
    .p-card-outcome { border-color: #0f172a; background: #f8fafc; }
    .p-card-top {
      display: flex; justify-content: space-between; align-items: center;
      padding: 3px 7px 1px; background: #f8fafc;
    }
    .p-badge {
      font-size: 6.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.04em;
      background: #0f172a; color: #ffffff; padding: 1px 5px; border-radius: 3px;
    }
    .p-date { font-size: 7pt; font-weight: 800; color: #334155; }
    .p-heading {
      font-size: 9.8pt; font-weight: 900; color: #0f172a; padding: 1.5px 7px 3.5px;
      background: #f8fafc; border-bottom: 1px solid #cbd5e1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .p-visual {
      height: 29mm; flex-shrink: 0; background: #f8fafc; border-bottom: 1px solid #cbd5e1;
      display: flex; align-items: center; justify-content: center; overflow: hidden;
    }
    .p-visual.p-photo img { width: 100%; height: 100%; object-fit: cover; filter: grayscale(100%) contrast(1.1); }
    .p-visual.p-photo.p-photo-contain { background: #e2e8f0; padding: 2px; }
    .p-visual.p-photo.p-photo-contain img { width: auto; max-width: 100%; height: 100%; object-fit: contain; }
    .p-visual.p-svg svg { width: 100%; height: 100%; display: block; }
    .p-visual.p-svg svg g { opacity: 1 !important; }
    .p-visual.p-svg svg .svg-recall { opacity: 1 !important; }
    .p-prose {
      padding: 6px 8px; font-size: 9.8pt; line-height: 1.95; color: #0f172a; flex: 1;
      display: block;
    }
    .p-grid.p-grid-4 {
      grid-template-rows: repeat(2, 1fr);
      gap: 9px;
    }
    .p-grid-4 .p-visual { height: 42mm; }
    .p-grid-4 .p-prose { font-size: 10.4pt; line-height: 2.05; padding: 8px 10px; }
    .write-blank {
      display: inline; font-weight: 800; color: #0f172a; letter-spacing: 0.05em;
      white-space: normal;
    }

    .p-bottom {
      display: grid; grid-template-columns: 1fr 1.15fr; gap: 7px;
      margin-top: 5px; flex-shrink: 0;
    }
    .p-takeaway, .p-vocab {
      border: 1.2px solid #334155; border-radius: 5px; padding: 5px 8px; background: #f8fafc;
    }
    .p-bot-label {
      display: block; font-size: 7pt; font-weight: 900; text-transform: uppercase;
      letter-spacing: 0.05em; color: #0f172a; margin-bottom: 2px;
    }
    .p-takeaway p { font-size: 8.4pt; line-height: 1.35; font-weight: 600; color: #0f172a; }
    .p-vocab-item { font-size: 7.7pt; line-height: 1.3; color: #0f172a; margin-bottom: 1.5px; }

    /* Answer Key — Full-Page Legible SEND Layout */
    .ans-grid {
      display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(4, 1fr); gap: 9px; flex: 1;
    }
    .ans-card {
      border: 1.4px solid #334155; border-top: 3px solid #0f172a; border-radius: 6px; padding: 8px 10px; background: #ffffff;
      page-break-inside: avoid; display: flex; flex-direction: column; justify-content: center;
    }
    .ans-card-title {
      font-size: 9.5pt; font-weight: 900; color: #0f172a; border-bottom: 1.2px solid #cbd5e1;
      padding-bottom: 4px; margin-bottom: 5px;
    }
    .ans-row { font-size: 8.8pt; line-height: 1.48; color: #0f172a; margin-bottom: 2.5px; }

    /* Back Cover Tracker — Full-Page Generous SEND Checkboxes */
    .tracker-table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 9.6pt; flex: 1; }
    .tracker-table th, .tracker-table td { border: 1.2px solid #334155; padding: 8px 9px; text-align: left; }
    .tracker-table th { background: #0f172a; color: #ffffff; font-size: 8.2pt; text-transform: uppercase; letter-spacing: 0.04em; }
    .rag-cell { text-align: center !important; font-weight: 800; color: #0f172a; font-size: 12pt; }
    .back-footer-box {
      border: 1.8px solid #0f172a; border-radius: 8px; padding: 12px 16px; background: #f8fafc;
      text-align: center; font-size: 9.5pt; line-height: 1.5; margin-top: 10px;
    }

    .page-folio {
      display: flex; justify-content: space-between; font-size: 7pt; font-weight: 700;
      color: #64748b; padding-top: 4px; border-top: 0.8px solid #cbd5e1; margin-top: 4px; flex-shrink: 0;
    }

    /* Compact calibration strictly for >18-lesson units (e.g. 26-lesson Edexcel Medicine) */
    body.mega-unit .cover-top { padding: 13px 18px; }
    body.mega-unit .cover-title { font-size: 21pt; margin-bottom: 4px; }
    body.mega-unit .cover-sub { font-size: 10.5pt; }
    body.mega-unit .cover-photo-strip { height: 32mm; gap: 8px; }
    body.mega-unit .pupil-box { padding: 8px 14px; gap: 12px; }
    body.mega-unit .pupil-field { font-size: 8.8pt; gap: 5px; }
    body.mega-unit .pupil-line { height: 13px; }
    body.mega-unit .step-card-cover { padding: 7px 10px; }
    body.mega-unit .step-num-pill { width: 18px; height: 18px; font-size: 8.5pt; margin-bottom: 3px; }
    body.mega-unit .step-card-cover h3 { font-size: 9.6pt; margin-bottom: 2px; }
    body.mega-unit .step-card-cover p { font-size: 8.1pt; line-height: 1.3; }
    body.mega-unit .kt-directory { padding: 9px 12px; }
    body.mega-unit .kt-dir-title { font-size: 8.8pt; padding-bottom: 4px; margin-bottom: 6px; }
    body.mega-unit .kt-cards-grid { gap: 7px; }
    body.mega-unit .kt-card { padding: 5px 8px; gap: 2px; }
    body.mega-unit .kt-card-top { font-size: 7pt; }
    body.mega-unit .kt-card-name { font-size: 8.8pt; padding-bottom: 2px; margin-bottom: 1px; }
    body.mega-unit .kt-spec-list { gap: 2px; }
    body.mega-unit .kt-spec-list li { font-size: 7.2pt; line-height: 1.18; gap: 4px; }
    body.mega-unit .kt-spec-box { font-size: 8pt; }
    body.mega-unit .kt-extra-row { margin-top: 6px; padding-top: 5px; font-size: 8.2pt; }
    body.mega-unit .ans-grid { grid-template-rows: repeat(4, 1fr); gap: 7px; }
    body.mega-unit .ans-card { padding: 6px 9px; }
    body.mega-unit .ans-card-title { font-size: 8.5pt; padding-bottom: 3px; margin-bottom: 3px; }
    body.mega-unit .ans-row { font-size: 8pt; line-height: 1.34; margin-bottom: 1.5px; }
    body.mega-unit .tracker-table { font-size: 7.8pt; margin-top: 4px; }
    body.mega-unit .tracker-table th, body.mega-unit .tracker-table td { padding: 3px 7px; line-height: 1.16; }
    body.mega-unit .tracker-table th { font-size: 7.4pt; }
    body.mega-unit .rag-cell { font-size: 9.2pt; }
    body.mega-unit .back-footer-box { padding: 7px 12px; font-size: 8.4pt; line-height: 1.38; margin-top: 6px; }
  </style>
</head>
<body${isMegaUnit ? ' class="mega-unit"' : ''}>
  <!-- PAGE 1: MASTER COVER (CALM, SIMPLE SEND DESIGN) -->
  <section class="a4-page cover-page">
    <div style="display:flex; flex-direction:column; gap:${isMegaUnit ? '7px' : '13px'}; flex:1;">
      <div class="cover-top">
        <div class="cover-brand">The History Revision Hub • <span class="school-brand-target">The History Department</span></div>
        <h1 class="cover-title"${unitTitle.length > 52 && !isMegaUnit ? ' style="font-size:21.5pt;"' : ''}>${escHtml(unitTitle)}</h1>
        <div class="cover-sub">Quick Story Revision Pack • Listen &amp; Fill-In Booklet</div>
      </div>

      <div class="cover-photo-strip">
        <div class="cover-photo-card"><img src="${escHtml(coverImg1)}" style="object-position: center 15%;" alt="Cover historical plate 1" /></div>
        <div class="cover-photo-card"><img src="${escHtml(coverImg2)}" style="object-position: center 25%;" alt="Cover historical plate 2" /></div>
        <div class="cover-photo-card"><img src="${escHtml(coverImg3)}" style="object-position: center 20%;" alt="Cover historical plate 3" /></div>
      </div>

      <div class="pupil-box">
        <div class="pupil-field">MY NAME<div class="pupil-line"></div></div>
        <div class="pupil-field">CLASS<div class="pupil-line"></div></div>
      </div>

      <div class="steps-grid">
        <div class="step-card-cover">
          <div class="step-num-pill">1</div>
          <h3>Listen</h3>
          <p>Open <strong>Quick Story</strong> on <strong>historyrevisionhub.co.uk</strong> and press <strong>Listen</strong>.</p>
        </div>
        <div class="step-card-cover">
          <div class="step-num-pill">2</div>
          <h3>Fill the Blanks</h3>
          <p>Use the <strong>first-letter clues</strong> to write the missing key words on each page.</p>
        </div>
        <div class="step-card-cover">
          <div class="step-num-pill">3</div>
          <h3>Check &amp; Tick</h3>
          <p>Check your answers at the back (${ansStartPg === ansEndPg ? `p. ${ansStartPg}` : `pp. ${ansStartPg}–${ansEndPg}`}) and tick your checklist.</p>
        </div>
      </div>

      <div class="kt-directory">
        <div class="kt-dir-title">Exam &amp; Topic Checklist — Tick Off Each Lesson As You Revise</div>
        <div class="kt-cards-grid">
          ${coverCardsHtml}
        </div>
        <div class="kt-extra-row">
          <span>✓ Self-Marking Answer Key: ${ansStartPg === ansEndPg ? `p. ${ansStartPg}` : `pp. ${ansStartPg}–${ansEndPg}`}</span>
          <span>✓ 3-Step Mastery Checklist: p. ${backCoverPageNum}</span>
        </div>
      </div>
    </div>
    <div class="page-folio">
      <span>The History Revision Hub • Saddle-Stitch A3 Folded Edition (${backCoverPageNum} Pages)</span>
      <span>Page 1</span>
    </div>
  </section>

  <!-- PAGES 2..17: GUIDED QUICK STORIES -->
  ${lessonPagesHtml}

  <!-- SELF-MARKING ANSWER KEY & OPTIONAL SADDLE-STITCH NOTES -->
  ${answerKeyPagesHtml}
  ${padNotesHtml}

  <!-- PAGE 20: BACK COVER MASTERY TRACKER (ACTION-BASED, ZERO RAG STIGMA) -->
  <section class="a4-page back-cover">
    <div style="display:flex; flex-direction:column; flex:1;">
      <header class="p-header">
        <div class="p-header-left">
          <div class="p-eyebrow">3-STEP REVISION TRACKER • ${escHtml(unitTitle.toUpperCase())}</div>
          <h2 class="p-title">My Quick Story Mastery Checklist</h2>
        </div>
        <div class="p-audio-tag">3 Steps to Master</div>
      </header>
      <table class="tracker-table">
        <thead>
          <tr>
            <th style="width:7%;">No.</th>
            <th style="width:48%;">Lesson Enquiry</th>
            <th style="width:15%; text-align:center;">1. Listened</th>
            <th style="width:15%; text-align:center;">2. Filled Blanks</th>
            <th style="width:15%; text-align:center;">3. Can Retell</th>
          </tr>
        </thead>
        <tbody>
          ${lessons
            .map((l, i) => {
              const rawTitle = String(l.title || l.visual_story_sheet?.title || '');
              const dispTitle = isMegaUnit ? rawTitle.replace(/\s*\([^)]*\)\s*$/, '') : rawTitle;
              return `
            <tr>
              <td><strong>L${i + 1}</strong></td>
              <td>${escHtml(dispTitle)}</td>
              <td class="rag-cell">☐</td>
              <td class="rag-cell">☐</td>
              <td class="rag-cell">☐</td>
            </tr>`;
            })
            .join('')}
        </tbody>
      </table>
      <div class="back-footer-box">
        <strong>Free Studio Audio &amp; Interactive Step-by-Step Player:</strong><br/>
        Scan or visit <strong>historyrevisionhub.co.uk</strong> → Open <strong>${escHtml(unitTitle)}</strong> → Tap <strong>Quick Story → Listen</strong>.<br/>
        <span style="color:#475569; font-size:7.8pt;">Zero AI Imagery • Authentic Archival Sources &amp; Bare-Bones Word Diagrams</span>
      </div>
    </div>
    <div class="page-folio">
      <span>The History Revision Hub • Independent Commercial Curriculum Resource</span>
      <span>Page ${backCoverPageNum}</span>
    </div>
  </section>
</body>
</html>`;
}

async function main() {
  const unitId = process.argv[2] || 'weimar_nazi_germany';
  const dataPath = path.join(ROOT, 'data', `${unitId}.json`);
  if (!fs.existsSync(dataPath)) {
    throw new Error(`Unit data file not found: ${dataPath}`);
  }
  const unitData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const lessons = (unitData.lessons || []).filter((l) => l.visual_story_sheet && Array.isArray(l.visual_story_sheet.cards));
  const unitTitle = unitData.title || unitId;
  const dateRange = unitData.dateRange || '1918–1939';
  const ansPageCount = lessons.length <= 8 ? 1 : lessons.length > 18 ? 4 : 2;
  const basePages = 1 + lessons.length + ansPageCount + 1;
  const padNotesCount = (4 - (basePages % 4)) % 4;
  const expectedPages = basePages + padNotesCount;
  const ansStartPg = lessons.length + 2;

  const html = buildBookletHtml(unitId, unitTitle, dateRange, lessons);
  const outDir = path.join(ROOT, 'public', 'pdfs', unitId);
  fs.mkdirSync(outDir, { recursive: true });
  const slugName = unitId === 'weimar_nazi_germany'
    ? 'Weimar_Nazi_Germany_Guided_Quick_Story_Pack.pdf'
    : `${unitId}_Guided_Quick_Story_Pack.pdf`;
  const pdfPath = path.join(outDir, slugName);

  const mime = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
  const server = http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];
    if (cleanUrl === '/booklet.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
      return;
    }
    const filePath = path.join(ROOT, 'public', cleanUrl.replace(/^\/+/, ''));
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      res.writeHead(200, { 'Content-Type': mime[path.extname(filePath).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    } else {
      res.writeHead(404); res.end();
    }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;

  const candidates = [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  ];
  const executablePath = candidates.find((p) => fs.existsSync(p));
  const browser = await puppeteer.launch({ headless: true, executablePath, args: ['--no-sandbox'] });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
    await page.goto(`http://127.0.0.1:${port}/booklet.html`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await Promise.race([page.evaluateHandle('document.fonts.ready'), new Promise((r) => setTimeout(r, 1500))]);
    await new Promise((r) => setTimeout(r, 400));

    // Print PDF
    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });

    // Optional preview PNGs if --preview-dir is provided
    const previewIdx = process.argv.indexOf('--preview-dir');
    if (previewIdx !== -1 && process.argv[previewIdx + 1]) {
      const previewDir = process.argv[previewIdx + 1];
      fs.mkdirSync(previewDir, { recursive: true });
      const pages = await page.$$('.a4-page');
      const toShot = [0, 1, 6, ansStartPg - 1, expectedPages - 1]; // Cover, L1, L6, AnsKey1, BackCover
      for (const pIdx of toShot) {
        if (pages[pIdx]) {
          await pages[pIdx].screenshot({ path: path.join(previewDir, `pdf_page_${String(pIdx + 1).padStart(2, '0')}.png`) });
        }
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  // Strict Skia PDF Page-Count Gate via pdf-parse
  const pdfBuf = fs.readFileSync(pdfPath);
  const parsed = await pdfParse(pdfBuf);
  const actualPages = parsed.numpages;

  if (actualPages !== expectedPages) {
    throw new Error(`❌ SKIA SPILLOVER GATE FAILED: Expected exactly ${expectedPages} pages, got ${actualPages} pages!`);
  }
  const kb = (fs.statSync(pdfPath).size / 1024).toFixed(0);
  console.log(`✅ Compiled Saddle-Stitch Guided Quick Story Pack: ${pdfPath} (${actualPages}/${expectedPages} pages = ${actualPages / 4} A3 sheets, ${kb} KB, 0 spillover!)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
