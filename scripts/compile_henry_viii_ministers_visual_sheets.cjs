/**
 * Unit-Scoped 1-Page Visual Story Sheet Compiler for `henry_viii_ministers` ($0.00 Web Speech Fallback)
 *
 * Writes ONLY unit-scoped files (never touches shared `public/data/infographics_manifest.json`):
 *  - public/units/henry_viii_ministers/visual_sheets/lesson_01_visual_story.html .. lesson_12_visual_story.html
 *  - units/henry_viii_ministers/visual_sheets/lesson_01_visual_story.html .. lesson_12_visual_story.html
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'henry_viii_ministers';

// Extract the canonical renderer from sync_visual_story_sheets.cjs without running its CLI main()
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
    const fileName = `lesson_${String(sheet.num || idx + 1).padStart(2, '0')}_visual_story.html`;
    const html = renderVisualStorySheetHtml(UNIT_ID, courseFooterTitle, sheet);
    fs.writeFileSync(path.join(pubDir, fileName), html, 'utf8');
    fs.writeFileSync(path.join(unitDir, fileName), html, 'utf8');
    count++;
  });

  console.log(`✅ Compiled ${count} Visual Story Sheets for ${UNIT_ID} (public/ + units/ mirrors, en-GB Web Speech fallback, 0 manifest edits).`);
}

main();
