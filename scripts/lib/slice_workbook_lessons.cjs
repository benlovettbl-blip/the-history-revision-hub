/**
 * scripts/lib/slice_workbook_lessons.cjs
 *
 * Reusable 1-to-1 per-lesson PDF slicer for KS3 & GCSE Pupil Workbooks.
 * Slices contiguous enquiry page ranges directly out of the compiled master PDF
 * so per-lesson printable handouts stay 100% identical to the master booklet.
 */

const fs = require('fs');
const path = require('path');
const { PDFDocument } = require('pdf-lib');
const pdfParse = require('pdf-parse');

const ROOT_DIR = path.resolve(__dirname, '..', '..');

/**
 * Slice per-lesson PDFs from a compiled master workbook PDF and verify every
 * output file's physical page count with pdf-parse.
 *
 * @param {Object} opts
 * @param {string} opts.masterPdfPath Absolute path to the compiled master PDF.
 * @param {string} opts.unitId Unit identifier (e.g. 'first_british_empire').
 * @param {string} [opts.outDir] Output directory (defaults to public/pdfs/<unitId>).
 * @param {string} [opts.titlePrefix] Prefix for PDF metadata titles.
 * @param {Array<{ lessonId: string, lessonNum: number, startPage: number, endPage: number, title?: string }>} opts.lessons
 * @returns {Promise<Array<{ lessonId: string, lessonNum: number, fileName: string, publicPath: string, filePath: string, pages: number, sizeKb: number }>>}
 */
async function sliceWorkbookLessons({
  masterPdfPath,
  unitId,
  outDir,
  titlePrefix = 'HistoryStep',
  lessons = [],
}) {
  if (!masterPdfPath || !fs.existsSync(masterPdfPath)) {
    throw new Error(`Master workbook PDF not found: ${masterPdfPath}`);
  }
  if (!unitId) {
    throw new Error('unitId is required to slice lesson workbook PDFs.');
  }
  if (!Array.isArray(lessons) || lessons.length === 0) {
    return [];
  }

  const targetDir = outDir || path.join(ROOT_DIR, 'public', 'pdfs', unitId);
  fs.mkdirSync(targetDir, { recursive: true });

  const masterBytes = fs.readFileSync(masterPdfPath);
  const masterDoc = await PDFDocument.load(masterBytes);
  const masterPageCount = masterDoc.getPageCount();

  const manifest = [];
  console.log(`\n--- Slicing Per-Lesson Printable Workbook PDFs [${unitId}] ---`);

  for (let i = 0; i < lessons.length; i++) {
    const item = lessons[i];
    const lessonNum = Number(item.lessonNum || i + 1);
    const startPage = Number(item.startPage);
    const endPage = Number(item.endPage);

    if (
      !Number.isInteger(startPage) ||
      !Number.isInteger(endPage) ||
      startPage < 1 ||
      endPage < startPage ||
      endPage > masterPageCount
    ) {
      throw new Error(
        `Invalid page range [${item.startPage}..${item.endPage}] for ${item.lessonId || `lesson_${lessonNum}`} (master has ${masterPageCount} pages).`,
      );
    }

    const expectedPages = endPage - startPage + 1;
    const pageIndices = [];
    for (let p = startPage; p <= endPage; p++) {
      pageIndices.push(p - 1);
    }

    const sliceDoc = await PDFDocument.create();
    const copiedPages = await sliceDoc.copyPages(masterDoc, pageIndices);
    for (const copiedPage of copiedPages) {
      sliceDoc.addPage(copiedPage);
    }

    const paddedNum = String(lessonNum).padStart(2, '0');
    const cleanTitle = item.title
      ? `${titlePrefix} — Enquiry ${lessonNum}: ${item.title}`
      : `${titlePrefix} — Enquiry ${lessonNum} Workbook`;
    sliceDoc.setTitle(cleanTitle);
    sliceDoc.setAuthor('HistoryStep');
    sliceDoc.setCreator('HistoryStep');
    sliceDoc.setSubject(`Pupil Workbook (Pages ${startPage}-${endPage})`);

    const sliceBytes = await sliceDoc.save();
    const fileName = `${unitId}_lesson_${paddedNum}_workbook.pdf`;
    const filePath = path.join(targetDir, fileName);
    const tmpPath = `${filePath}.tmp-${process.pid}`;
    let wroteFile = false;
    fs.writeFileSync(tmpPath, sliceBytes);
    for (let attempt = 1; attempt <= 4; attempt++) {
      try {
        fs.renameSync(tmpPath, filePath);
        wroteFile = true;
        break;
      } catch (err) {
        if (!['EBUSY', 'EPERM', 'UNKNOWN'].includes(err.code) || attempt === 4) {
          if (['EBUSY', 'EPERM', 'UNKNOWN'].includes(err.code)) {
            try { fs.unlinkSync(tmpPath); } catch (_) {}
            console.log(`  [WARN] Skipped locked slice ${fileName} (${err.code}); existing file kept.`);
            break;
          }
          try { fs.unlinkSync(tmpPath); } catch (_) {}
          throw err;
        }
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 400);
      }
    }

    const parsed = await pdfParse(wroteFile ? fs.readFileSync(filePath) : Buffer.from(sliceBytes));
    if (parsed.numpages !== expectedPages) {
      throw new Error(
        `Page count mismatch on ${fileName}: expected ${expectedPages}, got ${parsed.numpages}.`,
      );
    }

    const sizeKb = Math.round((sliceBytes.length / 1024) * 10) / 10;
    const publicPath = `/pdfs/${unitId}/${fileName}`;
    console.log(
      `  [OK] ${fileName} (pp. ${startPage}-${endPage} | verified ${parsed.numpages}p | ${sizeKb} KB)`,
    );

    manifest.push({
      lessonId: item.lessonId || `lesson_${lessonNum}`,
      lessonNum,
      fileName,
      publicPath,
      filePath,
      pages: parsed.numpages,
      sizeKb,
    });
  }

  return manifest;
}

module.exports = {
  sliceWorkbookLessons,
};
