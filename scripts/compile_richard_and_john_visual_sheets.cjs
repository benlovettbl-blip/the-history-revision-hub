/**
 * Unit-Scoped 1-Page Visual Story Sheet Compiler for `richard_and_john` ($0.00 Web Speech Fallback)
 *
 * Writes:
 *  - public/units/richard_and_john/visual_sheets/lesson_01_visual_story.html .. lesson_12_visual_story.html
 *  - units/richard_and_john/visual_sheets/lesson_01_visual_story.html .. lesson_12_visual_story.html
 *  - Registers `richard_and_john` entries cleanly in `public/data/infographics_manifest.json`
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'richard_and_john';

function loadCanonicalSheetRenderer() {
  const src = fs.readFileSync(path.join(__dirname, 'sync_visual_story_sheets.cjs'), 'utf8');
  const cutIdx = src.indexOf('function main()');
  const libraryCode =
    src.slice(0, cutIdx) +
    '\nmodule.exports = { renderVisualStorySheetHtml, isCanonicalSheetSchema };\n';
  const mod = { exports: {} };
  const fn = new Function('require', 'module', 'exports', '__dirname', '__filename', libraryCode);
  fn(
    require,
    mod,
    mod.exports,
    __dirname,
    path.join(__dirname, 'sync_visual_story_sheets.cjs'),
  );
  return mod.exports;
}

function main() {
  const { renderVisualStorySheetHtml, isCanonicalSheetSchema } = loadCanonicalSheetRenderer();
  const unitData = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'),
  );
  const lessons = unitData.lessons || [];
  const courseFooterTitle = String(unitData.title || UNIT_ID);

  const pubDir = path.join(ROOT, 'public', 'units', UNIT_ID, 'visual_sheets');
  const unitDir = path.join(ROOT, 'units', UNIT_ID, 'visual_sheets');
  fs.mkdirSync(pubDir, { recursive: true });
  fs.mkdirSync(unitDir, { recursive: true });

  const manifestEntries = [];
  let count = 0;

  lessons.forEach((lesson, idx) => {
    const sheet = lesson.visual_story_sheet;
    if (!isCanonicalSheetSchema(sheet)) {
      throw new Error(`Invalid visual_story_sheet schema on ${lesson.id}`);
    }
    for (const card of sheet.cards) {
      if (card.heading.length > 36) {
        throw new Error(`Card heading > 36 chars on ${lesson.id}: "${card.heading}"`);
      }
      const imgDisk = path.join(ROOT, 'public', card.img.replace(/^\//, ''));
      if (!fs.existsSync(imgDisk)) {
        throw new Error(`Missing visual sheet image on disk: ${card.img}`);
      }
    }
    const numPad = String(sheet.num || idx + 1).padStart(2, '0');
    const fileName = `lesson_${numPad}_visual_story.html`;
    const html = renderVisualStorySheetHtml(UNIT_ID, courseFooterTitle, sheet);
    fs.writeFileSync(path.join(pubDir, fileName), html, 'utf8');
    fs.writeFileSync(path.join(unitDir, fileName), html, 'utf8');

    manifestEntries.push({
      unit: UNIT_ID,
      lessonId: lesson.id,
      slug: sheet.slug,
      title: sheet.title,
      topic: lesson.title,
      type: 'visual_story_sheet',
      cinemaMode: true,
      aspect: 'landscape',
      image: '',
      thumbUrl: sheet.thumbUrl || lesson.banner_image,
      interactiveUrl: `/units/${UNIT_ID}/visual_sheets/${fileName}`,
      keyPoints: sheet.cards.map((c) => `${c.badge} (${c.date}): ${c.heading} — ${c.stat}`),
    });

    count++;
  });

  const manifestPath = path.join(ROOT, 'public', 'data', 'infographics_manifest.json');
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    manifest[UNIT_ID] = manifestEntries;
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  }

  console.log(`✅ Compiled ${count} Visual Story Sheets for ${UNIT_ID} (public/ + units/ + infographics_manifest.json).`);
}

main();
