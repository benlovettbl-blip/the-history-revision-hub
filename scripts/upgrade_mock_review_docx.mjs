#!/usr/bin/env node
/**
 * scripts/upgrade_mock_review_docx.mjs
 *
 * Reads existing pupil-exported Mock Review `.docx` files (which embed the full
 * `<hhMockReview>` JSON payload + any manual Word text edits), runs them through
 * the upgraded `buildReviewAnalysisPayload` + `buildMockReviewDocxBytes` single
 * source of truth, and writes updated `.docx` files to `--out`.
 *
 * Usage:
 *   node scripts/upgrade_mock_review_docx.mjs "<input-dir>" [--out "<output-dir>"] [--backup "<backup-dir>"] [--p2p-preset cme_mock_a]
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { registerHooks } from 'node:module';

registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.css')) {
      return { shortCircuit: true, format: 'module', source: 'export default "";' };
    }
    return nextLoad(url, context);
  },
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const { buildReviewAnalysisPayload, EDEXCEL_OPTIONS } = await import('../src/mock_review_studio.js');
const { buildMockReviewDocxBytes } = await import('../src/utils/client_docx_builder.js');

function unescapeXml(str) {
  return String(str || '')
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&');
}

function readZipEntries(buf) {
  const entries = new Map();
  const minOffset = Math.max(0, buf.length - 65557);
  let eocdOffset = -1;
  for (let i = buf.length - 22; i >= minOffset; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error('Invalid ZIP/DOCX archive: EOCD signature not found.');
  }

  const totalEntries = buf.readUInt16LE(eocdOffset + 10);
  let cdOffset = buf.readUInt32LE(eocdOffset + 16);

  for (let idx = 0; idx < totalEntries; idx++) {
    if (buf.readUInt32LE(cdOffset) !== 0x02014b50) {
      throw new Error('Invalid ZIP Central Directory header.');
    }
    const method = buf.readUInt16LE(cdOffset + 10);
    const compSize = buf.readUInt32LE(cdOffset + 20);
    const nameLen = buf.readUInt16LE(cdOffset + 28);
    const extraLen = buf.readUInt16LE(cdOffset + 30);
    const commentLen = buf.readUInt16LE(cdOffset + 32);
    const localHeaderOffset = buf.readUInt32LE(cdOffset + 42);
    const name = buf.subarray(cdOffset + 46, cdOffset + 46 + nameLen).toString('utf8');

    const localNameLen = buf.readUInt16LE(localHeaderOffset + 26);
    const localExtraLen = buf.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const rawSlice = buf.subarray(dataStart, dataStart + compSize);

    entries.set(name, () => {
      if (method === 0) return rawSlice;
      if (method === 8) return zlib.inflateRawSync(rawSlice);
      throw new Error(`Unsupported ZIP compression method ${method} on ${name}`);
    });

    cdOffset += 46 + nameLen + extraLen + commentLen;
  }

  return entries;
}

function decodeXmlBuffer(rawBuf) {
  if (rawBuf.length >= 2 && rawBuf[0] === 0xff && rawBuf[1] === 0xfe) {
    return rawBuf.subarray(2).toString('utf16le');
  }
  return rawBuf.toString('utf8');
}

function extractDocxData(filePath) {
  const buf = fs.readFileSync(filePath);
  const entries = readZipEntries(buf);

  let jsonStr = '';
  for (const [entryName, loader] of entries.entries()) {
    if (/^customXml\/item\d+\.xml$/i.test(entryName)) {
      const xml = decodeXmlBuffer(loader());
      const m = xml.match(/<hhMockReview[^>]*>([\s\S]*?)<\/hhMockReview>/i);
      if (m) {
        jsonStr = unescapeXml(m[1]);
        break;
      }
    }
  }

  if (!jsonStr && entries.has('docProps/custom.xml')) {
    const xml = decodeXmlBuffer(entries.get('docProps/custom.xml')());
    const propMatch = xml.match(
      /<property[^>]*name=["']HH_MOCK_REVIEW_JSON["'][^>]*>[\s\S]*?<vt:lpwstr>([\s\S]*?)<\/vt:lpwstr>/i,
    );
    if (propMatch) {
      jsonStr = unescapeXml(propMatch[1]);
    }
  }

  if (!jsonStr) {
    throw new Error(`No embedded mock review JSON found in ${path.basename(filePath)}`);
  }

  const json = JSON.parse(jsonStr);

  // Check word/document.xml for any manual edit to "How I Revised:"
  let manualHowIRevised = '';
  if (entries.has('word/document.xml')) {
    const docXml = decodeXmlBuffer(entries.get('word/document.xml')());
    const paras = [...docXml.matchAll(/<w:p\b[^>]*>([\s\S]*?)<\/w:p>/g)]
      .map((m) => unescapeXml(m[1].replace(/<[^>]+>/g, '')).trim())
      .filter(Boolean);
    const revPara = paras.find((p) => /^How I Revised\s*:/i.test(p));
    if (revPara) {
      const val = revPara.replace(/^How I Revised\s*:\s*/i, '').trim();
      if (val && !/^Not recorded$/i.test(val)) {
        manualHowIRevised = val;
      }
    }
  }

  return { json, manualHowIRevised };
}

