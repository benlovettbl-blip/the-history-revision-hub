#!/usr/bin/env node
/**
 * scripts/audit_kdp_package_parity.mjs
 *
 * Deterministic final package, Tab 1/2 metadata, royalty math, A+ compliance,
 * PDF page-count, and Commercial Rights parity check across all 5 Wave 5
 * full-colour KDP export folders on Google Drive.
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import sharp from 'sharp';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

const G_KDP = 'G:\\My Drive\\HistoryStep Exports\\kdp';
const BOOKS = [
  { unitId: 'weimar_nazi_germany', folder: 'weimar_colour_96p_v4', pages: 96, isMed: false },
  { unitId: 'edexcel_medicine', folder: 'medicine_colour_132p_v11', pages: 132, isMed: true },
  { unitId: 'eee', folder: 'eee_colour_90p_v2', pages: 90, isMed: false },
  { unitId: 'gcse_cold_war', folder: 'cold_war_colour_90p_v8', pages: 90, isMed: false },
  { unitId: 'cme_new', folder: 'cme_colour_90p_v15', pages: 90, isMed: false },
];

const URL_RE = /historystep\.co\.uk|\.co\.uk\b|\.com\b|https?:\/\/|www\./i;
const PROMO_RE = /\bfree\b|\bbonus\b|\bbest\b|\bcheapest\b|\bcheaper\b|\bsave\b|\bdiscount\b|\bsale\b|\bbuy\s+now\b|\badd\s+to\s+cart\b|#1\b|\bnew\b|\blatest\b|\bofficial\s+edexcel\b|\bscan\s+qr\b/i;
const SCHOOL_RE = new RegExp(['meon' + 'cross', 'the\\s+history\\s+department'].join('|'), 'i');

let totalFailures = 0;

for (const b of BOOKS) {
  const dir = path.join(G_KDP, b.folder);
  const fails = [];
  const check = (cond, msg) => {
    if (!cond) fails.push(msg);
  };

  // 1. Upload sheet
  const sheetFile = fs.readdirSync(dir).find((f) => /^KDP_UPLOAD_SHEET_.*\.md$/i.test(f));
  check(Boolean(sheetFile), 'Missing KDP_UPLOAD_SHEET_*.md');
  const sheet = sheetFile ? fs.readFileSync(path.join(dir, sheetFile), 'utf8') : '';

  const intMatch = sheet.match(/\*\*Manuscript PDF\*\* \|\s*`([^`]+)`/);
  const covMatch = sheet.match(/\*\*Cover PDF\*\* \|\s*`([^`]+)`/);
  check(Boolean(intMatch && fs.existsSync(path.join(dir, intMatch[1]))), `Interior PDF missing: ${intMatch?.[1]}`);
  check(Boolean(covMatch && fs.existsSync(path.join(dir, covMatch[1]))), `Cover PDF missing: ${covMatch?.[1]}`);

  if (intMatch && fs.existsSync(path.join(dir, intMatch[1]))) {
    const parsed = await pdfParse(fs.readFileSync(path.join(dir, intMatch[1])));
    check(parsed.numpages === b.pages, `Interior pdf-parse pages=${parsed.numpages} expected=${b.pages}`);
  }
  if (covMatch && fs.existsSync(path.join(dir, covMatch[1]))) {
    const parsed = await pdfParse(fs.readFileSync(path.join(dir, covMatch[1])));
    check(parsed.numpages === 1, `Cover pdf-parse pages=${parsed.numpages} expected=1`);
  }

  // 2. Metadata & royalty parity
  check(/\*\*Book Title\*\* \|\s*`For Edexcel GCSE History:/.test(sheet), 'Book Title does not start with `For Edexcel GCSE History:`');
  const lenM = sheet.match(/\*\*Combined Title \+ Subtitle\*\* \|\s*(\d+) chars/);
  const combLen = lenM ? Number(lenM[1]) : 999;
  check(combLen > 0 && combLen <= 148, `Combined Title+Subtitle len=${combLen} > 148`);
  check(/\*\*Primary Author\*\* \|\s*`[^`]+`/.test(sheet), 'Missing Primary Author');
  check(/Young Adult > Education & Reference > History/.test(sheet), 'Missing Young Adult category');
  check(!/(?<!Young )Adult >|Nonfiction >|Books > Education & Reference/.test(sheet), 'Adult category mixed with Young Adult!');
  check(/Low-Content Book\?\*\* \|\s*\*\*LEAVE UNTICKED\*\*/.test(sheet), 'Low-Content not set to LEAVE UNTICKED');
  check(/Barcode Checkbox\*\* \|\s*\*\*LEAVE UNTICKED\*\*/.test(sheet), 'Barcode checkbox not set to LEAVE UNTICKED');
  check(/Bleed \(PDF only\)/.test(sheet) && /8\.625 × 11\.25 in/.test(sheet), 'Missing Bleed / 8.625 × 11.25 in spec');
  check(/AI-Generated Content/.test(sheet), 'Missing AI-Generated Content field');
  check(!/nominatively/i.test(sheet), 'Stale "nominatively" in upload sheet');
  if (!b.isMed) check(!/Coxcomb/i.test(sheet), 'Stale "Coxcomb" carryover in non-Medicine upload sheet');
  check(!SCHOOL_RE.test(sheet), 'School identifier detected in upload sheet');

  const expectedPrint = Number((0.85 + b.pages * 0.027).toFixed(2));
  const launchPrice = b.isMed ? 10.99 : 9.99;
  const peakPrice = b.isMed ? 11.99 : 10.99;
  const launchNet = (launchPrice * 0.6 - expectedPrint).toFixed(2);
  const peakNet = (peakPrice * 0.6 - expectedPrint).toFixed(2);
  check(sheet.includes(`£${expectedPrint.toFixed(2)}`), `Expected print cost £${expectedPrint.toFixed(2)} missing`);
  check(sheet.includes(`£${launchNet} net`), `Expected launch net £${launchNet} net missing`);
  check(sheet.includes(`£${peakNet} net`), `Expected peak net £${peakNet} net missing`);

  // 3. A+ pack parity & policy compliance
  const aplusDir = path.join(dir, 'aplus');
  const expectedMods = [
    '01_hero_banner.png',
    '02_topic_page_closeup.png',
    '03_grade9_model_full.png',
    '04_recall_and_map.png',
    '05_series_fallback.png',
  ];
  for (const fn of expectedMods) {
    const fp = path.join(aplusDir, fn);
    if (!fs.existsSync(fp)) {
      fails.push(`Missing A+ module ${fn}`);
    } else {
      const m = await sharp(fp).metadata();
      check(m.width === 970 && m.height === 600, `A+ ${fn} bad dims ${m.width}x${m.height}`);
    }
  }
  const compDir = path.join(aplusDir, 'comparison_covers');
  const compFiles = fs.existsSync(compDir) ? fs.readdirSync(compDir).filter((f) => f.endsWith('.jpg')) : [];
  check(compFiles.length === 5, `comparison_covers count=${compFiles.length} expected=5`);
  for (const cf of compFiles) {
    const m = await sharp(path.join(compDir, cf)).metadata();
    check(m.width === 150 && m.height === 300, `comparison cover ${cf} bad dims ${m.width}x${m.height}`);
  }
  check(fs.existsSync(path.join(aplusDir, 'APLUS_PREVIEW_STITCHED.png')), 'Missing APLUS_PREVIEW_STITCHED.png');
  check(fs.existsSync(path.join(aplusDir, 'APLUS_MOBILE_PREVIEW_360PX.png')), 'Missing APLUS_MOBILE_PREVIEW_360PX.png');

  const apGuidePath = path.join(aplusDir, 'APLUS_UPLOAD_GUIDE.md');
  check(fs.existsSync(apGuidePath), 'Missing APLUS_UPLOAD_GUIDE.md');
  if (fs.existsSync(apGuidePath)) {
    const ag = fs.readFileSync(apGuidePath, 'utf8');
    // Check only Section 1 native headlines, bodies, and alt texts + Section 2 table (skip explanatory > blockquote header)
    const bodyOnly = ag
      .split('\n')
      .filter((l) => /^-\s+\*\*(Image Alt Text|Native Headline|Native Body Text)/.test(l) || /^\|/.test(l))
      .join('\n');
    const altMatches = [...ag.matchAll(/\*\*Image Alt Text \((\d+) chars\):\*\*\s*`([^`]+)`/g)];
    check(altMatches.length === 5, `A+ alt text entries=${altMatches.length} expected=5`);
    for (const am of altMatches) {
      check(am[2].length <= 100, `A+ alt text > 100 chars (${am[2].length}): ${am[2]}`);
    }
    const um = bodyOnly.match(URL_RE);
    const pm = bodyOnly.match(PROMO_RE);
    const sm = ag.match(SCHOOL_RE);
    check(!um, `A+ copy contains URL/domain: ${um?.[0]}`);
    check(!pm, `A+ copy contains promo phrase: ${pm?.[0]}`);
    check(!sm, `A+ guide contains school identifier: ${sm?.[0]}`);
  }

  // 4. Rights audit
  const rightsPath = path.join(dir, 'COMMERCIAL_RIGHTS_AUDIT.json');
  check(fs.existsSync(rightsPath), 'Missing COMMERCIAL_RIGHTS_AUDIT.json');
  if (fs.existsSync(rightsPath)) {
    const rj = JSON.parse(fs.readFileSync(rightsPath, 'utf8'));
    check(rj.status === 'PASS', `Rights status=${rj.status}`);
    check(rj.cutoffs?.referenceYear === 2027, `Rights referenceYear=${rj.cutoffs?.referenceYear}`);
    const badSa = (rj.images || []).filter((im) => /\b(BY-SA|ShareAlike|GFDL|BY-NC|BY-ND|NC|ND)\b/i.test(`${im.rightsStatus} ${im.rightsClass}`));
    check(badSa.length === 0, `Rights non-KDP licenses found: ${badSa.length}`);
  }

  totalFailures += fails.length;
  console.log(`${fails.length === 0 ? '✅' : '❌'} ${b.unitId.padEnd(22)} (${b.pages}p, £${expectedPrint.toFixed(2)}, ${combLen}ch) | issues=${fails.length}`);
  for (const msg of fails) console.log(`   → ${msg}`);
}

console.log(`\nPACKAGE PARITY SUMMARY: 5 books checked | total issues=${totalFailures}`);
if (totalFailures > 0) process.exit(1);
console.log('ALL 5 KDP UPLOAD PACKAGES 100% PARITY-CLEAN.');
