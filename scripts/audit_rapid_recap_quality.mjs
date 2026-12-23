#!/usr/bin/env node
/**
 * scripts/audit_rapid_recap_quality.mjs
 *
 * Automated Quality, Neutrality & Anti-Boilerplate Gate for the HistoryStep
 * 1-Min Revision Trio (`data/rapid_recap/<unitId>.json` + optional/required
 * 1-to-1 print card-back sidecar `data/rapid_recap/card_backs_<unitId>.json`).
 *
 * Usage:
 *   node scripts/audit_rapid_recap_quality.mjs --all --require-backs
 *   node scripts/audit_rapid_recap_quality.mjs --unit=edexcel_medicine
 *   node scripts/audit_rapid_recap_quality.mjs --unit=edexcel_medicine --allow-missing-backs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const RECAP_DIR = path.join(ROOT, 'data', 'rapid_recap');

const BANNED_META_RE = /\b(Edexcel|AQA|OCR|iGCSE|IGCSE|Paper\s*[123]|4-mark|8-mark|12-mark|16-mark|Pass\s*1|Pass\s*2|Chip:)\b/i;

const US_SPELLING_RE = /\b(organiz\w*|mobiliz\w*|stabiliz\w*|steriliz\w*|neutraliz\w*|centraliz\w*|terroriz\w*|demilitariz\w*|nationaliz\w*|recogniz\w*|emphasiz\w*|realiz\w*|industrializ\w*|radicaliz\w*|militariz\w*|coloniz\w*|moderniz\w*|color(?!ado\b)\w*|favor\w*|honors?\b|honored\b|honoring\b|labors?\b|labored\b|laboring\b|laborers?\b|neighbor\w*|program\b|center\b|defense\b)\b/i;

const BOILERPLATE_RE = /\b(played a (key|crucial|major|vital) role|this was important because|changed society forever|had a huge impact|was very important|in conclusion|overall this shows|helped to change history)\b/i;

const SPEC_PHRASE_CHIP_RE = /^(prevent its spread|approaches to |ideas about |causes of |case study|responses to |development of )/i;

const MISCONCEPTION_RE = /\b(antibiotics?\s+(?:such as|like|including)\s+sulphonamide|sulphonamides?\s+(?:were|was|are)\s+(?:the first\s+)?antibiotics?)\b/i;

const AMBIGUOUS_MONTH_YEAR_RE = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\s+(?:0?[1-9]|[12]\d|3[01])\b/;

const TWO_DIGIT_APOSTROPHE_YEAR_RE = /['’]\d{2}\b/;

const PLACEHOLDER_VERDICT_RE = /\b(factors weighed to produce|produce the outcome|placeholder|tbd|todo)\b/i;

const ORPHAN_OSLO_AREA_RE = /\bArea\s+[ABC]\b/;

const NEGATIVE_POLARITY_RE = /\b(resist\w*|oppos\w*|fail\w*|stall\w*|delay\w*|block\w*)\b/i;

const INFORMAL_SHORTHAND_RE = /\b(gov't|govt|Qs|uni)\b/i;

const ACRONYM_EXPANSION_MAP = {
  PNA: /Palestinian National Authority/i,
  UAR: /United Arab Republic/i,
  UNEF: /peacekeeper|Emergency Force/i,
  PFLP: /Popular Front/i,
  NYDN: /Not Yet Diagnosed/i,
  ADS: /Advanced Dressing Station/i,
  CCS: /Casualty Clearing Station/i,
  SAMs: /missile/i,
};

const GRAMMAR_SLIP_RE = /\bproven everyday\b/i;

const ABOVE_GCSE_BOOST_RE = /\b(fifth column|structural economic|involuntary unemployment|covert aid|hostile interference|inflexible command|red line|red-coated troops|cushioned weak|wielding\s+\S+\s+leverage|diplomatic isolation|comprehensive settlement|unilateral(?:ly)?|bilateral|backstairs allies|rescuing him through intrigue|enduring barrier|miscalculation|entrenched|paradigm|geopolitical|hegemony|catalysed|precipitated|exacerbated|ramifications|asymmetric|polarised|factionalism)\b/i;

const BOOST_STOP_WORDS = new Set([
  'from','with','that','into','over','used','more','less','kept','sent','only','many','most','some','very','just',
  'were','been','than','then','they','them','this','their','also','plus','still','first','after','under','about',
  'made','when','what','both','each','every','other','being','there','where','have','will','would','could','should',
  'left','back','down','away','near','long','high','full','main','real','poor','rich','good','best','open','came',
  'took','gave','held','went','grew','fell','told','said','soon','time','year','years','days','life','home','town',
  'land','rule','work','plan','role','fear',
]);

function splitBoostSentences(text = '') {
  let s = String(text || '');
  // Protect common abbreviations and single-letter initials (e.g. "George H. W. Bush", "St. Thomas'")
  s = s
    .replace(/\b(St|Dr|Mr|Mrs|Ms|No|Inc|Ltd|vs|c)\./gi, '$1__DOT__')
    .replace(/\b([A-Z])\.(?=\s+[A-Z]\b|\s+[A-Z]\.)/g, '$1__DOT__');
  return s.split(/[.!?]+/).map((p) => p.replace(/__DOT__/g, '.').trim()).filter(Boolean);
}

function checkBoostAlignment(chip = '', det = {}) {
  const raw = String(chip || '').toLowerCase();
  const toks = raw.replace(/[^a-z0-9\s-]/g, ' ').split(/[\s-]+/)
    .filter((w) => (/^\d{2,4}$/.test(w)) || (w.length >= 4 && !BOOST_STOP_WORDS.has(w)));
  if (!toks.length) return true;
  const hay = `${det.title || ''} ${det.detail || ''}`.toLowerCase();
  return toks.some((t) => {
    if (hay.includes(t)) return true;
    if (t.length >= 6 && hay.includes(t.slice(0, 5))) return true;
    return false;
  });
}

const VALID_IZE_ALLOWLIST = /^(size|sized|sizes|sizing|prize|prized|prizes|seize|seized|seizes|seizing|capsize|capsized|citizen|citizens|citizenry|horizon|horizons)$/i;

function getQuestionFamily(text = '') {
  const first = String(text || '').trim().split(/\s+/)[0]?.replace(/[^a-z]/gi, '').toLowerCase() || '';
  if (first === 'why') return 'why';
  if (first === 'how' || first === 'what') return 'how_what';
  return 'other';
}

function parseArgs(argv) {
  const out = { units: [], all: false, requireBacks: false, allowMissingBacks: false };
  for (const a of argv.slice(2)) {
    if (a === '--all') out.all = true;
    else if (a === '--require-backs') out.requireBacks = true;
    else if (a === '--allow-missing-backs') out.allowMissingBacks = true;
    else if (a.startsWith('--unit=')) out.units.push(a.slice('--unit='.length).trim());
  }
  return out;
}

function discoverUnits() {
  if (!fs.existsSync(RECAP_DIR)) return [];
  return fs.readdirSync(RECAP_DIR)
    .filter((f) => f.endsWith('.json') && !f.startsWith('card_backs_'))
    .map((f) => f.replace(/\.json$/, ''))
    .sort();
}

function wordCount(str = '') {
  return String(str).trim().split(/\s+/).filter(Boolean).length;
}

function checkTextQuality(text, label, errors, warnings) {
  const s = String(text || '');
  if (!s.trim()) return;
  const banned = s.match(BANNED_META_RE);
  if (banned) errors.push(`${label} BANNED TERM (${banned[0]}): ${s}`);
  const us = s.match(US_SPELLING_RE);
  if (us) errors.push(`${label} US SPELLING (${us[0]}): ${s}`);
  const bp = s.match(BOILERPLATE_RE);
  if (bp) errors.push(`${label} BOILERPLATE (${bp[0]}): ${s}`);
  const mc = s.match(MISCONCEPTION_RE);
  if (mc) errors.push(`${label} MISCONCEPTION (${mc[0]}): ${s}`);
  const my = s.match(AMBIGUOUS_MONTH_YEAR_RE);
  if (my) errors.push(`${label} AMBIGUOUS MONTH-YY (${my[0]}): use 4-digit year e.g. ${my[0].split(/\s+/)[0]} 19${my[0].split(/\s+/)[1]} or (19${my[0].split(/\s+/)[1]}) — "${s}"`);
  const ty = s.match(TWO_DIGIT_APOSTROPHE_YEAR_RE);
  if (ty) errors.push(`${label} SHORT 2-DIGIT YEAR (${ty[0]}): use full 4-digit year — "${s}"`);
  const pv = s.match(PLACEHOLDER_VERDICT_RE);
  if (pv) errors.push(`${label} PLACEHOLDER META COPY (${pv[0]}): replace with historical takeaway — "${s}"`);
  const sh = s.match(INFORMAL_SHORTHAND_RE);
  if (sh) errors.push(`${label} INFORMAL SHORTHAND (${sh[0]}): "${s}"`);
  const gs = s.match(GRAMMAR_SLIP_RE);
  if (gs) errors.push(`${label} GRAMMAR SLIP (${gs[0]}): use "Every Day" — "${s}"`);
  const izeHits = s.match(/\b[a-z]{4,}(ize|ized|izes|izing|ization|izations)\b/gi);
  if (izeHits) {
    const suspect = izeHits.filter((w) => !VALID_IZE_ALLOWLIST.test(w));
    if (suspect.length) warnings.push(`${label} check -ize spelling: ${suspect.join(', ')}`);
  }
}

function auditUnit(unitId, opts) {
  const recapPath = path.join(RECAP_DIR, `${unitId}.json`);
  const backsPath = path.join(RECAP_DIR, `card_backs_${unitId}.json`);
  const errors = [];
  const warnings = [];

  if (!fs.existsSync(recapPath)) {
    return { unitId, errors: [`Missing main recap file: ${recapPath}`], warnings, stats: null };
  }

  const data = JSON.parse(fs.readFileSync(recapPath, 'utf8'));
  const allowedSchemas = new Set(['v3-rapid-map-2pass', 'v4-rapid-map-2pass']);
  if (!allowedSchemas.has(data.schemaVersion)) {
    errors.push(`${unitId}: schemaVersion must be "v3-rapid-map-2pass" or "v4-rapid-map-2pass", got ${JSON.stringify(data.schemaVersion)}`);
  }
  const lessons = data.lessons;
  if (!Array.isArray(lessons) || lessons.length === 0) {
    errors.push(`${unitId}: lessons must be a non-empty array`);
    return { unitId, errors, warnings, stats: null };
  }

  let unitLessonIds = null;
  const unitDataPath = path.join(ROOT, 'data', `${unitId}.json`);
  if (fs.existsSync(unitDataPath)) {
    try {
      const unitJson = JSON.parse(fs.readFileSync(unitDataPath, 'utf8'));
      const rawLessons = Array.isArray(unitJson.lessons) ? unitJson.lessons : Object.values(unitJson.lessons || {});
      unitLessonIds = new Set(rawLessons.map((ul) => String(ul?.id || '').trim()).filter(Boolean));
    } catch { /* ignore unreadable unit file */ }
  }

  const seenIds = new Set();
  const lessonMap = new Map();
  let maxHook = 0;
  let maxChip = 0;
  let maxJLine = 0;

  for (const lesson of lessons) {
    const lid = String(lesson.id || '').trim();
    const ctx = `${unitId}:${lid || '<no-id>'}`;
    if (!lid) {
      errors.push(`${ctx}: missing lesson.id`);
      continue;
    }
    if (seenIds.has(lid)) {
      errors.push(`${ctx}: duplicate lesson.id`);
      continue;
    }
    seenIds.add(lid);
    lessonMap.set(lid, lesson);

    for (const req of ['kt', 'title', 'lens', 'lensLabel', 'hookQuestion', 'hookSpoken']) {
      if (!String(lesson[req] || '').trim()) {
        errors.push(`${ctx}: missing required field "${req}"`);
      }
    }

    if (unitLessonIds) {
      const storyTarget = String(lesson.lessonId || lid).trim();
      if (!unitLessonIds.has(storyTarget) && lesson.hasQuickStory !== false) {
        errors.push(`${ctx}: gap-closer id "${storyTarget}" not found in data/${unitId}.json — set hasQuickStory: false or map lessonId to a valid lesson`);
      }
    }

    const hookLen = String(lesson.hookQuestion || '').length;
    if (hookLen > maxHook) maxHook = hookLen;
    if (hookLen > 52) errors.push(`${ctx}: hookQuestion length ${hookLen} > 52 ("${lesson.hookQuestion}")`);

    checkTextQuality(lesson.title, `${ctx}.title`, errors, warnings);
    checkTextQuality(lesson.lensLabel, `${ctx}.lensLabel`, errors, warnings);
    checkTextQuality(lesson.hookQuestion, `${ctx}.hookQuestion`, errors, warnings);
    checkTextQuality(lesson.hookSpoken, `${ctx}.hookSpoken`, errors, warnings);

    const qFam = getQuestionFamily(lesson.hookQuestion);
    const sFam = getQuestionFamily(lesson.hookSpoken);
    if ((qFam === 'why' && sFam === 'how_what') || (qFam === 'how_what' && sFam === 'why')) {
      const qNeg = NEGATIVE_POLARITY_RE.test(String(lesson.hookQuestion || ''));
      const sNeg = NEGATIVE_POLARITY_RE.test(String(lesson.hookSpoken || ''));
      if (qNeg !== sNeg) {
        errors.push(`${ctx}: hookQuestion/hookSpoken interrogative & polarity mismatch ("${lesson.hookQuestion}" vs "${lesson.hookSpoken}")`);
      } else {
        warnings.push(`${ctx}: hookQuestion/hookSpoken interrogative style differs ("${lesson.hookQuestion}" vs "${lesson.hookSpoken}")`);
      }
    }

    const nodes = lesson.nodes;
    if (!Array.isArray(nodes) || nodes.length !== 3) {
      errors.push(`${ctx}: nodes must have exact length 3`);
    } else {
      for (let c = 0; c < 3; c++) {
        const n = nodes[c] || {};
        const nCtx = `${ctx}.nodes[${c}]`;
        for (const nReq of ['tag', 'headline', 'spoken', 'judgementLine', 'judgementSpoken']) {
          if (!String(n[nReq] || '').trim()) {
            errors.push(`${nCtx}: missing required field "${nReq}"`);
          }
        }
        const jlLen = String(n.judgementLine || '').length;
        if (jlLen > maxJLine) maxJLine = jlLen;
        if (jlLen > 48) errors.push(`${nCtx}: judgementLine length ${jlLen} > 48 ("${n.judgementLine}")`);

        checkTextQuality(n.tag, `${nCtx}.tag`, errors, warnings);
        checkTextQuality(n.headline, `${nCtx}.headline`, errors, warnings);
        checkTextQuality(n.spoken, `${nCtx}.spoken`, errors, warnings);
        checkTextQuality(n.judgementLine, `${nCtx}.judgementLine`, errors, warnings);
        checkTextQuality(n.judgementSpoken, `${nCtx}.judgementSpoken`, errors, warnings);

        if (!Array.isArray(n.chips) || n.chips.length !== 3) {
          errors.push(`${nCtx}: chips must have exact length 3`);
        } else {
          for (let k = 0; k < 3; k++) {
            const chip = String(n.chips[k] || '');
            if (!chip.trim()) errors.push(`${nCtx}.chips[${k}]: empty chip`);
            if (chip.length > maxChip) maxChip = chip.length;
            if (chip.length > 24) errors.push(`${nCtx}.chips[${k}]: length ${chip.length} > 24 ("${chip}")`);
            if (SPEC_PHRASE_CHIP_RE.test(chip.trim())) {
              errors.push(`${nCtx}.chips[${k}]: raw spec-phrase chip banned ("${chip}") — move spec wording to spoken and use a concrete AO1 fact`);
            }
            if (ORPHAN_OSLO_AREA_RE.test(chip) && !/Areas?\s+A,\s*B/i.test(chip)) {
              errors.push(`${nCtx}.chips[${k}]: orphaned single Oslo zone ("${chip}") — name the full Areas A, B & C set`);
            }
            checkTextQuality(chip, `${nCtx}.chips[${k}]`, errors, warnings);
          }
        }
        if (ORPHAN_OSLO_AREA_RE.test(String(n.spoken || '')) && !/Areas?\s+A,\s*B/i.test(String(n.spoken || ''))) {
          errors.push(`${nCtx}.spoken: orphaned single Oslo zone without naming Areas A, B, and C — "${n.spoken}"`);
        }
        const nodeVisibleAndSpoken = `${(n.chips || []).join(' ')} ${n.headline || ''} ${n.spoken || ''}`;
        const nodeAudioText = `${n.spoken || ''} ${n.judgementSpoken || ''}`;
        for (const [ac, expRe] of Object.entries(ACRONYM_EXPANSION_MAP)) {
          if (new RegExp(`\\b${ac}\\b`).test(nodeVisibleAndSpoken) && !expRe.test(nodeAudioText)) {
            warnings.push(`${nCtx}: specialist acronym "${ac}" appears without being unpacked in spoken audio`);
          }
        }

        if (n.boost !== undefined) {
          if (!Array.isArray(n.boost) || n.boost.length !== 3) {
            errors.push(`${nCtx}: boost must have exact length 3 when present`);
          } else {
            for (let k = 0; k < 3; k++) {
              const b = String(n.boost[k] || '');
              if (!b.trim()) errors.push(`${nCtx}.boost[${k}]: empty boost chip`);
              if (b.length > 28) errors.push(`${nCtx}.boost[${k}]: length ${b.length} > 28 ("${b}")`);
              checkTextQuality(b, `${nCtx}.boost[${k}]`, errors, warnings);
            }
          }
        }

        if (n.boostDetails !== undefined) {
          if (!Array.isArray(n.boostDetails) || n.boostDetails.length !== 3) {
            errors.push(`${nCtx}: boostDetails must have exact length 3 when present`);
          } else {
            for (let k = 0; k < 3; k++) {
              const bd = n.boostDetails[k] || {};
              for (const f of ['title', 'detail', 'link']) {
                if (!String(bd[f] || '').trim()) {
                  errors.push(`${nCtx}.boostDetails[${k}].${f}: empty`);
                } else {
                  checkTextQuality(bd[f], `${nCtx}.boostDetails[${k}].${f}`, errors, warnings);
                  const ag = String(bd[f]).match(ABOVE_GCSE_BOOST_RE);
                  if (ag) {
                    errors.push(`${nCtx}.boostDetails[${k}].${f}: ABOVE-GCSE/ANACHRONISM (${ag[0]}): "${bd[f]}"`);
                  }
                }
              }
              for (const f of ['detail', 'link']) {
                if (!String(bd[f] || '').trim()) continue;
                for (const sent of splitBoostSentences(bd[f])) {
                  const sw = wordCount(sent);
                  if (sw > 22) {
                    errors.push(`${nCtx}.boostDetails[${k}].${f}: sentence length ${sw} > 22w ("${sent}")`);
                  }
                }
              }
              if (Array.isArray(n.boost) && n.boost.length === 3) {
                const chip = String(n.boost[k] || '');
                if (!checkBoostAlignment(chip, bd)) {
                  errors.push(`${nCtx}.boost[${k}] "${chip}" does not align with boostDetails[${k}] "${bd.title || ''}"`);
                }
              }
            }
          }
        }
      }
    }

    const j = lesson.judgement;
    if (!j || typeof j !== 'object') {
      errors.push(`${ctx}: missing judgement object`);
    } else {
      for (const jReq of ['badge', 'headline', 'sub', 'introSpoken']) {
        if (!String(j[jReq] || '').trim()) errors.push(`${ctx}.judgement: missing "${jReq}"`);
      }
      if (!Number.isInteger(j.winningNodeIndex) || j.winningNodeIndex < 0 || j.winningNodeIndex > 2) {
        errors.push(`${ctx}.judgement.winningNodeIndex must be integer 0..2, got ${JSON.stringify(j.winningNodeIndex)}`);
      }
      checkTextQuality(j.badge, `${ctx}.judgement.badge`, errors, warnings);
      checkTextQuality(j.headline, `${ctx}.judgement.headline`, errors, warnings);
      checkTextQuality(j.sub, `${ctx}.judgement.sub`, errors, warnings);
      checkTextQuality(j.introSpoken, `${ctx}.judgement.introSpoken`, errors, warnings);
      if (j.counter !== undefined) {
        const rawCounter = String(j.counter || '').trim();
        if (/^or\s+argue\b/i.test(rawCounter)) {
          errors.push(`${ctx}.judgement.counter: must NOT start with "Or argue" (UI/print supplies the prefix) — "${rawCounter}"`);
        }
        const counter = rawCounter.replace(/^\s*or\s+argue[,:]?\s+/i, '').trim();
        if (!counter) errors.push(`${ctx}.judgement.counter: empty after trimming prefix`);
        checkTextQuality(counter, `${ctx}.judgement.counter`, errors, warnings);
      }
    }
  }

  let cardBacksCount = 0;
  let detailMin = Infinity;
  let detailMax = 0;
  let linkMin = Infinity;
  let linkMax = 0;

  if (!fs.existsSync(backsPath)) {
    if (opts.requireBacks && !opts.allowMissingBacks) {
      errors.push(`${unitId}: missing required 1-to-1 card backs sidecar (${backsPath})`);
    }
  } else {
    const cb = JSON.parse(fs.readFileSync(backsPath, 'utf8'));
    const cbLessons = cb.lessons || cb;
    for (const [lid, lesson] of lessonMap.entries()) {
      const ctx = `${unitId}:backs:${lid}`;
      const back = cbLessons[lid];
      if (!back) {
        errors.push(`${ctx}: MISSING in sidecar`);
        continue;
      }
      const cols = Array.isArray(back) ? back : (back.columns || back.cols || back.nodes);
      if (!Array.isArray(cols) || cols.length !== 3) {
        errors.push(`${ctx}: expected 3 columns`);
        continue;
      }
      const seenDetails = new Set();
      for (let c = 0; c < 3; c++) {
        const node = lesson.nodes?.[c];
        const items = Array.isArray(cols[c]) ? cols[c] : (cols[c]?.items || cols[c]?.chips || cols[c]?.points);
        if (!Array.isArray(items) || items.length !== 3) {
          errors.push(`${ctx}[${c}]: expected 3 items`);
          continue;
        }
        for (let k = 0; k < 3; k++) {
          cardBacksCount++;
          const it = items[k] || {};
          const iCtx = `${ctx}[${c}][${k}]`;
          const expectedTitle = node?.chips?.[k];
          if (it.title !== expectedTitle) {
            errors.push(`${iCtx}: title mismatch got ${JSON.stringify(it.title)} vs expected ${JSON.stringify(expectedTitle)}`);
          }
          const detail = String(it.detail || '');
          const link = String(it.link || '');
          if (/<[^>]+>/.test(detail) || /<[^>]+>/.test(link)) {
            errors.push(`${iCtx}: contains HTML tag`);
          }
          const strippedForSingle = detail.replace(/\*\*[^*]+\*\*/g, '');
          if (strippedForSingle.includes('*')) {
            errors.push(`${iCtx}: stray or unbalanced * in detail: ${detail}`);
          }
          if (link.includes('*') || /^\s*→/.test(link)) {
            errors.push(`${iCtx}: invalid * or leading arrow in link: ${link}`);
          }
          const boldMatches = [...detail.matchAll(/\*\*([^*]+)\*\*/g)];
          if (boldMatches.length < 1 || boldMatches.length > 2) {
            errors.push(`${iCtx}: bold span count=${boldMatches.length} (expected 1-2): ${detail}`);
          }
          for (const m of boldMatches) {
            const bw = wordCount(m[1]);
            if (bw > 4) warnings.push(`${iCtx}: bold span > 4 words (${bw}): "${m[1]}"`);
          }
          const plainDetail = detail.replace(/\*\*/g, '').trim();
          const normDetail = plainDetail.toLowerCase();
          if (seenDetails.has(normDetail)) {
            errors.push(`${iCtx}: duplicate detail inside lesson`);
          }
          seenDetails.add(normDetail);

          const dw = wordCount(plainDetail);
          const lw = wordCount(link);
          if (dw < detailMin) detailMin = dw;
          if (dw > detailMax) detailMax = dw;
          if (lw < linkMin) linkMin = lw;
          if (lw > linkMax) linkMax = lw;

          if (dw < 16 || dw > 26) {
            errors.push(`${iCtx}: detail words=${dw} (hard gate 16-26): ${plainDetail}`);
          } else if (dw < 18 || dw > 24) {
            warnings.push(`${iCtx}: detail words=${dw} (target 18-24)`);
          }
          if (lw < 8 || lw > 15) {
            errors.push(`${iCtx}: link words=${lw} (hard gate 8-15): ${link}`);
          } else if (lw < 9 || lw > 13) {
            warnings.push(`${iCtx}: link words=${lw} (target 9-13)`);
          }

          checkTextQuality(plainDetail, `${iCtx}.detail`, errors, warnings);
          checkTextQuality(link, `${iCtx}.link`, errors, warnings);
        }
      }
    }
    const extraKeys = Object.keys(cbLessons).filter((k) => !seenIds.has(k));
    if (extraKeys.length) {
      errors.push(`${unitId}:backs: extra keys not in recap JSON: ${extraKeys.join(', ')}`);
    }
  }

  return {
    unitId,
    errors,
    warnings,
    stats: {
      lessons: lessons.length,
      cardBacks: cardBacksCount,
      maxHook,
      maxChip,
      maxJLine,
      detailRange: cardBacksCount ? `${detailMin}..${detailMax}` : 'n/a',
      linkRange: cardBacksCount ? `${linkMin}..${linkMax}` : 'n/a',
    },
  };
}