function loadSpecsAndIndices() {
  const loadedSpecs = new Map();
  const loadedMockIndices = new Map();

  for (const opt of EDEXCEL_OPTIONS) {
    const spPath = path.join(ROOT, 'public', opt.specFile.replace(/^\//, ''));
    if (fs.existsSync(spPath)) {
      loadedSpecs.set(opt.specFile, JSON.parse(fs.readFileSync(spPath, 'utf8')));
    }
    if (opt.unitId) {
      const idxPath = path.join(ROOT, 'public', 'data', 'mock_review_index', `${opt.unitId}.json`);
      if (fs.existsSync(idxPath)) {
        loadedMockIndices.set(opt.unitId, JSON.parse(fs.readFileSync(idxPath, 'utf8')));
      }
    }
  }

  return { loadedSpecs, loadedMockIndices };
}

function normalizeStemForMatch(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[‘’'“”"]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function resolveQuestionIdSafely(q, paper, unitMockIndex) {
  const slotGroupMap = {
    p1_q1a: 'p1_q1', p1_q1b: 'p1_q1', p1_q2a: 'p1_q2a', p1_q2b: 'p1_q2b', p1_q3: 'p1_q3', p1_q4: 'p1_q4', p1_q56: 'p1_q56',
    p2p_q1a: 'p2p_q1', p2p_q1b: 'p2p_q1', p2p_q2: 'p2p_q2', p2p_q3a: 'p2p_q3', p2p_q3b: 'p2p_q3',
    p2b_q1a: 'p2b_q1', p2b_q1b: 'p2b_q1', p2b_q2: 'p2b_q2', p2b_q34: 'p2b_q34',
    p3_q1: 'p3_q1', p3_q2: 'p3_q2', p3_q3a: 'p3_q3a', p3_q3b: 'p3_q3b', p3_q3c: 'p3_q3c', p3_q3d: 'p3_q3d',
  };
  const slotGroup = slotGroupMap[q.id];
  const candidates = (slotGroup && unitMockIndex?.questionsBySlot?.[slotGroup]) || [];
  const origStemNorm = normalizeStemForMatch(q.questionStem || '');
  const ktId = q.keyTopicId && q.keyTopicId !== 'Not selected' && q.keyTopicId !== 'general' ? q.keyTopicId : '';

  if (origStemNorm) {
    const prefix = origStemNorm.slice(0, 48);
    const stemMatch = candidates.find((c) => {
      const cNorm = normalizeStemForMatch(c.stem || '');
      return cNorm === origStemNorm || (prefix.length >= 20 && cNorm.startsWith(prefix)) || (cNorm.length >= 20 && origStemNorm.startsWith(cNorm.slice(0, 48)));
    });
    if (stemMatch) {
      return { questionId: stemMatch.id, ktId: ktId || stemMatch.ktId || '', preservedStem: stemMatch.stem };
    }
    return { questionId: '', ktId, preservedStem: q.questionStem || '' };
  }

  if (q.questionId) {
    const byId = candidates.find((c) => c.id === q.questionId);
    if (byId && (!ktId || !byId.ktId || byId.ktId === ktId)) {
      return { questionId: byId.id, ktId: ktId || byId.ktId || '', preservedStem: '' };
    }
  }

  return { questionId: '', ktId, preservedStem: '' };
}

function reconstructStateFromJson(origJson, manualHowIRevised, loadedMockIndices, p2pPresetId, p3TopicsMap) {
  const pupil = origJson.pupil || {};
  const papers = Array.isArray(origJson.papers) ? origJson.papers : [];

  const satPapers = { p1: false, p2b: false, p2p: false, p3: false };
  const selectedOptions = { p1: '11', p2b: 'B4', p2p: 'P5', p3: '31' };
  const selectedMockPapers = { p1: '', p2b: '', p2p: '', p3: '' };
  const responses = {};

  for (const paper of papers) {
    const slot = paper.slot;
    if (!slot) continue;
    satPapers[slot] = true;
    if (paper.code) {
      selectedOptions[slot] = paper.code;
    }
    const opt = EDEXCEL_OPTIONS.find((o) => o.code === selectedOptions[slot]);
    const unitMockIndex = opt?.unitId ? loadedMockIndices.get(opt.unitId) || null : null;

    for (const q of paper.questions || []) {
      const hasScore = Boolean(q.entered);
      const resolved = resolveQuestionIdSafely(q, paper, unitMockIndex);
      const existingClue = String(q.topicClue || '').trim();
      const stemAsClue = !existingClue && !resolved.questionId && resolved.preservedStem ? resolved.preservedStem : '';
      responses[q.id] = {
        score: hasScore ? Number(q.score ?? 0) : null,
        spagScore: typeof q.spagScore === 'number' ? q.spagScore : null,
        notAttempted: Boolean(q.notAttempted),
        choice: q.choice || '',
        ktId: resolved.ktId,
        questionId: resolved.questionId,
        preservedStem: resolved.preservedStem,
        topicClue: existingClue || stemAsClue,
        reasons: Array.isArray(q.selectedReasons) ? q.selectedReasons.map((r) => r.id).filter(Boolean) : [],
        spagReasons: Array.isArray(q.spagReasons) ? [...q.spagReasons] : [],
        note: String(q.note || ''),
      };
    }
  }

  // Apply optional p2p preset (e.g. cme_mock_a) deterministically
  if (p2pPresetId && satPapers.p2p && selectedOptions.p2p === 'P5') {
    const cmeIdx = loadedMockIndices.get('cme_new');
    const mp = cmeIdx?.mockPapers?.find((m) => m.id === p2pPresetId);
    if (mp && mp.slots) {
      selectedMockPapers.p2p = p2pPresetId;
      const allP2pQs = [
        ...(cmeIdx.questionsBySlot?.p2p_q1 || []),
        ...(cmeIdx.questionsBySlot?.p2p_q2 || []),
        ...(cmeIdx.questionsBySlot?.p2p_q3 || []),
      ];
      const findQ = (qId) => allP2pQs.find((x) => x.id === qId) || null;

      // Compulsory Q1(a), Q1(b), Q2
      for (const slotKey of ['p2p_q1a', 'p2p_q1b', 'p2p_q2']) {
        const qId = mp.slots[slotKey];
        const qObj = findQ(qId);
        if (qObj && responses[slotKey]) {
          responses[slotKey].questionId = qObj.id;
          if (!responses[slotKey].ktId && qObj.ktId) {
            responses[slotKey].ktId = qObj.ktId;
          }
        }
      }

      // Q3(a) & Q3(b): map ONLY when recorded ktId cleanly matches one of the 3 options
      const q3Opts = (mp.slots.p2p_q3_options || []).map(findQ).filter(Boolean);
      for (const slotKey of ['p2p_q3a', 'p2p_q3b']) {
        const resp = responses[slotKey];
        if (!resp || !resp.ktId) continue;
        const match = q3Opts.find((o) => o.ktId === resp.ktId);
        if (match) {
          resp.questionId = match.id;
        }
      }
    }
  }

  // Apply optional copyright-free Hub Paper 3 topic/lesson map (no Pearson stems)
  if (p3TopicsMap && satPapers.p3 && selectedOptions.p3 === '33') {
    for (const [slotKey, cfg] of Object.entries(p3TopicsMap)) {
      const resp = responses[slotKey];
      if (!resp) continue;
      if (cfg.ktId && !resp.ktId) {
        resp.ktId = cfg.ktId;
      }
      // Clear any previous copyrighted questionId on Paper 3
      resp.questionId = '';
    }
  }

  const revisionHabits = Array.isArray(pupil.revisionHabits) ? [...pupil.revisionHabits] : [];
  let revisionHabitOther = String(pupil.revisionHabitOther || '').trim();

  if (manualHowIRevised && revisionHabits.length === 0 && !revisionHabitOther) {
    revisionHabitOther = manualHowIRevised;
    if (/cram/i.test(manualHowIRevised) && !revisionHabits.includes('Last-minute cramming')) {
      revisionHabits.push('Last-minute cramming');
    }
    if (/flashcard/i.test(manualHowIRevised) && !revisionHabits.includes('Made & tested flashcards (from guide/notes)')) {
      revisionHabits.push('Made & tested flashcards (from guide/notes)');
    }
  }

  return {
    pupilName: String(pupil.name || ''),
    className: String(pupil.className || ''),
    targetGrade: String(pupil.targetGrade || ''),
    revisionHabits,
    revisionHabitOther,
    selectedOptions,
    selectedMockPapers,
    satPapers,
    responses,
  };
}

function applyCopyrightFreeP3TopicLinks(payload, p3TopicsMap) {
  if (!p3TopicsMap || !Array.isArray(payload.topWeakTopics)) return;
  const origin = 'https://historyrevisionhub.co.uk';
  const p3Paper = (payload.papers || []).find((p) => p.slot === 'p3' && p.code === '33');
  if (!p3Paper) return;

  // Map each keyTopicId that lost marks in p3 to the matching Hub lessons (zero Pearson wording)
  const ktLessonsMap = new Map();
  for (const q of p3Paper.questions || []) {
    q.questionId = '';
    q.questionStem = '';
    if (!q.lostMarks || q.lostMarks <= 0) continue;
    const cfg = p3TopicsMap[q.id];
    const resolvedKt = q.keyTopicId || cfg?.ktId;
    if (!resolvedKt || resolvedKt === 'Not selected') continue;

    // For Q2, respect pupil's ktId if they picked KT4 (opposition) vs KT3 (involvement)
    let targets = cfg?.lessons || [];
    if (q.id === 'p3_q2' && resolvedKt === 'key-topic-4' && cfg?.kt4Lessons) {
      targets = cfg.kt4Lessons;
    } else if (q.id === 'p3_q2' && resolvedKt === 'key-topic-3' && cfg?.kt3Lessons) {
      targets = cfg.kt3Lessons;
    }

    if (!ktLessonsMap.has(resolvedKt)) ktLessonsMap.set(resolvedKt, []);
    for (const lt of targets) {
      if (!ktLessonsMap.get(resolvedKt).some((x) => x.lessonId === lt.lessonId && x.stageNum === lt.stageNum)) {
        ktLessonsMap.get(resolvedKt).push(lt);
      }
    }
  }

  payload.topWeakTopics = payload.topWeakTopics.map((topic) => {
    if (topic.paperSlot !== 'p3' || topic.unitId !== 'usa') return topic;
    const targets = ktLessonsMap.get(topic.keyTopicId) || [];
    if (targets.length === 0) return topic;

    const newLinks = targets.slice(0, 3).map((lt) => {
      const stagePart = lt.stageNum ? `&stage=${lt.stageNum}` : '';
      return {
        label: lt.label,
        url: `${origin}/?view=lessons&unit=usa&lesson=${encodeURIComponent(lt.lessonId)}${stagePart}`,
        action: lt.stageNum ? 'lesson-block' : 'lesson',
        unitId: 'usa',
      };
    });
    newLinks.push({
      label: 'Topic Quiz & Flashcards',
      url: `${origin}/?view=quiz&unit=usa`,
      action: 'interactive',
      unitId: 'usa',
    });
    return { ...topic, links: newLinks };
  });
}

function parseCliArgs(argv) {
  const positional = [];
  let outDir = '';
  let backupDir = '';
  let p2pPreset = '';
  let p3TopicsFile = '';

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out' && argv[i + 1]) {
      outDir = path.resolve(argv[++i]);
    } else if (a === '--backup' && argv[i + 1]) {
      backupDir = path.resolve(argv[++i]);
    } else if (a === '--p2p-preset' && argv[i + 1]) {
      p2pPreset = argv[++i];
    } else if (a === '--p3-topics' && argv[i + 1]) {
      p3TopicsFile = path.resolve(argv[++i]);
    } else if (!a.startsWith('--')) {
      positional.push(a);
    }
  }

  if (positional.length === 0) {
    console.error(
      'Usage: node scripts/upgrade_mock_review_docx.mjs "<input-dir>" [--out "<output-dir>"] [--backup "<backup-dir>"] [--p2p-preset cme_mock_a] [--p3-topics "<json-file>"]',
    );
    process.exit(1);
  }

  const inputDir = path.resolve(positional[0]);
  if (!outDir) outDir = path.join(inputDir, 'upgraded');
  return { inputDir, outDir, backupDir, p2pPreset, p3TopicsFile };
}

function main() {
  const { inputDir, outDir, backupDir, p2pPreset, p3TopicsFile } = parseCliArgs(process.argv.slice(2));
  if (!fs.existsSync(inputDir)) {
    console.error(`Input folder not found: ${inputDir}`);
    process.exit(1);
  }

  const p3TopicsMap = p3TopicsFile && fs.existsSync(p3TopicsFile)
    ? JSON.parse(fs.readFileSync(p3TopicsFile, 'utf8'))
    : null;

  const files = fs
    .readdirSync(inputDir)
    .filter((f) => f.toLowerCase().endsWith('.docx') && !f.startsWith('~$'))
    .sort();

  if (files.length === 0) {
    console.error(`No .docx files found in ${inputDir}`);
    process.exit(1);
  }

  fs.mkdirSync(outDir, { recursive: true });
  if (backupDir) fs.mkdirSync(backupDir, { recursive: true });

  const { loadedSpecs, loadedMockIndices } = loadSpecsAndIndices();

  for (const fname of files) {
    const srcPath = path.join(inputDir, fname);
    if (backupDir) {
      fs.copyFileSync(srcPath, path.join(backupDir, fname));
    }

    const { json: origJson, manualHowIRevised } = extractDocxData(srcPath);
    const state = reconstructStateFromJson(origJson, manualHowIRevised, loadedMockIndices, p2pPreset, p3TopicsMap);
    const payload = buildReviewAnalysisPayload(state, loadedSpecs, loadedMockIndices);
    applyCopyrightFreeP3TopicLinks(payload, p3TopicsMap);
    if (origJson.dateLabel) {
      payload.dateLabel = origJson.dateLabel;
    }

    const upgradedBytes = buildMockReviewDocxBytes(payload);
    const destPath = path.join(outDir, fname);
    fs.writeFileSync(destPath, upgradedBytes);

    console.log(
      `Upgraded: ${fname} | ${payload.pupil.name} | ${payload.summary.totalScore}/${payload.summary.totalMax} (Grade ${payload.summary.indicativeGrade}) | Grade7-9 tips: ${payload.grade79Guidance.length} | TopTopics: ${payload.topWeakTopics.length}`,
    );
  }
}

main();
