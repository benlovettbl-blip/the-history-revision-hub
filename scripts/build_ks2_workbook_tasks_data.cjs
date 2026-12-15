/**
 * scripts/build_ks2_workbook_tasks_data.cjs
 *
 * Builds `public/data/ks2_workbook_tasks/<unitId>.json` for all 12 KS2 units (77 lessons),
 * extracting exact printed tasks from `pupil_workbook.html` (Illustrated Tasks 1-5) and
 * `scripts/ks2_ww2_worksheets_spec.json`, pairing them 1:1 with verified source images,
 * Carbon SVGs, sentence starters, word banks, model answers, and PDF references.
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const { KS2_TASK3_SVGS, KS2_HEAD_STARTERS } = require('./components/ks2_task3_svgs.cjs');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'data', 'ks2_workbook_tasks');
fs.mkdirSync(OUT_DIR, { recursive: true });

const R2_PDF_MANIFEST_PATH = path.join(ROOT, 'data', 'r2_pdfs_sync_manifest.json');
const r2PdfKeys = new Set();
if (fs.existsSync(R2_PDF_MANIFEST_PATH)) {
  try {
    const r2 = JSON.parse(fs.readFileSync(R2_PDF_MANIFEST_PATH, 'utf8'));
    for (const key of Object.keys((r2 && r2.files) || {})) {
      r2PdfKeys.add(String(key).replace(/^\/+/, ''));
    }
  } catch (e) {
    console.warn('⚠️ Could not parse r2_pdfs_sync_manifest.json:', e.message);
  }
}

function writeJsonIfChanged(filePath, outObj) {
  const nextJson = JSON.stringify(outObj, null, 2);
  const existing = fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : '';
  if (existing !== nextJson) {
    fs.writeFileSync(filePath, nextJson, 'utf8');
  }
}

const spineT1Models = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'data', 'ks2_spine_task1_models.json'), 'utf8'),
);
const newerUnitsT2T4 = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'data', 'ks2_4units_t2_t4_models.json'), 'utf8'),
);

const SIX_LESSON_UNITS = [
  { id: 'ks2_stone_to_iron_age', guidanceFile: 'ks2_stone_age_guidance.js', preferDataT1T3: true },
  { id: 'ks2_romans', guidanceFile: 'ks2_romans_guidance.js', preferDataT1T3: true },
  { id: 'ks2_anglo_saxons_vikings', guidanceFile: 'ks2_saxons_guidance.js', preferDataT1T3: true },
  { id: 'ks2_ancient_egypt', guidanceFile: 'ks2_egypt_guidance.js', preferDataT1T3: true },
  { id: 'ks2_ancient_greece', guidanceFile: 'ks2_greece_guidance.js', preferDataT1T3: true },
  { id: 'ks2_early_islamic_baghdad', guidanceFile: 'ks2_baghdad_guidance.js', preferDataT1T3: true },
  { id: 'ks2_maya_civilisation', guidanceFile: 'ks2_maya_guidance.js', preferDataT1T3: true },
  { id: 'ks2_crime_and_punishment', guidanceFile: 'ks2_crime_punishment_guidance.js', preferDataT1T3: true },
  { id: 'ks2_kingdom_of_benin', guidanceFile: 'ks2_benin_guidance.js', preferDataT1T3: true },
  { id: 'ks2_victorian_britain', guidanceFile: 'ks2_victorian_guidance.js', preferDataT1T3: true },
  { id: 'ks2_local_history_detective', guidanceFile: 'ks2_local_history_guidance.js', preferDataT1T3: true },
];

function decodeEntities(str) {
  if (!str) return '';
  return String(str)
    .replace(/&nbsp;/gi, ' ')
    .replace(/&bull;/gi, '•')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#39;/gi, "'")
    .replace(/&rsquo;/gi, '’')
    .replace(/&lsquo;/gi, '‘')
    .replace(/&rdquo;/gi, '”')
    .replace(/&ldquo;/gi, '“')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&larr;/gi, '←')
    .replace(/&rarr;/gi, '→')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

function cleanText(html) {
  if (!html) return '';
  return decodeEntities(
    String(html)
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim(),
  );
}

function stripLeadingBadgeLabel(text, pattern) {
  return cleanText(text).replace(pattern, '').trim();
}

function loadGuidanceModule(filename) {
  const code = fs
    .readFileSync(path.join(ROOT, 'src', 'engine', filename), 'utf8')
    .replace(/export\s+const\s+/g, 'var ')
    .replace(/export\s+function\s+/g, 'function ');
  const ctx = {};
  vm.runInNewContext(code, ctx);
  const wsKey = Object.keys(ctx).find((k) => k.includes('WORKSHEETS_MAP'));
  const guideKey = Object.keys(ctx).find((k) => k.includes('TEACHER_GUIDANCE'));
  return { worksheetsMap: ctx[wsKey], guidance: ctx[guideKey] };
}

function loadWw2Guidance() {
  const txt = fs.readFileSync(path.join(ROOT, 'src', 'engine', 'ks2_guidance.js'), 'utf8');
  const mapStart = txt.indexOf('export const KS2_WORKSHEETS_MAP = {');
  const mapEnd = txt.indexOf('export const KS2_TEACHER_GUIDANCE_DATA = {');
  const dataEnd = txt.indexOf('// Aliases for backwards compatibility');
  const snippet = txt
    .slice(mapStart, dataEnd)
    .replace(/export\s+const\s+/g, 'var ');
  const ctx = {};
  vm.runInNewContext(snippet, ctx);
  return {
    worksheetsMap: ctx.KS2_WORKSHEETS_MAP,
    guidance: ctx.KS2_TEACHER_GUIDANCE_DATA,
  };
}

function parseStarterAndWordBank(boxHtml) {
  if (!boxHtml) return { starter: '', wordBank: [] };
  const starterMatch =
    boxHtml.match(/<strong>Starter:<\/strong>\s*([\s\S]*?)(?:<br|&bull;|<strong>(?:Historian\s+)?Word Bank:|$)/i) ||
    boxHtml.match(/<strong>Sentence Starter:<\/strong>\s*([\s\S]*?)(?:<br|&bull;|<strong>(?:Historian\s+)?Word Bank:|$)/i);
  let starter = starterMatch ? cleanText(starterMatch[1]) : '';
  starter = starter.replace(/^["“]|["”]$/g, '').trim();

  const wbMatch = boxHtml.match(/<strong>(?:Historian\s+)?Word Bank:<\/strong>\s*([\s\S]*?)(?:<\/div>|$)/i);
  const wbRaw = wbMatch ? cleanText(wbMatch[1]) : '';
  const wordBank = wbRaw
    ? wbRaw
        .split(/\s*•\s*|\s{2,}/)
        .map((w) => w.trim())
        .filter(Boolean)
    : [];
  return { starter, wordBank };
}

function parseTwoViewpoints(rawText, fallbackPersonas) {
  const cleaned = cleanText(rawText);
  const parts = cleaned.split(/\s+vs\.?\s+/i);
  if (parts.length === 2) {
    return parts.map((part, idx) => {
      const m = part.match(/^([^:]{2,70}):\s*([\s\S]+)$/);
      if (m) {
        return {
          name: m[1].trim(),
          text: m[2].trim().replace(/^["“]|["”]$/g, ''),
        };
      }
      return {
        name: (fallbackPersonas[idx] && fallbackPersonas[idx].name) || `Viewpoint ${idx + 1}`,
        text: part.trim().replace(/^["“]|["”]$/g, ''),
      };
    });
  }
  return [
    { name: (fallbackPersonas[0] && fallbackPersonas[0].name) || 'Viewpoint 1', text: cleaned },
    { name: (fallbackPersonas[1] && fallbackPersonas[1].name) || 'Viewpoint 2', text: '' },
  ];
}

function parseChronoFromGuidance(rawTask2) {
  const cleaned = cleanText(rawTask2).replace(/^Correct order:\s*/i, '');
  const segments = cleaned.split(/(?=\b[1-4]\)\s+)/).filter(Boolean);
  return segments.map((seg, idx) => {
    const m = seg.match(/^([1-4])\)\s*([\s\S]+)$/);
    const text = (m ? m[2] : seg).replace(/;\s*$/, '').trim();
    return {
      num: m ? Number(m[1]) : idx + 1,
      text,
    };
  });
}