function main() {
  const opts = parseArgs(process.argv);
  const units = opts.all ? discoverUnits() : opts.units;
  if (!units.length) {
    console.error('Usage: node scripts/audit_rapid_recap_quality.mjs --all | --unit=<unitId> [--require-backs] [--allow-missing-backs]');
    process.exit(1);
  }

  let totalErrors = 0;
  let totalWarnings = 0;
  for (const unitId of units) {
    const res = auditUnit(unitId, opts);
    totalErrors += res.errors.length;
    totalWarnings += res.warnings.length;
    const s = res.stats;
    if (s) {
      console.log(
        `[${unitId}] lessons=${s.lessons} cardBacks=${s.cardBacks} maxHook=${s.maxHook}/52 maxChip=${s.maxChip}/24 maxJLine=${s.maxJLine}/48 detailWords=${s.detailRange} linkWords=${s.linkRange} errors=${res.errors.length} warnings=${res.warnings.length}`
      );
    } else {
      console.log(`[${unitId}] errors=${res.errors.length} warnings=${res.warnings.length}`);
    }
    for (const e of res.errors) console.log(`  ERR: ${e}`);
    for (const w of res.warnings) console.log(`  WARN: ${w}`);
  }

  if (totalErrors > 0) {
    console.error(`\nFAILED: ${totalErrors} error(s), ${totalWarnings} warning(s).`);
    process.exit(1);
  }
  console.log(`\nPASSED: ${units.length} unit(s), 0 errors, ${totalWarnings} warning(s).`);
}

main();
