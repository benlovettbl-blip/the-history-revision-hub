/**
 * scripts/lib/kdp_quiz_curation.mjs
 *
 * KDP-only 120-Question Quick-Fire Retrieval Quiz curation layer:
 *   - Removes difficulty pips (▸ / ▸▸ / ▸▸▸) cleanly while preserving
 *     1-line vs 2-line ruled-space allocation for stable A4 page budgets.
 *   - Enforces whole-book cross-section deduplication, orphan-pronoun checks,
 *     and answer-in-stem giveaway guards across ALL 120 slots (KT + MIXED).
 *   - Guarantees 100% coverage of mandatory official specification topics
 *     for `edexcel_medicine` (1HI0/11) and `weimar_nazi_germany` (1HI0/31)
 *     without modifying `data/*.json` web prose or paid Studio TTS audio.
 *   - Highlights 1–3 mark-bearing keywords in 100% (120/120) of Answer Key
 *     items so Grade 4–5 pupils self-marking at home see instantly what counts.
 */

const BASE_BAD_RE =
  /which of the following|which statement|which option|all of the above|none of the above|select the|tick the|best describes|most accurately|\bsource [a-e]\b|\bthis (?:source|poster|photo|photograph|image|cartoon|extract|graph|chart|speech|document|map)\b|shown above|above extract|in the box|in the passage|as shown|refer to|the temporary one|^translate\s+(?:those|these|them)\b|\b(?:those|these)\s+(?:two|three|four|five)\s+(?:words?|terms?|laws?|groups?|reasons?|factors?)\b/i;

const KEYWORD_STOP = new Set([
  'the', 'a', 'an', 'and', 'or', 'of', 'in', 'on', 'to', 'for', 'with', 'by', 'from',
  'at', 'as', 'into', 'through', 'across', 'between', 'during', 'after', 'before',
  'under', 'over', 'about', 'was', 'were', 'is', 'are', 'be', 'been', 'being',
  'had', 'have', 'has', 'did', 'do', 'does', 'made', 'make', 'making', 'that', 'this',
  'these', 'those', 'it', 'its', 'their', 'they', 'them', 'his', 'her', 'he', 'she',
  'who', 'whom', 'whose', 'which', 'what', 'when', 'where', 'why', 'how', 'could',
  'would', 'should', 'can', 'may', 'might', 'very', 'just', 'only', 'also', 'such',
  'than', 'then', 'so', 'because', 'while', 'along', 'up', 'out', 'off', 'down',
  'not', 'no', 'nor', 'but', 'if', 'all', 'any', 'both', 'each', 'more', 'most',
  'other', 'some', 'many', 'much', 'own', 'same', 'too', 'used', 'using', 'per',
  'within', 'without', 'against', 'among', 'until', 'rather', 'instead', 'even',
  'still', 'often', 'every', 'there', 'here', 'like', 'kept', 'left', 'put', 'got',
  'let', 'ran', 'saw', 'took', 'gave', 'went', 'came', 'felt', 'look', 'looked',
  'forced', 'turned', 'stopped', 'started', 'helped', 'worked', 'called', 'named',
  'known', 'became', 'began', 'early', 'late', 'high', 'low', 'big', 'small', 'new',
  'old', 'real', 'true', 'far', 'long', 'fast', 'hard', 'full', 'free', 'open',
  'deep', 'wide', 'poor', 'rich', 'pure', 'safe', 'dead', 'bad', 'good', 'dark',
  'many', 'few', 'first', 'last', 'main', 'core', 'only', 'back', 'next', 'over',
]);