function buildQuickExplainFallback(chronoOrder) {
  if (!chronoOrder || chronoOrder.length === 0) return '';
  const items = chronoOrder.map((c) => c.text);
  // Pick a clear turning point sentence grounded in the printed chronology events
  return `Key turning point: ${items[items.length - 1].replace(/\.$/, '')}—while earlier steps built towards this change over time.`;
}

const EXPLICIT_CHRONO_ORDERS = {
  'ks2_romans.lesson_2': [4, 1, 3, 2],
  'ks2_romans.lesson_3': [4, 1, 3, 2],
  'ks2_romans.lesson_5': [3, 1, 4, 2],
  'ks2_romans.lesson_6': [4, 1, 3, 2],
};

function normChronoStr(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function parseChronoSortKey(evStr) {
  const s = String(evStr || '');
  if (/\b21st\s+century\b|\btoday\b|\bcenturies later\b/i.test(s)) {
    return 2020;
  }
  const monthMap = {
    jan: 0.01, feb: 0.02, mar: 0.03, apr: 0.04, may: 0.05, jun: 0.06,
    jul: 0.07, aug: 0.08, sep: 0.09, sept: 0.09, oct: 0.1, nov: 0.11, dec: 0.12,
  };
  let monthFrac = 0.0;
  const mMon = s.match(/\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b/i);
  if (mMon) {
    monthFrac = monthMap[mMon[1].slice(0, 3).toLowerCase()] || 0;
  }

  const mBcComma = s.match(/\b(\d{1,3}),(\d{3})\s*BC\b/i);
  if (mBcComma) {
    return -(Number(mBcComma[1]) * 1000 + Number(mBcComma[2]));
  }
  const mBc = s.match(/\b(\d{1,4})(?:[–-](\d{1,4}))?\s*BC\b/i);
  if (mBc) {
    const startY = -Number(mBc[1]);
    const endTie = mBc[2] ? (-Number(mBc[2]) - startY) * 0.001 : 0;
    return startY - monthFrac + endTie;
  }
  const mAdRange = s.match(/\bAD\s+(\d{1,4})(s?)(?:[–-](\d{1,4}))?/i) || s.match(/\b(\d{1,4})\s*AD\b/i);
  if (mAdRange) {
    const startY = Number(mAdRange[1]);
    const decadeBump = mAdRange[2] ? 0.5 : 0;
    const endTie = mAdRange[3] ? (Number(mAdRange[3]) - startY) * 0.001 : 0;
    return startY + decadeBump + monthFrac + endTie;
  }
  const mCent = s.match(/\b(\d{1,2})(?:st|nd|rd|th)\s+century\b/i);
  if (mCent) {
    return (Number(mCent[1]) - 1) * 100 + 50;
  }
  const mModRange = s.match(/\b(1[0-9]\d{2}|20[0-2]\d)(s?)(?:[–-](\d{2,4}))?\b/);
  if (mModRange) {
    const startY = Number(mModRange[1]);
    const decadeBump = mModRange[2] ? 0.5 : 0;
    let endTie = 0;
    if (mModRange[3]) {
      const endNum = mModRange[3].length === 2 ? Number(String(startY).slice(0, 2) + mModRange[3]) : Number(mModRange[3]);
      endTie = Math.max(0, endNum - startY) * 0.001;
    }
    return startY + decadeBump + monthFrac + endTie;
  }
  return null;
}

function tokenOverlapScore(a, b) {
  const tok = (x) => new Set(normChronoStr(x).split(' ').filter((w) => w.length > 2));
  const ta = tok(a);
  const tb = tok(b);
  let score = 0;
  for (const w of ta) if (tb.has(w)) score++;
  return score;
}

function computeChronoEventOrder(unitId, lessonId, events, chronoOrder) {
  const key = `${unitId}.${lessonId}`;
  if (EXPLICIT_CHRONO_ORDERS[key]) {
    return EXPLICIT_CHRONO_ORDERS[key].slice();
  }
  if (!Array.isArray(events) || events.length !== 4) return [1, 2, 3, 4];

  const normToNum = new Map();
  (chronoOrder || []).forEach((c) => {
    normToNum.set(normChronoStr(c.text), Number(c.num));
  });
  const exactMapped = events.map((ev) => normToNum.get(normChronoStr(ev)) || 0);
  if (exactMapped.every((n) => n >= 1 && n <= 4) && new Set(exactMapped).size === 4) {
    return exactMapped;
  }

  const keyed = events.map((ev, idx) => ({
    idx,
    ev,
    yearKey: parseChronoSortKey(ev),
  }));
  if (keyed.some((k) => k.yearKey === null)) {
    throw new Error(`Could not compute chronological key for ${key}: ${JSON.stringify(keyed)}`);
  }

  // Sort by parsed historical timestamp, breaking equal-key ties by token overlap rank against chronoOrder
  keyed.sort((a, b) => {
    if (Math.abs(a.yearKey - b.yearKey) > 1e-6) return a.yearKey - b.yearKey;
    const rankInCo = (evStr) => {
      let bestNum = 99;
      let bestScore = -1;
      for (const c of chronoOrder || []) {
        const sc = tokenOverlapScore(evStr, c.text);
        if (sc > bestScore) {
          bestScore = sc;
          bestNum = Number(c.num);
        }
      }
      return bestNum;
    };
    const rA = rankInCo(a.ev);
    const rB = rankInCo(b.ev);
    return rA !== rB ? rA - rB : a.idx - b.idx;
  });

  const out = [0, 0, 0, 0];
  keyed.forEach((item, rankIdx) => {
    out[item.idx] = rankIdx + 1;
  });
  return out;
}

function parseSpinePages(unitId, unitData, guidance, spineT1ForUnit) {
  const spPath = path.join(ROOT, 'public', 'units', unitId, 'pupil_workbook_spine.html');
  const spHtml = fs
    .readFileSync(spPath, 'utf8')
    .replace(/data:image\/[^"']+/g, '');
  const pages = spHtml.split(/<div class="page(?:\s|")/).slice(1);
  const lessons = [];

  for (let i = 0; i < pages.length; i++) {
    const p = pages[i];
    if (!p.includes('recto-page') || !p.includes('recto-task-block')) continue;
    const lessonIdx = lessons.length;
    const lessonNum = lessonIdx + 1;
    const lessonId = `lesson_${lessonNum}`;

    const versoPage = pages[i - 1] || '';
    const versoNumRaw = (versoPage.match(/<span class="footer-page-num"[^>]*>([^<]+)<\/span>/) || [, ''])[1];
    const rectoNumRaw = (p.match(/<span class="footer-page-num"[^>]*>([^<]+)<\/span>/) || [, ''])[1];
    const vNum = parseInt(versoNumRaw, 10);
    const rNum = parseInt(rectoNumRaw, 10);
    const spreadLabel =
      !isNaN(vNum) && !isNaN(rNum) ? `pp. ${vNum}–${rNum}` : !isNaN(rNum) ? `p. ${rNum}` : '';
    const rectoPageLabel = !isNaN(rNum) ? `p. ${rNum}` : 'Right Page';

    const blocks = p.split('<div class="recto-task-block"').slice(1);
    const tasks = blocks.map((blk, bIdx) => {
      const title = cleanText((blk.match(/<h3 class="recto-task-title">([\s\S]*?)<\/h3>/) || [, ''])[1]);
      const badge = cleanText(
        (blk.match(/<span class="mono-(?:outline|solid)-pill">([\s\S]*?)<\/span>/) || [, ''])[1],
      );
      const question = cleanText(
        (blk.match(/<p class="recto-question-stem">([\s\S]*?)<\/p>/) || [, ''])[1],
      );
      const connMatch = blk.match(/<strong>Helpful Connectives:<\/strong>\s*([\s\S]*?)<\/div>/i);
      const connectives = connMatch ? cleanText(connMatch[1]) : '';
      const ktMatch = blk.match(/<strong>Key Terms:<\/strong>\s*([\s\S]*?)<\/div>/i);
      const keyTermsRaw = ktMatch ? cleanText(ktMatch[1]) : '';
      const keyTerms = keyTermsRaw
        ? keyTermsRaw
            .split(/\s*•\s*/)
            .map((k) => k.trim())
            .filter(Boolean)
        : [];

      let modelAnswer = '';
      if (unitId === 'ks2_ww2') {
        const dLesson = (unitData.lessons || [])[lessonIdx];
        const dTask = dLesson && (dLesson.tasks || [])[bIdx];
        modelAnswer = dTask ? cleanText(dTask.model_answer || dTask.model || dTask.answer || '') : '';
      } else {
        if (bIdx === 0) {
          modelAnswer = (spineT1ForUnit && spineT1ForUnit[lessonId]) || '';
        } else {
          const g = guidance && guidance[lessonId];
          modelAnswer = g && g.answers ? cleanText(g.answers.task5_wagoll || '') : '';
        }
      }

      return {
        taskNum: bIdx + 1,
        title: title || `Task ${bIdx + 1}`,
        badge: badge || (bIdx === 0 ? 'Focused Paragraph' : 'Big Enquiry'),
        question,
        connectives,
        keyTerms,
        modelAnswer,
      };
    });

    lessons.push({
      lessonId,
      spreadLabel,
      rectoPageLabel,
      tasks,
    });
  }
  return lessons;
}

function assertFileExists(relUrl) {
  const cleanRel = String(relUrl || '').replace(/^\/+/, '');
  const full = path.join(ROOT, 'public', cleanRel);
  if (!fs.existsSync(full) && !r2PdfKeys.has(cleanRel)) {
    throw new Error(`Missing PDF asset referenced in sidecar: ${full}`);
  }
  return relUrl;
}

function buildAssetHashMap(unitId) {
  const hashMap = new Map();
  const dirs = [
    { dir: path.join(ROOT, 'public', 'units', unitId, 'assets'), prefix: `/units/${unitId}/assets/` },
    { dir: path.join(ROOT, 'public', 'images', 'upgraded', 'ks2-ancient'), prefix: '/images/upgraded/ks2-ancient/' },
    { dir: path.join(ROOT, 'public', 'images'), prefix: '/images/' },
  ];
  for (const { dir, prefix } of dirs) {
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) {
      const p = path.join(dir, f);
      if (fs.statSync(p).isFile()) {
        const b64 = fs.readFileSync(p).toString('base64');
        const h = crypto.createHash('md5').update(b64).digest('hex');
        if (!hashMap.has(h)) hashMap.set(h, `${prefix}${f}`);
      }
    }
  }
  return hashMap;
}

function resolveSixLessonTask1Visual(unitId, rawPageHtml, t1Caption, dLesson, hashMap) {
  const imgTag = (rawPageHtml.match(/<div class="src-img-box"[\s\S]*?<img[^>]+>/i) || [''])[0];
  const srcMatch = imgTag.match(/\bsrc="([^"]+)"/i);
  const altMatch = imgTag.match(/\balt="([^"]*)"/i);
  const rawSrc = srcMatch ? srcMatch[1].trim() : '';
  let resolvedUrl = '';

  if (rawSrc.startsWith('data:')) {
    const b64 = rawSrc.split(',')[1] || '';
    if (b64) {
      const h = crypto.createHash('md5').update(b64).digest('hex');
      if (hashMap.has(h)) resolvedUrl = hashMap.get(h);
    }
  } else if (rawSrc) {
    if (rawSrc.startsWith('/')) resolvedUrl = rawSrc;
    else resolvedUrl = `/units/${unitId}/${rawSrc.replace(/^\.\//, '').replace(/^\.\.\//, '')}`;
  }

  if (!resolvedUrl) {
    const letterMatch = String(t1Caption || '').match(/Source\s+([A-E])\b/i);
    const idx = letterMatch ? letterMatch[1].toUpperCase().charCodeAt(0) - 65 : 0;
    const sources = Array.isArray(dLesson.sources) ? dLesson.sources : [];
    const chosen = sources[idx] || sources[0] || {};
    resolvedUrl = chosen.image || chosen.image_url || '';
  }

  const cleanRel = String(resolvedUrl || '').replace(/^\/+/, '');
  const diskPath = path.join(ROOT, 'public', cleanRel);
  if (!cleanRel || !fs.existsSync(diskPath)) {
    throw new Error(`Missing resolved Task 1 sourceImage for ${unitId} (${dLesson.id}): "${resolvedUrl}"`);
  }

  const sourceAlt = cleanText((altMatch && altMatch[1]) || t1Caption.replace(/^Source\s+[A-E]:\s*/i, '') || dLesson.title || 'Historical primary source');
  return { sourceImage: `/${cleanRel}`, sourceAlt };
}

