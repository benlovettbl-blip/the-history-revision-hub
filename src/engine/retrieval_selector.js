/**
 * Shared Retrieval Question Selector (ESM — Browser / Vite)
 *
 * Provides:
 * 1. Soft answer-overlap & stem-giveaway deprioritisation (never hard-drops below targetCount).
 * 2. Automatic cognitive ramp (Fast Anchor Facts -> Causal/Mechanism -> Schema Links),
 *    preserving chronological Stage 1->5 order within each band.
 * 3. Forward compatibility with explicit `tier: "anchor" | "causal" | "schema"` metadata.
 *
 * Mirror for Node CommonJS print scripts: `scripts/lib/retrieval_selector.cjs`.
 */

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'of', 'in', 'on', 'to', 'for', 'with', 'by', 'from',
  'at', 'as', 'into', 'through', 'across', 'between', 'during', 'after', 'before',
  'under', 'over', 'about', 'was', 'were', 'is', 'are', 'be', 'been', 'being',
  'had', 'have', 'has', 'did', 'do', 'does', 'made', 'make', 'making', 'that', 'this',
  'these', 'those', 'it', 'its', 'their', 'they', 'them', 'his', 'her', 'he', 'she',
  'who', 'whom', 'whose', 'which', 'what', 'when', 'where', 'why', 'how', 'could',
  'would', 'should', 'can', 'may', 'might', 'very', 'just', 'only', 'also', 'such',
  'than', 'then', 'so', 'because', 'while', 'along', 'up', 'out', 'off', 'down',
  'not', 'no', 'nor', 'but', 'if', 'all', 'any', 'both', 'each', 'more', 'most',
  'other', 'some', 'many', 'much', 'own', 'same', 'too', 'used', 'using', 'one',
  'two', 'three', 'four', 'five', 'per', 'within', 'without', 'against', 'among',
]);

