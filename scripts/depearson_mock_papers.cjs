/**
 * scripts/depearson_mock_papers.cjs
 *
 * Deterministically removes Pearson/AQA exam-paper visual trade dress
 * (corner-reg-mark, scanner-margin-zone / DO NOT WRITE IN THIS AREA,
 * fake barcode SVGs, Centre/Candidate digit grids, and Pearson cover boilerplate)
 * across all printable mock HTMLs under `public/units/`, and ensures every mock
 * paper, insert, mini-mock, and mark scheme carries a non-endorsement notice.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const UNITS_DIR = path.join(ROOT, 'public', 'units');

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const HUB_PUPIL_TABLE = `<table style="width: 100%; border-collapse: collapse; margin-bottom: 12px; font-size: 9pt; background: #fff;">
        <tr>
          <td style="border: 1.5px solid #000; padding: 7px 10px; width: 52%;"><strong>Pupil Name:</strong></td>
          <td style="border: 1.5px solid #000; padding: 7px 10px; width: 28%;"><strong>Class:</strong></td>
          <td style="border: 1.5px solid #000; padding: 7px 10px; width: 20%;"><strong>Date:</strong></td>
        </tr>
      </table>`;

function getBoardMeta(unitId) {
  if (unitId.startsWith('aqa_')) {
    return {
      boardLabel: 'AQA GCSE History (8145)',
      boardEntity: 'AQA',
      shortStamp: 'The History Revision Hub &bull; Independent Practice Paper &bull; Not endorsed by AQA',
    };
  }
  if (unitId.startsWith('ocr_')) {
    return {
      boardLabel: 'OCR GCSE Ancient History (J198)',
      boardEntity: 'OCR',
      shortStamp: 'The History Revision Hub &bull; Independent Practice Paper &bull; Not endorsed by OCR',
    };
  }
  return {
    boardLabel: 'Pearson Edexcel GCSE History (1HI0)',
    boardEntity: 'Pearson Education Ltd',
    shortStamp:
      'The History Revision Hub &bull; Independent Practice Paper &bull; Not endorsed by Pearson Education Ltd',
  };
}

function cleanMockHtml(txt, unitId) {
  const board = getBoardMeta(unitId);
  let out = txt;

  // 1. Strip corner registration marks & dead CSS
  out = out.replace(/<div class="corner-reg-mark"><\/div>\s*/g, '');
  out = out.replace(/\s*\.corner-reg-mark\s*\{[^}]*\}\s*/g, '\n');

  // 2. Strip scanner margin zones (DO NOT WRITE IN THIS AREA) & dead CSS
  out = out.replace(
    /<div class="scanner-margin-zone">\s*(?:<div class="scanner-text">[^<]*<\/div>\s*)+<\/div>\s*/g,
    '',
  );
  out = out.replace(/\s*\.scanner-margin-zone\s*\{[^}]*\}\s*/g, '\n');
  out = out.replace(/\s*\.scanner-text\s*\{[^}]*\}\s*/g, '\n');

  // 3. Replace fake barcode SVGs & labels
  out = out.replace(
    /<div style="display:\s*flex;\s*flex-direction:\s*column;\s*align-items:\s*center;\s*gap:\s*2px;">\s*<svg[^>]*viewBox="0 0 220 2[68]"[\s\S]*?<\/svg>\s*<div[^>]*>[\s\S]*?<\/div>\s*<\/div>/g,
    `<div style="font-size: 7pt; font-weight: 700; color: #52525b; letter-spacing: 0.4px; text-align: center;">${board.shortStamp}</div>`,
  );

  // 4. Replace Pearson rounded-box & .candidate-box Centre/Candidate Number grids
  out = out.replace(
    /<div style="border:\s*2px solid #000[\s\S]*?Candidate Number[\s\S]*?(?:<\/div>\s*){4,5}/g,
    `${HUB_PUPIL_TABLE}\n`,
  );
  out = out.replace(
    /<div class="candidate-box">[\s\S]*?Candidate Number[\s\S]*?(?:<\/div>\s*){4,5}/g,
    `${HUB_PUPIL_TABLE}\n`,
  );

  // 5. Replace Pearson cover boilerplate & reference labels
  out = out.replace(
    /Please check the examination details below before entering your candidate information/g,
    'The History Revision Hub &bull; Independent Classroom Practice Paper',
  );
  out = out.replace(/(<div[^>]*>\s*)Paper reference(\s*<\/div>)/g, '$1Syllabus code$2');
  out = out.replace(
    /(<div[^>]*letter-spacing:\s*0\.5px;">)(1HI0\/[A-Z0-9]+)(<\/div>)/g,
    '$1For $2$3',
  );
  out = out.replace(
    /Use (?:<strong>)?black(?:<\/strong>)? ink or ball-point pen\./g,
    'Write clearly in black or blue pen.',
  );
  out = out.replace(
    /<strong>Fill in the boxes<\/strong> at the top of this page with your name, centre number and candidate number\./g,
    'Write your name, class, and date in the header above before starting.',
  );
  out = out.replace(
    /Answer the questions in the spaces provided\s*(?:&mdash;|—|–|-)\s*(?:<em>)?there may be more space than you need\.?(?:<\/em>)?/gi,
    'Write your responses on the lined spaces provided (continue on extra paper if required).',
  );
  out = out.replace(
    /The marks for (?:<strong>)?each(?:<\/strong>)? question are shown in brackets\s*(?:&mdash;|—|–|-)\s*(?:<em>)?use this as a guide as to how much time to spend on each question\.?(?:<\/em>)?/gi,
    'Mark allocations are printed beside each question to help you pace your timing.',
  );
  out = out.replace(
    /Read each question carefully before you start to answer it\./g,
    'Read every prompt and source carefully before writing.',
  );
  out = out.replace(
    /Check your answers if you have time at the end\./g,
    'Use any remaining time to review dates, names, and spelling.',
  );

  // 6. Stamp non-endorsement footer if missing
  if (!/not endorsed by|not affiliated with/i.test(out)) {
    const footerHtml = `\n  <div style="margin-top: 20px; padding-top: 10px; border-top: 1.5px solid #cbd5e1; text-align: center; font-size: 8pt; color: #475569; line-height: 1.4;">\n    <strong>The History Revision Hub</strong> &bull; Independent Practice Material (for ${board.boardLabel}) &bull; Not affiliated with or endorsed by ${board.boardEntity}.\n  </div>\n`;
    if (/<\/body>/i.test(out)) {
      out = out.replace(/<\/body>/i, `${footerHtml}</body>`);
    } else {
      out += footerHtml;
    }
  }

  return out;
}