function buildSixLessonUnit(unitCfg) {
  const unitId = unitCfg.id;
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${unitId}.json`), 'utf8'));
  const { worksheetsMap, guidance } = loadGuidanceModule(unitCfg.guidanceFile);
  const illHtmlRaw = fs.readFileSync(path.join(ROOT, 'public', 'units', unitId, 'pupil_workbook.html'), 'utf8');
  const rawPages = illHtmlRaw.split(/<div class="wb-page(?:\s|")/).slice(1);
  const illHtml = illHtmlRaw.replace(/data:image\/[^"']+/g, '');
  const pages = illHtml.split(/<div class="wb-page(?:\s|")/).slice(1);
  const assetHashMap = buildAssetHashMap(unitId);

  const illustratedPdfUrl = assertFileExists(`/pdfs/${unitId}_pupil_workbook.pdf`);

  const lessonsObj = {};
  for (let L = 1; L <= 6; L++) {
    const lessonId = `lesson_${L}`;
    const pA = pages[2 * L] || '';
    const pARaw = rawPages[2 * L] || '';
    const pB = pages[2 * L + 1] || '';
    const pageNumA = 2 * L + 1;
    const pageNumB = 2 * L + 2;

    const g = guidance[lessonId];
    const dLesson = unitData.lessons[L - 1] || {};
    const dTasks = dLesson.tasks || [];
    const wsInfo = worksheetsMap[lessonId] || {};
    const looseWorksheetPdfUrl = wsInfo.pdf ? assertFileExists(wsInfo.pdf) : '';
    const override = newerUnitsT2T4[unitId] && newerUnitsT2T4[unitId][lessonId];

    // --- SIDE 1 (Tasks 1 & 2) ---
    const pATaskBoxes = pA.split(/<div class="task-box[^"]*">/).slice(1);
    const box1 = pATaskBoxes[0] || '';
    const box2 = pATaskBoxes[1] || '';

    const t1TitleRaw = (box1.match(/<div class="task-title">([\s\S]*?)<\/div>/) || [, ''])[1];
    const t1Title = stripLeadingBadgeLabel(t1TitleRaw, /^TASK\s*1\s*/i);
    const t1Caption = cleanText((box1.match(/<div class="archival-caption">([\s\S]*?)<\/div>/) || [, ''])[1]);
    const t1Clue = cleanText((box1.match(/<div class="src-clue-note">([\s\S]*?)<\/div>/) || [, ''])[1]);
    const t1Visual = resolveSixLessonTask1Visual(unitId, pARaw, t1Caption, dLesson, assetHashMap);
    const t1QRaw = (box1.match(/<p class="q-item">([\s\S]*?)<\/p>/) || [, ''])[1];
    const t1Question = cleanText(t1QRaw).replace(/^1[a-z]?\.\s*/i, '');
    const t1Scaf = parseStarterAndWordBank((box1.match(/<div class="starter-hint">([\s\S]*?)<\/div>/) || [, ''])[1]);
    const t1Model =
      unitCfg.preferDataT1T3 && dTasks[0] && dTasks[0].model_answer
        ? cleanText(dTasks[0].model_answer)
        : cleanText(g.answers.task1);

    const t2TitleRaw = (box2.match(/<div class="task-title">([\s\S]*?)<\/div>/) || [, ''])[1];
    const t2Title = stripLeadingBadgeLabel(t2TitleRaw, /^TASK\s*2\s*/i);
    const t2Events = [...box2.matchAll(/<div class="chrono-row">[\s\S]*?<span>([\s\S]*?)<\/span>\s*<\/div>/g)].map(
      (m) => cleanText(m[1]),
    );
    const t2QuickRaw = (box2.match(/<p class="q-item"[^>]*>([\s\S]*?)<\/p>/) || [, ''])[1];
    const t2QuickPrompt = cleanText(t2QuickRaw).replace(/^2b\.\s*(?:Quick Explain:\s*)?/i, '');
    const rawChronoOrder = override ? override.task2_chrono : parseChronoFromGuidance(g.answers.task2);
    const t2EventOrder = computeChronoEventOrder(unitId, lessonId, t2Events, rawChronoOrder);
    const chronoOrder = [1, 2, 3, 4].map((rank) => ({
      num: rank,
      text: t2Events[t2EventOrder.indexOf(rank)] || '',
    }));
    const quickExplainAnswer = override
      ? override.task2_quick_explain
      : buildQuickExplainFallback(chronoOrder);

    // --- SIDE 2 (Tasks 3, 4 & 5) ---
    const pBTaskBoxes = pB.split(/<div class="task-box[^"]*">/).slice(1);
    const box3 = pBTaskBoxes[0] || '';
    const box4 = pBTaskBoxes[1] || '';
    const box5 = pBTaskBoxes[2] || '';

    const t3TitleRaw = (box3.match(/<div class="task-title">([\s\S]*?)<\/div>/) || [, ''])[1];
    const t3Title = stripLeadingBadgeLabel(t3TitleRaw, /^TASK\s*3\s*/i);
    const t3Question = cleanText((box3.match(/<p class="q-item">([\s\S]*?)<\/p>/) || [, ''])[1]);
    const t3Scaf = parseStarterAndWordBank((box3.match(/<div class="starter-hint">([\s\S]*?)<\/div>/) || [, ''])[1]);
    const t3Model =
      unitCfg.preferDataT1T3 && dTasks[1] && dTasks[1].model_answer
        ? cleanText(dTasks[1].model_answer)
        : cleanText(g.answers.task3);
    const padL = String(L).padStart(2, '0');
    const relSvg = `/units/${unitId}/assets/task3_svg_l${padL}.svg`;
    const hasSvg = fs.existsSync(path.join(ROOT, 'public', relSvg.replace(/^\/+/, '')));
    const svgMeta = KS2_TASK3_SVGS[unitId] && KS2_TASK3_SVGS[unitId][L - 1];
    const headStarters = KS2_HEAD_STARTERS[unitId] && KS2_HEAD_STARTERS[unitId][L - 1];

    const t4TitleRaw = (box4.match(/<div class="task-title">([\s\S]*?)<\/div>/) || [, ''])[1];
    const t4Title = stripLeadingBadgeLabel(t4TitleRaw, /^TASK\s*4\s*/i);
    const personas = [...box4.matchAll(/<div class="head-card">[\s\S]*?<div class="head-name">([\s\S]*?)<\/div>[\s\S]*?<div class="head-prompt">([\s\S]*?)<\/div>/g)].map(
      (m, pIdx) => ({
        name: cleanText(m[1]).replace(/^🗣\s*/, ''),
        prompt: cleanText(m[2]),
        ...(headStarters && (pIdx === 0 ? headStarters.starterA : headStarters.starterB)
          ? { starter: pIdx === 0 ? headStarters.starterA : headStarters.starterB }
          : {}),
      }),
    );
    const viewpoints = override
      ? override.task4_viewpoints
      : parseTwoViewpoints(g.answers.task4, personas);

    const t5TitleRaw = (box5.match(/<div class="task-title">([\s\S]*?)<\/div>/) || [, ''])[1];
    const t5Title = stripLeadingBadgeLabel(t5TitleRaw, /^TASK\s*5\s*/i);
    const t5Question = cleanText((box5.match(/<p class="q-item">([\s\S]*?)<\/p>/) || [, ''])[1]);
    const t5Scaf = parseStarterAndWordBank((box5.match(/<div class="scaffold-bar">([\s\S]*?)<div class="lines-stack">/) || [, box5])[1]);
    const t5Model = cleanText(g.answers.task5_wagoll);

    lessonsObj[lessonId] = {
      lessonId,
      lessonNum: L,
      bookletSpread: `pp. ${pageNumA}–${pageNumB}`,
      looseWorksheetPdfUrl,
      illustrated: {
        tasks: [
          {
            taskNum: 1,
            side: 'Side 1',
            type: 'source_detective',
            badge: 'Source Detective',
            title: t1Title,
            sourceImage: t1Visual.sourceImage,
            sourceAlt: t1Visual.sourceAlt,
            sourceCaption: t1Caption,
            sourceClue: t1Clue,
            prompt: t1Question,
            starter: t1Scaf.starter,
            wordBank: t1Scaf.wordBank,
            modelAnswer: t1Model,
          },
          {
            taskNum: 2,
            side: 'Side 1',
            type: 'chronology',
            badge: 'Chronology',
            title: t2Title,
            prompt: 'Number these four events in chronological order from 1 (Earliest) to 4 (Latest).',
            events: t2Events,
            eventOrder: t2EventOrder,
            quickExplainPrompt: t2QuickPrompt,
            chronoOrder,
            quickExplainAnswer,
            modelAnswer: chronoOrder.map((c) => `${c.num}) ${c.text}`).join(' '),
          },
          {
            taskNum: 3,
            side: 'Side 2',
            type: 'investigation',
            badge: hasSvg ? 'Visual Investigation' : 'Investigation',
            title: t3Title,
            ...(hasSvg ? { visualSvgUrl: relSvg, visualCaption: (svgMeta && svgMeta.caption) || t3Title } : {}),
            prompt: t3Question,
            starter: t3Scaf.starter,
            wordBank: t3Scaf.wordBank,
            modelAnswer: t3Model,
          },
          {
            taskNum: 4,
            side: 'Side 2',
            type: 'thinking_heads',
            badge: 'Thinking Heads',
            title: t4Title,
            prompt: 'Compare both historical viewpoints in full sentences.',
            personas,
            viewpoints,
            modelAnswer: viewpoints.map((v) => `${v.name}: "${v.text}"`).join(' '),
          },
          {
            taskNum: 5,
            side: 'Side 2',
            type: 'big_question',
            badge: 'Big Question • WAGOLL',
            title: t5Title,
            prompt: t5Question,
            starter: t5Scaf.starter,
            wordBank: t5Scaf.wordBank,
            modelAnswer: t5Model,
          },
        ],
      },
    };
  }

  const outObj = {
    unitId,
    unitTitle: unitData.title,
    illustratedPdfUrl,
    lessons: lessonsObj,
  };
  writeJsonIfChanged(path.join(OUT_DIR, `${unitId}.json`), outObj);
  return Object.keys(lessonsObj).length;
}

function parseNumberedList(rawText) {
  const cleaned = cleanText(rawText);
  const firstNumIdx = cleaned.search(/\b1\)\s+/);
  const introNote = firstNumIdx > 0 ? cleaned.slice(0, firstNumIdx).trim() : '';
  const body = firstNumIdx >= 0 ? cleaned.slice(firstNumIdx) : cleaned;
  const segments = body.split(/(?=\b[1-4]\)\s+)/).filter(Boolean);
  const items = segments.map((seg, idx) => {
    const m = seg.match(/^([1-4])\)\s*([^:]{2,75}):\s*([\s\S]+)$/);
    if (m) {
      return { num: Number(m[1]), label: m[2].trim(), text: m[3].trim() };
    }
    const mPlain = seg.match(/^([1-4])\)\s*([\s\S]+)$/);
    return {
      num: mPlain ? Number(mPlain[1]) : idx + 1,
      label: `Part ${idx + 1}`,
      text: (mPlain ? mPlain[2] : seg).trim(),
    };
  });
  return { introNote, items };
}

function parseWw2StepAnswers(rawTask2) {
  const cleaned = cleanText(rawTask2);
  const segments = cleaned.split(/(?=\bStep\s+[1-3]\s*\()/i).filter(Boolean);
  return segments.map((seg, idx) => {
    const m = seg.match(/^Step\s+([1-3])\s*\(([^)]+)\):\s*([\s\S]+)$/i);
    if (m) {
      return { step: Number(m[1]), title: m[2].trim(), text: m[3].trim() };
    }
    return { step: idx + 1, title: `Step ${idx + 1}`, text: seg.trim() };
  });
}

function parseWw2Viewpoints(rawTask4) {
  const cleaned = cleanText(rawTask4);
  const segments = cleaned.split(/(?=Viewpoint\s+[1-2]\s*\()/i).filter(Boolean);
  return segments.map((seg, idx) => {
    const m = seg.match(/^Viewpoint\s+[1-2]\s*\(([^)]+)\):\s*([\s\S]+)$/i);
    if (m) {
      return { name: m[1].trim(), text: m[2].trim() };
    }
    return { name: `Viewpoint ${idx + 1}`, text: seg.trim() };
  });
}

function buildWw2Unit() {
  const unitId = 'ks2_ww2';
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${unitId}.json`), 'utf8'));
  const wsSpec = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'ks2_ww2_worksheets_spec.json'), 'utf8'));
  const { worksheetsMap, guidance } = loadWw2Guidance();
  const illHtml = fs
    .readFileSync(path.join(ROOT, 'public', 'units', unitId, 'pupil_workbook.html'), 'utf8')
    .replace(/data:image\/[^"']+/g, '');
  const pages = illHtml.split(/<div class="wb-page(?:\s|")/).slice(1);

  const illustratedPdfUrl = assertFileExists(`/pdfs/${unitId}_pupil_workbook.pdf`);

  const lessonsObj = {};
  for (let L = 1; L <= 11; L++) {
    const lessonId = `lesson_${L}`;
    const pad = String(L).padStart(2, '0');
    const pA = pages[2 * L] || '';
    const pB = pages[2 * L + 1] || '';
    const pageNumA = 2 * L + 1;
    const pageNumB = 2 * L + 2;

    const g = guidance[lessonId];
    const specLesson = (wsSpec.lessons || [])[L - 1] || {};
    const wsInfo = worksheetsMap[lessonId] || {};
    const looseWorksheetPdfUrl = wsInfo.pdf ? assertFileExists(wsInfo.pdf) : '';

    const cardsA = pA.split(/<div class="task-card(?:\s|")/).slice(1);
    const card1 = cardsA[0] || '';
    const card2 = cardsA[1] || '';

    const cardsB = pB.split(/<div class="task-card(?:\s|")/).slice(1);
    const card3 = cardsB[0] || '';
    const card4 = cardsB[1] || '';
    const card5 = cardsB[2] || '';

    const toPublicWw2Asset = (rel) => {
      const cleaned = String(rel || '').replace(/^\.\.\//, '').replace(/^\/+/, '');
      const full = path.join(ROOT, 'public', 'units', unitId, cleaned);
      if (!cleaned || !fs.existsSync(full)) {
        throw new Error(`Missing ks2_ww2 asset for ${lessonId}: ${full}`);
      }
      return `/units/${unitId}/${cleaned}`;
    };
    let rawSrcB = specLesson.srcBImg;
    if (L === 2) rawSrcB = 'assets/evacuation_map_ks2_pupil.svg';
    if (L === 4) rawSrcB = 'assets/kindertransport_route_map.svg';
    const sourceImage = toPublicWw2Asset(rawSrcB);
    const sourceImage2 = toPublicWw2Asset(specLesson.srcAImg);
    const visualSvgUrl = toPublicWw2Asset(`assets/task3_svg_l${pad}.svg`);

    // Task 1: Source Detective
    const t1Head = cleanText((card1.match(/<span class="task-num-title">([\s\S]*?)<\/span>\s*<span class="task-tag">/) || [, ''])[1]);
    const t1Title = t1Head.replace(/^Task\s*1:\s*/i, '').trim() || cleanText(specLesson.t1Title).replace(/^Task\s*1:\s*/i, '');
    const t1Caption = cleanText((card1.match(/<p class="artifact-caption">([\s\S]*?)<\/p>/) || [, specLesson.srcBCap])[1]);
    const t1Caption2 = cleanText(specLesson.srcACap || '');
    const t1SubQuestions = [...card1.matchAll(/<p class="q-item">([\s\S]*?)<\/p>/g)].map((m) =>
      cleanText(m[1]).replace(/^\d+\.\s*/, ''),
    );
    const t1Parsed = parseNumberedList(g.answers.task1);

    // Task 2: 3-Step Timeline
    const t2Head = cleanText((card2.match(/<span class="task-num-title">([\s\S]*?)<\/span>\s*<span class="task-tag">/) || [, ''])[1]);
    const t2Title = t2Head.replace(/^Task\s*2:\s*/i, '').trim() || cleanText(specLesson.t2Title).replace(/^Task\s*2:\s*/i, '');
    const t2Steps = [...card2.matchAll(/<div class="timeline-step-card">([\s\S]*?)<div class="ruled-lines-box">/g)].map(
      (m, sIdx) => {
        const blk = m[1];
        return {
          step: sIdx + 1,
          badge: cleanText((blk.match(/<div class="step-badge">([\s\S]*?)<\/div>/) || [, ''])[1]),
          title: cleanText((blk.match(/<div class="step-title">([\s\S]*?)<\/div>/) || [, ''])[1]),
          desc: cleanText((blk.match(/<p class="step-desc">([\s\S]*?)<\/p>/) || [, ''])[1]),
          prompt: cleanText((blk.match(/<p class="step-prompt">([\s\S]*?)<\/p>/) || [, ''])[1]),
        };
      },
    );
    const t2StepAnswers = parseWw2StepAnswers(g.answers.task2);

    // Task 3: Visual Investigation Ledger (4 items + Carbon SVG)
    const t3Head = cleanText((card3.match(/<span class="task-num-title">([\s\S]*?)<\/span>\s*<span class="task-tag">/) || [, ''])[1]);
    const t3Title = t3Head.replace(/^Task\s*3:\s*/i, '').trim() || cleanText(specLesson.t3Title).replace(/^Task\s*3:\s*/i, '');
    const t3LedgerItems = [...card3.matchAll(/<div class="ledger-row">[\s\S]*?<div class="ledger-item-title">([\s\S]*?)<\/div>\s*<p class="ledger-reason-prompt">([\s\S]*?)<\/p>/g)].map(
      (m) => ({
        title: cleanText(m[1]).replace(/^\d+\.\s*/, ''),
        prompt: cleanText(m[2]),
      }),
    );
    const t3Parsed = parseNumberedList(g.answers.task3);

    // Task 4: Thinking Heads
    const t4Head = cleanText((card4.match(/<span class="task-num-title">([\s\S]*?)<\/span>/) || [, ''])[1]);
    const t4Title = t4Head.replace(/^Task\s*4:\s*/i, '').trim() || 'Thinking Heads • Two Historical Viewpoints';
    const t4Personas = [...card4.matchAll(/<div class="head-card">[\s\S]*?<span class="head-name">([\s\S]*?)<\/span>[\s\S]*?<p class="thought-prompt">([\s\S]*?)<\/p>/g)].map(
      (m, hIdx) => ({
        name: cleanText(m[1]),
        prompt: cleanText(m[2]),
        starter: (specLesson.t4Heads && specLesson.t4Heads[hIdx] && specLesson.t4Heads[hIdx].starter) || '',
      }),
    );
    const t4Viewpoints = parseWw2Viewpoints(g.answers.task4);

    // Task 5: Historian Mission Challenge (Extended Writing)
    const t5Head = cleanText((card5.match(/<span class="task-num-title">([\s\S]*?)<\/span>/) || [, ''])[1]);
    const t5Title = t5Head.replace(/^Task\s*5:\s*/i, '').trim() || 'Historian Mission Challenge • Answering the Enquiry';
    const t5Prompt = cleanText((card5.match(/<p class="synthesis-header">([\s\S]*?)<\/p>/) || [, ''])[1]).replace(
      /^(?:Enquiry Answer|Historical Postcard|Mission Paragraph|Enquiry Summary):\s*/i,
      '',
    );
    const t5Scaf = parseStarterAndWordBank((card5.match(/<div class="wb-scaffold-strip">([\s\S]*?)<\/div>/) || [, ''])[1]);
    const t5Model = cleanText(g.answers.task5_wagoll);

    lessonsObj[lessonId] = {
      lessonId,
      lessonNum: L,
      bookletSpread: `pp. ${pageNumA}–${pageNumB}`,
      looseWorksheetPdfUrl,
      illustrated: {
        tasks: [
          {
            taskNum: 1,
            side: 'Side 1',
            type: 'source_detective_multi',
            badge: 'Primary Evidence',
            title: t1Title,
            sourceImage,
            sourceAlt: specLesson.srcBAlt || t1Caption,
            sourceCaption: t1Caption,
            sourceImage2,
            sourceAlt2: specLesson.srcAAlt || t1Caption2,
            sourceCaption2: t1Caption2,
            subQuestions: t1SubQuestions,
            prompt: t1SubQuestions[0] || t1Title,
            starter: specLesson.t1Starter || '',
            wordBank: Array.isArray(specLesson.t1WordBank) ? specLesson.t1WordBank : [],
            answerParts: t1Parsed.items,
            modelAnswer: cleanText(g.answers.task1),
          },
          {
            taskNum: 2,
            side: 'Side 1',
            type: 'timeline_3step',
            badge: 'Chronology',
            title: t2Title,
            prompt: 'Complete the 3-step chronological enquiry questions.',
            steps: t2Steps,
            stepAnswers: t2StepAnswers,
            modelAnswer: t2StepAnswers.map((s) => `Step ${s.step} (${s.title}): ${s.text}`).join(' '),
          },
          {
            taskNum: 3,
            side: 'Side 2',
            type: 'visual_investigation',
            badge: 'Visual Investigation',
            title: t3Title,
            visualSvgUrl,
            visualCaption: specLesson.t3Subcap || t3Title,
            prompt: 'Inspect and explain all four evidence clues.',
            starter: specLesson.t3Starter || '',
            wordBank: Array.isArray(specLesson.t3WordBank) ? specLesson.t3WordBank : [],
            ledgerItems: t3LedgerItems,
            introNote: t3Parsed.introNote,
            answerParts: t3Parsed.items,
            modelAnswer: cleanText(g.answers.task3),
          },
          {
            taskNum: 4,
            side: 'Side 2',
            type: 'thinking_heads',
            badge: 'Thinking Heads',
            title: t4Title,
            prompt: 'Write from both historical viewpoints.',
            personas: t4Personas,
            viewpoints: t4Viewpoints,
            modelAnswer: t4Viewpoints.map((v) => `${v.name}: "${v.text}"`).join(' '),
          },
          {
            taskNum: 5,
            side: 'Side 2',
            type: 'big_question',
            badge: 'Extended Writing • WAGOLL',
            title: t5Title,
            prompt: t5Prompt,
            starter: t5Scaf.starter || specLesson.t5Starter || '',
            wordBank: t5Scaf.wordBank.length ? t5Scaf.wordBank : (specLesson.t5WordBank || []),
            modelAnswer: t5Model,
          },
        ],
      },
    };
  }

  const outObj = {
    unitId,
    unitTitle: unitData.title,
    illustratedPdfUrl,
    lessons: lessonsObj,
  };
  writeJsonIfChanged(path.join(OUT_DIR, `${unitId}.json`), outObj);
  return Object.keys(lessonsObj).length;
}

let totalLessons = 0;
for (const cfg of SIX_LESSON_UNITS) {
  const count = buildSixLessonUnit(cfg);
  totalLessons += count;
  console.log(`Built ${cfg.id}: ${count} lessons`);
}
const ww2Count = buildWw2Unit();
totalLessons += ww2Count;
console.log(`Built ks2_ww2: ${ww2Count} lessons`);
console.log(`Done! Total KS2 lessons built: ${totalLessons}`);
