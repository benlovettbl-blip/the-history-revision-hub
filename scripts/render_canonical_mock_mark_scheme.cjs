#!/usr/bin/env node
/**
 * scripts/render_canonical_mock_mark_scheme.cjs
 *
 * Canonical HTML + A4 PDF Mark-Scheme Renderer across all 5 GCSE/IGCSE exam boards.
 * Reads:
 *   - data/calibration/board_rubric_tables.json
 *   - data/calibration/examiner_memory_bank.json
 *   - data/mock_mark_schemes/<unit_id>.json
 *
 * Usage:
 *   node scripts/render_canonical_mock_mark_scheme.cjs --unit=spain_new_world
 *   node scripts/render_canonical_mock_mark_scheme.cjs --unit=cme_new --mock=cme_mock_a --pdf
 *   node scripts/render_canonical_mock_mark_scheme.cjs --wave=1a --pdf --previews
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.resolve(__dirname, '..');
const RUBRICS_PATH = path.join(ROOT, 'data', 'calibration', 'board_rubric_tables.json');
const MEMORY_PATH = path.join(ROOT, 'data', 'calibration', 'examiner_memory_bank.json');
const SIDECARS_DIR = path.join(ROOT, 'data', 'mock_mark_schemes');
const PREVIEWS_DIR = path.join(ROOT, 'audits', 'mark_scheme_previews');

function parseArgs(argv) {
  const args = { units: [], mock: '', wave: '', pdf: false, previews: false, verifyStems: true };
  for (const a of argv) {
    if (a.startsWith('--unit=')) args.units.push(a.slice(7).trim());
    else if (a.startsWith('--units=')) args.units.push(...a.slice(8).split(',').map((s) => s.trim()).filter(Boolean));
    else if (a.startsWith('--mock=')) args.mock = a.slice(7).trim();
    else if (a.startsWith('--wave=')) args.wave = a.slice(7).trim().toLowerCase();
    else if (a === '--pdf') args.pdf = true;
    else if (a === '--previews') args.previews = true;
    else if (a === '--no-verify-stems') args.verifyStems = false;
  }
  return args;
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function countWords(text) {
  return String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean).length;
}

function normTokens(str) {
  return String(str || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&ndash;|&mdash;|&#8211;|&#8212;/gi, '-')
    .replace(/&rsquo;|&lsquo;|&#39;|&#8217;|&#8216;|[‘’]/gi, "'")
    .replace(/&ldquo;|&rdquo;|&quot;|&#8220;|&#8221;|[“”]/gi, '"')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

const STOP = new Set(['the', 'and', 'for', 'of', 'in', 'to', 'a', 'an', 'on', 'at', 'by', 'as', 'is', 'or', 'that', 'this', 'with', 'from', 'your', 'you', 'how', 'what', 'why', 'answer', 'explain', 'study', 'question', 'marks', 'mark']);

function verifyStemAgainstPaper(stem, paperPlainNorm, paperTokenSet, label) {
  const sNorm = normTokens(stem).join(' ');
  if (!sNorm) return;
  if (paperPlainNorm.includes(sNorm)) return;
  // Fall back to content-token recall >= 0.85 for minor punctuation/quote wrapping diffs
  const coreTokens = [...new Set(normTokens(stem).filter((t) => t.length >= 3 && !STOP.has(t)))];
  if (coreTokens.length === 0) return;
  const matched = coreTokens.filter((t) => paperTokenSet.has(t)).length;
  const ratio = matched / coreTokens.length;
  if (ratio < 0.85) {
    const missing = coreTokens.filter((t) => !paperTokenSet.has(t)).slice(0, 8);
    throw new Error(`Stem mismatch in ${label}: only ${matched}/${coreTokens.length} (${Math.round(ratio * 100)}%) tokens found in paired paper. Missing: ${missing.join(', ')}\n  Stem: ${stem}`);
  }
}

function getEnvelope(memory, rubric) {
  if (rubric && rubric.word_envelope_override) return rubric.word_envelope_override;
  if (!rubric || !rubric.memory_bank_group || !rubric.memory_bank_stem) return null;
  const grp = memory[rubric.memory_bank_group];
  if (!grp) return null;
  const entry = grp[rubric.memory_bank_stem];
  return entry && entry.word_budget && entry.word_budget.top_tier ? entry.word_budget.top_tier : null;
}

function rowTint(label, idx, total) {
  const l = String(label || '').toLowerCase();
  if (/level 5|level 4/.test(l) || (idx === total - 1 && total >= 3 && !/no credit|^0$/.test(l))) return '#f0fdf4';
  if (/level 3/.test(l)) return '#f0f9ff';
  if (/level 2/.test(l)) return '#fffbeb';
  if (/level 1|^0$|no credit/.test(l)) return '#f8fafc';
  return idx % 2 === 1 ? '#f8fafc' : '#ffffff';
}

function renderRubricTable(rubric) {
  const cols = rubric.columns || ['Level', 'Marks', 'Performance Descriptor'];
  const isTwoCol = cols.length === 2;
  const thead = cols
    .map((c, i) => {
      const w = isTwoCol ? (i === 0 ? ' style="width:14%;"' : '') : i === 0 ? ' style="width:14%;"' : i === 1 ? ' style="width:11%;text-align:center;"' : '';
      return `<th${w}>${esc(c)}</th>`;
    })
    .join('');

  const tbody = rubric.rows
    .map((row, idx) => {
      const bg = rowTint(row.label, idx, rubric.rows.length);
      if (isTwoCol) {
        return `<tr style="background:${bg};"><td class="ms-mks">${esc(row.label || row.marks)}</td><td>${esc(row.descriptor)}</td></tr>`;
      }
      return `<tr style="background:${bg};"><td class="ms-lvl">${esc(row.label)}</td><td class="ms-mks">${esc(row.marks)}</td><td>${esc(row.descriptor)}</td></tr>`;
    })
    .join('\n          ');

  return `<table class="ms-rubric-table" aria-label="${esc(rubric.title)} Marking Grid">
        <thead><tr>${thead}</tr></thead>
        <tbody>
          ${tbody}
        </tbody>
      </table>
      ${rubric.ceiling_note ? `<div class="ms-ceiling-note"><strong>Marking Rule:</strong> ${esc(rubric.ceiling_note)}</div>` : ''}`;
}

function renderSpagTable(spag) {
  if (!spag) return '';
  const rows = spag.rows
    .map((r, i) => `<tr style="background:${i === spag.rows.length - 1 ? '#f0fdf4' : i % 2 === 1 ? '#f8fafc' : '#ffffff'};"><td class="ms-mks" style="width:12%;">${esc(r.marks)}</td><td>${esc(r.descriptor)}</td></tr>`)
    .join('\n          ');
  return `<table class="ms-spag-table" aria-label="${esc(spag.title)}">
        <thead><tr><th style="width:12%;text-align:center;">SPaG</th><th>${esc(spag.title)}</th></tr></thead>
        <tbody>
          ${rows}
        </tbody>
      </table>`;
}

function renderSourcesPanel(section) {
  const refs = section.sources_reference || [];
  if (!refs.length) return '';
  const cards = refs
    .map((s) => {
      const imgHtml = s.image_src
        ? `<div class="ms-src-img-wrap"><img src="${esc(s.image_src)}" alt="${esc(s.label)}"></div>`
        : '';
      return `<div class="ms-src-card">
          <div class="ms-src-label">${esc(s.label)}${s.provenance ? ` <span class="ms-src-prov">&mdash; ${esc(s.provenance)}</span>` : ''}</div>
          ${imgHtml}
          <div class="ms-src-text">${esc(s.excerpt)}</div>
        </div>`;
    })
    .join('\n      ');
  return `<div class="ms-sources-panel">
      <div class="ms-panel-kicker">Sources &amp; Interpretations Reference</div>
      ${cards}
    </div>`;
}

function renderIndicative(bullets, label = 'Indicative Content') {
  const items = (bullets || []).map((b) => `<li>${esc(b)}</li>`).join('\n            ');
  return `<div class="ms-indicative" data-indicative-count="${(bullets || []).length}">
          <div class="ms-box-label">${esc(label)}</div>
          <ul>
            ${items}
          </ul>
        </div>`;
}

function renderWagoll(paragraphs, rubric, opts = {}) {
  const plain = (paragraphs || []).join(' ');
  const wc = countWords(plain);
  const badgeText = opts.badgeLabel || `Top-Band Timed Model Answer • ${rubric.marks}/${rubric.marks}${rubric.spag_marks ? ` (+${rubric.spag_marks} SPaG)` : ''} Marks`;
  const pHtml = (paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join('\n            ');
  return `<div class="ms-wagoll" data-stem-key="${esc(rubric.memory_bank_stem)}" data-marks="${rubric.marks}" data-option="${esc(opts.optionLabel || '')}">
          <div class="ms-wagoll-meta">
            <span class="ms-wagoll-badge">${esc(badgeText)}</span>
            <span class="ms-wagoll-wc">${wc} words</span>
          </div>
          <div class="ms-wagoll-prose">
            ${pHtml}
          </div>
        </div>`;
}

function renderCanonicalHtml(sidecar, mock, rubricsData, memory) {
  const board = rubricsData.boards[sidecar.board];
  if (!board) throw new Error(`Unknown board: ${sidecar.board}`);
  const accent = board.accent_hex || '#0f284e';
  const badge = board.badge_hex || '#991b1b';
  const totalMarks = mock.total_marks;
  const spagMarks = mock.spag_marks || 0;
  const contentMarks = totalMarks - spagMarks;
  const marksLine = spagMarks > 0
    ? `${totalMarks} Marks (${contentMarks} Content + ${spagMarks} SPaG)`
    : `${totalMarks} Marks (0 SPaG)`;

  const sectionsHtml = mock.sections
    .map((sec, sIdx) => {
      const qHtml = sec.questions
        .map((q) => {
          const rubric = rubricsData.rubrics[q.rubric_key];
          if (!rubric) throw new Error(`Unknown rubric_key: ${q.rubric_key}`);
          const env = getEnvelope(memory, rubric);

          const stimHtml = q.stimulus_bullets && q.stimulus_bullets.length
            ? (sidecar.board === 'aqa_8145'
              ? `<div class="ms-stimulus"><strong>Required bullet points (explain with reference to both):</strong> ${q.stimulus_bullets.map(esc).join(' &bull; ')}</div>`
              : `<div class="ms-stimulus"><strong>You may use the following in your answer:</strong> ${q.stimulus_bullets.map(esc).join(' &bull; ')} <em>(plus information of your own)</em></div>`)
            : '';

          const followUpHtml = q.follow_up_prompts && q.follow_up_prompts.length
            ? `<div class="ms-followup-stems">${q.follow_up_prompts.map((f) => `<div>${esc(f)}</div>`).join('')}</div>`
            : '';

          const spagHtml = rubric.spag_marks > 0 ? renderSpagTable(board.spag_table) : '';

          let bodyHtml = '';
          if (q.options && q.options.length) {
            bodyHtml = q.options
              .map((opt) => {
                const optWc = countWords((opt.wagoll_paragraphs || []).join(' '));
                if (env && (optWc < env.min || optWc > env.max)) {
                  console.warn(`[WARN wc] ${mock.id} ${q.q_id} ${opt.option_label}: ${optWc}w outside ${env.min}-${env.max}w`);
                }
                const optStimHtml = opt.stimulus_bullets && opt.stimulus_bullets.length
                  ? `<div class="ms-stimulus"><strong>You may use the following in your answer:</strong> ${opt.stimulus_bullets.map(esc).join(' &bull; ')} <em>(plus information of your own)</em></div>`
                  : '';
                return `<div class="ms-option-block">
          <div class="ms-option-head"><strong>${esc(opt.option_label)}:</strong> ${esc(opt.stem)}</div>
          ${optStimHtml}
          ${renderIndicative(opt.indicative_content, `Indicative Content — ${opt.option_label}`)}
          ${renderWagoll(opt.wagoll_paragraphs, rubric, {
            optionLabel: opt.option_label,
            badgeLabel: `${opt.option_label} Timed Model Answer • ${rubric.marks}/${rubric.marks} Marks`,
          })}
        </div>`;
              })
              .join('\n        ');
          } else {
            const wc = countWords((q.wagoll_paragraphs || []).join(' '));
            if (env && (wc < env.min || wc > env.max)) {
              console.warn(`[WARN wc] ${mock.id} ${q.q_id}: ${wc}w outside ${env.min}-${env.max}w`);
            }
            bodyHtml = `${renderIndicative(q.indicative_content, 'Indicative Content')}
        ${renderWagoll(q.wagoll_paragraphs, rubric)}`;
          }

          const isShort = rubric.marks <= 4 && !q.options;
          return `<article class="ms-question${isShort ? ' ms-keep-together' : ''}" data-q-id="${esc(q.q_id)}" data-rubric-key="${esc(q.rubric_key)}">
      <div class="q-header">
        <h2>${esc(q.q_label)}</h2>
        <span class="marks-badge">${esc(rubric.marks)} Marks${rubric.spag_marks ? ` + ${rubric.spag_marks} SPaG` : ''} &bull; ${esc(rubric.ao_summary)}</span>
      </div>
      <div class="q-stem">${esc(q.stem)}</div>
      ${stimHtml}
      ${followUpHtml}
      ${renderRubricTable(rubric)}
      ${spagHtml}
      ${bodyHtml}
    </article>`;
        })
        .join('\n\n    ');

      return `<section class="ms-section${sIdx > 0 ? ' ms-section-break' : ''}">
    <div class="ms-section-bar">${esc(sec.heading)}</div>
    ${renderSourcesPanel(sec)}
    ${qHtml}
  </section>`;
    })
    .join('\n\n  ');

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="hs-ms-schema" content="canonical-v1">
  <meta name="hs-ms-board" content="${esc(sidecar.board)}">
  <meta name="hs-ms-unit" content="${esc(sidecar.unit_id)}">
  <meta name="hs-ms-total-marks" content="${totalMarks}">
  <meta name="hs-ms-spag-marks" content="${spagMarks}">
  <title>${esc(mock.title)} — Teacher Mark Scheme | HistoryStep</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    @page { size: A4 portrait; margin: 11mm 12mm 14mm 12mm; }
    body {
      margin: 0 auto;
      padding: 16px;
      max-width: 210mm;
      font-family: 'Inter', -apple-system, 'Segoe UI', Arial, sans-serif;
      font-size: 8.6pt;
      line-height: 1.42;
      color: #0f172a;
      background: #f1f5f9;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .no-print {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      gap: 10px;
    }
    .no-print a { color: ${accent}; text-decoration: none; font-weight: 700; font-size: 8.8pt; }
    .no-print button {
      background: ${accent};
      color: #ffffff;
      border: none;
      padding: 7px 14px;
      border-radius: 4px;
      font-weight: 700;
      font-size: 8.4pt;
      cursor: pointer;
    }
    .ms-sheet {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 16px 18px;
    }
    .ms-header {
      background: ${accent};
      color: #ffffff;
      border-radius: 5px;
      padding: 13px 16px;
      margin-bottom: 10px;
      border-bottom: 4px solid ${badge};
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 14px;
    }
    .ms-kicker {
      font-size: 7pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #e2e8f0;
      margin-bottom: 3px;
    }
    .ms-header h1 {
      font-family: 'Lora', Georgia, 'Times New Roman', serif;
      font-size: 13.8pt;
      font-weight: 700;
      line-height: 1.22;
      margin: 0 0 4px 0;
      color: #ffffff;
    }
    .ms-sub { font-size: 8pt; color: #f1f5f9; }
    .ms-code-box {
      background: rgba(255, 255, 255, 0.14);
      border: 1px solid rgba(255, 255, 255, 0.35);
      border-radius: 4px;
      padding: 6px 10px;
      text-align: right;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .ms-code-val { font-size: 11.5pt; font-weight: 900; line-height: 1.15; }
    .ms-code-meta { font-size: 7.4pt; color: #f1f5f9; margin-top: 2px; font-weight: 600; }
    .ms-overview {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-left: 3.5px solid ${accent};
      border-radius: 4px;
      padding: 7px 11px;
      font-size: 7.7pt;
      color: #334155;
      margin-bottom: 12px;
      line-height: 1.38;
    }
    .ms-section-bar {
      background: #0f172a;
      color: #ffffff;
      font-size: 8.6pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      padding: 6px 11px;
      border-radius: 4px;
      margin: 12px 0 9px 0;
      break-after: avoid;
      page-break-after: avoid;
    }
    .ms-section-break { margin-top: 14px; }
    .ms-sources-panel {
      border: 1px solid #cbd5e1;
      background: #f8fafc;
      border-radius: 4px;
      padding: 8px 11px;
      margin-bottom: 11px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .ms-panel-kicker {
      font-size: 7.1pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: ${accent};
      margin-bottom: 6px;
    }
    .ms-src-card {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 3px;
      padding: 6px 9px;
      margin-bottom: 6px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .ms-src-card:last-child { margin-bottom: 0; }
    .ms-src-label { font-size: 7.6pt; font-weight: 800; color: #0f172a; margin-bottom: 2px; }
    .ms-src-prov { font-weight: 500; color: #475569; font-style: italic; }
    .ms-src-img-wrap { margin: 4px 0; text-align: center; }
    .ms-src-img-wrap img { max-width: 100%; max-height: 145px; object-fit: contain; border: 1px solid #cbd5e1; border-radius: 2px; }
    .ms-src-text { font-family: 'Lora', Georgia, 'Times New Roman', serif; font-size: 7.8pt; line-height: 1.4; color: #1e293b; }
    .ms-question {
      border: 1px solid #cbd5e1;
      border-radius: 5px;
      padding: 10px 12px;
      margin-bottom: 12px;
      background: #ffffff;
    }
    .ms-keep-together { break-inside: avoid; page-break-inside: avoid; }
    .q-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      border-bottom: 2px solid ${accent};
      padding-bottom: 4px;
      margin-bottom: 7px;
      break-after: avoid;
      page-break-after: avoid;
    }
    .q-header h2 {
      font-family: 'Lora', Georgia, 'Times New Roman', serif;
      font-size: 10.6pt;
      font-weight: 700;
      color: ${accent};
      margin: 0;
    }
    .marks-badge {
      background: ${badge};
      color: #ffffff;
      font-size: 7pt;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 3px;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .q-stem {
      font-size: 8.5pt;
      font-weight: 700;
      color: #0f172a;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-left: 3.5px solid ${accent};
      padding: 6px 9px;
      border-radius: 3px;
      margin-bottom: 7px;
      line-height: 1.38;
      break-inside: avoid;
      break-after: avoid;
    }
    .ms-stimulus {
      font-size: 7.7pt;
      color: #334155;
      margin: 0 0 7px 0;
      padding: 4px 8px;
      background: #f8fafc;
      border: 1px dashed #94a3b8;
      border-radius: 3px;
    }
    .ms-followup-stems {
      border: 1px solid #64748b;
      border-radius: 3px;
      overflow: hidden;
      margin: 0 0 7px 0;
      font-size: 7.6pt;
      font-weight: 700;
      color: #1e293b;
      break-inside: avoid;
    }
    .ms-followup-stems div { padding: 3.5px 8px; border-bottom: 1px solid #cbd5e1; background: #f8fafc; }
    .ms-followup-stems div:last-child { border-bottom: none; }
    .ms-rubric-table, .ms-spag-table {
      width: 100%;
      border-collapse: collapse;
      margin: 0 0 5px 0;
      font-size: 7.4pt;
      line-height: 1.32;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .ms-rubric-table th, .ms-spag-table th {
      background: ${accent};
      color: #ffffff;
      text-align: left;
      padding: 4px 6px;
      font-size: 7.1pt;
      font-weight: 700;
      border: 1px solid ${accent};
    }
    .ms-rubric-table td, .ms-spag-table td {
      padding: 4px 6px;
      border: 1px solid #cbd5e1;
      vertical-align: top;
    }
    .ms-lvl { font-weight: 800; white-space: nowrap; color: #0f172a; }
    .ms-mks { font-weight: 700; text-align: center; white-space: nowrap; color: ${accent}; }
    .ms-ceiling-note {
      font-size: 7pt;
      color: #475569;
      margin: 0 0 7px 0;
      line-height: 1.32;
      font-style: italic;
    }
    .ms-indicative {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 3px;
      padding: 6px 10px;
      margin: 0 0 7px 0;
      font-size: 7.6pt;
      line-height: 1.35;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .ms-box-label {
      font-size: 6.9pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: ${accent};
      margin-bottom: 3px;
    }
    .ms-indicative ul { margin: 0; padding-left: 15px; }
    .ms-indicative li { margin-bottom: 2px; }
    .ms-indicative li:last-child { margin-bottom: 0; }
    .ms-wagoll {
      background: #fffdfb;
      border: 1px solid #cbd5e1;
      border-left: 3.5px solid ${badge};
      border-radius: 3px;
      padding: 8px 11px;
      margin-bottom: 4px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .ms-wagoll-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 3px;
      margin-bottom: 5px;
      gap: 8px;
    }
    .ms-wagoll-badge {
      font-size: 6.9pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: ${badge};
    }
    .ms-wagoll-wc { font-size: 6.8pt; font-weight: 700; color: #64748b; white-space: nowrap; }
    .ms-wagoll-prose {
      font-family: 'Lora', Georgia, 'Times New Roman', serif;
      font-size: 8.3pt;
      line-height: 1.44;
      color: #1e293b;
    }
    .ms-wagoll-prose p { margin: 0 0 6px 0; }
    .ms-wagoll-prose p:last-child { margin-bottom: 0; }
    .ms-option-block {
      margin-top: 9px;
      padding-top: 8px;
      border-top: 1px dashed #94a3b8;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .ms-option-block:first-of-type { margin-top: 6px; }
    .ms-option-head {
      font-size: 8.1pt;
      color: ${accent};
      margin: 0 0 5px 0;
      line-height: 1.32;
    }
    .ms-footer {
      border-top: 1px solid #cbd5e1;
      padding-top: 6px;
      margin-top: 10px;
      font-size: 6.9pt;
      color: #475569;
      text-align: center;
      line-height: 1.35;
    }
    @media print {
      body { padding: 0; max-width: none; background: #ffffff; }
      .no-print { display: none !important; }
      .ms-sheet { border: none; border-radius: 0; padding: 0; }
      .ms-footer { display: none !important; }
      .ms-section-break { page-break-before: auto; break-before: auto; }
    }
  </style>
</head>
<body data-department-name="The History Department">
  <div class="no-print">
    <a href="/?unit=${esc(sidecar.unit_id)}&amp;view=mock-exams">&larr; Back to Mock Exams Hub</a>
    <button type="button" onclick="window.print()">Print / Save A4 PDF</button>
  </div>

  <div class="ms-sheet">
    <header class="ms-header">
      <div>
        <div class="ms-kicker"><span class="school-brand-target">The History Department</span> &bull; HistoryStep &bull; ${esc(board.display_name)}</div>
        <h1>${esc(mock.title)} — Teacher Mark Scheme</h1>
        <div class="ms-sub">${esc(sidecar.unit_title)}${sidecar.spec_boundary ? ` &bull; Boundary: ${esc(sidecar.spec_boundary)}` : ''}</div>
      </div>
      <div class="ms-code-box">
        <div class="ms-code-val">${esc(sidecar.option_code)}</div>
        <div class="ms-code-meta">${esc(marksLine)}</div>
        <div class="ms-code-meta">${esc(mock.time_label)}</div>
      </div>
    </header>

    <div class="ms-overview">
      <strong>Examiner Marking Principles:</strong> ${esc(mock.marking_overview || 'Apply positive best-fit marking across the level descriptors below. Reward accurate historical knowledge and sustained focus on the exact question stem. Indicative content lists are illustrative, not exhaustive.')}
    </div>

    ${sectionsHtml}

    <footer class="ms-footer">
      ${esc(board.disclaimer)}
    </footer>
  </div>
</body>
</html>
`;
}

function resolveBrowserExecutable() {
  if (process.env.PUPPETEER_EXECUTABLE_PATH && fs.existsSync(process.env.PUPPETEER_EXECUTABLE_PATH)) {
    return process.env.PUPPETEER_EXECUTABLE_PATH;
  }
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  return candidates.find((p) => fs.existsSync(p));
}

async function compilePdfsAndPreviews(jobs, opts) {
  const puppeteer = require('puppeteer');
  const executablePath = resolveBrowserExecutable();
  if (!executablePath) throw new Error('Chrome/Edge executable not found for Puppeteer PDF compile.');
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  try {
    for (const job of jobs) {
      const page = await browser.newPage();
      try {
        await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 1.5 });
        await page.goto(pathToFileURL(job.htmlAbs).href, { waitUntil: 'load', timeout: 30000 });
        await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});

        // Verify no broken images on disk
        const brokenImgs = await page.evaluate(() =>
          [...document.querySelectorAll('img')]
            .filter((img) => !img.complete || img.naturalWidth === 0)
            .map((img) => img.getAttribute('src')),
        );
        if (brokenImgs.length) {
          throw new Error(`Broken image(s) in ${job.htmlRel}: ${brokenImgs.join(', ')}`);
        }

        if (opts.pdf && job.pdfAbs) {
          const pdfBuf = await page.pdf({
            format: 'A4',
            printBackground: true,
            preferCSSPageSize: false,
            displayHeaderFooter: true,
            headerTemplate: '<div></div>',
            footerTemplate: `<div style="width:100%;font-family:Arial,Helvetica,sans-serif;font-size:6.5pt;color:#475569;border-top:0.5pt solid #cbd5e1;padding:3px 12mm 0;display:flex;justify-content:space-between;align-items:center;box-sizing:border-box;"><span>${esc(job.disclaimer)}</span><span style="white-space:nowrap;margin-left:8px;">Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
            margin: { top: '11mm', right: '12mm', bottom: '15mm', left: '12mm' },
          });
          if (pdfBuf.length < 5120) throw new Error(`PDF too small (${pdfBuf.length}b): ${job.pdfRel}`);
          fs.mkdirSync(path.dirname(job.pdfAbs), { recursive: true });
          fs.writeFileSync(job.pdfAbs, pdfBuf);
          console.log(`  PDF: ${job.pdfRel} (${(pdfBuf.length / 1024).toFixed(1)} KB)`);
        }

        if (opts.previews) {
          const outDir = path.join(PREVIEWS_DIR, job.unitId);
          fs.mkdirSync(outDir, { recursive: true });
          const base = path.basename(job.htmlAbs, '.html');
          // Full-page screenshot for P1 and scroll slice for P2 visual spot-check
          const totalHeight = await page.evaluate(() => document.documentElement.scrollHeight);
          await page.screenshot({ path: path.join(outDir, `${base}_p1.png`), clip: { x: 0, y: 0, width: 794, height: Math.min(1123, totalHeight) } });
          if (totalHeight > 1123) {
            await page.screenshot({ path: path.join(outDir, `${base}_p2.png`), clip: { x: 0, y: 1123, width: 794, height: Math.min(1123, totalHeight - 1123) } });
          }
          console.log(`  PNG: audits/mark_scheme_previews/${job.unitId}/${base}_p1.png`);
        }
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const rubricsData = JSON.parse(fs.readFileSync(RUBRICS_PATH, 'utf8'));
  const memory = JSON.parse(fs.readFileSync(MEMORY_PATH, 'utf8'));

  let targetUnits = new Set(opts.units);
  if (opts.wave) {
    for (const [uid, u] of Object.entries(rubricsData.units)) {
      if (u.wave === opts.wave || (u.mocks || []).some((m) => m.wave === opts.wave)) {
        targetUnits.add(uid);
      }
    }
  }
  if (targetUnits.size === 0) {
    console.error('Specify --unit=<id>, --units=a,b, or --wave=1a');
    process.exit(1);
  }

  const jobs = [];
  for (const unitId of [...targetUnits].sort()) {
    const sidecarPath = path.join(SIDECARS_DIR, `${unitId}.json`);
    if (!fs.existsSync(sidecarPath)) {
      throw new Error(`Missing sidecar JSON: ${path.relative(ROOT, sidecarPath)}`);
    }
    const sidecar = JSON.parse(fs.readFileSync(sidecarPath, 'utf8'));
    const unitReg = rubricsData.units[unitId] || {};

    for (const mock of sidecar.mocks) {
      if (opts.mock && mock.id !== opts.mock) continue;
      if (opts.wave && !opts.units.length) {
        const regMock = (unitReg.mocks || []).find((m) => m.id === mock.id);
        const effWave = (regMock && regMock.wave) || mock.wave || unitReg.wave;
        if (effWave !== opts.wave) continue;
      }

      if (opts.verifyStems && mock.paper_html) {
        const paperAbs = path.join(ROOT, mock.paper_html);
        if (!fs.existsSync(paperAbs)) throw new Error(`Missing paired paper: ${mock.paper_html}`);
        const paperRaw = fs.readFileSync(paperAbs, 'utf8');
        const pToks = normTokens(paperRaw);
        const pNorm = pToks.join(' ');
        const pSet = new Set(pToks);
        for (const sec of mock.sections) {
          for (const q of sec.questions) {
            if (q.options && q.options.length) {
              for (const opt of q.options) {
                verifyStemAgainstPaper(opt.stem, pNorm, pSet, `${mock.id} ${q.q_id} ${opt.option_label}`);
              }
            } else {
              verifyStemAgainstPaper(q.stem, pNorm, pSet, `${mock.id} ${q.q_id}`);
            }
          }
        }
      }

      const html = renderCanonicalHtml(sidecar, mock, rubricsData, memory);
      const htmlAbs = path.join(ROOT, mock.ms_html);
      fs.mkdirSync(path.dirname(htmlAbs), { recursive: true });
      fs.writeFileSync(htmlAbs, html, 'utf8');
      console.log(`Rendered HTML: ${mock.ms_html}`);

      for (const extraRel of mock.also_write_html || []) {
        const extraAbs = path.join(ROOT, extraRel);
        fs.mkdirSync(path.dirname(extraAbs), { recursive: true });
        fs.writeFileSync(extraAbs, html, 'utf8');
        console.log(`  Mirrored HTML: ${extraRel}`);
      }

      jobs.push({
        unitId,
        mockId: mock.id,
        htmlRel: mock.ms_html,
        htmlAbs,
        pdfRel: mock.pdf_path || '',
        pdfAbs: mock.pdf_path ? path.join(ROOT, mock.pdf_path) : '',
        disclaimer: (rubricsData.boards[sidecar.board] || {}).disclaimer || '',
      });
    }
  }

  console.log(`\nTotal rendered mark schemes: ${jobs.length}`);
  if ((opts.pdf || opts.previews) && jobs.length > 0) {
    await compilePdfsAndPreviews(jobs, opts);
  }
}

main().catch((err) => {
  console.error('RENDER ERROR:', err.message);
  process.exit(1);
});
