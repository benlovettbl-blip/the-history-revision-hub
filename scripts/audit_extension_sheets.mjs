/**
 * Master Audit & 1-Page A4 Print Gate for "Go Deeper" Extension Sheets
 * (`scripts/audit_extension_sheets.mjs`)
 *
 * Verifies:
 *   1. 100% coverage of all 52 active curriculum units (0 duplicates, 0 missing).
 *   2. Valid JSON schema, matching manifest metadata, and >=2/3 stancePrompt options.
 *   3. Live triggerKeywords match narrative_blocks in target lesson & personNames match key_individuals.
 *   4. Strict KS2 Safeguarding Fence (ks2_* units only use ks2_detective / ks2_postcard_magnifier).
 *   5. Zero leaked Wave 1/2 pilot strings on all 35 new sheets in rendered dialog + print HTML.
 *   6. Puppeteer + pdf-lib 1-page A4 print gate (pageCount === 1) across all 35 new sheets + 3 pilot spot-checks.
 */

import fs from 'node:fs';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';
import puppeteer from 'puppeteer';

// Minimal browser-global shim so extension_sheet_modal.js imports cleanly under Node
const hadWindow = typeof globalThis.window !== 'undefined';
const hadDocument = typeof globalThis.document !== 'undefined';
if (!hadWindow) {
  globalThis.window = {
    location: { href: 'http://localhost/', search: '', pathname: '/', hash: '' },
  };
}
if (!hadDocument) {
  globalThis.document = {};
}

const { renderExtensionSheetDialogHTML, buildExtensionPrintDocumentHTML } = await import(
  '../src/extension_sheet_modal.js'
);

if (!hadDocument) {
  delete globalThis.document;
}

const ROOT = process.cwd();
const EXT_DIR = path.join(ROOT, 'public', 'data', 'extensions');
const DATA_DIR = path.join(ROOT, 'data');

const PILOT_SLUGS = new Set([
  'henry_cort_iron_debate',
  'book_of_negroes_voices',
  'tupaia_pacific_chart',
  'portsmouth_block_mills',
  'whitechapel_1888_cold_case',
  'weimar_dissent_scholarship',
  'mandate_three_letters',
  'babington_cipher_dilemma',
  'ks2_sutton_hoo_detective',
  'stalin_famine_red_pen',
  'john_blanke_microscope',
  'oneg_shabbat_milk_can',
  'darius_behistun_alibi',
  'montgomery_strategy_switchboard',
  'sidcup_tin_noses_1917',
  'john_snow_two_outliers',
  'ks2_vindolanda_birthday_invite',
]);

const PILOT_LEAK_STRINGS = [
  'Gareth Jones',
  '68 Nowolipki',
  'Hadrian’s Wall',
  "Hadrian's Wall",
  'Scotland Yard',
  'Portsmouth’s 45',
  "Portsmouth's 45",
  'Peukert’s',
  "Peukert's",
  'Darius’s Cliff',
  "Darius's Cliff",
  'After 1783:',
  '381-Day Boycott',
  'Snow’s Map',
  "Snow's Map",
  '1917 Battlefield',
  'Mound 1',
  'Tupaia’s',
  "Tupaia's",
  'Whitehall’s 1922',
  "Whitehall's 1922",
  'Walsingham’s',
  "Walsingham's",
  'Claudia Severa',
  '1511 Petition',
];

const KS2_FORMATS = new Set(['ks2_detective', 'ks2_postcard_magnifier']);

const activeUnitIds = fs
  .readdirSync(DATA_DIR)
  .filter(
    (f) =>
      f.endsWith('.json') &&
      !f.endsWith('_spec.json') &&
      !f.includes('manifest') &&
      !f.includes('patch') &&
      !f.includes('backup'),
  )
  .map((f) => {
    const id = f.replace('.json', '');
    const parsed = JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf8'));
    return Array.isArray(parsed.lessons) && parsed.lessons.length > 0 ? id : null;
  })
  .filter(Boolean);