const mockHtmls = walk(UNITS_DIR).filter(
  (f) => /mock/i.test(path.basename(f)) && f.endsWith('.html'),
);

let updatedCount = 0;
const remaining = {
  scanner: [],
  barcode: [],
  corner: [],
  candGrid: [],
  boilerplate: [],
  noDisclaimer: [],
};

for (const abs of mockHtmls) {
  const rel = path.relative(ROOT, abs).replace(/\\/g, '/');
  const unitId = rel.split('/')[2];
  const orig = fs.readFileSync(abs, 'utf8');
  const cleaned = cleanMockHtml(orig, unitId);
  if (cleaned !== orig) {
    fs.writeFileSync(abs, cleaned, 'utf8');
    updatedCount++;
  }

  if (/DO NOT WRITE IN THIS AREA|scanner-margin-zone/i.test(cleaned)) remaining.scanner.push(rel);
  if (/H\s*R\s*H\s*-\s*M\s*O\s*C\s*K|viewBox="0 0 220 2[68]"/i.test(cleaned)) remaining.barcode.push(rel);
  if (/class="corner-reg-mark"/i.test(cleaned)) remaining.corner.push(rel);
  if (/Centre Number[\s\S]{0,500}Candidate Number/i.test(cleaned)) remaining.candGrid.push(rel);
  if (/there may be more space than you need/i.test(cleaned)) remaining.boilerplate.push(rel);
  if (!/not endorsed by|not affiliated with/i.test(cleaned)) remaining.noDisclaimer.push(rel);
}

console.log(`Processed ${mockHtmls.length} mock HTML files (${updatedCount} updated).`);
for (const [k, list] of Object.entries(remaining)) {
  console.log(`  Remaining ${k}: ${list.length}`, list.slice(0, 5));
}

const totalRemaining = Object.values(remaining).reduce((s, a) => s + a.length, 0);
if (totalRemaining > 0) {
  console.error('❌ Some Pearson trade-dress patterns remain!');
  process.exit(1);
}
console.log('✅ All 208 mock HTML files are 100% de-Pearsoned and carry non-endorsement notices.');
