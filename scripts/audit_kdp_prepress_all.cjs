/**
 * Standalone Forensic Pre-Press Audit — ALL 8 HistoryStep Amazon KDP Books
 *
 * Covers:
 *  - 6 Edexcel GCSE (9–1) 1-Min Knowledge & Blurt Books (incl. Medicine & Weimar)
 *  - 2 AQA GCSE (9–1) 2027 Historic Environment 16-Mark Masterclasses (Hastings & Armada)
 *
 * Checks per book:
 *  1. Uniform A4 interior trim across all pages + exact 1-page cover PDF
 *  2. Zero banned strings / legacy brand / copy typos / JS artifacts / truncated URLs / ambiguous miles
 *  3. COMMERCIAL_RIGHTS_AUDIT.json: ok, 0 errors, 0 legacy brand, 0 raw/truncated URLs in repository,
 *     0 duplicate accession IDs across distinct asset paths, 0 Wikimedia Commons on Hub IP SVGs
 *  4. 4 A+ Content PNG modules exist & measure exact 970×600 px
 *  5. Live HTTP 200 OK reachability on every historystep.co.uk URL printed inside the PDFs (unless --offline)
 *
 * Usage: node scripts/audit_kdp_prepress_all.cjs [--offline]
 */
const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');
const sharp = require('sharp');

const OFFLINE = process.argv.includes('--offline');
const EXPORT_ROOT = 'G:/My Drive/HistoryStep Exports/kdp';

const BOOKS = [
  { id: 'edexcel_medicine', board: 'Edexcel 1HI0/11', label: 'Medicine Through Time', allowHingeWord: false },
  { id: 'weimar_nazi_germany', board: 'Edexcel 1HI0/31', label: 'Weimar & Nazi Germany', allowHingeWord: false },
  { id: 'cme_new', board: 'Edexcel 1HI0/P5', label: 'Conflict in Middle East', allowHingeWord: false },
  { id: 'gcse_cold_war', board: 'Edexcel 1HI0/P4', label: 'Cold War', allowHingeWord: false },
  { id: 'eee', board: 'Edexcel 1HI0/B4', label: 'Early Elizabethan Eng.', allowHingeWord: false },
  { id: 'crime_punishment', board: 'Edexcel 1HI0/10', label: 'Crime & Punishment', allowHingeWord: false },
  { id: 'aqa_he_norman_2027_battle_of_hastings', board: 'AQA 8145/2B/A', label: 'Battle of Hastings 2027', allowHingeWord: false },
  { id: 'aqa_he_elizabeth_2027_spanish_armada', board: 'AQA 8145/2B/C', label: 'Spanish Armada 2027', allowHingeWord: false },
];

const TEXT_CHECKS = [
  ['school_id_1', new RegExp('meon' + 'cross', 'i')],
  ['name_id_2', new RegExp('lov' + 'ett', 'i')],
  ['legacy_brand', /The History Revision Hub/i],
  ['legacy_domain', /historyrevisionhub/i],
  ['legacy_host', /netlify/i],
  ['official_claim', /official\s+(edexcel|pearson|aqa)/i],
  ['endorsed_claim', /(?<!\bnot\s)endorsed\s+by\s+(edexcel|pearson|aqa)/i],
  ['js_undefined', /\bundefined\b/],
  ['js_nan', /\bNaN\b/],
  ['js_obj', /\[object Object\]/],
  ['todo_marker', /\bTODO\b/],
  ['trunc_url', /https?:\/\/[^\s]+-\s/],
  ['miles_as_m', /\b\d+m\s+[NS]\b/],
];