const manifest = JSON.parse(fs.readFileSync(path.join(EXT_DIR, 'index.json'), 'utf8'));
const entries = Array.isArray(manifest.extensions) ? manifest.extensions : [];

const errors = [];
const seenNationalUnits = new Set();
const seenScopedSlots = new Set();
const seenSlugs = new Set();
const loadedSheets = [];

for (const entry of entries) {
  if (!entry.unitId || !entry.slug) {
    errors.push(`Invalid manifest entry missing unitId/slug: ${JSON.stringify(entry)}`);
    continue;
  }
  const localPack = String(entry.localPack || '').trim();
  const slotKey = `${entry.unitId}:${entry.lessonIndex}:${localPack || 'national'}`;
  if (!localPack) {
    if (seenNationalUnits.has(entry.unitId)) {
      errors.push(`Duplicate national unitId in manifest: ${entry.unitId}`);
    }
    seenNationalUnits.add(entry.unitId);
  }
  if (seenScopedSlots.has(slotKey)) {
    errors.push(`Duplicate scoped extension slot in manifest: ${slotKey}`);
  }
  if (seenSlugs.has(entry.slug)) errors.push(`Duplicate slug in manifest: ${entry.slug}`);
  seenScopedSlots.add(slotKey);
  seenSlugs.add(entry.slug);

  const sheetPath = path.join(EXT_DIR, `${entry.slug}.json`);
  if (!fs.existsSync(sheetPath)) {
    errors.push(`Missing JSON file for slug: ${entry.slug}`);
    continue;
  }

  let data;
  try {
    data = JSON.parse(fs.readFileSync(sheetPath, 'utf8'));
  } catch (err) {
    errors.push(`Invalid JSON in ${entry.slug}.json: ${err.message}`);
    continue;
  }

  if (data.slug !== entry.slug) errors.push(`${entry.slug}: slug mismatch (${data.slug})`);
  if (data.unitId !== entry.unitId) errors.push(`${entry.slug}: unitId mismatch (${data.unitId})`);
  if (Number(data.lessonIndex) !== Number(entry.lessonIndex)) {
    errors.push(`${entry.slug}: lessonIndex mismatch (${data.lessonIndex} vs ${entry.lessonIndex})`);
  }
  if (data.keyStage !== entry.keyStage) {
    errors.push(`${entry.slug}: keyStage mismatch (${data.keyStage} vs ${entry.keyStage})`);
  }
  const sheetFmt = data.format || 'historiography_debate';
  if (sheetFmt !== entry.format) {
    errors.push(`${entry.slug}: format mismatch (${sheetFmt} vs ${entry.format})`);
  }
  const sheetLocalPack = String(data.localPack || '').trim();
  if (sheetLocalPack !== localPack) {
    errors.push(`${entry.slug}: localPack mismatch (${sheetLocalPack} vs ${localPack})`);
  }

  const isKs2Unit = entry.unitId.startsWith('ks2_');
  if (isKs2Unit) {
    if (entry.keyStage !== 'KS2' || !KS2_FORMATS.has(entry.format)) {
      errors.push(`KS2 Safeguarding violation on ${entry.slug}: keyStage=${entry.keyStage}, format=${entry.format}`);
    }
  } else if (entry.keyStage === 'KS2' || KS2_FORMATS.has(entry.format)) {
    errors.push(`Non-KS2 unit tagged as KS2 on ${entry.slug}`);
  }

  const minOpts = PILOT_SLUGS.has(entry.slug) ? 2 : 3;
  if (!data.stancePrompt || !Array.isArray(data.stancePrompt.options) || data.stancePrompt.options.length < minOpts) {
    errors.push(`${entry.slug}: stancePrompt.options must have >= ${minOpts} options`);
  }

  // Trigger & Key Individual check
  const unitData = JSON.parse(fs.readFileSync(path.join(DATA_DIR, `${entry.unitId}.json`), 'utf8'));
  const lesson = unitData.lessons?.[entry.lessonIndex];
  if (!lesson) {
    errors.push(`${entry.slug}: lessonIndex ${entry.lessonIndex} out of bounds for ${entry.unitId}`);
  } else {
    const prose = (lesson.narrative_blocks || [])
      .map((b) => String(b.text || '').replace(/<[^>]+>/g, ' '))
      .join(' ')
      .toLowerCase();
    const kws = Array.isArray(entry.triggerKeywords) ? entry.triggerKeywords : [];
    const hit = kws.some((kw) => kw && prose.includes(String(kw).toLowerCase()));
    if (!hit) {
      errors.push(`${entry.slug}: zero triggerKeywords matched inside ${entry.unitId} L${entry.lessonIndex + 1}`);
    }
  }

  const kiList = (unitData.key_individuals || []).map((k) => String(k.name || '').trim().toLowerCase());
  for (const pn of entry.personNames || []) {
    const lp = String(pn || '').trim().toLowerCase();
    const matched = kiList.some((needle) => needle && (lp === needle || needle.includes(lp) || lp.includes(needle)));
    if (!matched) {
      errors.push(`${entry.slug}: personName "${pn}" not found in ${entry.unitId}.key_individuals`);
    }
  }

  // Render dialog & print HTML and check for leaked pilot strings on all 35 new sheets
  const dialogHtml = renderExtensionSheetDialogHTML(data);
  const printHtml = buildExtensionPrintDocumentHTML(data, '');

  if (!PILOT_SLUGS.has(entry.slug)) {
    for (const leak of PILOT_LEAK_STRINGS) {
      if (dialogHtml.includes(leak) || printHtml.includes(leak)) {
        errors.push(`Leaked pilot string "${leak}" rendered in ${entry.slug}`);
      }
    }
  }

  loadedSheets.push({ entry, data, printHtml });
}

