/**
 * src/utils/pupil_exam_copy.js
 *
 * Translates examiner assessment-objective codes (AO1–AO4) and mark-scheme
 * shorthand into plain-English GCSE pupil guidance when in Pupil Mode (default).
 * When Teacher Mode is active (`isStaffModeActive() === true`), exact examiner
 * codes and mark splits are preserved verbatim.
 */

import { isStaffModeActive } from '../data/unit_resources_catalog.js';

export function formatExamCopyForViewer(text, staffMode = isStaffModeActive()) {
  if (text === null || text === undefined) return '';
  const raw = String(text);
  if (!raw || staffMode) return raw;

  let out = raw;

  // 1. Specific parenthetical / bracketed mark-breakdown phrases first
  out = out
    .replace(/\(\s*10m\s+AO3!\s*\)/gi, '(half for sources)')
    .replace(/\(\s*10m\s+AO3,\s*0\s*SPaG\s*\)/gi, '(half for sources)')
    .replace(
      /\(\s*5\s*AO1\s*\+\s*5\s*AO2\s*[—–-]\s*zero\s*AO3[^)]*\)/gi,
      '(own knowledge & explanation — no sources needed)',
    )
    .replace(
      /\(\s*5\s*AO1\s*\+\s*5\s*AO2\s*\+\s*10\s*AO3\s*\)/gi,
      '(half for set sources, half for your argument)',
    )
    .replace(/\(\s*10\s*AO1\s*\+\s*10\s*AO2\s*\)/gi, '(facts & balanced argument)')
    .replace(
      /\(\s*5\s*AO1\s*\+\s*5\s*AO2\s*\+\s*5\s*AO3\s*\)/gi,
      '(passage quotes, own knowledge & judgement)',
    )
    .replace(/\(\s*5\s*AO1\s*\+\s*5\s*AO3\s*\)/gi, '(passage quotes + own knowledge)')
    .replace(/\(\s*6\s*AO1\s*[—–-]\s*Continuous Prose\s*\)/gi, '(full sentences, not bullet points)')
    .replace(/\(\s*(?:Pure\s+)?AO3\s+Limb\s*1(?:\s+Inference)?\s*\)/gi, '(Source Inference)')
    .replace(/\(\s*(?:Pure\s+)?AO3\s+Limb\s*2(?:\s+Provenance)?\s*\)/gi, '(Source Reliability)')
    .replace(/\(\s*AO1\s*\+\s*AO3\s+Limb\s*1\s*\)/gi, '(Passage + Own Knowledge)')
    .replace(
      /\(\s*AO1\s*\+\s*AO2\s+Explanation,\s*0\s*AO3\s*\)/gi,
      '(Own Knowledge & Explanation — no sources needed)',
    )
    .replace(/\(\s*Pure\s+AO3\s*[—–-]\s*([^)]+)\)/gi, '($1)')
    .replace(/\(\s*Pure\s+AO4\s*[—–-]\s*([^)]+)\)/gi, '($1)')
    .replace(/\[\s*\d+m?\s*AO[1-4](?:\s*\+\s*\d+m?\s*AO[1-4])*\s*\]/gi, '')
    // Specific AO1/AO2/AO3/AO4 descriptive parentheticals from exam guide
    .replace(
      /\bAO1\s*\(Knowledge\s*(?:&amp;|&)\s*Understanding\)\s*and\s*AO2\s*\(Analysis\s*of\s*Causation\)/gi,
      'Own knowledge and explaining causes',
    )
    .replace(
      /\bAO1\s*\(\d+m\)\s*(?:&amp;|&)\s*AO2\s*\(\d+m\)\s*\(([^)]+)\)/gi,
      '$1',
    )
    .replace(
      /\bAO1\s*\(\d+m\),\s*AO2\s*\(\d+m\)\s*(?:&amp;|&)\s*(\+\d+\s*SPaG)\s*\(([^)]+)\)/gi,
      '$1 — $2',
    )
    .replace(
      /\bAO[1-4](?:\s*(?:&amp;|&|\/)\s*AO[1-4])?\s*\(([^)]+)\)/gi,
      '$1',
    )
    // Generic parenthetical AO tags like (AO1), (AO1 + AO2), (AO3+AO4), (AO1/AO2)
    .replace(
      /\(\s*(?:Pure\s+)?(?:\d+m?\s*)?AO[1-4](?:\s*(?:\+|\/|&amp;|&|,)\s*(?:\d+m?\s*)?AO[1-4])*\s*!?\s*\)/gi,
      '',
    )
    // Remove redundant 0 SPaG notices (keep +4 SPaG / +5 SPaG!)
    .replace(/\s*\(\s*0\s*SPaG\s*\)/gi, '')
    .replace(/\s*·\s*0\s*SPaG/gi, '')
    .replace(/\s*•\s*0\s*SPaG/gi, '')
    .replace(/\s*,\s*0\s*SPaG/gi, '')
    .replace(/0\s*SPaG\s*[·•]\s*/gi, '');

  // 2. Inline prose AO phrases
  out = out
    .replace(/\bZero\s+AO4\s+Modern\s+Interpretations\b/gi, 'No modern interpretations')
    .replace(/\bzero\s+AO3\s+source\s+evaluation\b/gi, 'no source evaluation')
    .replace(/\b0\s+AO3\b/gi, 'no sources')
    .replace(/\bPure\s+AO1\s*\+\s*AO2\s+balanced\s+argument\b/gi, 'Balanced argument (using your own knowledge)')
    .replace(/\bPure\s+AO1\s*\+\s*AO2\b/gi, 'Own knowledge & clear explanation')
    .replace(/\bPure\s+AO1\b/gi, 'Direct factual recall')
    .replace(/\bPure\s+AO3\b/gi, 'Sources only')
    .replace(/\bPure\s+AO4\b/gi, 'Interpretations only')
    .replace(/\bAO1\s*\+\s*AO2\s*\+\s*AO3\b/gi, 'own knowledge, explanation & sources')
    .replace(/\bAO1\s*\/\s*AO2\s*\/\s*AO3\b/gi, 'facts, explanation & sources')
    .replace(/\bAO1\s*(?:\+|\/|&amp;|&)\s*AO2\b/gi, 'own knowledge and explanation')
    .replace(/\bAO1\s*(?:\+|\/|&amp;|&)\s*AO3\b/gi, 'own knowledge and using sources')
    .replace(/\bAO3\s*(?:\+|\/|&amp;|&)\s*AO4\b/gi, 'sources and interpretations')
    .replace(/\bAO4\s*(?:\+|\/|&amp;|&)\s*AO3\b/gi, 'interpretations and sources')
    .replace(/\bAO1\s*\(\d+m\)\s*(?:&amp;|&)\s*AO2\s*\(\d+m\)/gi, 'Own knowledge and explanation')
    .replace(/\bAO1\s*\(\d+m\),\s*AO2\s*\(\d+m\)/gi, 'Own knowledge and explanation')
    .replace(/\b(\d+)\s*m?\s*AO3\b/gi, '$1 marks for sources')
    .replace(/\b(\d+)\s*m?\s*AO1\b/gi, '$1 marks for facts')
    .replace(/\b(\d+)\s*m?\s*AO2\b/gi, '$1 marks for explanation')
    .replace(/\b(\d+)\s*m?\s*AO4\b/gi, '$1 marks for interpretations')
    .replace(/\bAO3\s+evaluation\b/gi, 'source evaluation')
    .replace(/\bAO3\s+Limb\s*1(?:\s+only)?\b/gi, 'source inference')
    .replace(/\bAO3\s+Limb\s*2(?:\s+only)?\b/gi, 'source reliability')
    .replace(/\b(?:is|tests?|for)\s+AO3\b/gi, (m) => m.replace(/AO3/i, 'using sources'))
    .replace(/\bAO1\/AO2\/AO3\b/gi, 'key parts')
    .replace(/\bAO1\b/g, 'own knowledge')
    .replace(/\bAO2\b/g, 'clear explanation')
    .replace(/\bAO3\b/g, 'using sources')
    .replace(/\bAO4\b/g, 'historical interpretations');

  // 3. Plain-English cleanup for other teacher/examiner jargon
  out = out
    .replace(/\bLeitner recall\b/gi, 'smart flashcards')
    .replace(/\s*\(\s*LoR\s*\)/gi, '')
    .replace(/\bsecond-order causal\/significance explanation\b/gi, 'explaining causes and importance')
    .replace(/\bSecond-Order Judgement\b/gi, 'Overall Judgement')
    .replace(/\bwith second-order links\b/gi, 'explaining causes and impact');

  // 4. Tidy whitespace and punctuation artifacts
  out = out
    .replace(/\(\s*\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([.,;:!?\)])/g, '$1')
    .replace(/\(\s+/g, '(')
    .replace(/·\s*·/g, '·')
    .replace(/•\s*•/g, '•')
    .replace(/\s*·\s*\)/g, ')')
    .replace(/\(\s*·\s*/g, '(')
    .trim();

  return out;
}

export function formatExamBadgeForViewer(label, staffMode = isStaffModeActive()) {
  const cleaned = formatExamCopyForViewer(label, staffMode);
  if (staffMode) return cleaned;
  return cleaned
    .replace(/\s*[•·\-—–]\s*$/g, '')
    .replace(/^\s*[•·\-—–]\s*/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