function stripHtmlAndPunct(str) {
  return String(str || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/['’`]/g, '')
    .replace(/[—–\-/,:;()[\]?"“”!.]/g, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .trim();
}

function lightStem(word) {
  if (word.length < 5) return word;
  if (word.endsWith('ies') && word.length >= 6) return word.slice(0, -3) + 'y';
  if (/(ches|shes|xes|ses)$/.test(word) && word.length >= 6) return word.slice(0, -2);
  if (word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

function getQuestionText(item) {
  return String(item?.question || item?.q || '').trim();
}

function getAnswerText(item) {
  let raw = item?.answer !== undefined ? item.answer : item?.a;
  if (typeof raw === 'number' && Array.isArray(item?.options)) {
    raw = item.options[raw] || '';
  }
  return String(raw || '').trim();
}

function extractContentTokens(str) {
  const cleaned = stripHtmlAndPunct(str);
  if (!cleaned) return [];
  return cleaned
    .split(' ')
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w))
    .map(lightStem);
}

function buildCommonAnswerTokens(pool) {
  const common = new Set();
  if (!Array.isArray(pool) || pool.length < 6) return common;
  const docFreq = new Map();
  pool.forEach((item) => {
    const uniq = new Set(extractContentTokens(getAnswerText(item)));
    uniq.forEach((tok) => {
      docFreq.set(tok, (docFreq.get(tok) || 0) + 1);
    });
  });
  const threshold = Math.max(3, Math.ceil(pool.length * 0.4));
  docFreq.forEach((freq, tok) => {
    if (freq >= threshold) common.add(tok);
  });
  return common;
}

function extractDistinctiveAnswerPhrases(answerStr, commonTokens) {
  const cleaned = stripHtmlAndPunct(answerStr);
  if (!cleaned) return [];
  const phrases = new Set();

  // 1. Clean short full answer (1–4 words, excluding leading articles/prepositions)
  const strippedLead = cleaned.replace(/^(the|a|an|in|on|by|along|because|as|to|of)\s+/i, '').trim();
  const leadWords = strippedLead.split(' ').filter(Boolean);
  if (leadWords.length >= 1 && leadWords.length <= 4 && strippedLead.length >= 6) {
    const nonCommonLead = leadWords
      .filter((w) => !STOP_WORDS.has(w))
      .map(lightStem)
      .filter((w) => !commonTokens.has(w));
    if (nonCommonLead.length > 0) {
      phrases.add(strippedLead);
    }
  }

  // 2. Distinctive adjacent 2-word bigrams only for concise factual answers (<= 6 words)
  // so multi-clause causal explanations mentioning a background noun don't trigger false collisions.
  const words = cleaned.split(' ').filter(Boolean);
  if (leadWords.length <= 6) {
    for (let i = 0; i < words.length - 1; i++) {
      const w1 = words[i];
      const w2 = words[i + 1];
      if (w1.length >= 4 && w2.length >= 4 && !STOP_WORDS.has(w1) && !STOP_WORDS.has(w2)) {
        const s1 = lightStem(w1);
        const s2 = lightStem(w2);
        if (!commonTokens.has(s1) || !commonTokens.has(s2)) {
          phrases.add(`${w1} ${w2}`);
        }
      }
    }
  }

  return [...phrases];
}

function containsWholePhrase(haystackClean, phrase) {
  if (!haystackClean || !phrase) return false;
  return (` ${haystackClean} `).includes(` ${phrase} `);
}

/**
 * Determines if two retrieval items collide via:
 * - exact question duplication,
 * - high answer-token overlap (same underlying fact), or
 * - one question's stem giving away the other question's answer.
 */
export function hasRetrievalCollision(cand, existing, commonTokens = new Set()) {
  const candQ = stripHtmlAndPunct(getQuestionText(cand));
  const existQ = stripHtmlAndPunct(getQuestionText(existing));
  if (!candQ || candQ === existQ) return true;

  const candAnsRaw = getAnswerText(cand);
  const existAnsRaw = getAnswerText(existing);
  const candAll = extractContentTokens(candAnsRaw);
  const existAll = extractContentTokens(existAnsRaw);

  const candFiltered = candAll.filter((t) => !commonTokens.has(t));
  const existFiltered = existAll.filter((t) => !commonTokens.has(t));

  const setA = new Set(candFiltered.length > 0 ? candFiltered : candAll);
  const setB = new Set(existFiltered.length > 0 ? existFiltered : existAll);

  const minLen = Math.min(setA.size, setB.size);
  if (minLen > 0) {
    let shared = 0;
    setA.forEach((t) => {
      if (setB.has(t)) shared++;
    });
    if (minLen === 1 && shared === 1) {
      const onlyTok = [...setA].find((t) => setB.has(t)) || '';
      if (onlyTok.length >= 4 && !commonTokens.has(onlyTok)) {
        return true;
      }
    } else if (minLen === 2 && shared === 2) {
      return true;
    } else if (minLen >= 3) {
      const overlapCoeff = shared / minLen;
      if ((shared >= 2 && overlapCoeff >= 0.65) || (shared >= 3 && overlapCoeff >= 0.55)) {
        return true;
      }
    }
  }

  // Shared distinctive answer phrase check (e.g. "communication trenches", "liquid mud")
  const candPhrases = extractDistinctiveAnswerPhrases(candAnsRaw, commonTokens);
  const existPhrases = extractDistinctiveAnswerPhrases(existAnsRaw, commonTokens);
  const existPhraseSet = new Set(existPhrases);
  for (const ph of candPhrases) {
    if (existPhraseSet.has(ph)) return true;
    if (containsWholePhrase(existQ, ph)) return true;
  }
  for (const ph of existPhrases) {
    if (containsWholePhrase(candQ, ph)) return true;
  }

  return false;
}

/**
 * Classifies a retrieval item into a cognitive difficulty band:
 * - 0: Anchor / Fast Factual Recall (Who / What / Which / When / Where / How many / How long)
 * - 1: Causal / Mechanism / Consequence (Why / How did / How were / What impact / Explain)
 * - 2: Explicit Schema / Synoptic Link (`tier: "schema"`)
 */
export function classifyRetrievalBand(item) {
  const explicit = String(item?.tier || item?.cognitive_tier || '').toLowerCase().trim();
  if (explicit === 'schema' || explicit === 'synoptic' || explicit === '3') return 2;
  if (explicit === 'causal' || explicit === 'mechanism' || explicit === '2') return 1;
  if (explicit === 'anchor' || explicit === 'core' || explicit === '1') return 0;

  const q = getQuestionText(item).replace(/^["'“‘]+/, '').trim();
  if (/^(why|explain|compare|contrast|evaluate|assess|to what extent|in what ways?)\b/i.test(q)) {
    return 1;
  }
  if (/^how\s+(did|were|was|could|would|do|does)\b/i.test(q)) {
    return 1;
  }
  if (
    /^what\s+(impact|effect|consequence|role|made|caused|triggered|led|prevented|allowed|enabled|significance|difference|link|connection|changed|problems?|challenges?|dangers?)\b/i.test(
      q,
    )
  ) {
    return 1;
  }
  return 0;
}

/**
 * Selects up to `targetCount` items from an already stage-stratified candidate list:
 * 1. When explicit `tier: "schema"` items exist in the pool, reserves a calibrated
 *    Schema quota (2 on 5-Q starters, 3 on 10-Q starters) so Anchor + Schema balance
 *    (`3+2` KS2/KS3, `7+3` GCSE) is guaranteed regardless of stage row position.
 * 2. Softly deprioritises answer-overlapping or stem-giveaway items so clean facts win first,
 *    while still guaranteeing `Math.min(targetCount, orderedCandidates.length)` items.
 * 3. Optionally ramps cognitive difficulty from Anchor (0) -> Causal (1) -> Schema (2),
 *    preserving chronological Stage 1->5 order inside each band.
 */
export function selectNonOverlappingRetrieval(
  orderedCandidates,
  targetCount,
  { orderByCognitiveRamp = true } = {},
) {
  if (!Array.isArray(orderedCandidates) || orderedCandidates.length === 0) return [];
  const limit = Math.max(1, Number(targetCount) || orderedCandidates.length);
  const commonTokens = buildCommonAnswerTokens(orderedCandidates);

  const explicitSchemaPool = orderedCandidates.filter((item) => classifyRetrievalBand(item) === 2);
  const nonSchemaPool = orderedCandidates.filter((item) => classifyRetrievalBand(item) < 2);

  const selected = [];
  const deferred = [];

  if (explicitSchemaPool.length > 0 && limit >= 4) {
    const desiredSchema =
      limit <= 6
        ? Math.min(2, explicitSchemaPool.length)
        : limit <= 12
          ? Math.min(3, explicitSchemaPool.length)
          : Math.min(explicitSchemaPool.length, Math.max(3, Math.round(limit * 0.3)));
    const nonSchemaTarget = Math.max(1, limit - desiredSchema);

    for (const item of nonSchemaPool) {
      if (selected.length >= nonSchemaTarget) break;
      const collides = selected.some((ex) => hasRetrievalCollision(item, ex, commonTokens));
      if (collides) deferred.push(item);
      else selected.push(item);
    }

    let schemaPicked = 0;
    for (const item of explicitSchemaPool) {
      if (selected.length >= limit || schemaPicked >= desiredSchema) break;
      const collides = selected.some((ex) => hasRetrievalCollision(item, ex, commonTokens));
      if (collides) deferred.push(item);
      else {
        selected.push(item);
        schemaPicked++;
      }
    }

    for (const item of [...nonSchemaPool, ...explicitSchemaPool]) {
      if (selected.length >= limit) break;
      if (selected.includes(item) || deferred.includes(item)) continue;
      const collides = selected.some((ex) => hasRetrievalCollision(item, ex, commonTokens));
      if (collides) deferred.push(item);
      else selected.push(item);
    }
  } else {
    for (const item of orderedCandidates) {
      if (selected.length >= limit) break;
      const collides = selected.some((ex) => hasRetrievalCollision(item, ex, commonTokens));
      if (collides) {
        deferred.push(item);
      } else {
        selected.push(item);
      }
    }
  }

  // Soft fallback: never under-fill if the teacher asked for 15/20 Qs or pool is small
  if (selected.length < limit && deferred.length > 0) {
    for (const item of deferred) {
      if (selected.length >= limit) break;
      const candQ = stripHtmlAndPunct(getQuestionText(item));
      if (!selected.some((ex) => stripHtmlAndPunct(getQuestionText(ex)) === candQ)) {
        selected.push(item);
      }
    }
  }

  if (!orderByCognitiveRamp) return selected;

  return selected
    .map((item, idx) => ({
      item,
      idx,
      band: classifyRetrievalBand(item),
      stage: parseInt(item?.stageNum || item?.stage, 10) || 99,
    }))
    .sort((a, b) => {
      if (a.band !== b.band) return a.band - b.band;
      if (a.stage !== b.stage) return a.stage - b.stage;
      return a.idx - b.idx;
    })
    .map((entry) => entry.item);
}
