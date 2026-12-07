#!/usr/bin/env node
/**
 * scripts/parse_mock_reviews.cjs
 *
 * Local UK-GDPR-clean batch reader for pupil-exported Mock Review .docx files.
 * Reads embedded HH_MOCK_REVIEW_JSON from docProps/custom.xml (or customXml/item1.xml)
 * using Node's built-in fs + zlib (zero external dependencies).
 *
 * Usage:
 *   node scripts/parse_mock_reviews.cjs <folder-or-docx-file> [--out <output-dir>]
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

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
  // Locate End of Central Directory (0x06054b50) from end of buffer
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

    if (buf.readUInt32LE(localHeaderOffset) !== 0x04034b50) {
      throw new Error(`Invalid Local File Header for ${name}`);
    }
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
  // Handle UTF-16 LE BOM (0xFF 0xFE) which MS Word occasionally emits on customXml parts
  if (rawBuf.length >= 2 && rawBuf[0] === 0xff && rawBuf[1] === 0xfe) {
    return rawBuf.subarray(2).toString('utf16le');
  }
  return rawBuf.toString('utf8');
}

function extractMockReviewFromDocx(filePath) {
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
    throw new Error('No hhMockReview / HH_MOCK_REVIEW_JSON metadata found inside .docx');
  }

  const parsed = JSON.parse(jsonStr);
  return { file: path.basename(filePath), data: parsed };
}

function extractMockReviewFromPdf(filePath) {
  const raw = fs.readFileSync(filePath).toString('latin1');
  const m = raw.match(/HH_MOCK_REVIEW_B64:([A-Za-z0-9+/=]+):END_HH/);
  if (!m) {
    throw new Error('No HH_MOCK_REVIEW_B64 metadata found inside .pdf');
  }
  const jsonStr = Buffer.from(m[1], 'base64').toString('utf8');
  const parsed = JSON.parse(jsonStr);
  return { file: path.basename(filePath), data: parsed };
}

function extractMockReview(filePath) {
  if (/\.pdf$/i.test(filePath)) {
    return extractMockReviewFromPdf(filePath);
  }
  return extractMockReviewFromDocx(filePath);
}

function csvCell(val) {
  const s = String(val ?? '');
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function median(nums) {
  if (!nums.length) return 0;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function collectReviewFiles(targetPath) {
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) {
    return [targetPath];
  }
  const byStem = new Map();
  const entries = fs
    .readdirSync(targetPath)
    .filter((f) => /\.(pdf|docx)$/i.test(f) && !f.startsWith('~$'))
    .sort();
  for (const f of entries) {
    const stem = f.replace(/\.(pdf|docx)$/i, '').toLowerCase();
    const full = path.join(targetPath, f);
    const isPdf = /\.pdf$/i.test(f);
    // Prefer .pdf over .docx when both exist with the same basename
    if (!byStem.has(stem) || isPdf) {
      byStem.set(stem, full);
    }
  }
  return [...byStem.values()];
}

function run() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    console.log('Usage: node scripts/parse_mock_reviews.cjs <folder-or-file> [--out <output-dir>]');
    process.exit(0);
  }

  const targetPath = path.resolve(args[0]);
  const outFlagIdx = args.indexOf('--out');
  const outDir =
    outFlagIdx !== -1 && args[outFlagIdx + 1]
      ? path.resolve(args[outFlagIdx + 1])
      : fs.statSync(targetPath).isDirectory()
        ? targetPath
        : path.dirname(targetPath);

  if (!fs.existsSync(targetPath)) {
    console.error(`Target not found: ${targetPath}`);
    process.exit(1);
  }

  const reviewFiles = collectReviewFiles(targetPath);
  if (reviewFiles.length === 0) {
    console.error(`No .pdf or .docx files found in: ${targetPath}`);
    process.exit(1);
  }

  const pupils = [];
  const errors = [];

  for (const fp of reviewFiles) {
    try {
      pupils.push(extractMockReview(fp));
    } catch (err) {
      errors.push({ file: path.basename(fp), error: err.message });
    }
  }

  if (pupils.length === 0) {
    console.error('Could not extract mock review data from any .pdf or .docx file:', errors);
    process.exit(1);
  }

  // Class aggregation
  const overallScores = [];
  const overallPcts = [];
  const paperStats = new Map();
  const questionStats = new Map();
  const trapCounts = new Map();
  const topicLost = new Map();
  const lowRevisionPupils = [];

  const csvRows = [];
  const headers = [
    'File',
    'Pupil',
    'Class',
    'TargetGrade',
    'IndicativeGrade',
    'OverallScore',
    'OverallMax',
    'OverallPct',
    'Paper1',
    'Paper2B',
    'Paper2P',
    'Paper3',
    'RevisionHabits',
    'KnowledgeLost',
    'TechniqueLost',
    'PacingLost',
    'TopWeakTopics',
    'TopTraps',
    'Notes',
    'CoachingBand',
    'GreenPenCompleted',
    'GreenPenResponse',
  ];
  csvRows.push(headers.map(csvCell).join(','));

  for (const entry of pupils) {
    const d = entry.data;
    const p = d.pupil || {};
    const sum = d.summary || {};
    const papers = Array.isArray(d.papers) ? d.papers : [];
    const habits = Array.isArray(p.revisionHabits) ? p.revisionHabits : [];

    overallScores.push(Number(sum.totalScore || 0));
    overallPcts.push(Number(sum.overallPct || 0));

    if (
      habits.some((h) => /no revision|limited/i.test(h))
    ) {
      lowRevisionPupils.push({
        name: p.name || entry.file,
        className: p.className || '',
        habits,
      });
    }

    const paperCellMap = { p1: '', p2b: '', p2p: '', p3: '' };
    const allNotes = [];
    const pupilTraps = [];

    for (const pap of papers) {
      paperCellMap[pap.slot] = `${pap.score}/${pap.maxMarks} (${pap.pct}%)`;
      if (!paperStats.has(pap.slot)) {
        paperStats.set(pap.slot, { label: pap.paperLabel, scores: [], pcts: [] });
      }
      paperStats.get(pap.slot).scores.push(Number(pap.score || 0));
      paperStats.get(pap.slot).pcts.push(Number(pap.pct || 0));

      for (const q of pap.questions || []) {
        if (q.entered) {
          const qKey = `${pap.paperLabel} • ${q.label}`;
          if (!questionStats.has(qKey)) {
            questionStats.set(qKey, { key: qKey, totalScore: 0, totalMax: 0, count: 0 });
          }
          const qs = questionStats.get(qKey);
          qs.totalScore += Number(q.score || 0) + Number(q.spagScore || 0);
          qs.totalMax += Number(q.maxMarks || 0) + Number(q.spagMax || 0);
          qs.count += 1;
        }

        for (const r of q.selectedReasons || []) {
          const tKey = `[${r.cat}] ${r.label}`;
          trapCounts.set(tKey, (trapCounts.get(tKey) || 0) + 1);
          pupilTraps.push(`${q.label}: ${r.label}`);
        }

        if (q.note) {
          allNotes.push(`${q.label}: ${q.note}`);
        }
      }
    }

    for (const wt of d.topWeakTopics || []) {
      const k = `${wt.paperShort} — ${wt.keyTopicTitle}`;
      topicLost.set(k, (topicLost.get(k) || 0) + Number(wt.lostMarks || 0));
    }

    const lostCat = sum.lostByCategory || {};
    const topWeakStr = (d.topWeakTopics || [])
      .map((t) => `${t.keyTopicTitle} (-${t.lostMarks})`)
      .join(' | ');
    const gp = d.greenPenFix || {};
    const bandLabel = sum.coachingBand?.badge || sum.coachingBand?.id || '';

    csvRows.push(
      [
        entry.file,
        p.name || '',
        p.className || '',
        p.targetGrade || '',
        sum.indicativeGrade || '',
        sum.totalScore ?? '',
        sum.totalMax ?? '',
        sum.overallPct ?? '',
        paperCellMap.p1,
        paperCellMap.p2b,
        paperCellMap.p2p,
        paperCellMap.p3,
        habits.join('; '),
        lostCat.K ?? 0,
        lostCat.T ?? 0,
        lostCat.P ?? 0,
        topWeakStr,
        pupilTraps.slice(0, 6).join(' | '),
        allNotes.join(' | '),
        bandLabel,
        gp.completed ? 'Yes' : 'No',
        String(gp.response || '').replace(/\s+/g, ' ').trim(),
      ]
        .map(csvCell)
        .join(','),
    );
  }

  const meanOverall = Math.round((overallScores.reduce((a, b) => a + b, 0) / pupils.length) * 10) / 10;
  const meanPct = Math.round((overallPcts.reduce((a, b) => a + b, 0) / pupils.length) * 10) / 10;
  const medianOverall = median(overallScores);

  const lowestQuestions = [...questionStats.values()]
    .map((q) => ({
      question: q.key,
      avgPct: q.totalMax > 0 ? Math.round((q.totalScore / q.totalMax) * 100) : 0,
      responses: q.count,
    }))
    .sort((a, b) => a.avgPct - b.avgPct)
    .slice(0, 5);

  const topTraps = [...trapCounts.entries()]
    .map(([trap, count]) => ({ trap, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const weakestTopics = [...topicLost.entries()]
    .map(([topic, lostMarks]) => ({ topic, lostMarks }))
    .sort((a, b) => b.lostMarks - a.lostMarks)
    .slice(0, 5);

  fs.mkdirSync(outDir, { recursive: true });
  const csvOutPath = path.join(outDir, 'mock_review_class_summary.csv');
  const jsonOutPath = path.join(outDir, 'mock_review_class_analysis.json');

  fs.writeFileSync(csvOutPath, csvRows.join('\n'), 'utf8');
  fs.writeFileSync(
    jsonOutPath,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        pupilCount: pupils.length,
        errors,
        classStats: {
          meanOverallScore: meanOverall,
          medianOverallScore: medianOverall,
          meanOverallPct: meanPct,
          lowestQuestions,
          topTraps,
          weakestTopics,
          lowRevisionPupils,
        },
        pupils: pupils.map((p) => ({ file: p.file, ...p.data })),
      },
      null,
      2,
    ),
    'utf8',
  );

  const gpDoneCount = pupils.filter((p) => p.data?.greenPenFix?.completed).length;
  const gpWithTextCount = pupils.filter((p) => String(p.data?.greenPenFix?.response || '').trim().length > 0).length;

  console.log('\n============================================================');
  console.log('  THE HISTORY REVISION HUB — WHOLE-CLASS THERAPY REPORT');
  console.log('============================================================');
  console.log(`Pupils parsed: ${pupils.length}${errors.length ? ` (${errors.length} skipped)` : ''}`);
  console.log(`Class Mean: ${meanOverall} marks (${meanPct}%) | Median: ${medianOverall} marks`);
  console.log(`Green-Pen Fixes: ${gpDoneCount}/${pupils.length} marked done (${gpWithTextCount} with written rewrite)`);
  console.log('\nPer-Paper Class Averages:');
  for (const [, ps] of paperStats.entries()) {
    const avgS = Math.round((ps.scores.reduce((a, b) => a + b, 0) / ps.scores.length) * 10) / 10;
    const avgP = Math.round((ps.pcts.reduce((a, b) => a + b, 0) / ps.pcts.length) * 10) / 10;
    console.log(`  - ${ps.label}: ${avgS} marks (${avgP}%)`);
  }
  console.log('\nTop 5 Lowest-Scoring Questions:');
  lowestQuestions.forEach((q, i) => console.log(`  ${i + 1}. ${q.question} — ${q.avgPct}% avg (n=${q.responses})`));
  console.log('\nTop 5 Recurring Examiner Traps:');
  topTraps.forEach((t, i) => console.log(`  ${i + 1}. ${t.trap} (${t.count} pupil flags)`));
  console.log('\nWeakest Key Topics Across Class:');
  weakestTopics.forEach((t, i) => console.log(`  ${i + 1}. ${t.topic} (${t.lostMarks} total dropped marks)`));
  console.log(`\nPupils Flagging No / Limited Revision (${lowRevisionPupils.length}):`);
  lowRevisionPupils.forEach((lp) => console.log(`  - ${lp.name} (${lp.className || '—'}): ${lp.habits.join(', ')}`));
  console.log('\nOutputs written:');
  console.log(`  CSV : ${csvOutPath}`);
  console.log(`  JSON: ${jsonOutPath}`);
  console.log('============================================================\n');
}

run();
