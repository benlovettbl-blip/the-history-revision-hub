/**
 * src/engine/exam_stem_formatter.js
 *
 * Zero-dependency shared formatter for GCSE/KS3 exam question stems.
 * Used by Thin-Strip summaries (`lesson_renderer_helpers.js`), Projector Mode
 * (`lesson_exam_practice_panel.js`), Exam Practice Zone (`exam_practice_zone.js`),
 * Mobile Exam Trainer (`mobile_exam_adapter.js`), and CLI hygiene audits.
 */

function escapeHtmlText(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function ensureTerminalPunctuation(str) {
  const s = String(str || '').trim();
  if (!s) return '';
  return /[.?!:;]['"”’)\]]*$/.test(s) ? s : `${s}.`;
}

function normalizeRawExamStem(rawText) {
  if (!rawText) return '';
  return String(rawText)
    .replace(/\s*(?:<br\s*\/?>|\n)*\s*You may use the following(?:\s+in\s+your\s+answer)?\s*:[\s\S]*$/i, '')
    .replace(/\s*(?:<br\s*\/?>|\n)*\s*You must also use information of your own\.?[\s\S]*$/i, '')
    .replace(/\s*Complete\s+all\s+four\s+parts\s*:[\s\S]*$/i, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*/g, '')
    .replace(/\s*\((?:P|Para\s*)\d+\)\s*\.?$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const LEADING_SINGLE_STEM_PREFIX_RX =
  /^(?:Enquiry:|Task\s*\d+[\.:\s-]*|Question\s*\d+(?:\s*\([a-d]\)(?:\s*\/\s*\([a-d]\))?)?(?:\s*\([ivx]{1,3}\))?[\.:\s-]*|Q\d+(?:\s*\([a-d]\)(?:\s*\/\s*\([a-d]\))?)?(?:\s*\([ivx]{1,3}\))?[\.:\s-]*|\d+\s*\([a-d]\)(?:\s*\/\s*\([a-d]\))?(?:\s*\([ivx]{1,3}\))?[\.:\s-]*|\d+\s*[\.\):]\s+|\([ivx]{1,3}\)[\.:\s-]*)+/i;

function parseMultiPartStem(rawText) {
  const s = normalizeRawExamStem(rawText);
  if (!s) return { isMultiPart: false, isEdexcelFeatures: false, parts: [], single: '' };

  // Must have distinct (a) <text> ... (b) <text> (excluding "1(a)/(b)." slash headers)
  const firstAMatch = s.match(/(?:^|[\s:])(?:1\s*)?\(a\)\s+(?!\/)/i);
  const hasSubB = /\s+(?:1\s*)?\(b\)\s+(?!\/)/i.test(s);

  if (firstAMatch && hasSubB) {
    const startIdx = firstAMatch.index + (firstAMatch[0].startsWith(' ') || firstAMatch[0].startsWith(':') ? 1 : 0);
    const subSlice = s.slice(startIdx).trim();
    const isEdexcelFeatures = /\bdescribe\s+one\s+feature\b/i.test(subSlice);
    const partRx = /(?:^|\s+)(?:1\s*)?\(([a-d])\)\s+(?!\/)([\s\S]*?)(?=\s+(?:1\s*)?\([b-d]\)\s+(?!\/)|$)/gi;
    const parts = [];
    let m;
    while ((m = partRx.exec(subSlice)) !== null) {
      const letter = m[1].toLowerCase();
      let body = m[2].trim();
      let partMarks = null;
      const markMatches = [...body.matchAll(/\s*[\[(]\s*(\d+)\s*(?:marks?|m)?\s*[\])]\.?/gi)];
      if (markMatches.length > 0) {
        partMarks = parseInt(markMatches[markMatches.length - 1][1], 10) || null;
      }
      body = body
        .replace(/\s*[\[(]\s*\d+\s*(?:marks?|m)?\s*[\])]\.?/gi, '')
        .replace(/\s+/g, ' ')
        .trim();
      body = ensureTerminalPunctuation(body);
      if (isEdexcelFeatures && !partMarks) partMarks = 2;
      const label = isEdexcelFeatures ? `1(${letter})` : `(${letter})`;
      parts.push({ letter, label, body, marks: partMarks });
    }
    if (parts.length >= 2) {
      return { isMultiPart: true, isEdexcelFeatures, parts, single: '' };
    }
  }

  // Single-part stem
  let single = s
    .replace(
      /\s*(?:\[\s*\d+\s*(?:\+\s*\d+\s*)?(?:marks?|m|spag)[^\]]*\]|\(\s*\d+\s*(?:\+\s*\d+\s*)?(?:marks?|m|spag)[^)]*\))\.?/gi,
      '',
    )
    .replace(/\s*\[\s*\d+\s*(?:\+|marks?|m|spag)[^\]]*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();

  single = single.replace(LEADING_SINGLE_STEM_PREFIX_RX, '').trim();
  single = ensureTerminalPunctuation(single);

  return { isMultiPart: false, isEdexcelFeatures: false, parts: [], single };
}

/**
 * Formats an exam question stem into clean HTML for either:
 *  - `mode: 'strip'` (thin-strip accordion summary line with `<br>` separators)
 *  - `mode: 'projector'` (Projector Mode & Exam Practice Zone stacked `<div>` rows)
 */
export function formatMultiPartExamStemHtml(rawText, { mode = 'strip' } = {}) {
  if (!rawText) return mode === 'projector' ? '' : 'Click to open question';
  const parsed = parseMultiPartStem(rawText);

  if (parsed.isMultiPart) {
    if (mode === 'projector') {
      return parsed.parts
        .map((p) => {
          const markSpan = p.marks
            ? ` <span style="color:#475569;font-weight:600;font-size:0.84em;">[${p.marks} ${p.marks === 1 ? 'mark' : 'marks'}]</span>`
            : '';
          return `<div style="margin-bottom:0.42em;"><strong>${escapeHtmlText(p.label)}</strong> ${escapeHtmlText(p.body)}${markSpan}</div>`;
        })
        .join(' ');
    }
    return parsed.parts
      .map((p) => {
        const markSpan = p.marks
          ? ` <span style="color:#64748b;font-weight:600;">[${p.marks}m]</span>`
          : '';
        return `<strong>${escapeHtmlText(p.label)}</strong> ${escapeHtmlText(p.body)}${markSpan}`;
      })
      .join(' <br>');
  }

  if (parsed.single) {
    return escapeHtmlText(parsed.single);
  }
  const fallback = normalizeRawExamStem(rawText);
  return fallback ? escapeHtmlText(fallback) : mode === 'projector' ? '' : 'Click to open question';
}

/**
 * Formats an exam question stem as plain text (newline-separated for multi-part stems),
 * used by Mobile Exam Trainer (`mobile_exam_adapter.js`).
 */
export function formatMultiPartExamStemPlain(rawText) {
  if (!rawText) return '';
  const parsed = parseMultiPartStem(rawText);
  if (parsed.isMultiPart) {
    return parsed.parts
      .map((p) => `${p.label} ${p.body}${p.marks ? ` [${p.marks}m]` : ''}`)
      .join('\n');
  }
  return parsed.single || normalizeRawExamStem(rawText);
}
