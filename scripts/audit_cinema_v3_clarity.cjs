#!/usr/bin/env node
/**
 * scripts/audit_cinema_v3_clarity.cjs <unit_id> [--strict-numbers]
 *
 * Pre-TTS Quality Gate for HistoryStep Cinema v3 Spoken-Clarity Rollout:
 *   1. Readability & spoken cadence:
 *      - GCSE/KS3: avgWps <= 14.5, maxSentWords <= 24, readingAge <= 14.5
 *      - KS2 Upper: avgWps <= 13.0, maxSentWords <= 20, readingAge <= 12.5
 *      - KS2 Lower (stone_to_iron_age, ancient_egypt, romans): avgWps <= 12.5, maxSentWords <= 18, readingAge <= 11.8
 *   2. Phone-in-pocket purity: 0 camera-only deictics, 0 spoken "Source A-F", 0 banned strings
 *   3. Cast voice check (rev_* Cast A/B for GCSE/KS3; ks2_storyteller_* for KS2)
 *   4. Graphic-to-audio number sync warning (compares headline stats on graphics vs spoken beats)
 *   5. Non-source GCSE Exam Stem leak check in infographics_manifest.json
 */

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const unitId = process.argv[2];
const strictNumbers = process.argv.includes('--strict-numbers');

if (!unitId) {
  console.error('Usage: node scripts/audit_cinema_v3_clarity.cjs <unit_id> [--strict-numbers]');
  process.exit(1);
}

const cinemaPath = path.join(ROOT, 'data', 'quick_story_cinema', `${unitId}.json`);
if (!fs.existsSync(cinemaPath)) {
  console.error(`Missing Cinema JSON: ${cinemaPath}`);
  process.exit(1);
}

const spec = JSON.parse(fs.readFileSync(cinemaPath, 'utf8'));
const lessons = Array.isArray(spec.lessons) ? spec.lessons : [];
const isKs2 = String(unitId || '').startsWith('ks2_');
const isLowerKs2 = new Set(['ks2_stone_to_iron_age', 'ks2_ancient_egypt', 'ks2_romans']).has(unitId);
const maxAvgWps = isKs2 ? (isLowerKs2 ? 12.5 : 13.0) : 14.5;
const maxSentLimit = isKs2 ? (isLowerKs2 ? 18 : 20) : 24;
const maxReadingAge = isKs2 ? (isLowerKs2 ? 11.8 : 12.5) : 14.5;

function countSyllables(word) {
  const w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const cleaned = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const m = cleaned.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}

function measureReadability(text) {
  const clean = String(text || '').replace(/<[^>]+>/g, ' ').replace(/[—–]/g, ' ').replace(/\s+/g, ' ').trim();
  const sentenceWords = (s) => (s.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) || []);
  const sents = clean.split(/[.!?]+/).map((s) => s.trim()).filter((s) => sentenceWords(s).length >= 2);
  const words = clean.match(/[A-Za-z][A-Za-z'’-]*/g) || [];
  let syls = 0;
  for (const w of words) syls += countSyllables(w);
  const wps = words.length / Math.max(1, sents.length);
  const spw = syls / Math.max(1, words.length);
  const fkGrade = 0.39 * wps + 11.8 * spw - 15.59;
  const maxSentWords = sents.reduce((mx, s) => Math.max(mx, sentenceWords(s).length), 0);
  return {
    words: words.length,
    sents: sents.length,
    avgWps: Number(wps.toFixed(1)),
    maxSentWords,
    readingAge: Number((fkGrade + 5).toFixed(1)),
  };
}

const deicticRe = /\b(zoom\s+(?:in|onto|down|right)|move\s+close|look\s+closely|standing\s+here|pull\s+back\s+to|step\s+back\s+to|shown\s+here|this\s+poster|this\s+photo)\b/i;
const ks2DeicticRe = /\b(look\s+at\s+(?:this|that|these|those)|notice\s+(?:the|how|this|that)|in\s+(?:this|the)\s+(?:picture|photo|drawing|illustration|map))\b/i;
const legacySchoolToken = ['meon', 'cross'].join('');
const bannedRe = new RegExp(`\\b(${legacySchoolToken}|gcse\\s*pod|gcsepod)\\b`, 'i');
const sourceSpokenRe = /\bSource\s+[A-F]\b/i;
const revVoices = new Set(['rev_female_modern_gb', 'rev_male_northern_gb', 'rev_female_scottish_gb', 'rev_male_modern_gb']);
const ks2Voices = new Set(['ks2_storyteller_female', 'ks2_storyteller_male']);
const allowedVoices = isKs2 ? ks2Voices : revVoices;
const expectedVoiceLabel = isKs2 ? 'ks2_storyteller_*' : 'rev_* Cast A/B';

const errors = [];
const warnings = [];
const allTexts = [];
const b7FinalSentCounts = new Map();

function walkGraphicStrings(node, pathStr, cb) {
  if (!node) return;
  if (typeof node === 'string') cb(node, pathStr);
  else if (Array.isArray(node)) node.forEach((item, i) => walkGraphicStrings(item, `${pathStr}[${i}]`, cb));
  else if (typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      walkGraphicStrings(v, pathStr ? `${pathStr}.${k}` : k, cb);
    }
  }
}