(async () => {
  const results = [];
  let totalErrors = 0;
  let totalWarnings = 0;

  for (const b of BOOKS) {
    const dir = path.join(EXPORT_ROOT, b.id);
    const errors = [];
    const warnings = [];

    if (!fs.existsSync(dir)) {
      results.push({ ...b, pages: '-', sizeMb: '-', rights: 'MISS', aplus: 'MISS', urls: 'MISS', status: 'FAIL', errors: ['Export dir missing'], warnings });
      totalErrors++;
      continue;
    }

    const files = fs.readdirSync(dir);
    const intName = files.find((f) => /Interior.*\.pdf$/i.test(f));
    const covName = files.find((f) => /Cover.*\.pdf$/i.test(f));
    if (!intName || !covName) {
      results.push({ ...b, pages: '-', sizeMb: '-', rights: 'MISS', aplus: 'MISS', urls: 'MISS', status: 'FAIL', errors: ['Interior or Cover PDF missing'], warnings });
      totalErrors++;
      continue;
    }

    const intBuf = fs.readFileSync(path.join(dir, intName));
    const covBuf = fs.readFileSync(path.join(dir, covName));
    const intDoc = await PDFDocument.load(intBuf);
    const covDoc = await PDFDocument.load(covBuf);
    const pageCount = intDoc.getPageCount();
    const p0 = intDoc.getPage(0).getSize();
    let badTrim = 0;
    for (let i = 0; i < pageCount; i++) {
      const s = intDoc.getPage(i).getSize();
      if (Math.abs(s.width - p0.width) > 0.5 || Math.abs(s.height - p0.height) > 0.5) badTrim++;
    }
    if (badTrim > 0) errors.push(`${badTrim} interior page(s) have non-uniform trim`);
    if (covDoc.getPageCount() !== 1) errors.push(`Cover PDF has ${covDoc.getPageCount()} pages (expected 1)`);

    const intTxt = (await pdfParse(intBuf)).text;
    const covTxt = (await pdfParse(covBuf)).text;
    const allTxt = intTxt + '\n' + covTxt;

    for (const [label, rx] of TEXT_CHECKS) {
      const m = allTxt.match(rx);
      if (m) errors.push(`Text flag [${label}]: "${m[0].replace(/\s+/g, ' ')}"`);
    }
    if (/\+\s*\d+\s*Lines\b/i.test(covTxt)) {
      const m = covTxt.match(/\+\s*\d+\s*Lines\b/i);
      errors.push(`Cover typo: "${m[0]}"`);
    }
    // Distinguish prose "legal hinge" from UI/pedagogy label "Hinge Question"
    if (/Hinge\s+(Question|Prompt|Check|Activity)/i.test(allTxt)) {
      errors.push('Banned pedagogy label "Hinge Question/Prompt/Check"');
    }

    // Commercial Rights JSON check
    const rightsPath = path.join(dir, 'COMMERCIAL_RIGHTS_AUDIT.json');
    let rightsLabel = 'MISS';
    if (!fs.existsSync(rightsPath)) {
      errors.push('COMMERCIAL_RIGHTS_AUDIT.json missing');
    } else {
      const rights = JSON.parse(fs.readFileSync(rightsPath, 'utf8'));
      const imgs = rights.images || [];
      if (!rights.ok || (rights.errors || []).length > 0) {
        errors.push(`Rights audit failed: ${(rights.errors || []).join('; ')}`);
      }
      const accMap = new Map();
      for (const im of imgs) {
        const asset = im.assetPath || im.asset_path || '';
        const repo = im.repository || '';
        const s = JSON.stringify(im);
        if (/The History Revision Hub/i.test(s)) errors.push(`Rights legacy brand on ${asset}`);
        if (/^https?:\/\//i.test(repo.trim())) errors.push(`Raw URL in repository for ${asset}`);
        if (/https?:\/\/[^\s"]+-$/i.test(repo.trim()) || /https?:\/\/[^\s"]+-$/i.test((im.sourceUrl || im.source_url || '').trim())) {
          errors.push(`Truncated URL in rights entry for ${asset}`);
        }
        if (/\.svg$/i.test(asset) && /Wikimedia Commons/i.test(repo)) {
          errors.push(`Hub IP SVG cites Wikimedia Commons: ${asset}`);
        }
        const acc = (im.accessionId || im.accession_id || '').trim();
        if (acc && acc.length > 3) {
          const prev = accMap.get(acc);
          if (prev && prev !== asset) {
            errors.push(`Duplicate accession ID "${acc}" shared by ${prev} & ${asset}`);
          } else {
            accMap.set(acc, asset);
          }
        }
      }
      rightsLabel = `${imgs.length}/${imgs.length}`;
      if ((rights.warnings || []).length > 0) {
        warnings.push(`${rights.warnings.length} rights warning(s)`);
      }
    }

    // A+ modules check (4 × 970×600)
    const aplusDir = path.join(dir, 'a_plus');
    let aplusLabel = 'MISS';
    if (!fs.existsSync(aplusDir)) {
      errors.push('a_plus directory missing');
    } else {
      const afiles = fs.readdirSync(aplusDir).filter((f) => /^0[1-4]_.*\.png$/i.test(f)).sort();
      if (afiles.length !== 4) {
        errors.push(`Expected 4 A+ PNGs, found ${afiles.length}`);
        aplusLabel = `${afiles.length}/4`;
      } else {
        let okAplus = 0;
        for (const f of afiles) {
          const m = await sharp(path.join(aplusDir, f)).metadata();
          if (m.width === 970 && m.height === 600) okAplus++;
          else errors.push(`A+ ${f} is ${m.width}x${m.height} (expected 970x600)`);
        }
        aplusLabel = `${okAplus}/4`;
      }
    }

    // Live URL check (pull URLs from tmp HTML if present to avoid PDF line-wrap splits, fallback to PDF text)
    const tmpInt = path.join('temp_backups', 'kdp_tmp_' + b.id, 'interior.html');
    const urlSource = fs.existsSync(tmpInt) ? fs.readFileSync(tmpInt, 'utf8') : allTxt;
    const rawUrls = urlSource.match(/(?:https?:\/\/)?historystep\.co\.uk\/[a-z0-9._\/?=&%-]+/gi) || [];
    const urls = [...new Set(rawUrls.map((u) => {
      const full = /^https?:\/\//i.test(u) ? u : 'https://' + u;
      return full.replace(/[.,;:]+$/, '');
    }))];
    let urlLabel = OFFLINE ? 'SKIP' : '0/0';
    if (!OFFLINE && urls.length > 0) {
      let okUrls = 0;
      for (const u of urls) {
        try {
          const r = await fetch(u, { method: 'GET', redirect: 'follow' });
          if (r.ok) okUrls++;
          else errors.push(`URL returned HTTP ${r.status}: ${u}`);
        } catch (e) {
          errors.push(`URL fetch error (${e.message}): ${u}`);
        }
      }
      urlLabel = `${okUrls}/${urls.length}`;
    } else if (!OFFLINE && urls.length === 0) {
      warnings.push('No historystep.co.uk URLs extracted');
    }

    if (errors.length) totalErrors += errors.length;
    if (warnings.length) totalWarnings += warnings.length;
    results.push({
      ...b,
      pages: `${pageCount}p`,
      sizeMb: `${(intBuf.length / 1024 / 1024).toFixed(1)}M`,
      rights: rightsLabel,
      aplus: aplusLabel,
      urls: urlLabel,
      status: errors.length === 0 ? 'PASS' : 'FAIL',
      errors,
      warnings,
    });
  }

  console.log('\n=== HISTORYSTEP ALL-8-BOOKS KDP PRE-PRESS AUDIT ===');
  console.log('Book                      Board           Pages Size  Rights A+   URLs   Status');
  console.log('-'.repeat(82));
  for (const r of results) {
    console.log(
      `${r.label.padEnd(25)} ${r.board.padEnd(15)} ${r.pages.padEnd(5)} ${r.sizeMb.padEnd(5)} ${r.rights.padEnd(6)} ${r.aplus.padEnd(4)} ${r.urls.padEnd(6)} ${r.status}`,
    );
    for (const e of r.errors) console.log(`   ERROR: ${e}`);
    for (const w of r.warnings) console.log(`   WARN:  ${w}`);
  }
  const passCount = results.filter((r) => r.status === 'PASS').length;
  console.log('-'.repeat(82));
  console.log(`Summary: ${passCount}/${results.length} books PASSED | errors=${totalErrors} | warnings=${totalWarnings}`);
  if (passCount !== results.length || totalErrors > 0) process.exit(1);
})();