const KNOWN_KEY_TERMS_RE =
  /\b(?:Proportional Representation|Article 48|Article 231|Diktat|Treaty of Versailles|Passive Resistance|Rentenmark|Dawes Plan|Young Plan|Locarno Pact|League of Nations|Kellogg[–-]Briand|Unemployment Insurance Act|New Woman|Neue Frau|Bauhaus|New Objectivity|German Workers' Party|DAP|25-Point Programme|Sturmabteilung|SA|Brownshirts|Munich Putsch|Mein Kampf|Lebensraum|Bamberg Conference|Führerprinzip|Wall Street Crash|KPD|Communist Party|Cabinet of Barons|Reichstag Fire|Enabling Act|Night of the Long Knives|Führer|Army Oath|SS|Gestapo|SD|Dachau|People's Court|Protective custody|Volksempfänger|Nuremberg Rallies|Berlin Olympics|Reich Chamber of Culture|Degenerate Art|Concordat|Reichskonkordat|Reich Church|Confessional Church|Confessing Church|Edelweiss Pirates|Swing Youth|Block Wardens|Kinder, Küche, Kirche|Law for the Encouragement of Marriage|Mother's Cross|Mutterkreuz|Hereditary Health Law|Four-Year Plan|Four Year Plan|Hitler Youth|Bund Deutscher Mädel|BDM|League of German Maidens|Rassenkunde|NSLB|Civil Service Law|National Labour Service|Reich Labour Service|RAD|Autobahn|Invisible Unemployment|German Labour Front|DAF|Strength Through Joy|KdF|Beauty of Labour|Volkswagen|Untermenschen|Nuremberg Laws|Kristallnacht|Night of Broken Glass|Aryanisation|Social Darwinism|Freikorps|Spartacist|Kapp Putsch|November Criminals|Four Humours|Theory of Opposites|Zodiac Man|Regimen Sanitatis|Black Death|Great Plague|Bills of Mortality|Humanism|Royal Society|De Humani Corporis Fabrica|De Motu Cordis|Germ Theory|Pasteurisation|swan-neck flasks?|spontaneous generation|agar jelly|methyl violet|antiseptic surgery|aseptic surgery|carbolic acid|chloroform|ether|variolation|vaccination|cowpox|smallpox|Notes on Nursing|Broad Street|Public Health Act|laissez-faire|National Insurance Act|Emergency Medical Service|National Health Service|NHS|magic bullet|Salvarsan 606|Prontosil|sulphonamide|penicillin|CT scanner|MRI scanner|endoscopes?|keyhole surgery|CyberKnife|immunotherapy|human genome|Ypres Salient|Passchendaele|Somme|Arras|Cambrai|trench foot|trench fever|gas gangrene|tetanus|Brodie helmet|chlorine gas|phosgene gas|mustard gas|Small Box Respirator|RAMC|FANY|Field Ambulances?|Regimental Aid Post|RAP|Dressing Stations?|Casualty Clearing Stations?|CCS|Base Hospitals?|Thomas splint|Carrel[–-]Dakin|wound debridement|mobile X-ray vans?|sodium citrate|blood bank|blood depot|tubed pedicle|bad air|yellow bile|black bile|phlegm|communist uprisings?|public panic|rapid strike|German sailors|Roger Bacon|God’s judgment|earthly cures|Tehran|Yalta|Potsdam|Long Telegram|Novikov Telegram|Truman Doctrine|Marshall Plan|Dollar imperialism|Cominform|Comecon|NATO|Berlin Blockade|Berlin Airlift|FRG|GDR|Warsaw Pact|Imre Nagy|Berlin Wall|Checkpoint Charlie|Ich bin ein Berliner|Bay of Pigs|Cuban Missile Crisis|hotline|Limited Test Ban Treaty|Outer Space Treaty|Nuclear Non-Proliferation Treaty|Prague Spring|Dubček|Brezhnev Doctrine|SALT 1|SALT 2|Helsinki Accords|Carter Doctrine|SDI|Star Wars|Perestroika|Glasnost|Sinatra Doctrine|INF Treaty|Solidarity|Boris Yeltsin|Privy Council|William Cecil|Act of Supremacy|Act of Uniformity|Royal Injunctions|Supreme Governor|Via Media|Papal Bull|Northern Earls|Ridolfi Plot|Throckmorton Plot|Babington Plot|Francis Walsingham|Bond of Association|Fotheringhay|Francis Drake|Treaty of Nonsuch|Robert Dudley|Cadiz|Spanish Armada|Gravelines|fireships|Petty schools|grammar schools|The Theatre|Groundlings|Bear-baiting|1572 Vagabonds Act|compulsory poor rate|Golden Hind|Walter Raleigh|Roanoke|Virginia|Balfour Declaration|White Paper|King David Hotel|UN Resolution 181|UNSCOP|Nakba|IDF|Law of Return|Gamal Abdel Nasser|Operation Black Arrow|Aswan High Dam|Suez Crisis|Sèvres Protocol|United Arab Republic|UAR|Cairo Conference|Fatah|Samu|Six-Day War|UN Resolution 242|Golan Heights|West Bank|East Jerusalem|Sinai|PFLP|Dawson's Field|Black September|Munich|Yom Kippur War|Bar-Lev Line|OPEC|Shuttle Diplomacy|Camp David|Treaty of Washington|UN observer status|Peace for Galilee|Sabra and Shatila|First Intifada|Iron Fist|UNLU|Hamas|Gulf War|Madrid Peace Conference|Oslo Accords|Oslo II|Palestinian National Authority|PNA|Tithings?|Hue and Cry|Wergild|Trial by Ordeal|Forest Laws?|Murdrum|Assize of Clarendon|Sanctuary|Benefit of Clergy|Heresy|Treason|Vagabondage|Gunpowder Plot|Matthew Hopkins|Town Watchmen|Thief[\s-]Takers?|Jonathan Wild|Bloody Code|Transportation|Highway Robbery|Black Act|Tolpuddle Martyrs|Bow Street Runners|Metropolitan Police|Robert Peel|CID|John Howard|Elizabeth Fry|Pentonville|Separate System|Silent System|Conscientious Objectors?|Derek Bentley|Borstals?|Neighbourhood Watch|Alec Jeffreys|DNA profiling|Peabody Estate|Artisans[’'] Dwellings Act|H Division|Charles Warren|Whitechapel Vigilance Committee|MEPO 3)\b/gi;

const YEAR_RE = /\b(1[0-9]{3}|20[0-9]{2}(?:[–-][0-9]{2,4})?)\b/g;
const NUM_METRIC_RE =
  /(?:£\d[\d,.]*(?:\s*(?:billion|million|thousand))?|\b\d[\d,.]*\s*(?:%|per cent|percent|billion|million|thousand|gold marks?|marks?|men|days?|weeks?|hours?|years?|synagogues?|seats?|doses?|casualties|houses?|soldiers?|miles?|yards?|deaths?)\b)/gi;

const PROPER_NOUN_RE =
  /\b(?:[A-Z][a-zäöüßéè]+(?:\s+(?:of|the|and|von|van|der|de|on|in))?\s+[A-Z][a-zäöüßéè]+(?:\s+[A-Z][a-zäöüßéè]+)?)\b/g;

function normalizeSpaces(s) {
  return String(s || '').replace(/\s+/g, ' ').trim();
}

function normPlain(s) {
  return normalizeSpaces(s)
    .toLowerCase()
    .replace(/[‘’'`"“”]/g, '')
    .replace(/[—–\-/,:;()[\]?!.]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function wordCount(s) {
  return normalizeSpaces(s).split(/\s+/).filter(Boolean).length;
}

/**
 * Returns ruled-line count (1 or 2) based on answer length or `tier === 'schema'`.
 * Never returns difficulty pip glyphs.
 */
export function getQuizLineCount(item, answerText) {
  const len = String(answerText ?? item?.answer ?? item?.a ?? '').trim().length;
  if (item?.tier === 'schema' || len >= 36) return 2;
  return 1;
}

/**
 * Backward-compatible alias for older KDP book modules not yet migrated off
 * the 3-arg builder signature. Always emits `pips: ''` (zero triangles).
 */
export function getQuizPip(item, answerText) {
  return { pips: '', level: getQuizLineCount(item, answerText) };
}

function mergeRanges(ranges) {
  if (!ranges.length) return [];
  const sorted = [...ranges].sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start));
  const out = [];
  for (const r of sorted) {
    if (r.start < 0 || r.end <= r.start) continue;
    const prev = out[out.length - 1];
    if (!prev || r.start > prev.end) {
      out.push({ start: r.start, end: r.end });
    } else if (r.end > prev.end && (prev.end - prev.start) < (r.end - r.start) && r.start === prev.start) {
      prev.end = r.end;
    }
  }
  return out;
}

function findKeywordRanges(raw, keywords) {
  const ranges = [];
  const lower = raw.toLowerCase();
  const sortedKw = [...new Set(keywords.map((k) => normalizeSpaces(k)).filter(Boolean))]
    .sort((a, b) => b.length - a.length);
  for (const kw of sortedKw) {
    const kl = kw.toLowerCase();
    let idx = lower.indexOf(kl);
    while (idx !== -1) {
      const end = idx + kw.length;
      const overlaps = ranges.some((r) => idx < r.end && end > r.start);
      if (!overlaps) {
        ranges.push({ start: idx, end });
        break;
      }
      idx = lower.indexOf(kl, idx + 1);
    }
  }
  return mergeRanges(ranges);
}

function autoKeywordRanges(raw) {
  const trimmed = normalizeSpaces(raw);
  const wc = wordCount(trimmed);
  if (!trimmed) return [];

  // Very short direct factual answers: bold the core answer phrase (stripping leading article)
  if (wc <= 4) {
    const artM = trimmed.match(/^(?:The|A|An)\s+/);
    const start = artM ? artM[0].length : 0;
    const end = trimmed.replace(/[.,;!?]+$/, '').length;
    return [{ start, end: Math.max(start + 1, end) }];
  }

  const candidates = [];
  const pushMatches = (re, priority) => {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(trimmed)) !== null) {
      const txt = m[0].trim();
      if (!txt || txt.length < 2) continue;
      // Avoid standalone generic starting words captured as proper noun
      if (priority === 3 && /^(?:The|A|An|In|On|By|For|To|From|With|After|Before|During|Only|Most|Both|Some|Many)\b/.test(txt) && wordCount(txt) === 2) {
        const stripped = txt.replace(/^(?:The|A|An|In|On|By|For|To|From|With|After|Before|During|Only|Most|Both|Some|Many)\s+/, '');
        const off = m.index + (txt.length - stripped.length);
        if (stripped.length >= 4 && /^[A-Z]/.test(stripped)) {
          candidates.push({ start: off, end: off + stripped.length, priority, len: stripped.length });
        }
        continue;
      }
      candidates.push({ start: m.index, end: m.index + txt.length, priority, len: txt.length });
    }
  };

  pushMatches(YEAR_RE, 1);
  pushMatches(NUM_METRIC_RE, 1);
  pushMatches(KNOWN_KEY_TERMS_RE, 2);
  pushMatches(PROPER_NOUN_RE, 3);

  candidates.sort((a, b) => a.priority - b.priority || b.len - a.len || a.start - b.start);

  const chosen = [];
  let boldChars = 0;
  const maxChars = wc >= 8 ? Math.floor(trimmed.length * 0.52) : trimmed.length;
  for (const c of candidates) {
    if (chosen.length >= 3) break;
    if (chosen.some((x) => c.start < x.end && c.end > x.start)) continue;
    if (chosen.length >= 1 && boldChars + c.len > maxChars) continue;
    chosen.push(c);
    boldChars += c.len;
  }

  // Fallback for lowercase causal explanations: pick 2 crisp 2-word (or 1-word) content spans
  if (chosen.length === 0 || (wc >= 7 && chosen.length === 1 && boldChars < 10)) {
    const words = [];
    const wRe = /[A-Za-z0-9£%’'-]+/g;
    let wm;
    while ((wm = wRe.exec(trimmed)) !== null) {
      const bare = wm[0].toLowerCase().replace(/[’'-]/g, '');
      words.push({
        text: wm[0],
        bare,
        start: wm.index,
        end: wm.index + wm[0].length,
        isContent: bare.length >= 4 && !KEYWORD_STOP.has(bare),
      });
    }

    const phraseSpans = [];
    for (let i = 0; i < words.length; i++) {
      if (!words[i].isContent) continue;
      if (i + 1 < words.length && words[i + 1].isContent) {
        const start = words[i].start;
        const end = words[i + 1].end;
        const len = end - start;
        const score = words[i].bare.length + words[i + 1].bare.length + 6;
        phraseSpans.push({ start, end, len, score });
      } else {
        phraseSpans.push({ start: words[i].start, end: words[i].end, len: words[i].end - words[i].start, score: words[i].bare.length });
      }
    }

    // Spread picked spans across the sentence (first half & second half)
    phraseSpans.sort((a, b) => b.score - a.score || a.start - b.start);
    const targetCount = wc >= 9 ? 2 : 1;
    for (const p of phraseSpans) {
      if (chosen.length >= targetCount + (chosen.length === 1 && boldChars > 0 ? 1 : 0)) break;
      if (chosen.length >= 3) break;
      if (chosen.some((x) => p.start < x.end && p.end > x.start)) continue;
      // Prefer spacing spans apart
      if (chosen.some((x) => Math.abs(p.start - x.start) < 12) && phraseSpans.length > 3) continue;
      if (chosen.length >= 1 && boldChars + p.len > maxChars) continue;
      chosen.push(p);
      boldChars += p.len;
    }

    // Ultimate fallback if sentence had no separated spans
    if (chosen.length === 0 && phraseSpans.length > 0) {
      chosen.push(phraseSpans[0]);
    } else if (chosen.length === 0 && words.length > 0) {
      chosen.push({ start: words[0].start, end: words[Math.min(1, words.length - 1)].end });
    }
  }

  return mergeRanges(chosen);
}

/**
 * Formats an Answer Key string with escaped text and 1–3 crisp bolded
 * mark-bearing phrases (<b>...</b> for paperback, <strong>...</strong> for EPUB).
 */
export function formatKdpQuizAnswerHtml(rawAnswer, keywords = null, { tag = 'b', escapeFn } = {}) {
  const esc = escapeFn || ((s) => String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;'));
  const raw = normalizeSpaces(rawAnswer);
  if (!raw) return '';

  let ranges = Array.isArray(keywords) && keywords.length > 0
    ? findKeywordRanges(raw, keywords)
    : [];
  if (!ranges.length) {
    ranges = autoKeywordRanges(raw);
  }
  if (!ranges.length) {
    return `<${tag}>${esc(raw)}</${tag}>`;
  }

  let out = '';
  let cursor = 0;
  for (const r of ranges) {
    if (r.start > cursor) out += esc(raw.slice(cursor, r.start));
    out += `<${tag}>${esc(raw.slice(r.start, r.end))}</${tag}>`;
    cursor = r.end;
  }
  if (cursor < raw.length) out += esc(raw.slice(cursor));
  return out;
}

function hasAnswerInStemGiveaway(candQ, candA, existingList) {
  const cqn = ` ${normPlain(candQ)} `;
  const can = normPlain(candA).replace(/^(the|a|an|in|on|by|of|to)\s+/i, '').trim();
  const canWords = can.split(' ').filter(Boolean);

  for (const ex of existingList) {
    const eqn = ` ${normPlain(ex.q)} `;
    const ean = normPlain(ex.a).replace(/^(the|a|an|in|on|by|of|to)\s+/i, '').trim();
    const eanWords = ean.split(' ').filter(Boolean);

    // If candidate's short factual answer (<=4 words, >=6 chars) appears verbatim inside an existing stem
    if (canWords.length >= 1 && canWords.length <= 4 && can.length >= 6 && !/^\d{4}$/.test(can)) {
      if (eqn.includes(` ${can} `)) return true;
    }
    // If an existing short factual answer appears verbatim inside candidate's stem
    if (eanWords.length >= 1 && eanWords.length <= 4 && ean.length >= 6 && !/^\d{4}$/.test(ean)) {
      if (cqn.includes(` ${ean} `)) return true;
    }
    // Exact identical 4-digit month+year or bare year duplicate ("October 1929", "1924", "1935")
    if (can.length >= 4 && can === ean) return true;
    // Both answers are exact same short phrase when normalized
    if (canWords.length >= 2 && can === ean) return true;
  }
  return false;
}

function hasSemanticStemOverlap(candQ, existingList) {
  const STOP_MINI = new Set([
    'the','a','an','and','or','of','in','on','to','for','with','by','from','at','as','into','was','were','is','are',
    'did','do','does','that','this','what','who','when','where','why','how','which','name','give','state','german',
    'british','english','nazi','weimar','medieval','modern','century','people','year','years','party','government',
  ]);
  const toks = (s) => new Set(normPlain(s).split(' ').filter((w) => w.length >= 4 && !STOP_MINI.has(w)));
  const ct = toks(candQ);
  if (ct.size < 3) return false;
  for (const ex of existingList) {
    const et = toks(ex.q);
    if (et.size < 3) continue;
    let shared = 0;
    for (const w of ct) if (et.has(w)) shared++;
    const union = ct.size + et.size - shared;
    if (union > 0 && shared / union >= 0.5) return true;
    if (shared >= 4 && shared / Math.min(ct.size, et.size) >= 0.72) return true;
  }
  return false;
}

/**
 * Curated whole-book 120-Q selector for KDP Paperbacks & Kindle EPUBs.
 */
export function selectCuratedKdpQuizSections({
  unitData,
  specs,
  selectLessonRetrievalQuestions,
  hasRetrievalCollision,
  priorityByLesson = {},
  extraItemsByLesson = {},
  itemPolishes = {},
  excludePatterns = [],
  transformQuestion = null,
  transformAnswer = null,
  banRe = BASE_BAD_RE,
}) {
  const byLesson = new Map((unitData.lessons || []).map((l) => [l.id, l]));
  const usedExactQ = new Set();
  const globalPicked = []; // { q, a, lessonId }
  const usedPriorityIdx = new Map(); // lessonId -> Set<idx>
  const usedExtraIdx = new Map(); // lessonId -> Set<idx>

  const combinedExclude = (q, a) => excludePatterns.some((re) => re.test(`${q} || ${a}`));

  const runTransforms = (qRaw, aRaw) => {
    const q1 = normalizeSpaces(qRaw);
    const a1 = normalizeSpaces(aRaw);
    return {
      q: transformQuestion ? normalizeSpaces(transformQuestion(q1)) : q1,
      a: transformAnswer ? normalizeSpaces(transformAnswer(a1)) : a1,
    };
  };

  const applyPolish = (item) => {
    const tr = runTransforms(item.q, item.a);
    const keyOrig = normalizeSpaces(item.q).toLowerCase();
    const keyTr = tr.q.toLowerCase();
    const polish = itemPolishes[keyOrig] || itemPolishes[keyTr];
    if (!polish) return { ...item, q: tr.q, a: tr.a };
    return {
      ...item,
      q: polish.q || tr.q,
      a: polish.a || tr.a,
      keywords: polish.keywords || item.keywords || null,
      tier: polish.tier || item.tier,
    };
  };

  const canAccept = (cand, { relaxed = false, allowSemanticOverlap = false } = {}) => {
    const q = normalizeSpaces(cand.q);
    const a = normalizeSpaces(cand.a);
    if (!q || !a) return false;
    if (usedExactQ.has(q.toLowerCase())) return false;
    if (banRe.test(q) || banRe.test(a) || BASE_BAD_RE.test(q)) return false;
    if (combinedExclude(q, a)) return false;
    if (!relaxed) {
      const collides = globalPicked.some((ex) =>
        hasRetrievalCollision({ question: q, answer: a }, { question: ex.q, answer: ex.a }),
      );
      if (collides) return false;
      if (hasAnswerInStemGiveaway(q, a, globalPicked)) return false;
      if (!allowSemanticOverlap && hasSemanticStemOverlap(q, globalPicked)) return false;
    } else {
      // Even in relaxed fallback, still ban exact duplicate answers or orphan stems
      const normA = normPlain(a);
      if (globalPicked.some((ex) => normPlain(ex.a) === normA && normA.length >= 6)) return false;
    }
    return true;
  };

  const commitItem = (lessonId, ktTag, rawItem) => {
    const polished = applyPolish({
      q: normalizeSpaces(rawItem.question || rawItem.q),
      a: normalizeSpaces(rawItem.answer || rawItem.a),
      keywords: rawItem.keywords || null,
      tier: rawItem.tier || rawItem.cognitive_tier || undefined,
    });
    usedExactQ.add(normalizeSpaces(rawItem.question || rawItem.q).toLowerCase());
    usedExactQ.add(polished.q.toLowerCase());
    const level = getQuizLineCount(polished, polished.a);
    const rec = {
      lessonId,
      ktTag,
      q: polished.q,
      a: polished.a,
      keywords: polished.keywords,
      pips: '',
      level,
    };
    globalPicked.push({ q: rec.q, a: rec.a, lessonId });
    return rec;
  };

  const pickFromLesson = (lessonId, k, ktTag, sectionKey) => {
    const lesson = byLesson.get(lessonId);
    if (!lesson) throw new Error(`Missing lesson "${lessonId}" in unit "${unitData.id || unitData.title}"`);
    const picked = [];

    // 1. Inject KDP-only extra items scoped to this lesson (and sectionKey if specified)
    const extras = extraItemsByLesson[lessonId] || [];
    if (!usedExtraIdx.has(lessonId)) usedExtraIdx.set(lessonId, new Set());
    const usedEx = usedExtraIdx.get(lessonId);
    for (let i = 0; i < extras.length && picked.length < k; i++) {
      if (usedEx.has(i)) continue;
      const ex = extras[i];
      if (ex.sectionKey && ex.sectionKey !== sectionKey) continue;
      if (canAccept({ q: ex.q, a: ex.a }, { relaxed: true })) {
        usedEx.add(i);
        picked.push(commitItem(lessonId, ktTag, ex));
      }
    }

    // Build clean raw pool for this lesson (applying optional transforms & polishes before collision checks)
    const rawPool = (lesson.quiz || []).map((x) => {
      const baseQ = normalizeSpaces(x.question || x.q);
      const baseA = normalizeSpaces(x.answer || x.a);
      const tr = runTransforms(baseQ, baseA);
      const pol = itemPolishes[baseQ.toLowerCase()] || itemPolishes[tr.q.toLowerCase()];
      return {
        ...x,
        rawQ: baseQ,
        question: pol?.q || tr.q,
        answer: pol?.a || tr.a,
        keywords: pol?.keywords || x.keywords || null,
        tier: pol?.tier || x.tier || x.cognitive_tier || undefined,
      };
    }).filter((x) => x.question && x.answer && !banRe.test(x.question) && !banRe.test(x.answer) && !BASE_BAD_RE.test(x.question) && !combinedExclude(x.question, x.answer));

    // 2. Guaranteed spec-entity priority rules (for primary KT sections; MIXED inherits only unused ones)
    const rules = priorityByLesson[lessonId] || [];
    if (!usedPriorityIdx.has(lessonId)) usedPriorityIdx.set(lessonId, new Set());
    const usedPr = usedPriorityIdx.get(lessonId);
    if (sectionKey !== 'synoptic') {
      for (let i = 0; i < rules.length && picked.length < k; i++) {
        if (usedPr.has(i)) continue;
        const rule = rules[i];
        const re = rule instanceof RegExp ? rule : rule.re;
        const mustMatchA = !(rule instanceof RegExp) && rule.matchAnswerOnly;
        const candidates = rawPool.filter((x) => {
          const hay = mustMatchA ? x.answer : `${x.question} ${x.answer}`;
          return re.test(hay);
        });
        const best = candidates.find((c) => canAccept({ q: c.question, a: c.answer }))
          || candidates.find((c) => canAccept({ q: c.question, a: c.answer }, { allowSemanticOverlap: true }))
          || candidates.find((c) => !usedExactQ.has(c.question.toLowerCase()) && !hasAnswerInStemGiveaway(c.question, c.answer, globalPicked));
        if (best) {
          usedPr.add(i);
          picked.push(commitItem(lessonId, ktTag, best));
        }
      }
    }

    // 3. Fill remaining slots with stratified, globally non-colliding questions
    if (picked.length < k) {
      const remaining = k - picked.length;
      const cleanPool = rawPool.filter((c) => canAccept({ q: c.question, a: c.answer }));
      if (cleanPool.length > 0) {
        const chosen = selectLessonRetrievalQuestions(cleanPool, Math.min(remaining, cleanPool.length), {
          orderByCognitiveRamp: sectionKey !== 'synoptic',
        });
        for (const item of chosen) {
          if (picked.length >= k) break;
          if (canAccept({ q: item.question, a: item.answer })) {
            picked.push(commitItem(lessonId, ktTag, item));
          }
        }
      }
    }

    // 3b. Intermediate fallback: still strictly zero hasRetrievalCollision & zero giveaways
    if (picked.length < k) {
      const remPool = rawPool.filter((c) => canAccept({ q: c.question, a: c.answer }, { allowSemanticOverlap: true }));
      for (const item of remPool) {
        if (picked.length >= k) break;
        if (canAccept({ q: item.question, a: item.answer }, { allowSemanticOverlap: true })) {
          picked.push(commitItem(lessonId, ktTag, item));
        }
      }
    }

    // 4. Careful fallback if strict cross-section rules filtered the pool down too tightly
    if (picked.length < k) {
      for (const item of rawPool) {
        if (picked.length >= k) break;
        if (canAccept({ q: item.question, a: item.answer }, { relaxed: true })) {
          picked.push(commitItem(lessonId, ktTag, item));
        }
      }
    }

    if (picked.length < k) {
      throw new Error(`Lesson "${lessonId}" supplied only ${picked.length}/${k} curated clean quiz questions`);
    }
    return picked;
  };

  let nextNum = 1;
  return specs.map((sec, sIdx) => {
    const questions = sec.entries.flatMap(([id, count, tagOverride]) =>
      pickFromLesson(id, count, tagOverride || sec.badge.replace(/\s+/g, ''), sec.key),
    );
    const numbered = questions.map((item) => ({ ...item, num: nextNum++ }));
    return {
      ...sec,
      sectionIndex: sIdx,
      questions: numbered,
      startNum: numbered[0].num,
      endNum: numbered[numbered.length - 1].num,
    };
  });
}

// =========================================================================
// EDEXCEL 1HI0/11 MEDICINE THROUGH TIME — CURATION & SPEC CHECKLIST
// =========================================================================

export const MEDICINE_QUIZ_CURATION = {
  excludePatterns: [
    /\bMelcombe Regis\b/i,
    /\bDr Charlton Bastian\b/i,
    /^By what common name was malaria known\b/i,
    /\bhow quickly did citrated blood deteriorate\b/i,
    /\blive plucked hens or warm dried toads\b/i,
    /\bhow many dedicated stretcher bearers\b/i,
    /\bhealthy eight-year-old boy vaccinated by Edward Jenner\b/i,
    /\bBy roughly what percentage did the Brodie helmet reduce\b/i,
  ],
  extraItemsByLesson: {
    lesson_1_2: [
      {
        sectionKey: 'kt1',
        q: 'Which ancient Greek physician originated the Theory of the Four Humours and clinical observation?',
        a: 'Hippocrates',
        keywords: ['Hippocrates'],
        tier: 'anchor',
      },
    ],
    lesson_2_5: [
      {
        sectionKey: 'kt2',
        q: 'What happened to most English monastic hospitals after Henry VIII closed monasteries in 1536?',
        a: 'Most closed, leaving secular charity hospitals and home care',
        keywords: ['Most closed', 'secular charity hospitals', 'home care'],
        tier: 'schema',
      },
    ],
    lesson_4_5: [
      {
        sectionKey: 'kt4',
        q: 'Which post-war NHS prevention policy wiped out killer childhood diseases like diphtheria and polio?',
        a: 'Free NHS mass childhood vaccination campaigns',
        keywords: ['NHS', 'mass childhood vaccination'],
        tier: 'anchor',
      },
    ],
    lesson_5_4: [
      {
        sectionKey: 'synoptic',
        q: 'Name two primary archive sources historians use to research Western Front medical treatment.',
        a: 'RAMC hospital records, army statistics, diaries, or medical articles',
        keywords: ['RAMC hospital records', 'army statistics', 'diaries'],
        tier: 'schema',
      },
    ],
  },
  priorityByLesson: {
    lesson_1_2: [
      /Claudius Galen/i,
      /Theory of the Four Humours/i,
      /miasma theory.*epidemic/i,
    ],
    lesson_1_4: [
      /guild barber-surgeons perform/i,
      /guild apothecaries.*first port|apothecary shops/i,
      /monastic hospitals offer warmth/i,
      /mothers and wise women/i,
    ],
    lesson_1_5: [
      /Black Death|1348/i,
      /bubo|pneumonic|lung infection/i,
      /bargaining power|1349/i,
      /prevent|flagellant|pray/i,
    ],
    lesson_2_2: [
      /Sydenham urge/i,
      /Sydenham discover/i,
      /cool therapy/i,
    ],
    lesson_2_5: [
      /1665 Great Plague.*continuity/i,
      /forty days|nail infected London houses|red cross/i,
      /200,000 dogs and cats/i,
    ],
    lesson_3_1: [
      /Louis Pasteur.*Germ Theory.*1861|year did French chemist Louis Pasteur/i,
      /swan-neck flasks/i,
      /Robert Koch/i,
      /solid agar jelly|methyl violet|isolating waterborne germs in 1883/i,
    ],
    lesson_3_2: [
      /James Phipps/i,
      /inoculators feared/i,
      /safer and cheaper|outlaw older inoculation/i,
      /free infant jabs|1840/i,
    ],
    lesson_3_3: [
      /Scutari.*1854|crimean army hospital/i,
      /Notes on Nursing/i,
      /St Thomas/i,
      /blood-stiff coats/i,
      /Victorian brick hospital design/i,
    ],
    lesson_3_4: [
      /James Young Simpson|chloroform/i,
      /mortality in Glasgow within three years/i,
      /aseptic surgery.*differ|steam sterilisers/i,
      /post-operative hospital mortality upward/i,
    ],
    lesson_3_5: [
      /Broad Street water pump|spot map/i,
      /1875 Public Health Act.*legal duty|1848 health law fail/i,
      /Bazalgette/i,
      /Disraeli/i,
      /1858.*sewers|Great Stink/i,
    ],
    lesson_4_1: [
      /Haemophilia/i,
      /Rosalind Franklin/i,
      /Watson and Crick prove DNA/i,
      /X-ray beams solve/i,
    ],
    lesson_4_2: [
      /everyday lifestyle factors/i,
      /simple blood tests|diabetes.*anaemia/i,
      /Fibre-optic endoscopes/i,
      /MRI scanners/i,
    ],
    lesson_4_3: [
      /magic bullet.*designed|Paul Ehrlich/i,
      /Salvarsan 606/i,
      /Aneurin Bevan/i,
      /5 July 1948|free at the point of use/i,
    ],
    lesson_4_4: [
      /Alexander Fleming accidentally discover/i,
      /Howard Florey and Ernst Chain/i,
      /mouse trial|Eight mice/i,
      /2\.3 million doses/i,
    ],
    lesson_4_5: [
      /Cigarette smoking|Britain's deadliest cancer/i,
      /CT scans spot tiny lung/i,
      /2007 smoking ban/i,
    ],
    lesson_5_1: [
      /Ypres Salient/i,
      /three parallel lines/i,
      /Battle of the Somme|57,470/i,
      /underground hospital|Arras.*chalk/i,
    ],
    lesson_5_2: [
      /trench foot/i,
      /body lice/i,
      /whale oil/i,
    ],
    lesson_5_3: [
      /chlorine gas/i,
      /mustard gas|Small Box Respirator/i,
      /Brodie steel helmet/i,
      /manured.*soil|tetanus and gas gangrene/i,
    ],
    lesson_5_4: [
      /mobile RAMC medical units|Field Ambulances/i,
      /Casualty Clearing Stations.*vital surgical hubs/i,
      /Base Hospitals.*Boulogne/i,
    ],
    lesson_5_5: [
      /Thomas splint.*20% up to 82%|Robert Jones.*Thomas splint/i,
      /mobile X-ray vans/i,
      /Carrel and English biochemist Henry Dakin|wound debridement/i,
    ],
    lesson_5_6: [
      /Captain Oswald Robertson/i,
      /citrate and sugar|up to four weeks/i,
      /pioneering skin-grafting technique.*Harold Gillies|Harold Gillies/i,
      /discovering blood groups in 1901/i,
    ],
  },
  itemPolishes: {
    'what everyday practical procedures did medieval guild barber-surgeons perform in towns?': {
      a: 'Pulling teeth, lancing boils, stitching wounds, and opening veins',
      keywords: ['Pulling teeth', 'lancing boils', 'opening veins'],
    },
    'what were the four essential bodily fluids in the classical theory of the four humours?': {
      a: 'Blood, phlegm, yellow bile, and black bile',
      keywords: ['Blood', 'phlegm', 'yellow bile', 'black bile'],
    },
    'what did the classical and medieval miasma theory blame for widespread epidemic outbreaks?': {
      a: 'Poisonous bad air rising from decaying organic waste',
      keywords: ['bad air', 'decaying organic waste'],
    },
    'where did body lice multiply on frontline soldiers, and how did they transmit trench fever?': {
      q: 'How did body lice living in uniform seams transmit trench fever to frontline soldiers?',
      a: 'Scratching infected lice droppings into broken skin spread bacteria',
      keywords: ['lice droppings', 'broken skin', 'bacteria'],
      tier: 'schema',
    },
    'how did measuring heart output mathematically disprove the classical organ model of fresh blood?': {
      a: 'Pumping thrice body weight hourly proved continuous blood circulation',
      keywords: ['thrice body weight', 'continuous blood circulation'],
    },
    'how did isolating waterborne germs in 1883 resolve the long debate over atmospheric miasma?': {
      a: 'Stained microscope photos of water germs disproved bad-air theory',
      keywords: ['Stained microscope photos', 'water germs', 'disproved'],
    },
    'why did parliament grant public funds and outlaw older inoculation methods despite early royal society doubts?': {
      a: 'Cowpox vaccination proved safer and stopped variolation spreading smallpox',
      keywords: ['Cowpox vaccination', 'safer', 'variolation'],
    },
    'why did deadly fevers and infections spread so quickly inside early victorian hospital wards?': {
      a: 'Doctors wore blood-stiff coats from autopsies without washing hands',
      keywords: ['blood-stiff coats', 'without washing hands'],
    },
    "why did parliament's permissive 1848 health law fail while its 1875 law compelled nationwide drainage?": {
      a: '1848 rules were optional; 1875 made sewers a legal duty',
      keywords: ['1848', 'optional', '1875', 'legal duty'],
    },
    'why did parliament rush through £3 million for london sewers in 1858 despite resisting medical proof earlier?': {
      a: 'Summer sewage stench filled Parliament, forcing emergency sewer funding',
      keywords: ['sewage stench', 'Parliament', 'sewer funding'],
    },
    'why did twentieth-century hospitals add computerised 3d scanners alongside traditional flat x-ray plates?': {
      a: 'Flat X-rays hid soft organs; CT built clear 3D slices',
      keywords: ['soft organs', 'CT', '3D slices'],
    },
    'why did narrow zig-zag links between parallel trenches create severe evacuation bottlenecks during heavy shelling?': {
      a: 'Incoming troops choked muddy ditches, blocking outgoing stretchers',
      keywords: ['Incoming troops', 'blocking outgoing stretchers'],
    },
    'how did strict battalion foot routines cut cold-weather gangrene rates dramatically by 1917?': {
      a: 'Whale oil, dry socks, and buddy checks kept blood flowing',
      keywords: ['Whale oil', 'dry socks', 'buddy checks'],
    },
    'why could frontline medical posts within 200 yards of fighting trenches not perform internal surgery?': {
      a: 'Aid posts lacked lights and sterile rooms, stopping bleeding first',
      keywords: ['lacked lights', 'sterile rooms', 'stopping bleeding'],
    },
    'how did rear transport and forward medical posts work together to prevent deadly wound shock?': {
      a: 'Motor ambulances carried anti-tetanus patients swiftly to clearing stations',
      keywords: ['Motor ambulances', 'anti-tetanus', 'clearing stations'],
    },
  },
};

export const WEIMAR_QUIZ_CURATION = {
  excludePatterns: [
    /^translate those three words into english/i,
    /\bcabinet of barons\b.*\bhindenburg appoint/i,
    /\bwhy did female employment rise to 14\.6 million by 1939\b/i,
  ],
  extraItemsByLesson: {
    lesson_1_3: [
      {
        sectionKey: 'synoptic',
        q: 'What 1929 agreement cut Germany’s reparations bill from £6.6 billion to £2 billion?',
        a: 'The Young Plan',
        keywords: ['Young Plan'],
        tier: 'anchor',
      },
    ],
  },
  priorityByLesson: {
    lesson_1_1: [
      /Kiel/i,
      /Friedrich Ebert/i,
      /escape public blame/i,
      /Proportional Representation.*Article 48|combine to undermine Weimar democracy/i,
      /Proportional Representation$/i,
      /General Groener/i,
    ],
    lesson_1_2: [
      /Treaty of Versailles.*100,000|Article 231/i,
      /Diktat/i,
      /Spartacist League/i,
      /Kapp Putsch.*General Strike|March 1920/i,
      /Ruhr crisis escalate into hyperinflation/i,
      /French and Belgian troops invade the Ruhr/i,
    ],
    lesson_1_3: [
      /Gustav Stresemann/i,
      /Rentenmark/i,
      /League of Nations/i,
      /Kellogg/i,
      /Locarno Pact/i,
      /Young Plan/i,
    ],
    lesson_1_4: [
      /Unemployment Insurance Act/i,
      /New Woman/i,
      /Bauhaus/i,
      /Otto Dix|George Grosz/i,
      /liberated city culture alienate/i,
    ],
    lesson_2_1: [
      /Anton Drexler/i,
      /25-Point Programme.*February 1920|write the 25-Point Programme/i,
      /force Drexler out/i,
      /Sturmabteilung serve/i,
      /German Workers' Party.*555|army intelligence agent/i,
    ],
    lesson_2_2: [
      /November 1923.*Munich Putsch|Munich Putsch take place/i,
      /Mein Kampf/i,
      /Lebensraum/i,
      /Bamberg Conference.*1926|year was the Bamberg Conference/i,
      /Führerprinzip/i,
      /2\.6% of the vote in May 1928/i,
    ],
    lesson_2_3: [
      /Wall Street Crash occur/i,
      /6 million/i,
      /KPD Communist surge indirectly drive/i,
      /'Work and Bread'/i,
      /Joseph Goebbels.*1930.*propaganda|aircraft/i,
    ],
    lesson_2_4: [
      /Brüning/i,
      /Kurt von Schleicher/i,
      /July 1932.*230 seats|November 1932 Reichstag election/i,
      /Cabinet of Barons/i,
      /Hindenburg finally appoint Hitler Chancellor in January 1933/i,
    ],
    lesson_3_1: [
      /Reichstag Fire.*strengthen Nazi control|parliament fire pave/i,
      /Enabling Act.*four years|Enabling Act$/i,
      /ban all Trade Unions/i,
      /Ernst Röhm.*June 1934|Night of the Long Knives/i,
      /Führer|military oath altered/i,
    ],
    lesson_3_2: [
      /Dachau/i,
      /Confessional Church.*Martin Niemöller|Martin Niemöller/i,
      /30,000 secret state police|Gestapo/i,
      /People's Court/i,
      /Concordat/i,
      /Reich Church/i,
    ],
    lesson_3_3: [
      /Joseph Goebbels.*1933/i,
      /Volksempfänger/i,
      /Nuremberg.*rallies|Cathedral of Light/i,
      /Berlin.*Olympic Games.*1936|host the Olympic Games/i,
      /Reich Chamber of Culture/i,
    ],
    lesson_3_4: [
      /outward conformity/i,
      /Edelweiss Pirates/i,
      /Swing Youth/i,
      /Block Wardens/i,
      /pre-war political and church opposition leave/i,
    ],
    lesson_4_1: [
      /Kinder, Küche, Kirche/i,
      /Law for the Encouragement of Marriage/i,
      /Mother's Cross|Gold Cross of Honour/i,
      /Hereditary Health Law/i,
      /14\.6 million/i,
    ],
    lesson_4_2: [
      /Law for the Hitler Youth/i,
      /League of German Maidens|BDM/i,
      /Rassenkunde/i,
      /Teachers' League|NSLB/i,
      /classrooms and textbooks/i,
    ],
    lesson_4_3: [
      /RAD.*18–25|National Labour Service/i,
      /Autobahn/i,
      /Invisible Unemployment|under 300,000/i,
      /Robert Ley/i,
      /Volkswagen savings/i,
    ],
    lesson_4_4: [
      /Slavs, Roma, gay men, and disabled people/i,
      /April 1933.*boycott/i,
      /Nuremberg Laws/i,
      /Kristallnacht \(The Night of Broken Glass\)/i,
      /1 billion mark fine|30,000/i,
    ],
  },
  itemPolishes: {
    "what german geopolitical term in mein kampf described hitler's goal of conquering 'living space' in eastern europe and russia?": {
      q: "What German term described Hitler's goal of conquering 'living space' in Eastern Europe and Russia?",
      keywords: ['Lebensraum'],
    },
    'by 1932, how many germans were unemployed?': {
      a: '6 million Germans (nearly one-third of workers)',
      keywords: ['6 million Germans'],
    },
    'what working-class youth opposition movement wore edelweiss badges and beat up hitler youth patrols?': {
      q: 'What working-class youth opposition group wore edelweiss badges and fought regime patrols?',
      keywords: ['Edelweiss Pirates'],
    },
    'why did pre-war political and church opposition leave hitler’s dictatorship largely unshaken by 1939?': {
      a: 'Secret police crushed socialists; churches defended faith without uniting',
      keywords: ['Secret police', 'socialists', 'without uniting'],
    },
    'which major transport infrastructure project employed reich labour service (rad) conscripts to build dual carriageways for military transit?': {
      q: 'Which major dual-carriageway road network employed RAD conscripts for military transit?',
      keywords: ['Autobahn'],
    },
    'how did the nazis transform both german classrooms and textbooks into tools of ideological control?': {
      a: 'Sacked democratic teachers and rewrote textbooks around race and war',
      keywords: ['democratic teachers', 'race and war'],
    },
    'why did nazi persecution target slavs, roma, gay men, and disabled people alongside jewish germans?': {
      a: 'Racial ideology branded them threats to supposed Aryan blood purity',
      keywords: ['Racial ideology', 'Aryan blood purity'],
    },
    'why did hitler murder sa leader ernst röhm and hundreds of rivals in june 1934?': {
      a: 'Army generals threatened a coup unless Hitler curbed Röhm’s 3 million SA',
      keywords: ['Army generals', '3 million SA'],
    },
    'how did the regime keep industrial workers compliant after banning independent unions and freezing wages?': {
      a: 'DAF banned strikes; Strength Through Joy and Beauty of Labour kept compliance',
      keywords: ['DAF', 'Strength Through Joy', 'Beauty of Labour'],
    },
    'how did anti-jewish persecution escalate from the september 1935 decrees to november 1938?': {
      a: 'Nuremberg Laws gave way to Kristallnacht smashing shops and arresting 30,000',
      keywords: ['Nuremberg Laws', 'Kristallnacht', '30,000'],
    },
    'how did the army’s response to the 1920 right-wing putsch differ from the 1919 spartacist revolt?': {
      a: 'Freikorps crushed left-wing workers; soldiers refused firing on right-wing rebels',
      keywords: ['Freikorps', 'refused firing', 'right-wing rebels'],
    },
    'how did the 1929 new york stock crash rapidly paralyse both germany’s economy and democratic parliament?': {
      a: 'Recalled US loans caused mass joblessness, forcing rule by decree',
      keywords: ['Recalled US loans', 'mass joblessness', 'decree'],
    },
    'how did the annual party rallies and berlin’s olympic games serve different propaganda audiences for goebbels?': {
      a: 'Nuremberg rallies rallied Nazis; clean Olympics impressed foreign visitors',
      keywords: ['Nuremberg rallies', 'Olympics', 'foreign visitors'],
    },
    'how did working-class youth rebellion in the rhineland differ from middle-class urban swing clubs?': {
      a: 'Edelweiss Pirates fought patrols; wealthier Swing Youth danced banned jazz',
      keywords: ['Edelweiss Pirates', 'Swing Youth', 'jazz'],
    },
    'how did the 1933 hereditary health law reveal the racial exclusion inside nazi motherhood policy?': {
      a: 'Aryan mother awards sat beside forced sterilisation of disabled citizens',
      keywords: ['Aryan mother', 'forced sterilisation', 'disabled'],
    },
    'how did nazi youth training prepare teenage boys and girls for contrasting adult roles?': {
      a: 'Boys drilled for war; girls trained in childcare and homemaking',
      keywords: ['war', 'childcare', 'homemaking'],
    },
    'how did nazi treatment of christian churches change once hitler’s regime felt secure in power?': {
      a: 'Hitler broke the Concordat and pushed one Protestant Reich Church',
      keywords: ['Concordat', 'Protestant Reich Church'],
    },
    'how did the 1933 enabling act and hindenburg’s august 1934 death complete hitler’s absolute rule?': {
      a: 'Deputies handed lawmaking to Hitler; army oaths bound personal loyalty',
      keywords: ['lawmaking', 'army oaths', 'personal loyalty'],
    },
    'how did the 1923 ruhr crisis escalate into hyperinflation that alienated middle-class germans?': {
      a: 'Printing money for striking workers wiped out middle-class savings overnight',
      keywords: ['Printing money', 'striking workers', 'savings'],
    },
    'how did nazi policy reverse in the late 1930s to encourage women back into the industrial workforce?': {
      a: 'Rearmament under the Four-Year Plan created acute labour shortages',
      keywords: ['Four-Year Plan', 'labour shortages'],
    },
  },
};

// =========================================================================
// WAVE 2: EDEXCEL 1HI0/P4 COLD WAR, 1HI0/B4 ELIZABETH, 1HI0/P5 MIDDLE EAST
// =========================================================================

export const COLD_WAR_QUIZ_CURATION = {
  excludePatterns: [
    /\bOperation Vittles\b/i,
    /\bBrigade 2506\b/i,
    /\bSaur Revolution\b/i,
    /\bOperation Cyclone\b/i,
    /\bEgon Krenz\b/i,
    /\bTadeusz Mazowiecki\b/i,
    /\bOta Šik\b/i,
    /\bLudvík Svoboda\b/i,
    /\bThomas Stafford\b/i,
    /\bČierna nad Tisou\b/i,
  ],
  extraItemsByLesson: {
    lesson_3: [
      {
        sectionKey: 'kt1',
        q: 'What term described the US Cold War policy of stopping Communism spreading to any new countries?',
        a: 'Containment',
        keywords: ['Containment'],
        tier: 'anchor',
      },
    ],
    lesson_6: [
      {
        sectionKey: 'synoptic',
        q: 'Which two post-Cuba treaties banned nuclear weapons in orbit (1967) and halted spread to non-nuclear states (1968)?',
        a: 'The Outer Space Treaty (1967) and Nuclear Non-Proliferation Treaty (1968)',
        keywords: ['Outer Space Treaty', '1967', 'Non-Proliferation Treaty'],
        tier: 'schema',
      },
      {
        sectionKey: 'kt2',
        q: 'How did the United States first discover Soviet nuclear missile sites being built in Cuba in October 1962?',
        a: 'U-2 spy plane photographs',
        keywords: ['U-2 spy plane photographs'],
        tier: 'anchor',
      },
      {
        sectionKey: 'synoptic',
        q: 'What crucial concession did Khrushchev make to end the October 1962 Cuban Missile Crisis?',
        a: 'He dismantled and removed Soviet nuclear missiles from Cuba.',
        keywords: ['dismantled', 'removed Soviet nuclear missiles'],
        tier: 'schema',
      },
    ],
  },
  priorityByLesson: {
    lesson_1: [/Tehran/i, /Yalta/i, /Potsdam/i, /atomic bomb/i],
    lesson_2: [/Long Telegram|Novikov/i, /Truman Doctrine/i, /Dollar imperialism/i, /Marshall Plan/i, /Cominform|Comecon/i],
    lesson_3: [/Berlin Blockade|airlift/i, /\bNATO\b/i, /\bFRG\b|\bGDR\b/i, /Warsaw Pact/i],
    lesson_4: [/Imre Nagy/i, /Hungarian/i],
    lesson_5: [/Vienna.*1961/i, /brain drain/i, /Paris Summit/i, /13 August 1961|Berlin Wall/i, /Ich bin ein Berliner/i, /Checkpoint Charlie/i],
    lesson_6: [/Bay of Pigs/i, /naval tactic did President Kennedy|500-mile naval quarantine/i, /Cuban Missile|Jupiter/i, /hotline/i, /Limited Test Ban Treaty/i],
    lesson_7: [/Prague Spring|Dubček/i],
    lesson_8: [/Brezhnev Doctrine/i],
    lesson_9: [/SALT 1/i, /Helsinki Accords/i, /SALT 2/i],
    lesson_10: [/Carter Doctrine/i, /Evil Empire/i, /Moscow Summer Olympics|boycott/i, /SDI|Strategic Defence/i],
    lesson_11: [/Perestroika|Glasnost/i, /INF Treaty/i],
    lesson_12: [/Sinatra Doctrine/i, /9 November 1989/i, /25 December 1991/i, /Boris Yeltsin/i],
  },
  itemPolishes: {
    'how did sporting boycotts and us military expansion reflect the renewed cold war after 1979?': {
      a: 'Olympic boycotts, harsh rhetoric, and rebel arms deepened Cold War hostility',
      keywords: ['Olympic boycotts', 'rebel arms', 'Cold War hostility'],
    },
    "how did gorbachev's december 1988 united nations announcement alter the survival of eastern european regimes?": {
      a: 'Red Army troops stayed inside barracks, leaving communist rulers exposed to crowds',
      keywords: ['Red Army troops', 'communist rulers', 'exposed'],
    },
    'how did the failed august 1991 moscow coup accelerate the final breakup of the soviet union?': {
      a: 'Power shifted to Boris Yeltsin as republics voted for independence',
      keywords: ['Boris Yeltsin', 'republics', 'independence'],
    },
    'why did economic and diplomatic pressures push both superpowers toward negotiation in the early 1970s?': {
      a: 'Vietnam costs, Soviet grain shortages, and China talks encouraged détente',
      keywords: ['Vietnam costs', 'grain shortages', 'détente'],
    },
  },
};

export const EEE_QUIZ_CURATION = {
  banRe:
    /which of the following|which statement|which option|all of the above|none of the above|select the|tick the|source [a-e]\b|this (?:source|poster|photo|photograph|image|cartoon|extract|graph|chart|speech|document|map|portrait|painting|woodcut)|shown above|above extract|in the box|in the passage|as shown|refer to|1601|1599|globe theatre|essex rebellion|how widespread was illiteracy|quietly give way over the silver crucifix|refused to conform to Parker'?s dress code in 1566|fatal flaw undermined Philip II.?s plan to link Medina Sidonia|Nicholas Owen|Scholemaster|hornbook|Isle of Wight|log and line|conformal cylindrical/i,
  transformQuestion: (qt) =>
    qt
      .replace(/as the head of the Church of England/i, 'as Supreme Governor of the Church of England')
      .replace(/by the end of Queen Elizabeth'?s reign/i, 'by the 1580s'),
  transformAnswer: (at) =>
    at
      .replace(/^19-Man Council$/i, 'Around 19 members')
      .replace(/^Twenty-six of Mary I'?s conservative bishops$/i, 'Conservative Catholic bishops appointed by Queen Mary I')
      .replace(/^All Catholic bishops except one \(26 of 27 bishops\)$/i, 'All Marian Catholic bishops except one')
      .replace(/^Prince James VI$/i, 'Prince James (later King James VI of Scotland)'),
  priorityByLesson: {
    lesson_1_1: [/Privy Council/i, /£300,000|debt/i, /Calais|French threat/i, /legitima|marriage/i],
    lesson_1_2: [/Act of Supremacy/i, /Act of Uniformity|Royal Injunctions/i],
    lesson_1_3: [/Puritan/i, /Papal Bull|excommunicat|recusant/i],
    lesson_1_4: [/Mary, Queen of Scots/i, /1568/i],
    lesson_2_1: [/Northern Earls/i, /Ridolfi/i, /Walsingham/i, /Babington/i, /execution|1587/i],
    lesson_2_2: [/privateer|Drake/i, /commercial|rivalry/i],
    lesson_2_3: [/Treaty of Nonsuch/i, /Robert Dudley/i, /Singeing the King of Spain|Cadiz/i],
    lesson_2_4: [/Medina Sidonia|crescent/i, /Eight blazing fireships|fireship/i, /Gravelines/i],
    lesson_3_1: [/Petty schools|grammar school/i, /Hunting and hawking/i, /Bear-baiting|Football/i, /The Theatre/i, /Groundlings/i],
    lesson_3_2: [/1572 Vagabonds Act|compulsory poor rate/i, /enclosure|inflation/i],
    lesson_3_3: [/astrolabe|galleon|quadrant/i, /John Hawkins trade in the 1560s/i, /circumnavigat|Golden Hind/i],
    lesson_3_4: [/Raleigh|Virginia/i, /second Roanoke colony of 1587/i, /Roanoke/i],
  },
};

export const CME_QUIZ_CURATION = {
  transformAnswer: (at) =>
    at
      .replace(/The secret villa plot/i, 'The secret Sèvres Protocol')
      .replace(/^UNLU$/i, 'UNLU (Unified National Leadership of the Uprising)'),
  priorityByLesson: {
    lesson_0: [/Balfour|White Paper|Mandate/i],
    lesson_1: [/King David Hotel/i, /Resolution 181/i],
    lesson_2: [/Israeli Defence Forces|IDF/i, /Law of Return/i, /1948|Bernadotte/i],
    lesson_3: [/Operation Black Arrow|Gaza raid/i, /Suez Canal Company|Aswan/i, /United Arab Republic|UAR/i],
    lesson_4: [/1964.*Cairo|establish the PLO/i, /Fatah/i, /Samu/i],
    lesson_5: [/Six-Day|Operation Focus|June 1967/i, /Tiran|UNEF/i],
    lesson_6: [/Resolution 242/i, /East Jerusalem/i, /Golan Heights/i],
    lesson_7: [/PFLP|Dawson/i, /Black September|King Hussein/i, /Munich/i],
    lesson_8: [/Yom Kippur|1973/i, /OPEC|oil/i],
    lesson_9: [/Shuttle Diplomacy|Kissinger/i, /June 1975.*reopen/i, /Camp David/i, /Treaty of Washington/i],
    lesson_10: [/UN observer status|1974/i, /1982|Lebanon/i],
    lesson_11: [/First Intifada|1987/i, /UNLU/i, /1988.*renounc/i],
    lesson_12: [/Gulf War|Saddam/i, /Madrid Peace Conference/i, /Oslo.*1993|Gaza and Jericho/i, /Palestinian National Authority|Oslo II/i],
  },
  itemPolishes: {
    'what did arafat deliver and accept at the united nations in december 1988?': {
      a: 'Renounced terrorism and recognised Israel’s right to exist',
      keywords: ['Renounced terrorism', 'right to exist'],
    },
  },
};

export const CRIME_QUIZ_CURATION = {
  priorityByLesson: {
    lesson_1_1: [/tithing/i, /hue and cry/i, /wergild/i, /ordeal/i],
    lesson_1_2: [/murdrum/i, /forest law/i, /1066|norman/i],
    lesson_1_3: [/assize of clarendon|henry ii/i],
    lesson_1_4: [/sanctuary/i, /benefit of clergy/i, /1215|innocent/i],
    lesson_2_1: [/heresy|heretic/i, /treason|gunpowder/i, /vagabond|vagrancy/i],
    lesson_2_2: [/town watchmen/i, /thief[- ]?taker/i, /jonathan wild/i],
    lesson_2_3: [/bloody code/i, /transportation/i],
    lesson_2_4: [/matthew hopkins|hopkins/i, /witchcraft|1604|hanged/i],
    lesson_3_1: [/highway/i, /poach|black act/i, /smuggl/i],
    lesson_3_2: [/tolpuddle/i, /1736/i],
    lesson_3_3: [/bow street/i, /robert peel|metropolitan police|1829/i, /\bcid\b|1878/i],
    lesson_3_4: [/elizabeth fry|\bfry\b/i, /john howard|\bhoward\b/i, /pentonville|separate system/i, /silent system|1865/i],
    lesson_4_1: [/hate crime|race relations/i],
    lesson_4_2: [/alec jeffreys|\bdna\b/i, /cyber|e-crime/i, /neighbourhood watch/i],
    lesson_4_3: [/conscientious objector/i],
    lesson_4_4: [/derek bentley|\bbentley\b/i, /1965|abolition/i, /borstal|open prison/i],
    lesson_5_1: [/peabody|rookeries|rookery|artisans/i, /workhouse|charles booth|\bbooth\b/i],
    lesson_5_2: [/lodging house|doss-house/i, /irish|jewish|immigra/i],
    lesson_5_3: [/h division|warren|abberline/i],
    lesson_5_4: [/vigilance committee/i, /double event|mitre square/i, /mepo 3/i],
  },
  excludePatterns: [
    // Prevent cross-section echo on generic "Church courts" / "Home Secretary" / "crimes against authority"
    /which courts handled minor magic leniently in medieval england before tudor statutes/i,
    /under which historical category of crime does modern terrorism/i,
    /what cabinet post did sir robert peel take up in 1822/i,
  ],
  itemPolishes: {
    'why was the night of 30 september 1888 ("the double event") a jurisdictional crisis for london policing?': {
      a: 'Stride died in Met territory; Eddowes died in City Police Mitre Square',
      keywords: ['Met territory', 'City Police', 'Mitre Square'],
    },
    'which british statute barred courts from hanging anyone aged under eighteen?': {
      a: 'The 1933 Children and Young Persons Act (under-18s exempt from hanging)',
      keywords: ['1933', 'Children and Young Persons Act', 'under-18s'],
    },
    'how old were derek bentley and christopher craig on the croydon warehouse roof on 2 november 1952?': {
      a: 'Bentley was nineteen (mental age around ten); Craig was sixteen',
      keywords: ['nineteen', 'sixteen'],
    },
    'why did britain switch convict transportation from north america to australia in may 1787?': {
      a: 'The 1776 American Revolution closed colonies and Thames hulks overflowed',
      keywords: ['1776', 'American Revolution', 'Thames hulks'],
    },
  },
};

// Shared mandatory spec-entity checklists for audit_kdp_exam_authenticity.cjs
export const SPEC_QUIZ_CONCEPTS = {
  crime_punishment: [
    ['Tithings', /tithing/i],
    ['Hue and Cry', /hue and cry/i],
    ['Wergild', /wergild/i],
    ['Trial by Ordeal', /ordeal/i],
    ['Forest Laws', /forest law/i],
    ['Murdrum', /murdrum/i],
    ['Sanctuary', /sanctuary/i],
    ['Benefit of Clergy', /benefit of clergy/i],
    ['Heresy', /heresy|heretic/i],
    ['Treason / Gunpowder Plot', /treason|gunpowder/i],
    ['Vagabondage / Vagrancy', /vagabond|vagrancy|vagrant/i],
    ['Witchcraft / Matthew Hopkins', /witchcraft|hopkins/i],
    ['Town Watchmen', /watchm[ae]n/i],
    ['Thief-Takers', /thief[- ]?taker/i],
    ['Transportation', /transportation|australia/i],
    ['Bloody Code', /bloody code/i],
    ['Highway Robbery', /highway/i],
    ['Poaching / Black Act', /poach|black act/i],
    ['Smuggling', /smuggl/i],
    ['Tolpuddle Martyrs', /tolpuddle/i],
    ['Bow Street Runners', /bow street/i],
    ['Robert Peel / Met Police', /peel|metropolitan police/i],
    ['CID (1878)', /\bcid\b|criminal investigation/i],
    ['John Howard', /\bhoward\b/i],
    ['Elizabeth Fry', /\bfry\b/i],
    ['Pentonville / Separate System', /pentonville|separate system/i],
    ['Silent System / 1865 Act', /silent system|1865/i],
    ['Conscientious Objectors', /conscientious objector/i],
    ['Derek Bentley', /\bbentley\b/i],
    ['1965 Abolition', /1965|abolition/i],
    ['Borstals / Open Prisons', /borstal|open prison|young offender/i],
    ['Neighbourhood Watch', /neighbourhood watch/i],
    ['DNA / Cyber / Hate Crime', /\bdna\b|cctv|cyber|hate crime|race relations/i],
    ['Whitechapel Housing / Peabody / Rookeries', /peabody|rookery|rookeries|lodging house/i],
    ['Workhouse / Charles Booth', /workhouse|casual ward|booth/i],
    ['Migration (Irish / Jewish)', /irish|jewish|immigra|fenian|anarchist/i],
    ['H Division / Charles Warren', /h division|warren/i],
    ['Whitechapel Vigilance Committee', /vigilance committee/i],
    ['Whitechapel Murders / Press / Sources', /ripper|whitechapel murders|double event|mepo 3|coroner/i],
  ],
  edexcel_medicine: [
    ['Hippocrates', /\bhippocrates\b/i],
    ['Galen', /\bgalen\b/i],
    ['Four Humours / Bloodletting', /humours?|bloodletting|purging/i],
    ['Miasma', /\bmiasma\b/i],
    ['Barber-surgeons / Apothecaries', /barber[\s-]surgeon|apothecar/i],
    ['Medieval hospitals / home care', /monastic hospital|wise wom/i],
    ['Black Death 1348–49', /black death|\b1348\b/i],
    ['Printing press / Royal Society', /printing press|royal society/i],
    ['Thomas Sydenham', /\bsydenham\b/i],
    ['Vesalius', /\bvesalius\b/i],
    ['Harvey', /\bharvey\b/i],
    ['Renaissance hospitals continuity', /monastic hospitals.*1536|secular charity hospitals/i],
    ['Great Plague 1665', /great plague|\b1665\b/i],
    ['Pasteur / Germ Theory', /\bpasteur\b|germ theory/i],
    ['Robert Koch', /\bkoch\b/i],
    ['Nightingale', /\bnightingale\b/i],
    ['Anaesthetics / Chloroform / Simpson', /chloroform|simpson|anaesthetic/i],
    ['Joseph Lister / Antiseptics', /\blister\b|carbolic|antiseptic/i],
    ['Jenner / Smallpox vaccination', /\bjenner\b|cowpox|smallpox/i],
    ['John Snow / Broad Street', /\bjohn snow\b|broad street/i],
    ['1875 Public Health Act', /\b1875\b/],
    ['DNA / Genetics', /\bdna\b|genetic|haemophilia|mendel|franklin/i],
    ['Lifestyle factors', /lifestyle|smoking/i],
    ['Blood tests / CT / MRI scans', /blood test|ct scan|ct body|mri|x-ray/i],
    ['NHS (1948)', /\bnhs\b|national health service|bevan/i],
    ['Magic bullets / Ehrlich', /magic bullet|ehrlich|salvarsan|prontosil/i],
    ['Penicillin (Fleming, Florey & Chain)', /penicillin|fleming|florey|chain/i],
    ['Modern mass vaccinations', /mass.*vaccin|diphtheria and polio/i],
    ['Lung cancer', /lung cancer|lung tumour/i],
    ['Western Front battles (Ypres/Somme/Arras/Cambrai)', /\bypres\b|\bsomme\b|\barras\b|\bcambrai\b/i],
    ['Trench illnesses (foot/fever)', /trench foot|trench fever/i],
    ['Gas attacks', /chlorine|phosgene|mustard gas|small box respirator/i],
    ['RAMC / Evacuation Chain', /\bramc\b|casualty clearing|base hospital|field ambulance|aid post/i],
    ['Thomas splint', /thomas splint/i],
    ['Mobile X-rays', /mobile x-ray/i],
    ['Blood bank / Robertson', /blood bank|blood depot|robertson|sodium citrate/i],
    ['Archival source types', /hospital records|army statistics|personal diaries|medical articles/i],
  ],
  weimar_nazi_germany: [
    ['Kiel / Ebert / Republic', /kiel|ebert|scheidemann/i],
    ['Weimar Constitution (PR & Article 48)', /proportional representation|article 48/i],
    ['Treaty of Versailles', /versailles|article 231|diktat/i],
    ['Spartacists / Freikorps', /spartacist|freikorps|luxemburg/i],
    ['Kapp Putsch (1920)', /\bkapp\b/i],
    ['1923 Ruhr & Hyperinflation', /\bruhr\b|hyperinflation/i],
    ['Stresemann / Rentenmark / Dawes', /stresemann|rentenmark|dawes/i],
    ['Young Plan (1929)', /young plan/i],
    ['Locarno Pact', /locarno/i],
    ['League of Nations (1926)', /league of nations/i],
    ['Standard of living', /unemployment insurance|housing|modern homes|standard of living/i],
    ['1920s Women', /new woman|neue frau/i],
    ['Weimar Culture (Bauhaus/Dix/Grosz)', /bauhaus|grosz|otto dix|metropolis/i],
    ['DAP / 25-Point Programme / SA', /drexler|25-point|sturmabteilung|\bsa\b/i],
    ['Munich Putsch / Mein Kampf', /munich putsch|mein kampf|lebensraum/i],
    ['Bamberg / Lean Years', /bamberg|führerprinzip|2\.6%/i],
    ['Wall Street Crash / 6 million / KPD', /wall street crash|6 million|\bkpd\b/i],
    ['1932 Elections / Papen / Schleicher / Hindenburg', /brüning|papen|schleicher|hindenburg|230 seats|november 1932/i],
    ['Reichstag Fire', /reichstag fire|lubbe|parliament fire/i],
    ['Enabling Act', /enabling act/i],
    ['Night of the Long Knives / Führer / Army Oath', /long knives|röhm|führer|army oath/i],
    ['SS / Gestapo / Dachau / People\'s Court', /himmler|gestapo|dachau|people's court/i],
    ['Goebbels / Radio / Rallies / Olympics / Chamber', /goebbels|volksempfänger|nuremberg|olympic|chamber of culture/i],
    ['Concordat & Reich Church (Issue 6)', /concordat|reich church/i],
    ['Niemöller / Confessional Church', /niemöller|confessional|confessing church/i],
    ['Conformity / Edelweiss / Swing Youth', /conformity|edelweiss|swing youth/i],
    ['Nazi Women (KKK / Marriage / Mother\'s Cross)', /kinder, küche|encouragement of marriage|mother's cross|14\.6 million/i],
    ['Hitler Youth / BDM / Education', /hitler youth|maidens|\bbdm\b|rassenkunde|teachers' league|nslb/i],
    ['RAD / Autobahn / DAF / KdF', /\brad\b|autobahn|labour front|\bdaf\b|strength through joy|\bkdf\b|invisible unemployment/i],
    ['Minorities (Slavs/Roma/gay/disabled)', /slavs|roma|homosexual|gay men|disabled|disabilities|hereditary health/i],
    ['Jewish persecution (Boycott / Nuremberg / Kristallnacht)', /boycott|nuremberg law|kristallnacht/i],
  ],
  gcse_cold_war: [
    ['Grand Alliance / Tehran / Yalta / Potsdam', /grand alliance|tehran|yalta|potsdam/i],
    ['Atomic bomb', /atomic bomb|hiroshima|nagasaki|trinity|nuclear monopoly/i],
    ['Long & Novikov telegrams', /long telegram|kennan|novikov/i],
    ['Truman Doctrine (1947)', /truman doctrine/i],
    ['Marshall Plan (1947)', /marshall plan|marshall aid/i],
    ['Cominform & Comecon', /cominform|comecon/i],
    ['NATO (1949)', /\bnato\b/i],
    ['Berlin Blockade & Airlift / FRG & GDR', /blockade|airlift|\bfrg\b|\bgdr\b|federal republic/i],
    ['Arms race & Warsaw Pact (1955)', /arms race|warsaw pact|hydrogen bomb|icbm/i],
    ['Hungarian Uprising (1956)', /hungar|imre nagy|nagy/i],
    ['Berlin Ultimatum / Vienna Summit (1961)', /ultimatum|vienna|brain drain|refugee/i],
    ['Berlin Wall (1961) & Kennedy 1963', /berlin wall|13 august 1961|ich bin ein berliner|checkpoint charlie/i],
    ['Cuban Revolution / Bay of Pigs', /castro|bay of pigs|cuban revolution/i],
    ['Cuban Missile Crisis (1962) / Hotline', /missile crisis|thirteen days|quarantine|hotline|jupiter/i],
    ['Test Ban (1963) / Outer Space (1967) / NPT (1968)', /test ban|outer space|non-proliferation|npt/i],
    ['Prague Spring (1968) / Dubček', /prague spring|dubček|dubcek/i],
    ['Brezhnev Doctrine (1968)', /brezhnev doctrine|czechoslovakia.*invasion|soviet tanks.*prague/i],
    ['Détente / SALT 1 / Helsinki / SALT 2', /détente|detente|salt 1|salt i|helsinki|salt 2|salt ii/i],
    ['Afghanistan / Carter Doctrine / Boycotts', /afghanistan|carter doctrine|olympic|boycott/i],
    ['Reagan / Second Cold War / SDI', /reagan|second cold war|strategic defence|\bsdi\b|star wars/i],
    ['Gorbachev new thinking / Summits / INF', /gorbachev|perestroika|glasnost|inf treaty|sinatra/i],
    ['Fall of Berlin Wall (1989) / USSR Collapse (1991)', /fall of the berlin wall|1989|yeltsin|1991|collapse of the soviet/i],
  ],
  eee: [
    ['1558 Government (Privy Council / JP / Cecil)', /privy council|parliament|cecil|justices? of the peace|lord lieutenant/i],
    ['Legitimacy, gender & marriage', /legitima|marriage|virgin queen|suitor|anne boleyn|gender/i],
    ['1558 Challenges (debt / France / Calais)', /£300,000|300,000|debt|calais|french threat|financial/i],
    ['1559 Religious Settlement', /act of supremacy|act of uniformity|royal injunctions|religious settlement|via media|supreme governor/i],
    ['Church of England role', /parish|church court|visitation|clergy|church of england/i],
    ['Puritan challenge', /puritan|vestment|crucifix|parker/i],
    ['Catholic challenge (Papacy / excommunication)', /papal bull|excommunicat|recusant|catholic.*challenge|pope pius/i],
    ['Mary, Queen of Scots (1568–69)', /mary, queen of scots|darnley|bothwell|lochleven|1568/i],
    ['Northern Earls Revolt (1569–70)', /northern earls|northumberland|westmorland|durham cathedral|1569/i],
    ['Plots & Walsingham', /ridolfi|throckmorton|babington|walsingham|cipher|spies/i],
    ['Execution of Mary (1587)', /execution|fotheringhay|1587/i],
    ['Spain rivalry & Drake privateering', /privateer|new world|monopoly|rivalry|drake/i],
    ['Netherlands / Nonsuch / Dudley', /netherlands|dudley|leicester|nonsuch/i],
    ['Cadiz Raid (1587)', /cadiz|singeing/i],
    ['Spanish Armada (1588)', /armada|medina sidonia|parma|fireship|gravelines|1588/i],
    ['Education', /grammar school|petty school|dame school|oxford|cambridge|education/i],
    ['Sport, pastimes & theatre', /theatre|bear-baiting|pastime|sport|hawking|football/i],
    ['Causes of poverty & vagabondage', /vagabond|enclosure|inflation|rack-renting|population|bad harvest/i],
    ['Poor Laws (1563/1572/1576)', /deserving|impotent|idle|1572|1576|vagabonds act|poor rate/i],
    ['Exploration & ship/nav tech', /astrolabe|quadrant|mercator|galleon|lateen/i],
    ['Drake circumnavigation (1577–80)', /circumnavigat|golden hind|1577|1580/i],
    ['Raleigh & Virginia / Roanoke', /raleigh|virginia|roanoke|wingina|manteo/i],
  ],
  cme_new: [
    ['British Mandate / Balfour / White Paper', /mandate|balfour|mcmahon|peel|white paper|1939/i],
    ['King David Hotel & UN Res 181', /king david|irgun|resolution 181|unscop|partition/i],
    ['1948–49 War / Nakba / refugees', /1948|nakba|deir yassin|ben-gurion|refugee|unrwa/i],
    ['IDF, Law of Return & US aid', /law of return|\bidf\b|israeli defence forces|us aid/i],
    ['Nasser, Gaza 1955, Suez 1956 & UAR', /nasser|gaza.*1955|suez|aswan|sèvres|sevres|\buar\b/i],
    ['Cairo Conference / Fatah / Samu / 1967', /cairo conference|fatah|samu|7 april|water/i],
    ['Tiran / UNEF / May 1967 build-up', /tiran|\bunef\b|may 1967|soviet.*intelligence/i],
    ['Six-Day War (June 1967)', /six-day|six day|operation focus|june 1967/i],
    ['UN Res 242 & Occupied Territories', /resolution 242|golan|west bank|east jerusalem|sinai|occupied territor/i],
    ['PFLP / Black September / Munich 1972', /pflp|dawson|black september|munich|1972/i],
    ['Yom Kippur War (1973) & Oil Crisis', /yom kippur|october 1973|bar-lev|opec|oil crisis|sadat/i],
    ['Kissinger Shuttle Diplomacy & Suez 1975', /kissinger|shuttle diplomacy|sinai i|june 1975/i],
    ['Camp David (1978) & Treaty of Washington (1979)', /camp david|treaty of washington|1979|begin|carter/i],
    ['Arafat UN 1974 & PLO in Lebanon', /arafat.*1974|olive branch|lebanon|observer status/i],
    ['1982 Invasion of Lebanon', /1982|peace for galilee|beirut|sabra|shatila/i],
    ['First Intifada (1987–93) & UNLU', /intifada|1987|hamas|iron fist|unlu/i],
    ['Arafat 1988 UN renunciation', /1988|renounc/i],
    ['Gulf War (1991) & Madrid', /gulf war|1991|saddam|madrid/i],
    ['Oslo Accords (1993), PNA & Oslo II (1995)', /oslo|rabin|palestinian national authority|\bpna\b|oslo ii|1995|jordan.*1994/i],
  ],
};
