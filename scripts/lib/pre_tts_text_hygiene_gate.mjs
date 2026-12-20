/**
 * scripts/lib/pre_tts_text_hygiene_gate.mjs
 *
 * Shared pre-TTS text-hygiene gate for HistoryStep Studio media compilers:
 *   - scripts/compile_unit_source_tours.mjs
 *   - scripts/compile_unit_overture.mjs
 *   - scripts/compile_quick_story_cinema.mjs
 *
 * Blocks mid-clause word-cap truncations, naive abbreviation/decimal splits,
 * unclosed quotes, unbalanced parentheses, and orphaned leading fragments
 * BEFORE spending any Gemini Batch TTS credits.
 */

const VALID_COMPLETE_ABBR_END_RE = /(?:\bD\.\s*C\.|\bU\.\s*S\.\s*A\.|\bU\.\s*S\.|\ba\.m\.|\bp\.m\.|\bB\.C\.|\bA\.D\.|\bB\.C\.E\.|\bC\.E\.|\be\.g\.|\bi\.e\.)$/i;

// Catches classic US President / title initials severed by naive sentence splitting ("President Harry S.", "Henry Ford, c.", "Mr.")
const BROKEN_TRAILING_INITIAL_RE = /(?:\b(?:Harry\s+S|Dwight\s+D|Franklin\s+D|John\s+F|Lyndon\s+B|Richard\s+M|George\s+H|George\s+W|William\s+J|Ulysses\s+S|John\s+Q|Andrew\s+J|Robert\s+F|St|Dr|Mr|Mrs|Ms|Prof|Gen|Col|Capt|Rev|No|Vol)\.|,\s*c\.|(?<=[\s\d])[ap]\.|(?<![A-Z]\s)\bU\.|\breading\s+[“"][^”"]*\bU\.)$/;

const BROKEN_LEADING_FRAGMENT_RE = /^(?:m\.|C\.|[0-9]?\s*(?:million|billion|thousand)\b|[”"])/i;

// Catches split middle initial or abbreviation directly before a <short pause> tag (case-sensitive & space-acronym aware)
const SPLIT_INITIAL_BEFORE_PAUSE_RE = /(?:\b(?:Harry\s+S|Dwight\s+D|Franklin\s+D|John\s+F|Lyndon\s+B|Richard\s+M)\.\s*<(?:short|medium|long)\s+pause>|(?<![A-Z]\s)\b(?:St|Dr|Mr|Mrs|Ms|Prof|Gen|Col|Capt|Rev)\.\s*<(?:short|medium|long)\s+pause>|(?<![A-Z]\.)(?<![A-Z]\s)\bc\.\s*<(?:short|medium|long)\s+pause>|(?<=[\s\d])[ap]\.\s*<(?:short|medium|long)\s+pause>)/;

// Use whitespace/punctuation boundaries and negative lookbehind so spaced acronyms ("M R S A.", "D N A.") and accented/hyphenated endings never false-positive.
const IMPOSSIBLE_TRAILING_STOPWORD_RE = /(?:^|[\s([{"“])(?:the|an|and|or|but|of|into|onto|whose|whether|although|because|their|our|your|every|sparking|demanding|transforming|controlling|urging|sealing|arresting|choking)\.?$/i;

function countChar(str, ch) {
  let n = 0;
  for (let i = 0; i < str.length; i++) if (str[i] === ch) n++;
  return n;
}

/**
 * Inspects a single beat object ({ id, text, ttsText, subtitle, caption }) for
 * spoken/caption truncation and punctuation corruption.
 * @returns {string[]} List of human-readable issue messages (empty = clean).
 */
export function findBeatTextHygieneIssues(beat, opts = {}) {
  const issues = [];
  const checkCaption = opts.checkCaption !== false;
  const rawSpoken = String(beat?.text ?? beat?.subtitle ?? '').trim();
  const rawTts = String(beat?.ttsText ?? rawSpoken).trim();

  const inspectText = (raw, fieldLabel) => {
    if (!raw) return;
    if (SPLIT_INITIAL_BEFORE_PAUSE_RE.test(raw)) {
      issues.push(`${fieldLabel}: split initial/abbreviation before pause tag`);
    }
    const clean = raw
      .replace(/<(?:short|medium|long)\s+pause>/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!clean) return;

    if (countChar(clean, '"') % 2 === 1) {
      issues.push(`${fieldLabel}: unclosed straight double quote`);
    }
    const openCurly = countChar(clean, '\u201C');
    const closeCurly = countChar(clean, '\u201D');
    if (openCurly !== closeCurly) {
      issues.push(`${fieldLabel}: unbalanced curly quotes (${openCurly} open vs ${closeCurly} close)`);
    }
    const openParen = countChar(clean, '(');
    const closeParen = countChar(clean, ')');
    if (openParen !== closeParen) {
      issues.push(`${fieldLabel}: unbalanced parentheses (${openParen} open vs ${closeParen} close)`);
    }
    if (BROKEN_LEADING_FRAGMENT_RE.test(clean)) {
      issues.push(`${fieldLabel}: orphaned leading fragment ("${clean.slice(0, 32)}")`);
    }
    if (!VALID_COMPLETE_ABBR_END_RE.test(clean)) {
      if (BROKEN_TRAILING_INITIAL_RE.test(clean)) {
        issues.push(`${fieldLabel}: trailing broken initial/abbreviation ("${clean.slice(-36)}")`);
      }
    }
    if (IMPOSSIBLE_TRAILING_STOPWORD_RE.test(clean)) {
      issues.push(`${fieldLabel}: truncated trailing stop-word/participle ("${clean.slice(-36)}")`);
    }
  };

  inspectText(rawSpoken, 'text');
  if (rawTts && rawTts !== rawSpoken) {
    inspectText(rawTts, 'ttsText');
  }

  if (checkCaption && beat?.caption) {
    const cap = String(beat.caption).trim();
    const openParen = countChar(cap, '(');
    const closeParen = countChar(cap, ')');
    if (openParen !== closeParen) {
      issues.push(`caption: unbalanced parentheses (${openParen} open vs ${closeParen} close)`);
    }
  }

  return issues;
}

/**
 * Throws an Error listing all hygiene issues across a tour/lesson's beats array.
 */
export function assertCleanSpokenBeats(contextLabel, beats, opts = {}) {
  const list = Array.isArray(beats) ? beats : [];
  const all = [];
  list.forEach((b, idx) => {
    const bid = b?.id || `b${idx + 1}`;
    for (const msg of findBeatTextHygieneIssues(b, opts)) {
      all.push(`${bid} — ${msg}`);
    }
  });
  if (all.length > 0) {
    throw new Error(`[${contextLabel}] Pre-TTS text-hygiene gate failed (${all.length} issue(s)):\n  - ${all.join('\n  - ')}`);
  }
}