const danglingEndRe = /\s+(of|the|a|an|and|&|because\s+[A-Za-z]{1,4})$/i;
const unclosedDateRangeRe = /\(\d{4}\s*[–-]\s*\d{1,3}$/;
const strayDotRe = /\s\.\s/;
const lowerAfterDotRe = /\b([a-z]{3,})\.\s+([a-z]{3,})/;
const dotAbbrevIgnore = new Set(['etc', 'vol', 'nos', 'fig', 'approx', 'esp', 'incl', 'est']);
const truncMinuteOutroRe = /That is .+\b(?:of|the|a|an|and|&|in|to|for|with|on|by|from|vs\.?|Turnip|Great|Uneven|Allied|Red)\s+in (?:two|three) minutes/i;

// Load narrative_blocks/workbook_stages titles from data/<unit_id>.json for sliced-title detection
const unitNbTitles = new Set();
const unitDataPath = path.join(ROOT, 'data', `${unitId}.json`);
if (fs.existsSync(unitDataPath)) {
  try {
    const ud = JSON.parse(fs.readFileSync(unitDataPath, 'utf8'));
    for (const ul of (ud.lessons || [])) {
      for (const nb of (ul.narrative_blocks || [])) if (nb.title) unitNbTitles.add(nb.title.trim());
      for (const ws of (ul.workbook_stages || [])) if (ws.title) unitNbTitles.add(ws.title.trim());
    }
  } catch (_) {}
}
const slicedTailRe = /\b(of|the|a|an|and|&|in|to|for|with|by|from|vs\.?|as|at|on|into|over|under|using|early|big|modern|strict|heavy|limited|severe|western|eastern|social|consumer|american|allied|rising|falling|civilian|official|forgotten|voluntary|emergency|industrial|anti-german|pre-modern|anti-union|permanent|total|triple|local|pre-1914|t\.\s*e\.)$/i;
function isSlicedNbTitle(s) {
  if (!unitNbTitles.size || !s || s.length < 14 || !slicedTailRe.test(s)) return null;
  for (const full of unitNbTitles) {
    if (full !== s && full.startsWith(s + ' ')) return full;
  }
  return null;
}

lessons.forEach((lesson, lIdx) => {
  const beats = Array.isArray(lesson.beats) ? lesson.beats : [];
  const graphics = Array.isArray(lesson.graphics) ? lesson.graphics : [];
  const lTexts = [];
  const graphicNumsMap = new Map();

  // Hard truncation checks on graphics[]
  graphics.forEach((g, gIdx) => {
    walkGraphicStrings(g, `g${gIdx}`, (val, fld) => {
      if (fld.endsWith('.pill') || fld.endsWith('.tone') || fld.endsWith('.type') || fld.endsWith('.date') || fld.endsWith('.kicker') || fld.endsWith('.variant')) return;
      if (val.length >= 10 && /\s$/.test(val)) {
        errors.push(`${lesson.lessonId}/${fld}: trailing whitespace (likely truncated) -> ${JSON.stringify(val)}`);
      }
      if (unclosedDateRangeRe.test(val)) {
        errors.push(`${lesson.lessonId}/${fld}: unclosed date range (truncated) -> ${JSON.stringify(val)}`);
      }
      if (danglingEndRe.test(val.trim())) {
        errors.push(`${lesson.lessonId}/${fld}: dangling ending (likely truncated) -> ${JSON.stringify(val)}`);
      }
      if (/cards\[1\]\.sub$/.test(fld) && val.length === 72 && !/[.!?]$/.test(val) && !/\*\*[^*]+$/.test(val) && /\s[A-Za-z]{1,3}$/.test(val)) {
        errors.push(`${lesson.lessonId}/${fld}: hard 72-char mid-word cut -> ${JSON.stringify(val)}`);
      }
      const slicedFull = isSlicedNbTitle(val.trim());
      if (slicedFull) {
        errors.push(`${lesson.lessonId}/${fld}: sliced title ${JSON.stringify(val)} (full: ${JSON.stringify(slicedFull)})`);
      }
    });
  });

  beats.forEach((b, bIdx) => {
    const t = String(b.text || '');
    const tts = String(b.ttsText || t);
    lTexts.push(t);
    allTexts.push(t);

    if (deicticRe.test(t) || (isKs2 && ks2DeicticRe.test(t))) errors.push(`${lesson.lessonId}/b${bIdx}: camera deictic -> "${t}"`);
    if (sourceSpokenRe.test(t) || sourceSpokenRe.test(tts)) errors.push(`${lesson.lessonId}/b${bIdx}: spoken Source label`);
    if (bannedRe.test(t) || bannedRe.test(tts)) errors.push(`${lesson.lessonId}/b${bIdx}: banned brand/school token`);
    if (!allowedVoices.has(String(b.voiceKey || ''))) {
      errors.push(`${lesson.lessonId}/b${bIdx}: invalid voiceKey "${b.voiceKey}" (expected ${expectedVoiceLabel})`);
    }
    if (b.sourceMeta && !/^Source\s+[A-F]$/i.test(String(b.sourceMeta).trim()) && danglingEndRe.test(String(b.sourceMeta).trim())) {
      errors.push(`${lesson.lessonId}/b${bIdx}.sourceMeta: dangling ending (likely truncated) -> ${JSON.stringify(b.sourceMeta)}`);
    }

    // Spoken punctuation hygiene
    const tPlain = t.replace(/<[^>]+>/g, ' ');
    const ttsPlain = tts.replace(/<[^>]+>/g, ' ');
    if (strayDotRe.test(tPlain) || strayDotRe.test(ttsPlain)) {
      errors.push(`${lesson.lessonId}/b${bIdx}: stray " . " splice artifact -> "${t}"`);
    }
    if (truncMinuteOutroRe.test(tPlain)) {
      errors.push(`${lesson.lessonId}/b${bIdx}: truncated spoken outro title -> "${t}"`);
    }
    const ladMatch = tPlain.match(lowerAfterDotRe);
    if (ladMatch && !dotAbbrevIgnore.has(ladMatch[1].toLowerCase())) {
      errors.push(`${lesson.lessonId}/b${bIdx}: lowercase continuation after full stop ("${ladMatch[0]}")`);
    }

    // Track b7 closing sentence for boilerplate detection
    if (b.id === 'b7') {
      const sents = tPlain.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
      const last = sents[sents.length - 1] || '';
      if (last.length >= 20) {
        const key = last.toLowerCase();
        b7FinalSentCounts.set(key, (b7FinalSentCounts.get(key) || 0) + 1);
      }
    }

    const gIdx = Number(b.graphicIdx);
    if (Number.isInteger(gIdx) && graphics[gIdx]) {
      if (!graphicNumsMap.has(gIdx)) graphicNumsMap.set(gIdx, { beatTexts: [], g: graphics[gIdx] });
      graphicNumsMap.get(gIdx).beatTexts.push(t.toLowerCase());
    }
  });

  // Check big numeric figures in graphic.num or graphic.top.num against beat spoken text
  for (const [gIdx, entry] of graphicNumsMap.entries()) {
    const spokenJoined = entry.beatTexts.join(' ');
    const gStr = [entry.g.num, entry.g.top?.num, ...(entry.g.cards || []).map((c) => c.stat || '')].filter(Boolean).join(' ');
    const nums = gStr.match(/\b\d{1,3}(?:,\d{3})+\b/g) || [];
    for (const n of nums) {
      const bare = n.replace(/,/g, '');
      if (!spokenJoined.includes(n.toLowerCase()) && !spokenJoined.includes(bare)) {
        warnings.push(`${lesson.lessonId}/g${gIdx}: visual figure "${n}" not found verbatim in spoken beat text`);
      }
    }
  }

  const ls = measureReadability(lTexts.join(' '));
  if (ls.maxSentWords > maxSentLimit) {
    errors.push(`${lesson.lessonId}: maxSentWords=${ls.maxSentWords} (>${maxSentLimit})`);
  }
});

for (const [sent, count] of b7FinalSentCounts.entries()) {
  if (count >= 4) {
    errors.push(`Boilerplate b7 closing sentence repeated ${count} times -> "${sent}"`);
  }
}

const unitStats = measureReadability(allTexts.join(' '));
if (unitStats.avgWps > maxAvgWps) errors.push(`Unit avgWps=${unitStats.avgWps} (>${maxAvgWps})`);
if (unitStats.readingAge > maxReadingAge) errors.push(`Unit readingAge=${unitStats.readingAge} (>${maxReadingAge})`);

// Check manifest for source stem leaks if unit exists in infographics_manifest.json
const manifestPath = path.join(ROOT, 'public', 'data', 'infographics_manifest.json');
if (fs.existsSync(manifestPath)) {
  const man = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const items = (man[unitId] || []).filter((x) => x.type === 'visual_story_sheet');
  const leakRe = /\b(?:Source\s+[A-F]|Sources\s+[A-F]|Interpretation\s+[A-B1-2]|Interpretations\s+[1-2]|Passage\s+[A-D]|infer\s+from|follow\s+up|How\s+useful|How\s+convincing|How\s+do\s+you\s+know)\b/i;
  for (const it of items) {
    if (it.examStem && leakRe.test(it.examStem)) {
      errors.push(`Manifest ${unitId}/${it.lessonId}: Source/Interpretation stem leak -> "${it.examStem}"`);
    }
  }
}

console.log(`🎯 Cinema v3 Clarity Audit [${unitId}] (${lessons.length} lessons)`);
console.log('   Stats:', unitStats);
if (warnings.length) {
  console.log(`⚠️  ${warnings.length} figure sync note(s):`);
  warnings.forEach((w) => console.log('   -', w));
}
if (errors.length || (strictNumbers && warnings.length)) {
  console.error(`\n❌ FAILED (${errors.length} error(s)):\n - ${errors.join('\n - ')}`);
  process.exit(1);
}
console.log('✅ PASSED Cinema v3 Clarity Gate (0 errors).');
