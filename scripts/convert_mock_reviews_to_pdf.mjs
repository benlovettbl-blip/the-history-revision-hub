#!/usr/bin/env node
/**
 * scripts/convert_mock_reviews_to_pdf.mjs
 *
 * Non-destructive batch converter that upgrades existing pupil-exported Mock Review `.docx`
 * files (including Round 1 and Round 2 files) into the Option A Executive PDF ("Careers Dossier")
 * using `buildReviewAnalysisPayload` + `buildMockReviewPdfBytes`.
 *
 * Includes a stem-first question resolver so older questionIds that shifted in later
 * `mock_review_index/*.json` updates never mis-assign a wrong question stem.
 *
 * Usage:
 *   node scripts/convert_mock_reviews_to_pdf.mjs <file-or-dir>... --out <output-dir>
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { registerHooks } from 'node:module';

registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.css')) {
      return { shortCircuit: true, format: 'module', source: 'export default 0;' };
    }
    return nextLoad(url, context);
  },
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const { buildReviewAnalysisPayload, EDEXCEL_OPTIONS } = await import('../src/mock_review_studio.js');
const { buildMockReviewPdfBytes } = await import('../src/utils/client_pdf_builder.js');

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

function resolveQuestionIdSafely(q, unitMockIndex) {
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
      return (
        cNorm === origStemNorm ||
        (prefix.length >= 20 && cNorm.startsWith(prefix)) ||
        (cNorm.length >= 20 && origStemNorm.startsWith(cNorm.slice(0, 48)))
      );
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

function reconstructStateFromJson(origJson, manualHowIRevised, loadedMockIndices) {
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
      const resolved = resolveQuestionIdSafely(q, unitMockIndex);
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
    greenPenFix: origJson.greenPenFix
      ? {
          targetQId: origJson.greenPenFix.targetQId || '',
          response: String(origJson.greenPenFix.response || ''),
          completed: Boolean(origJson.greenPenFix.completed),
        }
      : undefined,
    sessionChecks: Array.isArray(origJson.sessionChecks) ? [...origJson.sessionChecks] : [false, false, false],
  };
}

function parseCliArgs(argv) {
  const inputs = [];
  let outDir = '';
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out' && argv[i + 1]) {
      outDir = path.resolve(argv[++i]);
    } else if (!a.startsWith('--')) {
      inputs.push(path.resolve(a));
    }
  }
  if (inputs.length === 0 || !outDir) {
    console.error('Usage: node scripts/convert_mock_reviews_to_pdf.mjs <file-or-dir>... --out <output-dir>');
    process.exit(1);
  }
  return { inputs, outDir };
}

function expandInputs(inputs) {
  const files = [];
  for (const p of inputs) {
    if (!fs.existsSync(p)) {
      console.warn(`Skipping missing path: ${p}`);
      continue;
    }
    const st = fs.statSync(p);
    if (st.isFile()) {
      if (p.toLowerCase().endsWith('.docx') && !path.basename(p).startsWith('~$')) {
        files.push(p);
      }
    } else if (st.isDirectory()) {
      for (const f of fs.readdirSync(p).sort()) {
        if (f.toLowerCase().endsWith('.docx') && !f.startsWith('~$')) {
          files.push(path.join(p, f));
        }
      }
    }
  }
  return files;
}

async function main() {
  const { inputs, outDir } = parseCliArgs(process.argv.slice(2));
  const files = expandInputs(inputs);
  if (files.length === 0) {
    console.error('No .docx files found in specified inputs.');
    process.exit(1);
  }

  fs.mkdirSync(outDir, { recursive: true });
  const { loadedSpecs, loadedMockIndices } = loadSpecsAndIndices();

  for (const srcPath of files) {
    const fname = path.basename(srcPath);
    let extracted;
    try {
      extracted = extractDocxData(srcPath);
    } catch (err) {
      console.log(`Skipped (not a Hub mock review): ${fname} (${err.message})`);
      continue;
    }
    const { json: origJson, manualHowIRevised } = extracted;
    const state = reconstructStateFromJson(origJson, manualHowIRevised, loadedMockIndices);
    const payload = buildReviewAnalysisPayload(state, loadedSpecs, loadedMockIndices);
    if (origJson.dateLabel) {
      payload.dateLabel = origJson.dateLabel;
    }

    const pdfBytes = await buildMockReviewPdfBytes(payload);
    const pdfName = fname.replace(/\.docx$/i, '.pdf');
    const destPath = path.join(outDir, pdfName);
    fs.writeFileSync(destPath, pdfBytes);

    console.log(
      `PDF Built: ${pdfName} | ${payload.pupil.name} | ${payload.summary.totalScore}/${payload.summary.totalMax} (Grade ${payload.summary.indicativeGrade}) | Papers: ${payload.papers.length} | Pages: ${1 + payload.papers.length}`,
    );
  }
}

main();
