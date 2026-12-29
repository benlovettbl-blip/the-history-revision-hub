/**
 * scripts/lib/retrieval_companion_engine.cjs
 *
 * HISTORYSTEP — Unified Generation-2 Master Knowledge Retrieval Companion Engine
 *
 * One engine for all 52 KS2 / KS3 / GCSE units + 4 Edexcel Historic Environment packs.
 *
 *   - Questions come ONLY from `data/<unit>.json` via `scripts/lib/retrieval_selector.cjs`
 *     (`selectLessonRetrievalQuestions`) so print stays 1-to-1 with the live Do Now engine
 *     (Anchor ▸ → Causal ▸▸ → Schema ▸▸▸, overlap & stem-giveaway guarded).
 *   - Tier-proportional writing space: anchors 1 line, causal 2 lines, schema links 2–3 lines.
 *   - 2 spaced "Throwback" questions per lesson page (GCSE + KS3, from Lesson 2 onwards),
 *     drawn from unused items in earlier lessons of the same booklet.
 *   - Answer Bank: full, untruncated answers (explanations on causal + schema items),
 *     never below 8pt, 2–3 lessons per page, fold-back banner + honesty code.
 *   - Museum-grade front cover, saddle-stitch page planning (multiples of 4),
 *     per-page auto-fit inside Chromium, and a hard `pdf-parse` page-count gate.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const QRCode = require('qrcode');
const pdfParse = require('pdf-parse');
const { selectLessonRetrievalQuestions, classifyRetrievalBand, hasRetrievalCollision } = require('./retrieval_selector.cjs');
const { ACCENTS, KS3_UNITS, HISTORIC_ENVIRONMENT_PACKS } = require('./retrieval_companion_units.cjs');

let sharp = null;
try {
  sharp = require('sharp');
} catch (e) {
  sharp = null;
}

const ROOT = path.resolve(__dirname, '..', '..');
const SITE = 'https://historystep.co.uk';
const BRAND = 'HistoryStep';
const DEPT = 'The History Department';

// ---------------------------------------------------------------------------
// Text helpers
// ---------------------------------------------------------------------------
const NAMED_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”',
  ndash: '–', mdash: '—', hellip: '…', eacute: 'é', egrave: 'è', ouml: 'ö', uuml: 'ü', auml: 'ä', bull: '•',
};

function decodeEntities(s) {
  return String(s)
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => (NAMED_ENTITIES[n.toLowerCase()] !== undefined ? NAMED_ENTITIES[n.toLowerCase()] : m));
}

function clean(s) {
  return decodeEntities(String(s == null ? '' : s).replace(/<[^>]+>/g, ' '))
    .replace(/\*\*\*([^*]+)\*\*\*/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(^|\s)\*([^*\s][^*]*)\*/g, '$1$2')
    .replace(/\[\d+\.\d+[A-Z]?\]\s*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const t = (s) => esc(clean(s));

// ---------------------------------------------------------------------------
// Colour helpers (guarantee a deep, photocopier-safe ink)
// ---------------------------------------------------------------------------
function hexToRgb(hex) {
  const h = String(hex || '').replace('#', '').trim();
  if (!/^[0-9a-f]{3}([0-9a-f]{3})?$/i.test(h)) return null;
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
}
function rgbToHex([r, g, b]) {
  return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}
function luminance([r, g, b]) {
  const f = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function deepen(hex, maxLum = 0.09) {
  let rgb = hexToRgb(hex) || [30, 58, 95];
  let guard = 0;
  while (luminance(rgb) > maxLum && guard < 40) {
    rgb = rgb.map((v) => v * 0.9);
    guard++;
  }
  return rgbToHex(rgb);
}
function mix(hex, withHex, amount) {
  const a = hexToRgb(hex) || [0, 0, 0];
  const b = hexToRgb(withHex) || [255, 255, 255];
  return rgbToHex(a.map((v, i) => v + (b[i] - v) * amount));
}

// ---------------------------------------------------------------------------
// Assets: QR codes + cover image (downscaled once, embedded as data URI)
// ---------------------------------------------------------------------------
function qrSvg(url) {
  const qr = QRCode.create(url, { margin: 0, errorCorrectionLevel: 'M' });
  const size = qr.modules.size;
  const data = qr.modules.data;
  let d = '';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (data[r * size + c]) d += `M${c},${r}h1v1h-1z`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 ${size + 2} ${size + 2}" shape-rendering="crispEdges" preserveAspectRatio="xMidYMid meet"><rect x="-1" y="-1" width="${size + 2}" height="${size + 2}" fill="#fff"/><path fill="#000" d="${d}"/></svg>`;
}

const imageCache = new Map();
async function imageDataUri(relUrl) {
  if (!relUrl) return { uri: '', ar: 1.5 };
  if (imageCache.has(relUrl)) return imageCache.get(relUrl);
  const abs = path.join(ROOT, 'public', String(relUrl).replace(/^\//, ''));
  if (!fs.existsSync(abs)) return { uri: '', ar: 1.5 };
  let uri = '';
  let ar = 1.5;
  if (sharp) {
    try {
      const { data, info } = await sharp(abs).rotate().resize({ width: 1700, height: 1700, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 84, mozjpeg: true }).toBuffer({ resolveWithObject: true });
      uri = `data:image/jpeg;base64,${data.toString('base64')}`;
      if (info.width && info.height) ar = info.width / info.height;
    } catch (e) {
      uri = '';
    }
  }
  if (!uri) {
    const ext = path.extname(abs).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
    uri = `data:${mime};base64,${fs.readFileSync(abs).toString('base64')}`;
  }
  const out = { uri, ar };
  imageCache.set(relUrl, out);
  return out;
}

// ---------------------------------------------------------------------------
// Unit + spec metadata
// ---------------------------------------------------------------------------
let SPEC_REGISTRY = null;
function specFor(unitId) {
  if (!SPEC_REGISTRY) {
    try {
      const reg = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'specifications', 'spec_unit_registry.json'), 'utf8'));
      const units = reg.units || {};
      SPEC_REGISTRY = Array.isArray(units) ? new Map(units.map((u) => [u.unit, u])) : new Map(Object.entries(units));
    } catch (e) {
      SPEC_REGISTRY = new Map();
    }
  }
  return SPEC_REGISTRY.get(unitId) || null;
}

function loadUnitData(unitId) {
  const p = path.join(ROOT, 'data', `${unitId}.json`);
  if (!fs.existsSync(p)) throw new Error(`Unit data not found: data/${unitId}.json`);
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function stageOf(unitId, data) {
  if (unitId.startsWith('ks2_') || data.is_ks2 || /ks2/i.test(String(data.key_stage || data.keyStage || ''))) return 'ks2';
  if (KS3_UNITS.has(unitId) || data.is_ks3 || /ks3/i.test(String(data.key_stage || data.keyStage || ''))) return 'ks3';
  return 'gcse';
}

function boardInfo(unitId, data) {
  const spec = specFor(unitId);
  const raw = String((spec && spec.examBoard) || data.exam_board || '');
  let short = '';
  if (/cambridge\s+igcse|0470|0977/i.test(raw) || unitId.startsWith('cie_')) short = 'Cambridge IGCSE';
  else if (/international\s+gcse|4hi1/i.test(raw) || unitId.startsWith('igcse_edexcel_')) short = 'Pearson Edexcel IGCSE';
  else if (/pearson|edexcel/i.test(raw)) short = 'Pearson Edexcel';
  else if (/aqa/i.test(raw)) short = 'AQA';
  else if (/ocr/i.test(raw)) short = 'OCR';
  let code = spec ? String(spec.code || '') : '';
  if (short === 'Pearson Edexcel' && code && !/^1HI0/i.test(code)) code = `1HI0/${code}`;
  const subject = short === 'OCR' ? 'Ancient History' : 'History';
  return { short, code, subject };
}

const KT_RE = /^\s*KT\s*(\d+)(?:\.(\d+))?([a-z])?(?:\s*[–-]\s*\d+(?:\.\d+)?)?/i;

function lessonKtNumber(lesson) {
  const sources = [lesson.title, lesson.prefix, lesson.key_topic];
  for (const s of sources) {
    const m = String(s || '').match(KT_RE);
    if (m) return Number(m[1]);
    const m2 = String(s || '').match(/(?:Key Topic|Part)\s*(\d+)/i);
    if (m2) return Number(m2[1]);
  }
  return null;
}

function lessonCode(lesson, idx, stage) {
  if (stage !== 'gcse') return `Enquiry ${idx + 1}`;
  for (const s of [lesson.title, lesson.prefix]) {
    const m = String(s || '').match(/^\s*KT\s*(\d+(?:\.\d+)?[a-z]?(?:\s*[–-]\s*\d+(?:\.\d+)?)?)/i);
    if (m) return `KT ${m[1].replace(/\s+/g, '')}`;
  }
  return `Lesson ${idx + 1}`;
}

function cleanLessonTitle(title) {
  return clean(title)
    .replace(/^\s*KT\s*\d+(?:\.\d+)?[a-z]?(?:\s*[–-]\s*\d+(?:\.\d+)?)?\s*[:.—–-]?\s*/i, '')
    .replace(/^\s*Enquiry\s*\d+\s*[:.—–-]\s*/i, '')
    .replace(/^\s*Lesson\s*\d+\s*[:.—–-]\s*/i, '')
    .trim();
}

function stripKtLabel(s) {
  return clean(s)
    .replace(/^\s*(?:Key Topic\s*\d+|Part\s*\d+\s*(?:\(KT\s*\d+\))?|KT\s*\d+)\s*[:.—–-]?\s*/i, '')
    .replace(/^\s*\((?:Section\s*[A-Z]|Historic Environment)\)\s*[:.—–-]?\s*/i, '')
    .replace(/\s*\(Historic Environment\)\s*$/i, '')
    .replace(/(\d)\s*-\s*(c?\d)/g, '$1–$2')
    .trim();
}

function ktTitleMap(data) {
  const map = new Map();
  const put = (n, title) => {
    if (!n || !title) return;
    const desc = stripKtLabel(title);
    if (!desc) return;
    const prev = map.get(n);
    if (!prev || desc.length > prev.length) map.set(n, desc);
  };
  for (const l of data.lessons || []) {
    const kt = String(l.key_topic || '');
    if (kt.length > 12) put(lessonKtNumber({ title: kt }) || lessonKtNumber(l), kt);
  }
  if (map.size === 0) {
    for (const g of [...(data.groupings || []), ...(data.key_topics || [])]) {
      const id = String(g.prefix || g.id || '');
      const m = id.match(/(\d+)/) || String(g.name || g.title || '').match(/(?:Key Topic|Part|KT)\s*(\d+)/i);
      if (m) put(Number(m[1]), g.name || g.title);
    }
  }
  if (map.size === 0 && Array.isArray(data.workbooks)) {
    for (const w of data.workbooks) {
      const m = String(w.id || '').match(/^KT(\d+)$/i);
      if (m) put(Number(m[1]), w.title || w.name);
    }
  }
  return map;
}

function resolveUnitMeta(unitId, data, variant) {
  const stage = stageOf(unitId, data);
  const board = stage === 'gcse' ? boardInfo(unitId, data) : null;
  const ktLabelWord = board && board.short === 'AQA' ? 'Part' : 'Key Topic';
  const ktTitles = ktTitleMap(data);

  let title = clean(data.title)
    .replace(/^\s*KS[234]\s*[:\-–]\s*/i, '')
    .replace(/^\s*(?:OCR\s+)?Paper\s*\d\s*[:\-–]\s*/i, '')
    .replace(/(\d)\s*-\s*(c?\d)/g, '$1–$2');
  const hePack = HISTORIC_ENVIRONMENT_PACKS[unitId];
  if (hePack) {
    const label = hePack.shortLabel.replace(/^the\s+/i, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    title = title.replace(new RegExp(`\\s*(?:&|and|with)\\s+(?:the\\s+)?${label}\\b.*$`, 'i'), '').trim();
  }
  let period = clean(data.period || '');
  // Move a trailing "(55 BC–AD 410)" style date range out of the title into the period line.
  const trailing = title.match(/\s*\(([^()]*\d[^()]*)\)\s*$/);
  if (trailing && /\d/.test(trailing[1]) && title.length - trailing[0].length > 12) {
    title = title.slice(0, title.length - trailing[0].length).trim();
    if (!period) period = trailing[1];
  }
  let parentLine = '';
  if (variant.kind === 'he') {
    const heTitle = ktTitles.get(variant.kt) || variant.shortLabel;
    parentLine = `Historic Environment pack for ${title}`;
    title = heTitle;
    const pm = heTitle.match(/(c?\d{3,4}\s*[–-]\s*c?\d{2,4})/);
    period = pm ? pm[1] : '';
  }
  if (period) period = period.replace(/\s*\(Historic Environment[^)]*\)\s*/i, '').replace(/\s*[–-]\s*/g, '–');
  // Hide the period line when the title already states a date range.
  if (period && /\d{2,4}\s*[–-]\s*(?:c?\d{2,4}|present)/i.test(title)) period = '';
  if (period) {
    const years = period.match(/\d{2,4}/g) || [];
    if (years.length && years.every((y) => title.includes(y))) period = '';
  }

  let eyebrow;
  if (stage === 'ks2') eyebrow = 'Key Stage 2 History';
  else if (stage === 'ks3') {
    const yg = clean(data.year_group || data.yearGroup || '');
    eyebrow = `Key Stage 3 History${yg && !/key stage/i.test(yg) ? ' · ' + yg : ''}`;
  } else eyebrow = `GCSE (9–1) ${board.subject}${board.short ? ' · ' + board.short : ''}${board.code ? ' ' + board.code : ''}`;
  if (variant.kind === 'he') eyebrow = `Historic Environment · ${board.short} ${board.code}`.trim();

  const accentRaw = ACCENTS[unitId] || data.color || (stage === 'ks2' ? '#0f5f59' : stage === 'ks3' ? '#7f1d1d' : '#1e3a5f');
  const accent = deepen(accentRaw, 0.085);

  const enquiry = variant.kind === 'he' ? '' : clean(data.enquiry_question || data.enquiry || data.desc || '');
  let coverImage = data.cover_image || data.homepage_background || (data.lessons[0] && (data.lessons[0].banner_image || data.lessons[0].hero_image)) || '';
  let coverCaption = clean(data.cover_caption || '');
  if (variant.kind === 'he' && variant.firstLesson && variant.firstLesson.banner && variant.firstLesson.banner.image && variant.firstLesson.banner.caption) {
    coverImage = variant.firstLesson.banner.image;
    coverCaption = clean(variant.firstLesson.banner.caption);
  }

  const nonEndorsement = board && board.short
    ? `Independent resource authored by ${BRAND}. Not produced or endorsed by ${board.short}.`
    : '';

  const outName = variant.kind === 'he' ? variant.outName : unitId;
  const answerWebRel = variant.kind === 'he' ? `/units/${unitId}/${outName}_answers.html` : `/units/${unitId}/retrieval_answers.html`;
  const answerWebUrl = `${SITE}${answerWebRel}`;
  const answerPdfRel = `/pdfs/${outName}_retrieval_answer_key.pdf`;

  return {
    unitId,
    outName,
    stage,
    board,
    ktLabelWord,
    ktTitles,
    title,
    period,
    parentLine,
    eyebrow,
    accent,
    accentSoft: mix(accent, '#ffffff', 0.9),
    accentMid: mix(accent, '#ffffff', 0.55),
    enquiry,
    coverImage,
    coverCaption,
    nonEndorsement,
    unitUrl: `${SITE}/?view=lessons&unit=${encodeURIComponent(unitId)}`,
    answerWebRel,
    answerWebUrl,
    answerPdfRel,
  };
}

// ---------------------------------------------------------------------------
// Question selection (retrieval_selector) + spaced throwbacks
// ---------------------------------------------------------------------------
function answerOf(q) {
  if (q.answer || q.a) return clean(q.answer || q.a);
  const opts = Array.isArray(q.options) ? q.options : [];
  if (typeof q.correct === 'number' && opts[q.correct]) return clean(opts[q.correct]);
  return '';
}

function toItem(q, extra = {}) {
  return {
    id: q.id || '',
    question: clean(q.question || q.q),
    answer: answerOf(q),
    explanation: clean(q.explanation || ''),
    band: classifyRetrievalBand(q),
    raw: q,
    ...extra,
  };
}

function buildLessonSets(meta, lessons, globalIndexOffset = 0) {
  const perLesson = meta.stage === 'ks2' ? 5 : 10;
  const sets = lessons.map((lesson, i) => {
    const quiz = Array.isArray(lesson.quiz) ? lesson.quiz : [];
    const selected = selectLessonRetrievalQuestions(quiz, perLesson);
    const ktNum = meta.stage === 'gcse' ? lessonKtNumber(lesson) : null;
    return {
      lesson,
      index: i,
      number: i + 1 + globalIndexOffset,
      code: lessonCode(lesson, i + globalIndexOffset, meta.stage),
      title: cleanLessonTitle(lesson.title),
      enquiry: clean(lesson.enquiry_question || lesson.enquiryQuestion || lesson.enquiry || ''),
      ktNum,
      quiz,
      selectedRaw: selected,
      items: selected.map((q) => toItem(q)),
      throwbacks: [],
      url: `${SITE}/?view=lessons&unit=${encodeURIComponent(meta.unitId)}&lesson=${encodeURIComponent(lesson.id || lesson.slug || '')}`,
    };
  });

  if (meta.stage === 'ks2') return sets;

  const used = new Set();
  sets.forEach((set) => set.selectedRaw.forEach((q) => used.add(q)));
  for (let i = 1; i < sets.length; i++) {
    const sources = i === 1 ? [0, 0] : i === 2 ? [1, 0] : [i - 2, Math.floor((i - 3) / 2)];
    const picked = [];
    for (const s of sources) {
      const src = sets[s];
      const pool = src.quiz.filter((q) => !used.has(q) && answerOf(q).length > 0);
      const ranked = pool
        .map((q) => ({ q, band: classifyRetrievalBand(q), len: answerOf(q).length }))
        .filter((x) => x.band < 2 && x.len <= 90)
        .sort((a, b) => a.band - b.band || a.len - b.len);
      const others = [...sets[i].selectedRaw, ...picked.map((p) => p.raw)];
      let choice = ranked.find((x) => !others.some((o) => hasRetrievalCollision(x.q, o)));
      if (!choice) choice = ranked[0];
      if (choice) {
        used.add(choice.q);
        picked.push(toItem(choice.q, { fromCode: src.code, fromTitle: src.title, fromNumber: src.number }));
      }
    }
    sets[i].throwbacks = picked;
  }
  return sets;
}

// ---------------------------------------------------------------------------
// Page planning (saddle-stitch multiples of 4)
// ---------------------------------------------------------------------------
function planSecondary(n) {
  let best = null;
  for (const inside of [true, false]) {
    const base = 1 + (inside ? 1 : 0) + n + 1;
    const total = Math.ceil(base / 4) * 4;
    const fillers = total - base;
    if (fillers > 3) continue;
    const cand = { inside, total, fillers };
    const better =
      !best ||
      cand.total < best.total ||
      (cand.total === best.total &&
        (cand.inside && !best.inside ? true : cand.inside === best.inside && cand.fillers < best.fillers));
    if (better) best = cand;
  }
  return best;
}

function planKs2(n) {
  const qPer = 2;
  const q = Math.ceil(n / qPer);
  let base = 1 + q;
  const back = base % 4 !== 0;
  if (back) base += 1;
  const total = Math.ceil(base / 4) * 4;
  return { qPer, q, back, fillers: total - base, total };
}

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

function splitInto(arr, parts) {
  const out = [];
  const base = Math.floor(arr.length / parts);
  let extra = arr.length % parts;
  let idx = 0;
  for (let p = 0; p < parts; p++) {
    const size = base + (extra > 0 ? 1 : 0);
    if (extra > 0) extra--;
    out.push(arr.slice(idx, idx + size));
    idx += size;
  }
  return out.filter((x) => x.length);
}

function brainDumpGroups(meta, sets, count) {
  if (count <= 0) return [];
  const byKt = [];
  if (meta.stage === 'gcse') {
    for (const s of sets) {
      const key = s.ktNum || 0;
      let g = byKt.find((x) => x.kt === key);
      if (!g) byKt.push((g = { kt: key, sets: [] }));
      g.sets.push(s);
    }
  }
  if (byKt.length >= count && byKt.length > 1) {
    return splitInto(byKt, count).map((groups) => ({
      kts: groups.map((g) => g.kt),
      sets: groups.flatMap((g) => g.sets),
    }));
  }
  return splitInto(sets, count).map((ss) => ({ kts: [...new Set(ss.map((s) => s.ktNum).filter(Boolean))], sets: ss }));
}

// ---------------------------------------------------------------------------
// Rendering helpers
// ---------------------------------------------------------------------------
const PIP = ['▸', '▸▸', '▸▸▸'];
const TIER_NAME = {
  gcse: ['Core recall', 'Cause & consequence', 'Schema link'],
  ks3: ['Core recall', 'Cause & consequence', 'Big-picture link'],
  ks2: ['Quick fact', 'Explain it', 'Think deeper'],
};

function pipHtml(band) {
  return `<span class="pip pip-${band}" aria-label="${band + 1} tier">${PIP[band]}</span>`;
}

function ktLabel(meta, n) {
  if (!n) return '';
  const desc = meta.ktTitles.get(n);
  return `${meta.ktLabelWord} ${n}${desc ? ': ' + desc : ''}`;
}

function brandSpan() {
  return `<span data-department-name="${DEPT}"><span class="school-brand-target">${DEPT}</span></span>`;
}

function foot(pageNo, left, right = BRAND) {
  return `<footer class="pg-foot"><span class="pf-l">${left}</span><span class="pf-n">${pageNo}</span><span class="pf-r">${right}</span></footer>`;
}

function linesHtml(n) {
  let s = '';
  for (let i = 1; i <= n; i++) s += `<i class="ln ln-${i}"></i>`;
  return `<div class="q-lines">${s}</div>`;
}

// ---------------------------------------------------------------------------
// Page renderers
// ---------------------------------------------------------------------------
function renderCover(meta, ctx) {
  const { cover, totalQuestions, lessonCount, plan, ks2Tracker } = ctx;
  const coverUri = cover.uri;
  const tiers = TIER_NAME[meta.stage];
  const statLessons = meta.stage === 'gcse' ? 'Lesson drills' : 'Enquiry drills';
  const isKs2 = meta.stage === 'ks2';
  const trackerHtml = ks2Tracker
    ? `<div class="cv-tracker">
        <div class="cv-tr-h"><span>My score tracker</span><span>Try 1</span><span>Try 2</span></div>
        ${ctx.sets
          .map(
            (s) => `<div class="cv-tr-r"><span><b>${esc(s.code)}</b> ${esc(s.title)}</span><span>/ ${s.items.length}</span><span>/ ${s.items.length}</span></div>`,
          )
          .join('')}
      </div>`
    : '';
  return `
  <section class="page cover recto${isKs2 ? ' cover-ks2' : ''}" data-kind="cover" data-ar="${cover.ar.toFixed(4)}" data-plate-max="${ks2Tracker ? 76 : isKs2 ? 120 : 128}">
    <header class="cv-mast">
      <div class="cv-mast-in">
        <span class="cv-brand">${BRAND.toUpperCase()}</span>
        <span class="cv-series">Master Knowledge Retrieval Companion</span>
      </div>
    </header>
    <div class="cv-body">
      <div class="cv-top">
      <div class="cv-eyebrow">${esc(meta.eyebrow)}</div>
      <h1 class="cv-title fit" data-fs-max="${isKs2 ? 31 : 34}" data-fs-min="20" data-max-h="${isKs2 ? 27 : 34}">${esc(meta.title)}</h1>
      <div class="cv-sub">${meta.period ? `<span class="cv-period">${esc(meta.period)}</span>` : ''}${meta.parentLine ? `<span class="cv-parent">${esc(meta.parentLine)}</span>` : ''}</div>
      </div>
      <figure class="cv-plate">
        <div class="cv-mat"><div class="cv-frame">${coverUri ? `<img src="${coverUri}" alt="${esc(meta.coverCaption || meta.title)}">` : ''}</div></div>
        ${meta.coverCaption ? `<figcaption>${esc(meta.coverCaption)}</figcaption>` : ''}
      </figure>
      ${meta.enquiry && !ks2Tracker ? `<blockquote class="cv-enq"><span class="cv-enq-k">◆ The Big Question</span><p class="cv-enq-q">${esc(meta.enquiry)}</p></blockquote>` : ''}
      ${ctx.ktList && ctx.ktList.length > 1 ? `<div class="cv-kts"><span class="cv-kts-k">Inside</span>${ctx.ktList.map((k) => `<span class="cv-kt"><b>${esc(k.label)}</b>${esc(k.desc)}<i>${k.count} ${k.count === 1 ? 'lesson' : 'lessons'}</i></span>`).join('')}</div>` : ''}
      <div class="cv-stats">
        <div class="cv-stat"><b>${lessonCount}</b><span>${statLessons}</span></div>
        <div class="cv-stat"><b>${totalQuestions}</b><span>Retrieval questions</span></div>
        <div class="cv-stat cv-stat-tiers"><span class="cv-tier">${pipHtml(0)} ${tiers[0]}</span><span class="cv-tier">${pipHtml(1)} ${tiers[1]}</span><span class="cv-tier">${pipHtml(2)} ${tiers[2]}</span></div>
        <div class="cv-stat"><b>${plan.total}</b><span>Pages · QR answer key</span></div>
      </div>
      ${trackerHtml}
      <div class="cv-name">
        <div class="cv-field cv-f-wide"><span>Name</span><span class="line"></span></div>
        <div class="cv-field"><span>Class</span><span class="line"></span></div>
        <div class="cv-field"><span>Teacher</span><span class="line"></span></div>
      </div>
    </div>
    <footer class="cv-foot">
      <div class="cv-qr">${qrSvg(meta.unitUrl)}</div>
      <div class="cv-foot-txt">
        <div class="cv-issued">Issued by ${brandSpan()}</div>
        <div class="cv-url">Scan for the interactive lessons, audio read-aloud &amp; online quizzes · historystep.co.uk</div>
      </div>
      <div class="cv-ed">2026 Edition</div>
    </footer>
  </section>`;
}

function howToSteps(meta) {
  if (meta.stage === 'ks2') {
    return [
      ['Read or listen', 'Read the enquiry in your book or scan the QR code to listen to it.'],
      ['Answer from memory', 'Close your book. Write your answers in pencil or black pen.'],
      ['Check together', 'A grown-up scans the QR code to check the Answer Key. Tick what you got right.'],
      ['Try again later', 'Two days later, try the questions you missed. Can you beat your score?'],
    ];
  }
  return [
    ['Learn the lesson', 'Read the lesson or scan the cover QR for the audio read-aloud.'],
    ['Retrieve, don’t look', 'Close every book. Answer in blue or black pen from memory only. Leave gaps blank.'],
    ['Mark in green', 'Scan the lesson QR (or use your teacher’s Answer Key). Tick, correct and fill every gap in green pen.'],
    ['Re-test & space it', 'Re-try missed questions after 2 days, then 7 days. Log both scores in the ledger.'],
  ];
}

function renderHowTo(meta, compact = false) {
  const tiers = TIER_NAME[meta.stage];
  return `
    <div class="ht${compact ? ' ht-compact' : ''}">
      <div class="ht-steps">
        ${howToSteps(meta)
          .map(([h, p], i) => `<div class="ht-step"><span class="ht-n">${i + 1}</span><div><b>${h}</b><p>${p}</p></div></div>`)
          .join('')}
      </div>
      <div class="ht-tiers">
        <div class="ht-tier"><span>${pipHtml(0)}</span><div><b>${tiers[0]}</b><p>${meta.stage === 'ks2' ? 'A name, date or fact. One line.' : 'Names, dates, terms and events. One crisp line.'}</p></div></div>
        <div class="ht-tier"><span>${pipHtml(1)}</span><div><b>${tiers[1]}</b><p>${meta.stage === 'ks2' ? 'Say what happened and why.' : 'Explain how or why something happened. Two lines.'}</p></div></div>
        <div class="ht-tier"><span>${pipHtml(2)}</span><div><b>${tiers[2]}</b><p>${meta.stage === 'ks2' ? 'Join two ideas together with “because”.' : 'Connect ideas across the lesson: causes, links and significance. Full sentences.'}</p></div></div>
        ${meta.stage !== 'ks2' ? `<div class="ht-tier"><span class="pip pip-tb">↺</span><div><b>Spaced throwback</b><p>Two questions from earlier lessons on every page from Lesson 2. Forgetting a little, then remembering, is what makes it stick.</p></div></div>` : ''}
      </div>
    </div>`;
}

function renderHonesty(meta) {
  if (meta.stage === 'ks2') {
    return `<div class="hon"><b>Our promise:</b> answer from memory first, then check. Mistakes are how memory grows!</div>`;
  }
  return `<div class="hon">
    <div class="hon-h">The honesty code</div>
    <div class="hon-grid">
      <div><span class="pen pen-k"></span><b>Blue / black pen</b> = what you remembered</div>
      <div><span class="pen pen-g"></span><b>Green pen</b> = what you checked or fixed</div>
    </div>
    <p>A filled page alone earns nothing. Your teacher runs a quick <b>3-question cold spot-check</b> in class. Honest gaps fixed in green beat a perfect copied page every time.</p>
  </div>`;
}

function renderLedger(meta, sets, compact = false, questionPages = null) {
  const isKs2 = meta.stage === 'ks2';
  const rows = sets
    .map((s) => {
      const max = s.items.length + s.throwbacks.length;
      const pg = questionPages && questionPages.get(s.number) ? `<td class="lg-pg">p.${questionPages.get(s.number)}</td>` : '';
      return `<tr><td class="lg-code">${esc(s.code)}</td><td class="lg-title">${esc(s.title)}</td>${pg}<td class="lg-box">/ ${max}</td><td class="lg-box">/ ${max}</td>${isKs2 ? '' : '<td class="lg-sig"></td><td class="lg-box">/ 3</td>'}</tr>`;
    })
    .join('');
  return `
    <table class="ledger${compact ? ' ledger-compact' : ''}">
      <thead><tr><th>${meta.stage === 'gcse' ? 'Lesson' : 'Enquiry'}</th><th class="lg-title">Title</th>${questionPages ? '<th>Page</th>' : ''}<th>1st try</th><th>Re-test</th>${isKs2 ? '' : '<th>Parent / carer</th><th>Spot-check</th>'}</tr></thead>
      <tbody>${rows}</tbody>
    </table>`;
}

function renderInsideCover(meta, ctx, pageNo) {
  const nLessons = ctx.sets.length;
  const nQs = ctx.sets.reduce((a, s) => a + s.items.length + s.throwbacks.length, 0);
  const unitWord = meta.stage === 'gcse' ? 'lesson' : 'enquiry';
  const showEnq = nLessons <= 9;
  const about = `<p class="in-about">This companion turns <b>${nLessons} ${unitWord === 'lesson' ? 'lessons' : 'enquiries'}</b> into <b>${nQs} retrieval questions</b>. Every page climbs from core recall to cause and consequence to schema links that connect the whole ${unitWord}, then throws back to earlier ${unitWord === 'lesson' ? 'lessons' : 'enquiries'} so knowledge is revisited, not crammed. Scan any lesson QR code to check answers in green pen.</p>`;
  const bridge =
    meta.stage === 'gcse'
      ? `<div class="bk-bridge in-bridge"><b>From recall to exam answers.</b> Secure facts free your working memory for argument. When your scores are strong, take the same knowledge into your <b>Mastery Exam Pack</b> and timed practice questions.</div>`
      : '';
  const routeHtml = showEnq
    ? `<div class="in-route-list">${ctx.sets
        .map(
          (s) =>
            `<div class="in-step"><div class="in-step-top"><span class="in-code">${esc(s.code)}</span><span class="in-step-t">${esc(s.title)}</span><span class="in-pg">p.${ctx.questionPages.get(s.number)}</span></div>${s.enquiry ? `<div class="in-enq">${esc(s.enquiry)}</div>` : ''}</div>`,
        )
        .join('')}</div>`
    : `<div class="bk-contents in-route-grid">${ctx.sets
        .map((s) => `<div class="bk-ct"><b>${esc(s.code)}</b><span>${esc(s.title)}</span><i>p.${ctx.questionPages.get(s.number)}</i></div>`)
        .join('')}</div>`;
  return `
  <section class="page inside verso" data-kind="inside" data-fit="inside" data-level="0">
    <div class="pg-head"><div class="rh"><span>Course map &amp; revision notes</span><span class="rh-long">${esc(meta.title)}</span></div></div>
    <div class="pg-body in-body">
      <div class="in-hero">
        <h2 class="in-title">${esc(meta.title)}</h2>
        ${meta.enquiry ? `<p class="in-bigq">${esc(meta.enquiry)}</p>` : ''}
        ${about}
        ${bridge}
      </div>
      <div>
        <h2 class="sec-h">${meta.stage === 'gcse' ? 'Course roadmap' : 'Enquiry roadmap'}</h2>
        ${routeHtml}
      </div>
      <div class="gaps"><div class="gaps-h">My tricky dates, terms &amp; revision notes <span>Jot down stubborn spellings, dates or links you want to revisit</span></div><div class="gaps-area"></div></div>
      ${meta.nonEndorsement ? `<p class="fine">${esc(meta.nonEndorsement)}</p>` : ''}
    </div>
    ${foot(pageNo, 'Course map & revision notes')}
  </section>`;
}

function renderLessonPage(meta, set, total, pageNo, side) {
  const items = set.items;
  const qHtml = items
    .map((it, i) => {
      const lines = it.band === 0 ? 1 : it.band === 1 ? 2 : 3;
      return `<div class="q q-b${it.band}"><div class="q-stem"><span class="q-num">${i + 1}</span>${pipHtml(it.band)}<span class="q-txt">${esc(it.question)}</span></div>${linesHtml(lines)}</div>`;
    })
    .join('');
  const tbHtml = set.throwbacks.length
    ? `<div class="tb">
        <div class="tb-h"><span class="pip pip-tb">↺</span> Spaced throwback <span class="tb-sub">from earlier lessons · answer from memory</span></div>
        <div class="tb-grid">
        ${set.throwbacks
          .map(
            (it, i) => `<div class="q q-tb"><div class="q-stem"><span class="q-num">T${i + 1}</span><span class="q-txt">${esc(it.question)} <span class="tb-src">(${esc(it.fromCode)})</span></span></div>${linesHtml(1)}</div>`,
          )
          .join('')}
        </div>
      </div>`
    : '';
  const kt = set.ktNum ? ktLabel(meta, set.ktNum) : meta.title;
  const max = items.length + set.throwbacks.length;
  const lessonAnsUrl = `${meta.answerWebUrl}#lesson-${set.number}`;
  return `
  <section class="page lesson ${side}" data-kind="lesson" data-fit="lesson" data-level="0">
    <div class="pg-head">
      <div class="rh"><span class="rh-kt rh-long">${esc(kt)}</span><span>${meta.stage === 'gcse' ? 'Lesson' : 'Enquiry'} ${set.number} of ${total}</span></div>
      <div class="lh">
        <div class="lh-main">
          <div class="lh-code">${esc(set.code)}</div>
          <h2 class="lh-title fit" data-fs-max="17" data-fs-min="12" data-max-h="17">${esc(set.title)}</h2>
          ${set.enquiry ? `<div class="lh-enq">${esc(set.enquiry)}</div>` : ''}
        </div>
        <div class="lh-side">
          <div class="lh-qr">${qrSvg(lessonAnsUrl)}<span>Scan for answers</span></div>
          <div class="lh-score"><span>Score</span><b>/ ${max}</b></div>
        </div>
      </div>
    </div>
    <div class="pg-body q-body">${qHtml}${tbHtml}</div>
    ${foot(pageNo, 'Scan QR for answers · historystep.co.uk', 'Answer from memory · mark in green')}
  </section>`;
}

function renderKs2QuestionPage(meta, group, pageNo, side, { hasBack = false, isLastQPage = false } = {}) {
  const blocks = group
    .map((set) => {
      const qs = set.items
        .map((it, i) => {
          const lines = it.band === 0 ? 1 : 2;
          return `<div class="q q-b${it.band}"><div class="q-stem"><span class="q-num">${i + 1}</span>${pipHtml(it.band)}<span class="q-txt">${esc(it.question)}</span></div>${linesHtml(lines)}</div>`;
        })
        .join('');
      return `<div class="k2-block">
        <div class="k2-h"><span class="k2-code">${esc(set.code)}</span><span class="k2-title">${esc(set.title)}</span><span class="k2-score">Score: ___ / ${set.items.length}</span></div>
        ${qs}
      </div>`;
    })
    .join('');
  const first = group[0].number;
  const last = group[group.length - 1].number;
  const tiers = TIER_NAME.ks2;
  const showQrStrip = !hasBack && isLastQPage;
  const qrStripHtml = showQrStrip
    ? `<div class="k2-qr-strip"><div class="k2-qr-box">${qrSvg(meta.answerWebUrl)}</div><div class="k2-qr-txt"><b>Grown-ups:</b> scan with a phone for the interactive Answer Key (tap each question to reveal) · historystep.co.uk</div></div>`
    : '';
  const footLeft = hasBack
    ? 'Scan QR on back cover for answers'
    : isLastQPage
      ? 'Interactive Answer Key online'
      : 'Scan QR on page 4 for answers';
  return `
  <section class="page ks2q ${side}" data-kind="ks2q" data-fit="ks2q" data-level="0">
    <div class="pg-head"><div class="rh"><span class="rh-long">${esc(meta.title)}</span><span>Enquiries ${first}–${last}</span></div>
      <div class="legend">${pipHtml(0)} ${tiers[0]} <i>·</i> ${pipHtml(1)} ${tiers[1]} <i>·</i> ${pipHtml(2)} ${tiers[2]} <i>·</i> Answer from memory first!</div>
    </div>
    <div class="pg-body k2-body">${blocks}${qrStripHtml}</div>
    ${foot(pageNo, footLeft)}
  </section>`;
}

function mbItemsHtml(set, ks2 = false) {
  const items = set.items
    .map((it, i) => {
      const showExp = it.band >= 1 && it.explanation;
      return `<p class="mb-it mb-b${it.band}"><b class="mb-n">${i + 1}</b>${pipHtml(it.band)}<b class="mb-a">${esc(it.answer)}</b>${showExp ? ` <span class="mb-x">${esc(it.explanation)}</span>` : ''}</p>`;
    })
    .join('');
  const tbs = ks2
    ? ''
    : set.throwbacks
        .map((it, i) => `<p class="mb-it mb-tb"><b class="mb-n">T${i + 1}</b><span class="pip pip-tb">↺</span><b class="mb-a">${esc(it.answer)}</b> <span class="mb-src">(${esc(it.fromCode)})</span></p>`)
        .join('');
  return items + tbs;
}

function renderMarkingBankPage(meta, group, pageNo, totalAkPages, side, questionPages) {
  const first = group[0].number;
  const last = group[group.length - 1].number;
  const cards = group
    .map(
      (set) => `<article class="mb-card">
        <header class="mb-ch"><span class="mb-code">${esc(set.code)}</span><span class="mb-title">${esc(set.title)}</span><span class="mb-qp">Booklet p.${questionPages.get(set.number)}</span></header>
        <div class="mb-items">${mbItemsHtml(set)}</div>
      </article>`,
    )
    .join('');
  return `
  <section class="page mb ${side}" data-kind="mb" data-fit="mb" data-level="0">
    <div class="pg-head">
      <div class="rh"><span class="rh-long">Printable Answer Key · ${esc(meta.title)}</span><span>${meta.stage === 'gcse' ? 'Lessons' : 'Enquiries'} ${first === last ? first : `${first}–${last}`}</span></div>
      <div class="mb-banner ak-banner"><span><b>Printable Answer Key:</b> laminate for reusable class sets or issue to families without a device &bull; scan the QR for tap-to-reveal Board Mode.</span><div class="ak-qr">${qrSvg(meta.answerWebUrl)}</div></div>
    </div>
    <div class="pg-body mb-body">${cards}</div>
    ${foot(pageNo, `Page ${pageNo} of ${totalAkPages} · Full uncut answers`, BRAND)}
  </section>`;
}

function renderKs2AnswerPage(meta, group, pageNo, totalAkPages, side, questionPages, isLast) {
  const cards = group
    .map(
      (set) => `<article class="mb-card">
        <header class="mb-ch"><span class="mb-code">${esc(set.code)}</span><span class="mb-title">${esc(set.title)}</span><span class="mb-qp">Booklet p.${questionPages.get(set.number)}</span></header>
        <div class="mb-items">${mbItemsHtml(set, true)}</div>
      </article>`,
    )
    .join('');
  return `
  <section class="page mb ks2a ${side}" data-kind="ks2a" data-fit="ks2a" data-level="0">
    <div class="pg-head">
      <div class="rh"><span class="rh-long">Printable Answer Key · ${esc(meta.title)}</span><span>For grown-ups &amp; classrooms</span></div>
      <div class="mb-banner ak-banner"><span><b>Printable Answer Key:</b> laminate for classroom sets or issue to families without a device &bull; scan QR for mobile tap-to-reveal.</span><div class="ak-qr">${qrSvg(meta.answerWebUrl)}</div></div>
    </div>
    <div class="pg-body mb-body">${cards}${isLast ? `<div class="k2-tip"><b>Tip for parents &amp; carers:</b> ask the questions your child missed again two days later. Remembering after a little forgetting builds strong, long-lasting memory.</div>` : ''}</div>
    ${foot(pageNo, `Page ${pageNo} of ${totalAkPages} · Answer Key`, BRAND)}
  </section>`;
}

function renderBrainDump(meta, group, pageNo, side) {
  const isKs2 = meta.stage === 'ks2';
  const ktNames = group.kts.length && meta.stage === 'gcse' ? group.kts.map((k) => ktLabel(meta, k)) : [];
  const heading = isKs2 ? 'My memory map' : ktNames.length ? `${group.kts.map((k) => `${meta.ktLabelWord} ${k}`).join(' & ')} brain dump` : 'Whole-unit brain dump';
  const first = group.sets[0].number;
  const last = group.sets[group.sets.length - 1].number;
  const instr = isKs2
    ? 'Close your book. Draw and write everything you can remember about these enquiries. Then check your book and add anything you missed in a different colour.'
    : `Close every book and set a 5-minute timer. Write down everything you can remember from ${meta.stage === 'gcse' ? 'lessons' : 'enquiries'} ${first}–${last}: people, dates, causes and consequences. Then check the lesson pages and add what you missed in green pen.`;
  return `
  <section class="page bd ${side}" data-kind="bd">
    <div class="pg-head"><div class="rh"><span>Free recall</span><span>${meta.stage === 'gcse' ? 'Lessons' : 'Enquiries'} ${first}–${last}</span></div></div>
    <div class="pg-body bd-body">
      <h2 class="bd-title">${esc(heading)}</h2>
      ${ktNames.length ? `<div class="bd-kts">${ktNames.map((n) => `<span>${esc(n)}</span>`).join('')}</div>` : ''}
      <p class="bd-instr">${instr}</p>
      <div class="bd-cues"><span class="bd-cues-k">Memory cues</span>${group.sets.map((s) => `<span class="bd-cue"><b>${esc(s.code)}</b> ${esc(s.title)}</span>`).join('')}</div>
      <div class="bd-area"></div>
      <div class="bd-foot"><span>Points remembered: ______</span><span>Points added in green: ______</span></div>
    </div>
    ${foot(pageNo, 'Free recall page')}
  </section>`;
}

function renderBackCover(meta, ctx, pageNo, withLedger) {
  const isKs2 = meta.stage === 'ks2';
  const fifthLabel = meta.stage === 'ks3' ? 'End of unit' : 'Before exams';
  const schedule = `<div class="bk-sched">
      <div class="bk-sched-h">${isKs2 ? 'Remember it for longer' : 'Make it stick: the spacing schedule'}</div>
      <div class="bk-days">
        ${(isKs2 ? [['Day 1', 'Answer'], ['Day 3', 'Try again'], ['Day 7', 'Beat your score']] : [['Day 1', 'Retrieve & mark'], ['Day 3', 'Re-test the gaps'], ['Day 7', 'Full re-test'], ['Day 21', 'Brain dump'], [fifthLabel, 'Mixed throwbacks']])
          .map(([d, s]) => `<div class="bk-day"><b>${d}</b><span>${s}</span></div>`)
          .join('')}
      </div>
    </div>`;
  const bridge =
    meta.stage === 'gcse'
      ? `<div class="bk-bridge"><b>From recall to exam answers.</b> Secure facts free your working memory for argument. When your scores are strong, take the same knowledge into your <b>Mastery Exam Pack</b> and timed practice questions.</div>`
      : '';
  const nLessons = ctx.sets.length;
  const nQs = ctx.sets.reduce((a, s) => a + s.items.length + s.throwbacks.length, 0);
  const unitWord = meta.stage === 'gcse' ? 'lesson' : 'enquiry';
  const about = isKs2
    ? `<p class="bk-about">This companion helps you remember <b>${esc(meta.title)}</b>. It has <b>${nQs} questions</b> across <b>${nLessons} enquiries</b>, from quick facts to bigger “because” questions, with a full Answer Key for grown-ups at home.</p>`
    : `<p class="bk-about">This companion turns <b>${nLessons} ${unitWord === 'lesson' ? 'lessons' : 'enquiries'}</b> into <b>${nQs} retrieval questions</b>. Every page climbs from core recall to cause and consequence to schema links that connect the whole ${unitWord}, then throws back to earlier ${unitWord === 'lesson' ? 'lessons' : 'enquiries'} so knowledge is revisited, not crammed. Full, uncut answers sit at the back for honest green-pen marking.</p>`;
  const contents = `<div class="bk-contents">${ctx.sets
    .map((s) => `<div class="bk-ct"><b>${esc(s.code)}</b><span>${esc(s.title)}</span>${ctx.questionPages ? `<i>p.${ctx.questionPages.get(s.number)}</i>` : ''}</div>`)
    .join('')}</div>`;
  const bkGaps =
    !isKs2 && nLessons <= 10
      ? `<div class="gaps bk-gaps"><div class="gaps-h">My re-test list <span>Questions, dates or spellings I keep forgetting</span></div><div class="gaps-area"></div></div>`
      : '';
  const body = withLedger
    ? `<div><h2 class="sec-h">How to use this companion</h2>${renderHowTo(meta, true)}${renderHonesty(meta)}</div><div><h2 class="sec-h">Progress ledger</h2>${renderLedger(meta, ctx.sets, true, ctx.questionPages)}</div>${bkGaps}${schedule}`
    : `<div><div class="bk-title">${esc(meta.title)}</div>${meta.enquiry ? `<div class="bk-quote">${esc(meta.enquiry)}</div>` : ''}${about}</div><div><h2 class="sec-h">What’s inside</h2>${contents}</div>${schedule}${bridge}`;
  return `
  <section class="page back verso" data-kind="back" data-fit="back" data-level="0">
    <div class="pg-body bk-body">
      ${body}
    </div>
    <footer class="bk-foot">
      <div class="bk-qr">${qrSvg(meta.answerWebUrl)}</div>
      <div class="bk-txt">
        <div class="bk-brand">${BRAND}</div>
        <div class="bk-meta">${esc(meta.title)}${meta.board && meta.board.code ? ` · ${esc(meta.board.short)} ${esc(meta.board.code)}` : ''}</div>
        <div class="bk-meta">Issued by ${brandSpan()} · Scan for the interactive Answer Key (tap-to-reveal &amp; board mode) · Printable Answer Key PDF on historystep.co.uk</div>
        ${meta.nonEndorsement ? `<div class="bk-fine">${esc(meta.nonEndorsement)}</div>` : ''}
      </div>
    </footer>
  </section>`;
}

// ---------------------------------------------------------------------------
// Fit levels (stepped down per page inside Chromium until everything fits)
// ---------------------------------------------------------------------------
const FIT_LEVELS = {
  lesson: [
    { qfs: 10.4, pitch: 8.8, cl: 2, sl: 3 },
    { qfs: 10.2, pitch: 8.5, cl: 2, sl: 3 },
    { qfs: 10.0, pitch: 8.2, cl: 2, sl: 3 },
    { qfs: 10.0, pitch: 8.6, cl: 2, sl: 2 },
    { qfs: 9.8, pitch: 8.3, cl: 2, sl: 2 },
    { qfs: 9.6, pitch: 8.0, cl: 2, sl: 2 },
    { qfs: 9.4, pitch: 7.7, cl: 2, sl: 2 },
    { qfs: 9.2, pitch: 7.4, cl: 2, sl: 2 },
    { qfs: 9.2, pitch: 7.8, cl: 1, sl: 2 },
    { qfs: 9.0, pitch: 7.4, cl: 1, sl: 2 },
  ],
  ks2q: [
    { qfs: 11.2, pitch: 9.2, cl: 2, sl: 2 },
    { qfs: 11.0, pitch: 8.8, cl: 2, sl: 2 },
    { qfs: 10.6, pitch: 8.4, cl: 2, sl: 2 },
    { qfs: 10.3, pitch: 8.0, cl: 2, sl: 2 },
    { qfs: 10.0, pitch: 7.7, cl: 2, sl: 2 },
    { qfs: 9.7, pitch: 7.4, cl: 2, sl: 2 },
    { qfs: 9.5, pitch: 7.1, cl: 2, sl: 2 },
  ],
  mb: [{ fs: 9.8 }, { fs: 9.5 }, { fs: 9.2 }, { fs: 8.9 }, { fs: 8.6 }, { fs: 8.3 }, { fs: 8.0 }],
  ks2a: [{ fs: 11 }, { fs: 10.6 }, { fs: 10.2 }, { fs: 9.8 }, { fs: 9.4 }, { fs: 9.0 }],
  back: [{ fs: 1 }, { fs: 1, noGaps: true }, { fs: 0.94, noGaps: true }, { fs: 0.88, noGaps: true }, { fs: 0.83, noGaps: true }, { fs: 0.83, noGaps: true, noTiers: true }, { fs: 0.8, noGaps: true, noTiers: true }, { fs: 0.8, noGaps: true, noTiers: true, noSched: true }, { fs: 0.76, noGaps: true, noTiers: true, noSched: true }],
  inside: [{ fs: 1 }, { fs: 0.94 }, { fs: 0.88, noEnq: true }, { fs: 0.84, noEnq: true }],
};

function fitCss() {
  let css = '';
  FIT_LEVELS.lesson.forEach((l, i) => {
    css += `.page[data-fit="lesson"][data-level="${i}"]{--qfs:${l.qfs}pt;--pitch:${l.pitch}mm;}\n`;
    if (l.sl < 3) css += `.page[data-fit="lesson"][data-level="${i}"] .q-b2 .ln-3{display:none}\n`;
    if (l.cl < 2) css += `.page[data-fit="lesson"][data-level="${i}"] .q-b1 .ln-2{display:none}\n`;
  });
  FIT_LEVELS.ks2q.forEach((l, i) => {
    css += `.page[data-fit="ks2q"][data-level="${i}"]{--qfs:${l.qfs}pt;--pitch:${l.pitch}mm;}\n`;
  });
  FIT_LEVELS.mb.forEach((l, i) => {
    css += `.page[data-fit="mb"][data-level="${i}"]{--mbfs:${l.fs}pt;}\n`;
  });
  FIT_LEVELS.ks2a.forEach((l, i) => {
    css += `.page[data-fit="ks2a"][data-level="${i}"]{--mbfs:${l.fs}pt;}\n`;
  });
  FIT_LEVELS.back.forEach((l, i) => {
    css += `.page[data-fit="back"][data-level="${i}"]{--bks:${l.fs};}\n`;
    if (l.noGaps) css += `.page[data-fit="back"][data-level="${i}"] .bk-gaps{display:none}\n`;
    if (l.noTiers) css += `.page[data-fit="back"][data-level="${i}"] .ht{grid-template-columns:1fr 1fr;}.page[data-fit="back"][data-level="${i}"] .ht-tiers{display:none}.page[data-fit="back"][data-level="${i}"] .ht-steps{display:grid;grid-template-columns:1fr 1fr;grid-column:1 / -1}\n`;
    if (l.noSched) css += `.page[data-fit="back"][data-level="${i}"] .bk-sched{display:none}\n`;
  });
  FIT_LEVELS.inside.forEach((l, i) => {
    css += `.page[data-fit="inside"][data-level="${i}"]{--ins:${l.fs};}\n`;
    if (l.noEnq) css += `.page[data-fit="inside"][data-level="${i}"] .in-enq{display:none}\n`;
  });
  return css;
}

// ---------------------------------------------------------------------------
// Stylesheet
// ---------------------------------------------------------------------------
function styles(meta) {
  const A = meta.accent;
  return `
  @page { size: 210mm 297mm; margin: 0; }
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; color: #111827; background: #d6d3cd; font-feature-settings: 'lnum' 1; font-variant-numeric: lining-nums; }
  :root { --accent: ${A}; --accent-soft: ${meta.accentSoft}; --accent-mid: ${meta.accentMid}; --gold: #b08d3c; --rule: #7b8190;
    --qfs: 10pt; --pitch: 8.4mm; --mbfs: 9pt; --bks: 1; --ins: 1; }
  .toolbar { position: sticky; top: 0; z-index: 9; display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 9px 18px; background: #111827; color: #fff; font-size: 13px; font-weight: 600; }
  .toolbar a, .toolbar button { background: ${A}; color: #fff; border: 1px solid rgba(255,255,255,0.35); border-radius: 6px; padding: 6px 12px; font: inherit; text-decoration: none; cursor: pointer; margin-left: 6px; }
  .page { width: 210mm; height: 297mm; background: #fff; margin: 10mm auto; position: relative; overflow: hidden; display: flex; flex-direction: column;
    padding: 11mm 12mm 8mm 16mm; page-break-after: always; break-after: page; box-shadow: 0 6px 24px rgba(0,0,0,0.18); }
  .page.verso { padding: 11mm 16mm 8mm 12mm; }
  .page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
  .q, .mb-it, .mb-card, .k2-block, .ht-step, .ledger tr { page-break-inside: avoid; break-inside: avoid; }
  @media print { body { background: #fff; } .toolbar { display: none !important; } .page { margin: 0; box-shadow: none; } }
  svg g { opacity: 1 !important; }

  /* ---------- Shared furniture ---------- */
  .pg-head { flex-shrink: 0; }
  .pg-body { flex: 1 1 auto; min-height: 0; overflow: hidden; display: flex; flex-direction: column; }
  .rh { display: flex; justify-content: space-between; gap: 8mm; font-size: 7.6pt; font-weight: 700; letter-spacing: 0.9px; text-transform: uppercase; color: var(--accent);
    border-bottom: 0.8pt solid var(--accent); padding-bottom: 1.6mm; margin-bottom: 2.6mm; }
  .rh span { white-space: nowrap; flex-shrink: 0; }
  .rh span:last-child { color: #4b5563; }
  .rh .rh-long { flex-shrink: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  .pg-foot { flex-shrink: 0; display: flex; justify-content: space-between; align-items: center; border-top: 0.6pt solid #d1d5db; padding-top: 1.6mm; margin-top: 2mm; font-size: 7.6pt; color: #4b5563; font-weight: 600; }
  .pf-n { font-family: 'Playfair Display', Georgia, serif; font-weight: 800; font-size: 10pt; color: var(--accent); }
  .page.verso .pg-foot { flex-direction: row-reverse; }
  .sec-h { font-family: 'Playfair Display', Georgia, serif; font-size: 13pt; font-weight: 800; color: var(--accent); margin: 1mm 0 2.2mm; }
  .fine { font-size: 7.2pt; color: #4b5563; margin-top: 2mm; }
  .pip { display: inline-block; font-weight: 900; letter-spacing: -1.2px; line-height: 1; font-size: 1.12em; padding-right: 1.6px; font-family: 'Segoe UI Symbol', 'Arial Unicode MS', 'Inter', sans-serif; }
  .pip-0 { color: #047857; } .pip-1 { color: #b45309; } .pip-2 { color: #b91c1c; } .pip-tb { color: var(--accent); letter-spacing: 0; font-size: 1em; }

  /* ---------- Cover ---------- */
  .cover { padding: 0; }
  .cv-mast { background: var(--accent); color: #fff; padding: 7mm 14mm 5.5mm 16mm; border-bottom: 1.6mm solid var(--gold); flex-shrink: 0; }
  .cv-mast-in { display: flex; justify-content: space-between; align-items: baseline; gap: 6mm; }
  .cv-brand { font-family: 'Cinzel', 'Playfair Display', Georgia, serif; font-weight: 700; font-size: 11pt; letter-spacing: 3.2px; }
  .cv-series { font-size: 7.6pt; font-weight: 700; letter-spacing: 1.8px; text-transform: uppercase; color: #f3e6c4; text-align: right; }
  .cv-body { flex: 1; min-height: 0; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-start; padding: 7mm 14mm 0 16mm; }
  .cv-top { flex-shrink: 0; }
  .cv-eyebrow { font-size: 8.4pt; font-weight: 800; letter-spacing: 2px; text-transform: uppercase; color: var(--gold); margin-bottom: 2mm; }
  .cv-title { font-family: 'Playfair Display', Georgia, serif; font-weight: 800; font-size: 34pt; line-height: 1.06; color: #0b0f19; letter-spacing: -0.3px; text-wrap: balance; }
  .cv-sub { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2mm 5mm; margin: 2.4mm 0 0; font-family: 'Lora', Georgia, serif; font-style: italic; color: #374151; }
  .cv-sub:empty { display: none; }
  .cv-period { font-size: 13pt; color: var(--accent); font-weight: 500; }
  .cv-parent { font-size: 10pt; }
  .cv-plate { flex: 0 0 auto; display: flex; flex-direction: column; margin: 5mm -14mm 0 -16mm; }
  .cv-mat { background: #14110d; padding: 5mm 10mm; border-top: 0.7mm solid var(--gold); border-bottom: 0.7mm solid var(--gold); display: flex; justify-content: center; }
  .cv-frame { border: 0.4mm solid rgba(176,141,60,0.85); padding: 1.3mm; line-height: 0; max-width: 100%; }
  .cv-frame img { display: block; height: 100mm; width: auto; max-width: 100%; object-fit: contain; }
  .cv-plate figcaption { font-family: 'Lora', Georgia, serif; font-style: italic; font-size: 9.6pt; line-height: 1.42; color: #374151; margin-top: 2.2mm; padding: 0 14mm 0 16mm; }
  .cv-enq { flex-shrink: 0; margin-top: 4.5mm; background: linear-gradient(90deg, var(--accent-soft) 0%, #fcfbf8 100%); border-left: 1.8mm solid var(--accent); border-top: 0.5pt solid var(--gold); border-bottom: 0.5pt solid var(--gold); border-radius: 0 1.4mm 1.4mm 0; padding: 3.2mm 4.8mm 3.6mm 5mm; }
  .cv-enq-k { display: block; font-family: 'Inter', sans-serif; font-style: normal; font-size: 8.2pt; font-weight: 800; letter-spacing: 2px; text-transform: uppercase; color: var(--accent); margin-bottom: 1.4mm; }
  .cv-enq-q { font-family: 'Playfair Display', Georgia, serif; font-style: italic; font-weight: 700; font-size: 18pt; line-height: 1.24; color: #0b0f19; text-wrap: balance; }
  .page.cover.cover-solo-enq .cv-plate { margin-bottom: 3mm; }
  .page.cover.cover-solo-enq .cv-enq { margin-top: auto; margin-bottom: auto; }
  .page.cover.cover-solo-enq .cv-stats { margin-top: 3mm; }
  .cv-kts { flex-shrink: 0; margin-top: 5mm; display: flex; flex-direction: column; gap: 1.2mm; }
  .cv-kts-k { font-size: 7.2pt; font-weight: 800; letter-spacing: 1.6px; text-transform: uppercase; color: var(--accent); }
  .cv-kt { display: flex; align-items: baseline; gap: 2.4mm; font-size: 9pt; line-height: 1.3; color: #1f2937; border-bottom: 0.5pt dotted #cbd5e1; padding-bottom: 1mm; }
  .cv-kt b { flex-shrink: 0; min-width: 22mm; color: var(--accent); font-weight: 800; }
  .cv-kt i { margin-left: auto; flex-shrink: 0; font-style: normal; font-size: 7.6pt; font-weight: 700; color: #6b7280; padding-left: 3mm; }
  .cv-stats { flex-shrink: 0; margin-top: auto; display: grid; grid-template-columns: 1fr 1fr 1.7fr 1fr; border-top: 0.6pt solid #d1d5db; border-bottom: 0.6pt solid #d1d5db; }
  .cv-stat { padding: 2.4mm 2.6mm; border-right: 0.6pt solid #e5e7eb; display: flex; flex-direction: column; justify-content: center; }
  .cv-stat:last-child { border-right: 0; }
  .cv-stat b { font-family: 'Playfair Display', Georgia, serif; font-size: 18pt; font-weight: 800; color: var(--accent); line-height: 1; }
  .cv-stat span { font-size: 7.4pt; font-weight: 700; color: #4b5563; text-transform: uppercase; letter-spacing: 0.7px; margin-top: 1mm; }
  .cv-stat-tiers { gap: 0.6mm; }
  .cv-stat-tiers .cv-tier { margin: 0; text-transform: none; letter-spacing: 0; font-size: 8.2pt; color: #1f2937; font-weight: 600; }
  .cv-name { flex-shrink: 0; display: grid; grid-template-columns: 2fr 1fr 1.3fr; gap: 5mm; margin: 5mm 0 5mm; }
  .cv-field { display: flex; align-items: flex-end; gap: 2mm; font-size: 9pt; font-weight: 700; color: #1f2937; }
  .cv-field .line { flex: 1; border-bottom: 0.9pt solid #111827; height: 6.5mm; }
  .cv-tracker { flex-shrink: 0; border: 0.6pt solid #d1d5db; border-radius: 1.4mm; font-size: 8.8pt; }
  .cv-tr-h, .cv-tr-r { display: grid; grid-template-columns: 1fr 20mm 20mm; align-items: center; }
  .cv-tr-h { background: var(--accent); color: #fff; font-weight: 800; font-size: 7.6pt; letter-spacing: 0.8px; text-transform: uppercase; padding: 1.4mm 3mm; border-radius: 1.2mm 1.2mm 0 0; }
  .cv-tr-r { padding: 1.3mm 3mm; border-top: 0.5pt solid #e5e7eb; }
  .cv-tr-r span:first-child { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding-right: 2mm; }
  .cv-tr-r span:not(:first-child), .cv-tr-h span:not(:first-child) { text-align: center; }
  .cv-foot { flex-shrink: 0; display: flex; align-items: center; gap: 5mm; padding: 4mm 14mm 6mm 16mm; border-top: 0.6pt solid #d1d5db; }
  .cv-qr { width: 19mm; height: 19mm; flex-shrink: 0; }
  .cv-qr svg, .lh-qr svg, .bk-qr svg { width: 100%; height: 100%; display: block; }
  .cv-foot-txt { flex: 1; }
  .cv-issued { font-size: 9pt; font-weight: 700; color: #111827; }
  .school-brand-target { font-weight: 800; color: var(--accent); }
  .cv-url { font-size: 7.6pt; color: #4b5563; margin-top: 0.8mm; line-height: 1.35; }
  .cv-ed { font-family: 'Cinzel', Georgia, serif; font-size: 8pt; font-weight: 700; letter-spacing: 1.4px; color: var(--gold); white-space: nowrap; }

  /* ---------- How-to, honesty, ledger ---------- */
  .ht { display: grid; grid-template-columns: 1.15fr 1fr; gap: 5mm; margin-bottom: 3.5mm; }
  .ht-steps, .ht-tiers { display: flex; flex-direction: column; gap: 2.2mm; }
  .ht-step, .ht-tier { display: flex; gap: 2.6mm; align-items: flex-start; }
  .ht-n { flex-shrink: 0; width: 6.6mm; height: 6.6mm; border-radius: 50%; background: var(--accent); color: #fff; display: flex; align-items: center; justify-content: center; font-family: 'Playfair Display', serif; font-weight: 800; font-size: 10pt; }
  .ht-tier > span { flex-shrink: 0; width: 9mm; font-size: 12pt; text-align: center; }
  .ht b { font-size: max(7.8pt, calc(9.4pt * var(--bks))); color: #111827; }
  .ht p { font-size: max(7.6pt, calc(8.8pt * var(--bks))); line-height: 1.38; color: #374151; margin-top: 0.4mm; }
  .hon { border: 0.8pt solid var(--accent-mid); background: var(--accent-soft); border-radius: 1.6mm; padding: 3mm 4mm; margin-bottom: 4mm; font-size: max(7.6pt, calc(9pt * var(--bks))); line-height: 1.42; color: #1f2937; }
  .hon-h { font-family: 'Playfair Display', serif; font-weight: 800; font-size: 11pt; color: var(--accent); margin-bottom: 1.2mm; }
  .hon-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; margin-bottom: 1.2mm; }
  .pen { display: inline-block; width: 7mm; height: 1.8mm; border-radius: 1mm; vertical-align: middle; margin-right: 1.6mm; }
  .pen-k { background: #1e3a8a; } .pen-g { background: #15803d; }
  .ledger { width: 100%; border-collapse: collapse; font-size: max(7.8pt, calc(8.6pt * var(--bks))); }
  .ledger th { background: var(--accent); color: #fff; font-size: 7.4pt; font-weight: 800; letter-spacing: 0.6px; text-transform: uppercase; padding: 1.8mm 2mm; text-align: center; border: 0.5pt solid var(--accent); }
  .ledger td { border: 0.5pt solid #cbd5e1; padding: 0 2mm; height: calc(7.6mm * var(--bks)); vertical-align: middle; }
  .ledger-compact td { height: calc(6.4mm * var(--bks)); }
  .ledger tr:nth-child(even) td { background: #f8fafc; }
  .ledger th.lg-title, .ledger td.lg-title { text-align: left; }
  .lg-code { width: 15mm; font-weight: 800; color: var(--accent); white-space: nowrap; }
  .lg-title { max-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .lg-box { width: 15mm; text-align: center; color: #6b7280; font-weight: 700; }
  .lg-sig { width: 24mm; }
  .in-body { justify-content: flex-start; }
  .lg-pg { width: 12mm; text-align: center; color: #374151; font-weight: 600; }
  .gaps { flex: 1 1 auto; min-height: 20mm; display: flex; flex-direction: column; margin-top: 3mm; }
  .bk-gaps { margin-top: 0; min-height: 18mm; }
  .gaps-h { font-family: 'Playfair Display', serif; font-weight: 800; font-size: 11pt; color: var(--accent); margin-bottom: 1.4mm; }
  .gaps-h span { font-family: 'Inter', sans-serif; font-size: 8pt; font-weight: 600; color: #4b5563; margin-left: 2mm; }
  .gaps-area { flex: 1; min-height: 12mm; border: 0.8pt solid #d1d5db; border-radius: 1.4mm;
    background-image: linear-gradient(to bottom, transparent calc(100% - 0.9pt), #9aa0ab calc(100% - 0.9pt)); background-size: 100% 8.6mm; background-repeat: repeat-y; background-position: 0 1mm; }
  .in-hero { flex-shrink: 0; margin-bottom: 2.5mm; }
  .in-title { font-family: 'Playfair Display', serif; font-weight: 800; font-size: calc(18pt * var(--ins)); line-height: 1.12; color: #0b0f19; margin-bottom: 1.2mm; text-wrap: balance; }
  .in-bigq { font-family: 'Lora', Georgia, serif; font-style: italic; font-size: calc(10.6pt * var(--ins)); line-height: 1.36; color: #374151; border-left: 1.2mm solid var(--gold); padding-left: 3.6mm; margin-bottom: 2.4mm; }
  .in-about { font-size: calc(9.2pt * var(--ins)); line-height: 1.46; color: #1f2937; margin-bottom: 2.4mm; }
  .in-about b { color: var(--accent); }
  .in-bridge { margin-bottom: 1.4mm; }
  .in-route-list { display: flex; flex-direction: column; gap: 1.8mm; margin-bottom: 1.5mm; }
  .in-step { border-left: 1mm solid var(--accent-mid); background: #f8fafc; padding: 1.6mm 3mm; border-radius: 0 1.2mm 1.2mm 0; }
  .in-step-top { display: flex; align-items: baseline; gap: 2.4mm; }
  .in-code { flex-shrink: 0; font-size: 7.8pt; font-weight: 800; letter-spacing: 0.6px; text-transform: uppercase; color: var(--accent); min-width: 17mm; }
  .in-step-t { flex: 1; font-size: calc(9.6pt * var(--ins)); font-weight: 700; color: #111827; line-height: 1.25; }
  .in-pg { flex-shrink: 0; font-size: 8pt; font-weight: 700; color: #4b5563; }
  .in-enq { font-family: 'Lora', Georgia, serif; font-style: italic; font-size: calc(8.6pt * var(--ins)); line-height: 1.32; color: #4b5563; margin-top: 0.6mm; }
  .in-route-grid { margin-bottom: 1.5mm; font-size: calc(8.6pt * var(--ins)); }
  .bk-about { font-size: 9.6pt; line-height: 1.5; color: #1f2937; margin-bottom: 4mm; }
  .bk-about b { color: var(--accent); }
  .bk-contents { columns: 2; column-gap: 7mm; margin-bottom: 4mm; }
  .bk-ct { break-inside: avoid; display: flex; gap: 2mm; font-size: 8.6pt; line-height: 1.3; padding: 1mm 0; border-bottom: 0.5pt dotted #cbd5e1; }
  .bk-ct b { flex-shrink: 0; color: var(--accent); min-width: 15mm; }
  .bk-ct span { flex: 1; }
  .bk-ct i { flex-shrink: 0; font-style: normal; color: #4b5563; font-weight: 600; }
  .bk-title { font-family: 'Playfair Display', serif; font-weight: 800; font-size: 20pt; color: #0b0f19; line-height: 1.1; margin-bottom: 1.6mm; text-wrap: balance; }
  .bk-quote { font-family: 'Lora', Georgia, serif; font-style: italic; font-size: 11pt; line-height: 1.42; color: #374151; border-left: 1.2mm solid var(--gold); padding-left: 4mm; margin-bottom: 4mm; }

  /* ---------- Lesson page ---------- */
  .lh { display: flex; justify-content: space-between; gap: 5mm; align-items: flex-start; margin-bottom: 2mm; }
  .lh-main { flex: 1; min-width: 0; }
  .lh-code { display: inline-block; background: var(--accent); color: #fff; font-size: 7.6pt; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; padding: 0.8mm 2.4mm; border-radius: 0.8mm; margin-bottom: 1.2mm; }
  .lh-title { font-family: 'Playfair Display', Georgia, serif; font-weight: 800; font-size: 17pt; line-height: 1.12; color: #0b0f19; text-wrap: balance; }
  .lh-enq { font-family: 'Lora', Georgia, serif; font-style: italic; font-size: 9.6pt; line-height: 1.32; color: #374151; margin-top: 1.2mm; }
  .lh-side { display: flex; gap: 3mm; align-items: flex-start; flex-shrink: 0; }
  .lh-qr { width: 19mm; display: flex; flex-direction: column; align-items: center; }
  .lh-qr svg { width: 15mm; height: 15mm; }
  .lh-qr span { font-size: 5.2pt; font-weight: 700; color: #4b5563; text-transform: uppercase; letter-spacing: 0.3px; margin-top: 0.8mm; white-space: nowrap; }
  .lh-score { width: 17mm; height: 17mm; border: 0.9pt solid var(--accent); border-radius: 1.4mm; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .lh-score span { font-size: 6.6pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.8px; color: var(--accent); }
  .lh-score b { font-family: 'Playfair Display', serif; font-size: 13pt; color: #111827; margin-top: 0.6mm; }
  .legend { font-size: 7.6pt; color: #374151; font-weight: 600; padding: 1.4mm 0 1.6mm; border-bottom: 0.5pt solid #e5e7eb; margin-bottom: 1mm; }
  .legend i { color: #9ca3af; font-style: normal; padding: 0 1mm; }
  .q-body { justify-content: space-between; }
  .q { flex-shrink: 0; }
  .q-stem { display: flex; align-items: baseline; gap: 1.6mm; font-size: var(--qfs); line-height: 1.3; font-weight: 600; color: #111827; }
  .q-num { flex-shrink: 0; min-width: 5.4mm; font-family: 'Playfair Display', serif; font-weight: 800; color: var(--accent); font-size: 1.05em; }
  .q-stem .pip { flex-shrink: 0; min-width: 5.2mm; }
  .q-txt { flex: 1; }
  .q-lines { padding-left: 12.4mm; }
  .ln { display: block; height: var(--pitch); border-bottom: 0.85pt solid var(--rule); }
  .tb { flex-shrink: 0; border: 0.8pt solid var(--accent-mid); border-left: 1.4mm solid var(--accent); background: var(--accent-soft); border-radius: 1.2mm; padding: 1.8mm 3mm 2.2mm; }
  .tb-h { font-size: 7.8pt; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; color: var(--accent); margin-bottom: 0.6mm; }
  .tb-sub { font-weight: 600; text-transform: none; letter-spacing: 0; color: #4b5563; }
  .tb-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 6mm; }
  .tb-grid .q-tb { display: flex; flex-direction: column; justify-content: space-between; }
  .q-tb .q-num { min-width: 7mm; }
  .q-tb .q-stem { font-size: var(--qfs); }
  .q-tb .q-lines { padding-left: 8.6mm; }
  .lh { border-bottom: 0.6pt solid #e5e7eb; padding-bottom: 2mm; margin-bottom: 1.4mm; }
  .tb-src { font-weight: 500; color: #6b7280; font-size: 0.9em; }

  /* ---------- KS2 question page ---------- */
  .k2-body { justify-content: space-between; gap: 3mm; }
  .k2-block { flex: 1 1 0; display: flex; flex-direction: column; justify-content: space-between; border: 0.8pt solid #d1d5db; border-top: 1.4mm solid var(--accent); border-radius: 1.4mm; padding: 2mm 3.6mm 2.6mm; }
  .k2-h { display: flex; align-items: baseline; gap: 2.4mm; margin-bottom: 0.8mm; }
  .k2-code { flex-shrink: 0; font-size: 7.6pt; font-weight: 800; letter-spacing: 0.8px; text-transform: uppercase; color: var(--accent); }
  .k2-title { flex: 1; font-family: 'Playfair Display', serif; font-weight: 800; font-size: 12pt; color: #0b0f19; line-height: 1.15; text-wrap: balance; }
  .k2-score { flex-shrink: 0; font-size: 8pt; font-weight: 700; color: #4b5563; }
  .ks2q .q + .q { margin-top: 0.6mm; }
  .k2-qr-strip { flex-shrink: 0; display: flex; align-items: center; gap: 3mm; border: 0.7pt solid var(--accent-mid); background: var(--accent-soft); border-radius: 1.4mm; padding: 1.6mm 2.8mm; }
  .k2-qr-box { width: 13mm; height: 13mm; flex-shrink: 0; background: #fff; padding: 0.5mm; border-radius: 0.6mm; }
  .k2-qr-box svg { width: 100%; height: 100%; display: block; }
  .k2-qr-txt { font-size: 8.2pt; line-height: 1.32; color: #1f2937; }
  .k2-qr-txt b { color: var(--accent); }

  /* ---------- Answer bank ---------- */
  .mb-banner { display: flex; align-items: center; gap: 3mm; border: 0.9pt dashed #6b7280; border-radius: 1.4mm; padding: 1.8mm 3.2mm; font-size: 8.4pt; line-height: 1.35; color: #1f2937; margin-bottom: 3mm; }
  .ak-banner { justify-content: space-between; border-style: solid; border-color: var(--accent-mid); background: var(--accent-soft); padding: 1.6mm 2.8mm; }
  .ak-qr { width: 13mm; height: 13mm; flex-shrink: 0; background: #fff; padding: 0.5mm; border-radius: 0.6mm; }
  .ak-qr svg { width: 100%; height: 100%; display: block; }
  .mb-cut { font-size: 14pt; color: #374151; }
  .g { color: #15803d; }
  .mb-body { gap: 3.2mm; }
  .mb-card { flex-shrink: 0; border: 0.6pt solid #d1d5db; border-radius: 1.4mm; overflow: hidden; }
  .mb-ch { display: flex; align-items: baseline; gap: 2.4mm; background: var(--accent-soft); border-bottom: 0.6pt solid var(--accent-mid); padding: 1.5mm 3mm; }
  .mb-code { flex-shrink: 0; font-size: 7.6pt; font-weight: 800; letter-spacing: 0.8px; text-transform: uppercase; color: var(--accent); }
  .mb-title { flex: 1; min-width: 0; font-family: 'Playfair Display', serif; font-weight: 800; font-size: 10.4pt; color: #0b0f19; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mb-qp { flex-shrink: 0; font-size: 7.2pt; font-weight: 700; color: #4b5563; }
  .mb-items { column-count: 2; column-gap: 6mm; column-rule: 0.5pt solid #e5e7eb; padding: 2mm 3mm 1.6mm; }
  .mb-it { font-size: var(--mbfs); line-height: 1.34; color: #111827; margin-bottom: 1.3mm; padding-left: 13.8mm; text-indent: -13.8mm; }
  .mb-n { display: inline-block; width: 5.6mm; text-indent: 0; font-family: 'Playfair Display', serif; font-weight: 800; color: var(--accent); }
  .mb-it .pip { display: inline-block; width: 8.2mm; text-indent: 0; font-size: 0.9em; letter-spacing: -1.4px; }
  .mb-a { font-weight: 700; color: #000; }
  .mb-x { font-weight: 400; color: #1f2937; }
  .mb-src { color: #4b5563; font-size: 0.92em; }
  .k2-tip { flex-shrink: 0; border-left: 1.2mm solid var(--gold); background: #fbf7ec; border-radius: 1mm; padding: 2.4mm 3.4mm; font-size: 9.4pt; line-height: 1.42; color: #1f2937; }

  /* ---------- Brain dump ---------- */
  .bd-title { font-family: 'Playfair Display', serif; font-weight: 800; font-size: 20pt; color: #0b0f19; text-transform: capitalize; }
  .bd-kts { display: flex; flex-wrap: wrap; gap: 1.6mm; margin: 1.6mm 0 0; }
  .bd-kts span { font-size: 8.2pt; font-weight: 700; color: var(--accent); background: var(--accent-soft); border: 0.5pt solid var(--accent-mid); border-radius: 1mm; padding: 0.8mm 2.2mm; }
  .bd-instr { font-size: 9.6pt; line-height: 1.45; color: #1f2937; margin: 3mm 0; max-width: 165mm; }
  .bd-cues { display: flex; flex-wrap: wrap; gap: 1.4mm 1.8mm; align-items: center; margin-bottom: 3mm; }
  .bd-cues-k { font-size: 7.4pt; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; color: #4b5563; margin-right: 1mm; }
  .bd-cue { font-size: 8pt; color: #1f2937; border: 0.5pt solid #d1d5db; border-radius: 1mm; padding: 0.7mm 2mm; }
  .bd-cue b { color: var(--accent); }
  .bd-area { flex: 1; min-height: 40mm; border: 0.8pt solid #d1d5db; border-radius: 1.4mm;
    background-image: linear-gradient(to bottom, transparent calc(100% - 0.9pt), #9aa0ab calc(100% - 0.9pt)); background-size: 100% 8.6mm; background-repeat: repeat-y; background-position: 0 2mm; }
  .bd-foot { display: flex; justify-content: space-between; font-size: 9pt; font-weight: 700; color: #374151; margin-top: 2.4mm; }

  /* ---------- Back cover ---------- */
  .back { padding: 13mm 14mm 0 14mm; }
  .bk-body { gap: 4mm; justify-content: flex-start; }
  .bk-body > .bk-sched { margin-top: auto; }
  .bk-sched { border: 0.8pt solid #d1d5db; border-radius: 1.6mm; padding: 3.4mm 4mm; margin-bottom: 4mm; }
  .bk-sched-h { font-family: 'Playfair Display', serif; font-weight: 800; font-size: 13pt; color: var(--accent); margin-bottom: 2.4mm; }
  .bk-days { display: flex; gap: 2mm; }
  .bk-day { flex: 1; border-top: 1.2mm solid var(--accent); background: #f8fafc; padding: 2mm 2.4mm; border-radius: 0 0 1mm 1mm; }
  .bk-day b { display: block; font-family: 'Playfair Display', serif; font-size: 11pt; color: #111827; }
  .bk-day span { font-size: 8.2pt; color: #374151; font-weight: 600; }
  .bk-bridge { border-left: 1.2mm solid var(--gold); background: #fbf7ec; padding: 3mm 4mm; font-size: 9.4pt; line-height: 1.45; color: #1f2937; border-radius: 1mm; }
  .bk-foot { flex-shrink: 0; display: flex; align-items: center; gap: 5mm; background: var(--accent); color: #fff; margin: 0 -14mm; padding: 6mm 14mm 8mm; border-top: 1.4mm solid var(--gold); }
  .bk-qr { width: 21mm; height: 21mm; flex-shrink: 0; background: #fff; padding: 1mm; border-radius: 0.8mm; }
  .bk-brand { font-family: 'Cinzel', Georgia, serif; font-weight: 700; font-size: 12pt; letter-spacing: 2.6px; }
  .bk-meta { font-size: 8.2pt; color: #f3f4f6; margin-top: 1mm; }
  .bk-meta .school-brand-target { color: #f3e6c4; }
  .bk-fine { font-size: 7pt; color: #e5e7eb; margin-top: 1.4mm; }
  ${fitCss()}
  `;
}

// ---------------------------------------------------------------------------
// Document assembly
// ---------------------------------------------------------------------------
async function buildCompanion(unitId, variant = { kind: 'main' }, options = {}) {
  const data = loadUnitData(unitId);
  const allLessons = Array.isArray(data.lessons) ? data.lessons : [];
  const he = HISTORIC_ENVIRONMENT_PACKS[unitId];
  let lessons = allLessons;
  let offset = 0;
  if (he && variant.kind === 'he') {
    variant = { ...variant, kt: he.kt, shortLabel: he.shortLabel, outName: he.outName };
    lessons = allLessons.filter((l) => lessonKtNumber(l) === he.kt);
    variant.firstLesson = lessons[0];
    offset = allLessons.indexOf(lessons[0]);
  } else if (he) {
    lessons = allLessons.filter((l) => lessonKtNumber(l) !== he.kt);
  }
  if (!lessons.length) throw new Error(`${unitId}: no lessons for variant ${variant.kind}`);

  const meta = resolveUnitMeta(unitId, data, variant);
  const sets = buildLessonSets(meta, lessons, variant.kind === 'he' ? offset : 0);
  for (const s of sets) {
    if (s.items.length < (meta.stage === 'ks2' ? 4 : 8)) throw new Error(`${unitId}: lesson ${s.number} only yielded ${s.items.length} questions`);
    const empty = s.items.find((it) => !it.answer || !it.question);
    if (empty) throw new Error(`${unitId}: lesson ${s.number} has an item with no question/answer (${empty.id})`);
  }
  const totalQuestions = sets.reduce((a, s) => a + s.items.length + s.throwbacks.length, 0);
  const cover = await imageDataUri(meta.coverImage);
  const ktList = [];
  if (meta.stage === 'gcse') {
    for (const s of sets) {
      if (!s.ktNum) continue;
      let k = ktList.find((x) => x.n === s.ktNum);
      if (!k) ktList.push((k = { n: s.ktNum, label: `${meta.ktLabelWord} ${s.ktNum}`, desc: meta.ktTitles.get(s.ktNum) || '', count: 0 }));
      k.count++;
    }
  }
  const pages = [];
  const sideOf = (n) => (n % 2 === 1 ? 'recto' : 'verso');
  let plan;
  let questionPages;

  if (meta.stage === 'ks2') {
    plan = planKs2(sets.length);
    const qGroups = chunk(sets, plan.qPer);
    const qStart = 2;
    questionPages = new Map();
    qGroups.forEach((g, gi) => g.forEach((s) => questionPages.set(s.number, qStart + gi)));
    pages.push(renderCover(meta, { cover, ktList, totalQuestions, lessonCount: sets.length, plan, ks2Tracker: !plan.back, sets }));
    qGroups.forEach((g, gi) =>
      pages.push(
        renderKs2QuestionPage(meta, g, qStart + gi, sideOf(qStart + gi), {
          hasBack: plan.back,
          isLastQPage: gi === qGroups.length - 1,
        }),
      ),
    );
    brainDumpGroups(meta, sets, plan.fillers).forEach((g, i) => {
      const n = qStart + qGroups.length + i;
      pages.push(renderBrainDump(meta, g, n, sideOf(n)));
    });
    if (plan.back) pages.push(renderBackCover(meta, { sets, questionPages }, plan.total, true));
  } else {
    plan = planSecondary(sets.length);
    if (!plan) throw new Error(`${unitId}: no valid page plan for ${sets.length} lessons`);
    const firstLessonPage = plan.inside ? 3 : 2;
    questionPages = new Map(sets.map((s, i) => [s.number, firstLessonPage + i]));
    pages.push(renderCover(meta, { cover, ktList, totalQuestions, lessonCount: sets.length, plan, sets }));
    if (plan.inside) pages.push(renderInsideCover(meta, { sets, questionPages }, 2));
    sets.forEach((s, i) => {
      const n = firstLessonPage + i;
      pages.push(renderLessonPage(meta, s, sets.length, n, sideOf(n)));
    });
    brainDumpGroups(meta, sets, plan.fillers).forEach((g, i) => {
      const n = firstLessonPage + sets.length + i;
      pages.push(renderBrainDump(meta, g, n, sideOf(n)));
    });
    pages.push(renderBackCover(meta, { sets, questionPages }, plan.total, true));
  }

  if (pages.length !== plan.total) throw new Error(`${unitId}: rendered ${pages.length} pages but plan expects ${plan.total}`);

  const outName = meta.outName;
  const docTitle = `${meta.title} — Master Knowledge Retrieval Companion`;
  const html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(docTitle)}</title>
<meta name="generator" content="${BRAND} · Gen-2 Retrieval Companion Engine">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700&family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;1,400;1,500&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,600;1,700&display=swap" rel="stylesheet">
<style>${styles(meta)}</style>
</head>
<body>
<div class="toolbar"><span>${esc(meta.title)} · Retrieval Companion (${plan.total} pages)</span><span><a href="/?view=lessons&amp;unit=${esc(unitId)}">← Back to unit</a><a href="${esc(meta.answerWebRel)}" target="_blank">Web Answer Key</a><a href="/pdfs/${esc(outName)}_retrieval_companion.pdf" download>Download PDF</a><button onclick="window.print()">Print booklet</button></span></div>
${pages.join('\n')}
</body>
</html>`;

  return { unitId, outName, variant: variant.kind, meta, sets, plan, questionPages, html, totalQuestions };
}

function buildAnswerKeyDoc(built) {
  const { unitId, outName, meta, sets, questionPages } = built;
  const perPage = meta.stage === 'ks2' ? 3 : 2;
  const groups = chunk(sets, perPage);
  const totalPages = groups.length;
  const sideOf = (n) => (n % 2 === 1 ? 'recto' : 'verso');
  const pages = groups.map((g, gi) => {
    const n = gi + 1;
    return meta.stage === 'ks2'
      ? renderKs2AnswerPage(meta, g, n, totalPages, sideOf(n), questionPages, gi === groups.length - 1)
      : renderMarkingBankPage(meta, g, n, totalPages, sideOf(n), questionPages);
  });
  const docTitle = `${meta.title} — Printable Retrieval Answer Key`;
  const html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(docTitle)}</title>
<meta name="generator" content="${BRAND} · Gen-2 Retrieval Companion Engine">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700&family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;1,400;1,500&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,600;1,700&display=swap" rel="stylesheet">
<style>${styles(meta)}</style>
</head>
<body>
<div class="toolbar"><span>${esc(meta.title)} · Printable Answer Key (${totalPages} pages)</span><span><a href="/?view=lessons&amp;unit=${esc(unitId)}">← Back to unit</a><a href="${esc(meta.answerWebRel)}">Interactive Key</a><a href="/pdfs/${esc(outName)}_retrieval_answer_key.pdf" download>Download PDF</a><button onclick="window.print()">Print key</button></span></div>
${pages.join('\n')}
</body>
</html>`;
  return { perPage, totalPages, html };
}

function buildWebAnswerKeyHtml(built) {
  const { unitId, meta, sets, questionPages } = built;
  const A = meta.accent;
  const tiers = TIER_NAME[meta.stage];
  const jumpPills = sets
    .map((s) => `<a class="pill" href="#lesson-${s.number}">${esc(s.code)}</a>`)
    .join('');

  const cardsHtml = sets
    .map((s) => {
      const itemsHtml = s.items
        .map((it, idx) => {
          const showExp = it.band >= 1 && it.explanation;
          return `
          <div class="q-card q-b${it.band}">
            <div class="q-head">
              <span class="q-num">${idx + 1}</span>
              ${pipHtml(it.band)}
              <div class="q-txt">${esc(it.question)}</div>
            </div>
            <button type="button" class="rev-btn" aria-expanded="false">Tap to reveal answer</button>
            <div class="ans-box" hidden>
              <div class="ans-main">${esc(it.answer)}</div>
              ${showExp ? `<div class="ans-exp">${esc(it.explanation)}</div>` : ''}
            </div>
          </div>`;
        })
        .join('');

      const tbHtml = s.throwbacks.length
        ? `<div class="tb-wrap">
            <div class="tb-title"><span class="pip pip-tb">↺</span> Spaced throwbacks from earlier lessons</div>
            ${s.throwbacks
              .map(
                (it, idx) => `
              <div class="q-card q-tb">
                <div class="q-head">
                  <span class="q-num">T${idx + 1}</span>
                  <span class="pip pip-tb">↺</span>
                  <div class="q-txt">${esc(it.question)} <span class="tb-from">(${esc(it.fromCode)})</span></div>
                </div>
                <button type="button" class="rev-btn" aria-expanded="false">Tap to reveal answer</button>
                <div class="ans-box" hidden>
                  <div class="ans-main">${esc(it.answer)}</div>
                </div>
              </div>`,
              )
              .join('')}
          </div>`
        : '';

      const bPg = questionPages.get(s.number);
      return `
      <section class="lesson-sec" id="lesson-${s.number}">
        <header class="sec-head">
          <div class="sec-meta">
            <span class="sec-code">${esc(s.code)}</span>
            ${bPg ? `<span class="sec-pg">Booklet p.${bPg}</span>` : ''}
          </div>
          <div class="sec-row">
            <div>
              <h2>${esc(s.title)}</h2>
              ${s.enquiry ? `<p class="sec-enq">${esc(s.enquiry)}</p>` : ''}
            </div>
            <button type="button" class="lesson-toggle" data-state="closed">Reveal all in ${esc(s.code)}</button>
          </div>
        </header>
        <div class="q-list">${itemsHtml}</div>
        ${tbHtml}
      </section>`;
    })
    .join('');

  const canonicalUrl = String(
    meta.answerWebUrl || `${SITE}/units/${unitId}/retrieval_answers`,
  ).replace(/\.html$/i, '');

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="canonical" href="${esc(canonicalUrl)}">
<title>${esc(meta.title)} — Interactive Retrieval Answer Key</title>
<meta name="generator" content="${BRAND} · Gen-2 Interactive Answer Key">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,700;0,800;1,700&display=swap" rel="stylesheet">
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root { --accent: ${A}; --accent-soft: ${meta.accentSoft}; --accent-mid: ${meta.accentMid}; --gold: #b08d3c; --bg: #fbf9f4; --card: #ffffff; --text: #111827; --muted: #4b5563; }
  html { scroll-behavior: smooth; }
  body { background: var(--bg); color: var(--text); font-family: 'Inter', system-ui, -apple-system, sans-serif; font-size: 16px; line-height: 1.55; padding-bottom: 56px; }
  body.large-text { font-size: 19px; }
  .mast { background: var(--accent); color: #fff; border-bottom: 4px solid var(--gold); padding: 18px 16px; }
  .mast-in, .wrap { max-width: 920px; margin: 0 auto; }
  .eyebrow { font-size: 12px; font-weight: 800; letter-spacing: 1.6px; text-transform: uppercase; color: #f3e6c4; margin-bottom: 4px; }
  h1 { font-family: 'Playfair Display', Georgia, serif; font-size: clamp(1.5rem, 3.2vw, 2.2rem); font-weight: 800; line-height: 1.15; }
  .bigq { margin-top: 6px; font-size: 0.96em; color: #f3f4f6; max-width: 680px; }
  .controls { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
  .ctl { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 8px 14px; border-radius: 8px; font: inherit; font-size: 0.88em; font-weight: 700; cursor: pointer; text-decoration: none; border: 1px solid rgba(255,255,255,0.35); background: rgba(255,255,255,0.12); color: #fff; }
  .ctl-primary { background: #fff; color: var(--accent); border-color: #fff; }
  .ctl:hover, .ctl:focus-visible { outline: 2px solid #f3e6c4; outline-offset: 2px; }
  .wrap { padding: 16px; }
  .legend { display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center; background: #fff; border: 1px solid #d1d5db; border-radius: 10px; padding: 10px 14px; font-size: 0.88em; font-weight: 600; color: var(--muted); margin-bottom: 12px; }
  .pip { display: inline-block; font-weight: 900; letter-spacing: -1px; margin-right: 3px; }
  .pip-0 { color: #047857; } .pip-1 { color: #b45309; } .pip-2 { color: #b91c1c; } .pip-tb { color: var(--accent); letter-spacing: 0; }
  .pills { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 18px; }
  .pill { display: inline-flex; align-items: center; min-height: 44px; padding: 6px 12px; border-radius: 8px; border: 1px solid #cbd5e1; background: #fff; color: var(--accent); font-size: 0.85em; font-weight: 800; text-decoration: none; }
  .pill:hover { background: var(--accent-soft); border-color: var(--accent); }
  .lesson-sec { background: var(--card); border: 1px solid #d1d5db; border-top: 4px solid var(--accent); border-radius: 12px; padding: 16px; margin-bottom: 18px; scroll-margin-top: 14px; }
  .lesson-sec.is-target { box-shadow: 0 0 0 3px var(--gold); }
  .sec-head { border-bottom: 1px solid #e5e7eb; padding-bottom: 12px; margin-bottom: 12px; }
  .sec-meta { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
  .sec-code { background: var(--accent); color: #fff; font-size: 12px; font-weight: 800; letter-spacing: 0.8px; text-transform: uppercase; padding: 3px 9px; border-radius: 5px; }
  .sec-pg { font-size: 13px; font-weight: 700; color: var(--muted); }
  .sec-row { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 10px; }
  h2 { font-family: 'Playfair Display', Georgia, serif; font-size: 1.25em; font-weight: 800; color: #0b0f19; line-height: 1.2; }
  .sec-enq { font-style: italic; color: var(--muted); font-size: 0.92em; margin-top: 4px; }
  .lesson-toggle { min-height: 44px; padding: 8px 14px; border-radius: 8px; border: 1.5px solid var(--accent); background: var(--accent-soft); color: var(--accent); font: inherit; font-size: 0.85em; font-weight: 800; cursor: pointer; flex-shrink: 0; }
  .q-list { display: flex; flex-direction: column; gap: 10px; }
  .q-card { border: 1px solid #e5e7eb; border-radius: 9px; padding: 12px 14px; background: #fff; }
  .q-head { display: flex; align-items: baseline; gap: 8px; font-weight: 600; }
  .q-num { font-family: 'Playfair Display', Georgia, serif; font-weight: 800; color: var(--accent); min-width: 24px; }
  .q-txt { flex: 1; }
  .tb-from { color: var(--muted); font-size: 0.88em; font-weight: 500; }
  .rev-btn { margin-top: 10px; min-height: 44px; padding: 8px 14px; border-radius: 8px; border: 1px solid #cbd5e1; background: #f8fafc; color: var(--accent); font: inherit; font-size: 0.88em; font-weight: 700; cursor: pointer; width: 100%; text-align: left; }
  .rev-btn[aria-expanded="true"] { background: #ecfdf5; border-color: #6ee7b7; color: #065f46; }
  .ans-box { margin-top: 10px; border-left: 4px solid #15803d; background: #f0fdf4; border-radius: 0 8px 8px 0; padding: 10px 14px; }
  .ans-main { font-weight: 800; color: #052e16; }
  .ans-exp { margin-top: 4px; color: #1f2937; font-size: 0.94em; }
  .tb-wrap { margin-top: 14px; padding-top: 12px; border-top: 1px dashed #cbd5e1; display: flex; flex-direction: column; gap: 10px; }
  .tb-title { font-size: 0.82em; font-weight: 800; text-transform: uppercase; letter-spacing: 0.8px; color: var(--accent); }
  body.board-mode .rev-btn { display: none; }
  body.board-mode .ans-box { margin-top: 8px; }
  .site-foot { max-width: 920px; margin: 20px auto 0; padding: 0 16px; font-size: 0.82em; color: var(--muted); }
</style>
</head>
<body>
<header class="mast">
  <div class="mast-in">
    <div class="eyebrow">${esc(meta.eyebrow)} · Interactive Answer Key</div>
    <h1>${esc(meta.title)}</h1>
    ${meta.enquiry ? `<p class="bigq">${esc(meta.enquiry)}</p>` : ''}
    <div class="controls">
      <button type="button" class="ctl ctl-primary" id="btn-board">Reveal All (Board Mode)</button>
      <button type="button" class="ctl" id="btn-text-size">A+ Larger Text</button>
      <a class="ctl" href="${esc(meta.answerPdfRel)}" target="_blank">Printable Answer Key (PDF)</a>
      <a class="ctl" href="/?view=lessons&amp;unit=${esc(unitId)}">← Back to Unit</a>
    </div>
  </div>
</header>
<main class="wrap">
  <div class="legend">
    <span><span class="pip pip-0">▸</span> ${tiers[0]}</span>
    <span><span class="pip pip-1">▸▸</span> ${tiers[1]}</span>
    <span><span class="pip pip-2">▸▸▸</span> ${tiers[2]}</span>
    ${meta.stage !== 'ks2' ? '<span><span class="pip pip-tb">↺</span> Spaced throwback</span>' : ''}
    <span>Tap any question to reveal its answer in green pen.</span>
  </div>
  <nav class="pills" aria-label="Jump to lesson">${jumpPills}</nav>
  ${cardsHtml}
</main>
<footer class="site-foot">
  <div>${BRAND} · ${esc(meta.title)}${meta.nonEndorsement ? ' · ' + esc(meta.nonEndorsement) : ''}</div>
</footer>
<script>
(function () {
  function setCard(card, open) {
    var btn = card.querySelector('.rev-btn');
    var box = card.querySelector('.ans-box');
    if (!btn || !box) return;
    box.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.textContent = open ? 'Hide answer' : 'Tap to reveal answer';
  }
  document.addEventListener('click', function (ev) {
    var rev = ev.target.closest('.rev-btn');
    if (rev) {
      var card = rev.closest('.q-card');
      var open = rev.getAttribute('aria-expanded') !== 'true';
      setCard(card, open);
      return;
    }
    var lt = ev.target.closest('.lesson-toggle');
    if (lt) {
      var sec = lt.closest('.lesson-sec');
      var open = lt.dataset.state !== 'open';
      sec.querySelectorAll('.q-card').forEach(function (c) { setCard(c, open); });
      lt.dataset.state = open ? 'open' : 'closed';
      lt.textContent = (open ? 'Hide all in ' : 'Reveal all in ') + sec.querySelector('.sec-code').textContent;
    }
  });
  var boardBtn = document.getElementById('btn-board');
  var boardOn = false;
  boardBtn.addEventListener('click', function () {
    boardOn = !boardOn;
    document.body.classList.toggle('board-mode', boardOn);
    document.querySelectorAll('.q-card').forEach(function (c) { setCard(c, boardOn); });
    document.querySelectorAll('.lesson-toggle').forEach(function (b) {
      var sec = b.closest('.lesson-sec');
      b.dataset.state = boardOn ? 'open' : 'closed';
      b.textContent = (boardOn ? 'Hide all in ' : 'Reveal all in ') + sec.querySelector('.sec-code').textContent;
    });
    boardBtn.textContent = boardOn ? 'Hide All Answers' : 'Reveal All (Board Mode)';
  });
  var sizeBtn = document.getElementById('btn-text-size');
  sizeBtn.addEventListener('click', function () {
    var big = document.body.classList.toggle('large-text');
    sizeBtn.textContent = big ? 'A- Standard Text' : 'A+ Larger Text';
  });
  function focusTarget() {
    if (!/^#lesson-\\d+$/.test(location.hash)) return;
    var el = document.querySelector(location.hash);
    if (!el) return;
    document.querySelectorAll('.lesson-sec.is-target').forEach(function (x) { x.classList.remove('is-target'); });
    el.classList.add('is-target');
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  window.addEventListener('hashchange', focusTarget);
  focusTarget();
})();
</script>
</body>
</html>`;
}

// ---------------------------------------------------------------------------
// Chromium fit + PDF compile + physical page gate
// ---------------------------------------------------------------------------
async function fitInBrowser(page) {
  return page.evaluate((levels) => {
    const pxPerMm = 96 / 25.4;
    const pxPerPt = 96 / 72;
    // 1) text fitters (titles)
    document.querySelectorAll('.fit').forEach((el) => {
      const max = Number(el.dataset.fsMax);
      const min = Number(el.dataset.fsMin);
      const maxH = Number(el.dataset.maxH) * pxPerMm;
      let fs = max;
      el.style.fontSize = fs + 'pt';
      while (el.scrollHeight > maxH && fs > min) {
        fs -= 0.5;
        el.style.fontSize = fs + 'pt';
      }
    });
    // 2) page-level fitting
    const overflow = (pg) => {
      const body = pg.querySelector('.pg-body, .cv-body');
      if (!body) return 0;
      return Math.max(body.scrollHeight - body.clientHeight, body.scrollWidth - body.clientWidth);
    };
    // 1b) cover plate + big question auto-fit
    document.querySelectorAll('.page.cover').forEach((pg) => {
      const img = pg.querySelector('.cv-frame img');
      const mat = pg.querySelector('.cv-mat');
      if (!img || !mat) return;
      const ar = Number(pg.dataset.ar) || 1.5;
      const matCs = getComputedStyle(mat);
      const frameInner = mat.clientWidth - parseFloat(matCs.paddingLeft) - parseFloat(matCs.paddingRight) - 2 * 1.7 * pxPerMm;
      const enqQ = pg.querySelector('.cv-enq-q');
      const kts = pg.querySelector('.cv-kts');
      const baseEnqFs = (hadKts) => {
        if (!enqQ) return 18;
        if (hadKts) return 16;
        return enqQ.textContent.trim().length > 125 ? 16.5 : 18;
      };
      let enqFs = baseEnqFs(Boolean(kts));
      const applyEnq = () => {
        if (enqQ) enqQ.style.fontSize = enqFs + 'pt';
      };
      applyEnq();

      let h = Math.min(Number(pg.dataset.plateMax || 120) * pxPerMm, frameInner / ar);
      const apply = () => {
        img.style.height = h + 'px';
        img.style.width = Math.min(h * ar, frameInner) + 'px';
      };
      apply();
      const h0 = h;

      while (enqQ && overflow(pg) > 0.5 && enqFs > 14.5) {
        enqFs -= 0.5;
        applyEnq();
      }
      if (kts && overflow(pg) > 0.5) {
        while (overflow(pg) > 0.5 && h > Math.max(0.78 * h0, 72 * pxPerMm)) {
          h -= 2 * pxPerMm;
          apply();
        }
        if (overflow(pg) > 0.5) {
          kts.remove();
          h = h0;
          apply();
          enqFs = baseEnqFs(false);
          applyEnq();
          while (enqQ && overflow(pg) > 0.5 && enqFs > 14.5) {
            enqFs -= 0.5;
            applyEnq();
          }
        }
      }
      if (!kts && pg.querySelector('.cv-enq')) {
        pg.classList.add('cover-solo-enq');
      }
      while (overflow(pg) > 0.5 && h > 50 * pxPerMm) {
        h -= 2 * pxPerMm;
        apply();
      }
      while (enqQ && overflow(pg) > 0.5 && enqFs > 13) {
        enqFs -= 0.5;
        applyEnq();
      }
      if (!pg.querySelector('.cv-kts') && pg.querySelector('.cv-enq')) {
        pg.classList.add('cover-solo-enq');
        while (overflow(pg) > 0.5 && h > 50 * pxPerMm) {
          h -= 2 * pxPerMm;
          apply();
        }
      }
    });
    const report = [];
    document.querySelectorAll('.page').forEach((pg, idx) => {
      const kind = pg.dataset.fit;
      if (kind && levels[kind]) {
        let lvl = 0;
        pg.dataset.level = '0';
        while (overflow(pg) > 0.5 && lvl < levels[kind] - 1) {
          lvl++;
          pg.dataset.level = String(lvl);
        }
      }
      // Whole-page overflow check (independent of body)
      const pageOver = pg.scrollHeight - pg.clientHeight;
      const bodyOver = overflow(pg);
      // cover plate must keep a real image height
      let plateH = null;
      const plate = pg.querySelector('.cv-frame img');
      if (plate) plateH = plate.getBoundingClientRect().height / pxPerMm;
      const fill = (() => {
        const body = pg.querySelector('.pg-body');
        if (!body) return null;
        const kids = [...body.children];
        if (!kids.length) return null;
        const top = body.getBoundingClientRect().top;
        const bottom = Math.max(...kids.map((k) => k.getBoundingClientRect().bottom));
        return (bottom - top) / body.clientHeight;
      })();
      report.push({ page: idx + 1, kind: pg.dataset.kind, level: Number(pg.dataset.level || 0), maxLevel: kind ? levels[kind] - 1 : 0, pageOver, bodyOver, plateH, fill });
    });
    // 3) minimum type sizes actually rendered
    const minPt = (sel) => {
      let m = Infinity;
      document.querySelectorAll(sel).forEach((el) => {
        const v = parseFloat(getComputedStyle(el).fontSize) / pxPerPt;
        if (v < m) m = v;
      });
      return m === Infinity ? null : Math.round(m * 100) / 100;
    };
    return { report, minQuestionPt: minPt('.q-stem'), minAnswerPt: minPt('.mb-it') };
  }, Object.fromEntries(Object.entries(FIT_LEVELS).map(([k, v]) => [k, v.length])));
}

async function compileCompanion(browser, built, { outPdf, outHtmlPaths = [], previewDir = null, previewPages = null } = {}) {
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 1240, height: 1754, deviceScaleFactor: 1 });
    await page.setContent(built.html, { waitUntil: 'networkidle0', timeout: 120000 });
    await page.evaluateHandle('document.fonts.ready');
    await page.emulateMediaType('print');
    const fit = await fitInBrowser(page);
    const problems = [];
    for (const r of fit.report) {
      if (r.pageOver > 1) problems.push(`p${r.page} (${r.kind}) page overflow ${r.pageOver}px`);
      if (r.bodyOver > 1) problems.push(`p${r.page} (${r.kind}) content overflow ${r.bodyOver}px at level ${r.level}/${r.maxLevel}`);
      if (r.plateH !== null && r.plateH < 45) problems.push(`p${r.page} cover image plate too small (${r.plateH.toFixed(1)}mm)`);
    }
    if (fit.minAnswerPt !== null && fit.minAnswerPt < 7.95) problems.push(`answer bank type ${fit.minAnswerPt}pt < 8pt floor`);
    if (fit.minQuestionPt !== null && fit.minQuestionPt < 8.95) problems.push(`question type ${fit.minQuestionPt}pt < 9pt floor`);

    // Bake fitted levels into the saved HTML so screen view == print view.
    const fittedHtml = await page.evaluate(() => '<!DOCTYPE html>\n' + document.documentElement.outerHTML);

    if (previewDir) {
      fs.mkdirSync(previewDir, { recursive: true });
      const handles = await page.$$('.page');
      const wanted = previewPages || [1, 2, 3, handles.length - 1, handles.length];
      for (const n of [...new Set(wanted)].filter((n) => n >= 1 && n <= handles.length)) {
        await handles[n - 1].screenshot({ path: path.join(previewDir, `${built.outName}_p${String(n).padStart(2, '0')}.png`) });
      }
    }

    const pdfBuffer = await page.pdf({ preferCSSPageSize: true, printBackground: true, timeout: 180000 });
    const parsed = await pdfParse(pdfBuffer);
    if (parsed.numpages !== built.plan.total) problems.push(`PDF has ${parsed.numpages} pages, expected ${built.plan.total} (Skia spillover)`);
    if (parsed.numpages % 4 !== 0) problems.push(`PDF page count ${parsed.numpages} is not a saddle-stitch multiple of 4`);
    const text = parsed.text || '';
    if (/netlify\.app/i.test(text)) problems.push('legacy netlify domain present in PDF text');
    if (/meon\s*cross/i.test(text)) problems.push('school name present in PDF text');
    if (/key term vault/i.test(text)) problems.push('Key Term Vault giveaway present');

    if (problems.length === 0 || !outPdf) {
      // keep writing outputs only when clean (or when explicitly previewing)
    }
    if (outPdf && problems.length === 0) {
      fs.mkdirSync(path.dirname(outPdf), { recursive: true });
      fs.writeFileSync(outPdf, pdfBuffer);
      for (const p of outHtmlPaths) {
        fs.mkdirSync(path.dirname(p), { recursive: true });
        fs.writeFileSync(p, fittedHtml, 'utf8');
      }
    }
    const levelsUsed = fit.report.filter((r) => r.maxLevel > 0).map((r) => r.level);
    return {
      ok: problems.length === 0,
      problems,
      pages: parsed.numpages,
      bytes: pdfBuffer.length,
      minQuestionPt: fit.minQuestionPt,
      minAnswerPt: fit.minAnswerPt,
      maxLevel: levelsUsed.length ? Math.max(...levelsUsed) : 0,
      report: fit.report,
    };
  } finally {
    await page.close();
  }
}

async function compileAnswerKey(browser, built, { outPdf = null, previewDir = null, previewPages = null } = {}) {
  const ak = buildAnswerKeyDoc(built);
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 1240, height: 1754, deviceScaleFactor: 1 });
    await page.setContent(ak.html, { waitUntil: 'networkidle0', timeout: 120000 });
    await page.evaluateHandle('document.fonts.ready');
    await page.emulateMediaType('print');
    const fit = await fitInBrowser(page);
    const problems = [];
    for (const r of fit.report) {
      if (r.pageOver > 1) problems.push(`ak p${r.page} (${r.kind}) page overflow ${r.pageOver}px`);
      if (r.bodyOver > 1) problems.push(`ak p${r.page} (${r.kind}) content overflow ${r.bodyOver}px at level ${r.level}/${r.maxLevel}`);
    }
    if (fit.minAnswerPt !== null && fit.minAnswerPt < 7.95) problems.push(`answer bank type ${fit.minAnswerPt}pt < 8pt floor`);

    if (previewDir) {
      fs.mkdirSync(previewDir, { recursive: true });
      const handles = await page.$$('.page');
      const wanted = previewPages || [1, handles.length];
      for (const n of [...new Set(wanted)].filter((n) => n >= 1 && n <= handles.length)) {
        await handles[n - 1].screenshot({ path: path.join(previewDir, `${built.outName}_ak_p${String(n).padStart(2, '0')}.png`) });
      }
    }

    const pdfBuffer = await page.pdf({ preferCSSPageSize: true, printBackground: true, timeout: 180000 });
    const parsed = await pdfParse(pdfBuffer);
    if (parsed.numpages !== ak.totalPages) problems.push(`AK PDF has ${parsed.numpages} pages, expected ${ak.totalPages} (Skia spillover)`);
    const text = parsed.text || '';
    if (text.includes('…')) problems.push('truncation ellipsis "…" found in AK PDF');
    if (/netlify\.app/i.test(text)) problems.push('legacy netlify domain present in AK PDF text');
    if (/meon\s*cross/i.test(text)) problems.push('school name present in AK PDF text');

    if (outPdf && problems.length === 0) {
      fs.mkdirSync(path.dirname(outPdf), { recursive: true });
      fs.writeFileSync(outPdf, pdfBuffer);
    }
    const levelsUsed = fit.report.filter((r) => r.maxLevel > 0).map((r) => r.level);
    return {
      ok: problems.length === 0,
      problems,
      pages: parsed.numpages,
      perPage: ak.perPage,
      bytes: pdfBuffer.length,
      minAnswerPt: fit.minAnswerPt,
      maxLevel: levelsUsed.length ? Math.max(...levelsUsed) : 0,
    };
  } finally {
    await page.close();
  }
}

function resolveChromePath() {
  return (
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    [
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    ].find((p) => fs.existsSync(p)) ||
    undefined
  );
}

function listCompanionUnits() {
  return fs
    .readdirSync(path.join(ROOT, 'data'))
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.replace(/\.json$/, ''))
    .filter((id) => {
      try {
        const d = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${id}.json`), 'utf8'));
        return Array.isArray(d.lessons) && d.lessons.length > 0 && d.lessons.some((l) => Array.isArray(l.quiz) && l.quiz.length);
      } catch (e) {
        return false;
      }
    })
    .sort();
}

module.exports = {
  ROOT,
  buildCompanion,
  buildAnswerKeyDoc,
  buildWebAnswerKeyHtml,
  compileCompanion,
  compileAnswerKey,
  resolveChromePath,
  listCompanionUnits,
  planSecondary,
  planKs2,
  HISTORIC_ENVIRONMENT_PACKS,
  _internal: { clean, cleanLessonTitle, lessonCode, lessonKtNumber, ktTitleMap, resolveUnitMeta, buildLessonSets },
};