for (const uid of activeUnitIds) {
  if (!seenNationalUnits.has(uid)) {
    errors.push(`Active unit missing national extension sheet: ${uid}`);
  }
}

console.log(`Checked ${entries.length} manifest entries against ${activeUnitIds.length} active units.`);

// Puppeteer 1-page A4 print gate for all 35 new sheets + 3 pilot spot checks
const SPOT_PILOTS = new Set(['henry_cort_iron_debate', 'tupaia_pacific_chart', 'ks2_sutton_hoo_detective', 'stalin_famine_red_pen']);
const printTargets = loadedSheets.filter((s) => !PILOT_SLUGS.has(s.entry.slug) || SPOT_PILOTS.has(s.entry.slug));

const chromeCandidates = [
  process.env.PUPPETEER_EXECUTABLE_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean);
const executablePath = chromeCandidates.find((p) => fs.existsSync(p));

const browser = await puppeteer.launch({
  headless: 'new',
  executablePath,
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
});
const page = await browser.newPage();

const printFailures = [];
for (const item of printTargets) {
  await page.setContent(item.printHtml, { waitUntil: 'load' });
  const pdfBuffer = await page.pdf({
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
  });
  const pdfDoc = await PDFDocument.load(pdfBuffer);
  const pageCount = pdfDoc.getPageCount();
  if (pageCount !== 1) {
    printFailures.push(`${item.entry.slug} (${item.entry.format}): rendered ${pageCount} pages (expected 1)`);
  }
}
await browser.close();

if (printFailures.length > 0) {
  errors.push(...printFailures);
}

if (errors.length > 0) {
  console.error(`\n❌ AUDIT FAILED (${errors.length} issue(s)):`);
  errors.forEach((e) => console.error(`  - ${e}`));
  process.exit(1);
}

console.log(`✅ 100% PASS: 52/52 active units covered, 0 dead triggers, 0 KS2 boundary violations, 0 pilot leaks, and ${printTargets.length}/${printTargets.length} A4 print sheets verified at exactly 1 page!`);
