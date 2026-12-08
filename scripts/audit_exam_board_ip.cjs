/**
 * scripts/audit_exam_board_ip.cjs
 *
 * Automated Exam-Board Copyright & Trademark Hygiene Gate for The History Revision Hub.
 * Enforces Phase 1 (past-paper JSONs, clones, trend files, UI wording),
 * Phase 2 (Mastery Packs, workbook helpers, and compiled Mastery PDFs), and
 * Phase 3 (mock HTML/generator trade dress, non-endorsement footers, and recompiled mock PDFs).
 */

const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');

const ROOT = path.resolve(__dirname, '..');

function walk(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (['node_modules', '.git', 'dist', 'audio', 'images'].includes(ent.name)) continue;
      walk(full, exts, out);
    } else if (!exts || exts.some((e) => ent.name.endsWith(e))) {
      out.push(full);
    }
  }
  return out;
}

async function main() {
  const failures = [];
  console.log('\n[Phase 1 & 2 + Phase 3 Checks]');
  const publicDataDir = path.join(ROOT, 'public', 'data');

  // 1. Zero public/data/*_past_papers.json files exist
  const pastPaperJsonFiles = fs
    .readdirSync(publicDataDir)
    .filter((f) => f.endsWith('_past_papers.json'));
  if (pastPaperJsonFiles.length > 0) {
    failures.push(`[1] Found banned *_past_papers.json files: ${pastPaperJsonFiles.join(', ')}`);
  } else {
    console.log('PASS [1/10]: Zero public/data/*_past_papers.json files exist.');
  }

  // 2. public/images/usa_specification_extract.pdf does not exist
  const specExtractPdf = path.join(ROOT, 'public', 'images', 'usa_specification_extract.pdf');
  if (fs.existsSync(specExtractPdf)) {
    failures.push('[2] Found banned public/images/usa_specification_extract.pdf');
  } else {
    console.log('PASS [2/10]: public/images/usa_specification_extract.pdf is absent.');
  }

  // 3. Zero mock_2025_clone files or references in src/, data/, public/
  const cloneHits = [];
  for (const sub of ['src', 'data', 'public']) {
    const base = path.join(ROOT, sub);
    for (const f of walk(base, null)) {
      const rel = path.relative(ROOT, f).replace(/\\/g, '/');
      if (rel.includes('mock_2025_clone')) {
        cloneHits.push(`file:${rel}`);
        continue;
      }
      if (/\.(js|cjs|mjs|json|html)$/i.test(f)) {
        const txt = fs.readFileSync(f, 'utf8');
        if (txt.includes('mock_2025_clone')) {
          cloneHits.push(`ref:${rel}`);
        }
      }
    }
  }
  if (cloneHits.length > 0) {
    failures.push(`[3] Found mock_2025_clone artifacts/references: ${cloneHits.join(', ')}`);
  } else {
    console.log('PASS [3/10]: Zero mock_2025_clone files or references in src/, data/, public/.');
  }

  // 4. Zero question_text or q_id keys inside any public/data/*_trend_analysis.json
  const trendFiles = fs
    .readdirSync(publicDataDir)
    .filter((f) => f.endsWith('_trend_analysis.json'));
  const trendHits = [];
  for (const tf of trendFiles) {
    const j = JSON.parse(fs.readFileSync(path.join(publicDataDir, tf), 'utf8'));
    for (const sec of j.sections || []) {
      for (const top of sec.topics || []) {
        for (const pt of top.points || []) {
          for (const mq of pt.matched_questions || []) {
            if ('question_text' in mq || 'q_id' in mq) {
              trendHits.push(`${tf}: matched_questions still has question_text/q_id`);
            }
          }
        }
      }
    }
  }
  if (trendHits.length > 0) {
    failures.push(
      `[4] Trend analysis files contain question data: ${[...new Set(trendHits)].join('; ')}`,
    );
  } else {
    console.log(
      `PASS [4/10]: Zero question_text or q_id keys across ${trendFiles.length} trend_analysis JSONs.`,
    );
  }

  // 5. Zero Edexcel Summer 20 / Edexcel Autumn 20 / Past Paper sourceTags inside public/data/mock_review_index/*.json
  const mockIndexDir = path.join(publicDataDir, 'mock_review_index');
  const indexHits = [];
  if (fs.existsSync(mockIndexDir)) {
    for (const f of fs.readdirSync(mockIndexDir).filter((x) => x.endsWith('.json'))) {
      const txt = fs.readFileSync(path.join(mockIndexDir, f), 'utf8');
      if (/Edexcel\s+(Summer|Autumn)\s+20|"sourceTag"\s*:\s*"[^"]*Past\s*Paper/i.test(txt)) {
        indexHits.push(f);
      }
    }
  }
  if (indexHits.length > 0) {
    failures.push(`[5] mock_review_index files contain past-paper tags: ${indexHits.join(', ')}`);
  } else {
    console.log('PASS [5/10]: Zero Edexcel Summer/Autumn/Past Paper tags in mock_review_index/*.json.');
  }

  // 6. Zero occurrences in src/ of OFFICIAL MOCK, past-paper replica, A4 Exam Replicas, or openSectionBMockPrintWindow
  const bannedUiRe =
    /OFFICIAL MOCK|past-paper replica|A4 Exam Replicas|openSectionBMockPrintWindow/;
  const uiHits = [];
  for (const f of walk(path.join(ROOT, 'src'), ['.js', '.css', '.html'])) {
    const txt = fs.readFileSync(f, 'utf8');
    const m = txt.match(bannedUiRe);
    if (m) {
      uiHits.push(`${path.relative(ROOT, f).replace(/\\/g, '/')} (${m[0]})`);
    }
  }
  if (uiHits.length > 0) {
    failures.push(`[6] Banned UI phrases found in src/: ${uiHits.join(', ')}`);
  } else {
    console.log('PASS [6/10]: Zero banned UI phrases in src/.');
  }

  // 7. Zero past/specimen exam stamps in mastery/workbook HTMLs & generator/helper scripts
  const bannedMasteryRe =
    /Edexcel\s+(?:June|November)\s+20(?:1[89]|2[0-5])|Exam Style\s*[·•]\s*(?:June|November)\s+20|exam-provenance-pill\s+(?:past|specimen)|Edexcel Specimen|Sample Assessment Material/i;
  const masteryFilesToScan = [];
  for (const f of walk(path.join(ROOT, 'public', 'units'), ['.html'])) {
    if (/(mastery|workbook)/i.test(path.basename(f))) {
      masteryFilesToScan.push(f);
    }
  }
  const scriptsDir = path.join(ROOT, 'scripts');
  for (const f of fs.readdirSync(scriptsDir)) {
    if (/^generate_.*mastery.*\.cjs$/i.test(f)) {
      masteryFilesToScan.push(path.join(scriptsDir, f));
    }
  }
  masteryFilesToScan.push(
    path.join(scriptsDir, 'components', 'eee_enquiry_configs.cjs'),
    path.join(scriptsDir, 'components', 'weimar_workbook_metadata.cjs'),
  );

  const masteryHits = [];
  for (const f of masteryFilesToScan) {
    if (!fs.existsSync(f)) continue;
    const txt = fs.readFileSync(f, 'utf8');
    const m = txt.match(bannedMasteryRe);
    if (m) {
      masteryHits.push(`${path.relative(ROOT, f).replace(/\\/g, '/')} (${m[0]})`);
    }
  }
  if (masteryHits.length > 0) {
    failures.push(
      `[7] Past/specimen stamps found in mastery/workbook files: ${masteryHits.join(', ')}`,
    );
  } else {
    console.log(
      `PASS [7/10]: Zero past/specimen stamps across ${masteryFilesToScan.length} mastery/workbook HTMLs & scripts.`,
    );
  }

  // 8. Compiled CME & Medicine Mastery PDF physical page counts, zero past stamps, and non-endorsement footer
  const pdfTargets = [
    { rel: 'public/pdfs/cme_new_mastery_pack_FULL.pdf', expectedPages: 36 },
    { rel: 'public/pdfs/cme_new_mastery_pack_KT1.pdf', expectedPages: 12 },
    { rel: 'public/pdfs/cme_new_mastery_pack_KT2.pdf', expectedPages: 12 },
    { rel: 'public/pdfs/cme_new_mastery_pack_KT3.pdf', expectedPages: 12 },
    { rel: 'public/pdfs/edexcel_medicine_mastery_pack_FULL.pdf', expectedPages: 32 },
  ];
  const pdfFailures = [];
  for (const t of pdfTargets) {
    const abs = path.join(ROOT, t.rel);
    if (!fs.existsSync(abs)) {
      pdfFailures.push(`${t.rel}: missing`);
      continue;
    }
    const parsed = await pdfParse(fs.readFileSync(abs));
    if (parsed.numpages !== t.expectedPages) {
      pdfFailures.push(`${t.rel}: expected ${t.expectedPages}p, got ${parsed.numpages}p`);
    }
    const pastMatches = parsed.text.match(/(?:Edexcel|June|November)\s+20(?:1[89]|2[0-5])/gi);
    if (pastMatches) {
      pdfFailures.push(`${t.rel}: found past-series stamp "${pastMatches[0]}"`);
    }
    if (/Sample Assessment Material/i.test(parsed.text)) {
      pdfFailures.push(`${t.rel}: found "Sample Assessment Material"`);
    }
    if (!/Not endorsed by Pearson/i.test(parsed.text)) {
      pdfFailures.push(`${t.rel}: missing "Not endorsed by Pearson" notice`);
    }
  }
  if (pdfFailures.length > 0) {
    failures.push(`[8] Mastery PDF gate failures: ${pdfFailures.join('; ')}`);
  } else {
    console.log(
      `PASS [8/10]: All ${pdfTargets.length} compiled Mastery PDFs match exact page budgets (36p/12p/32p), 0 past stamps, and carry non-endorsement footers.`,
    );
  }

  // 9. Phase 3: Zero Pearson/AQA trade dress across all mock HTMLs & 14 mock generator scripts
  const mockHtmlFiles = walk(path.join(ROOT, 'public', 'units'), ['.html']).filter((f) =>
    /mock/i.test(path.basename(f)),
  );
  const mockGenScripts = [
    'generate_american_west_mastery_pack.cjs',
    'generate_anglo_saxon_norman_mastery_pack.cjs',
    'generate_aqa_america_opportunity_mastery_pack.cjs',
    'generate_aqa_cold_war_mastery_pack.cjs',
    'generate_aqa_conflict_ww1_mastery_pack.cjs',
    'generate_aqa_conflict_interwar_mastery_pack.cjs',
    'generate_aqa_elizabethan_england_mastery_pack.cjs',
    'generate_aqa_germany_mastery_pack.cjs',
    'generate_aqa_health_people_mastery_pack.cjs',
    'generate_aqa_norman_england_mastery_pack.cjs',
    'generate_crime_punishment_mastery_pack.cjs',
    'generate_henry_viii_ministers_mastery_pack.cjs',
    'generate_migrants_britain_mastery_pack.cjs',
    'generate_richard_and_john_mastery_pack.cjs',
    'generate_warfare_british_society_mastery_pack.cjs',
  ].map((n) => path.join(scriptsDir, n));

  const mockTradeDressHits = [];
  for (const f of [...mockHtmlFiles, ...mockGenScripts]) {
    if (!fs.existsSync(f)) continue;
    const rel = path.relative(ROOT, f).replace(/\\/g, '/');
    const txt = fs.readFileSync(f, 'utf8');
    if (/DO NOT WRITE IN THIS AREA|scanner-margin-zone/i.test(txt)) {
      mockTradeDressHits.push(`${rel} (scanner-margin)`);
    }
    if (/H\s*R\s*H\s*-\s*M\s*O\s*C\s*K|viewBox="0 0 220 2[68]"/i.test(txt)) {
      mockTradeDressHits.push(`${rel} (fake-barcode)`);
    }
    if (/corner-reg-mark/i.test(txt)) {
      mockTradeDressHits.push(`${rel} (corner-reg-mark)`);
    }
    if (/Centre Number[\s\S]{0,500}Candidate Number/i.test(txt)) {
      mockTradeDressHits.push(`${rel} (candidate-digit-grid)`);
    }
    if (/there may be more space than you need/i.test(txt)) {
      mockTradeDressHits.push(`${rel} (pearson-boilerplate)`);
    }
    if (f.endsWith('.html')) {
      if (!/not endorsed by|not affiliated with/i.test(txt)) {
        mockTradeDressHits.push(`${rel} (missing-disclaimer)`);
      }
      const titleMatch = txt.match(/<title>([\s\S]*?)<\/title>/i);
      if (titleMatch && /20(1[89]|2[0-5])\s+Exam-Style Practice Paper/i.test(titleMatch[1])) {
        mockTradeDressHits.push(`${rel} (year-in-title)`);
      }
    }
  }
  if (mockTradeDressHits.length > 0) {
    failures.push(`[9] Mock trade-dress/disclaimer issues: ${mockTradeDressHits.slice(0, 10).join(', ')}`);
  } else {
    console.log(
      `PASS [9/10]: Zero Pearson trade-dress patterns & 100% non-endorsement footers across ${mockHtmlFiles.length} mock HTMLs + ${mockGenScripts.length} generator scripts.`,
    );
  }

  // 10. Representative recompiled mock PDF verification across boards & formats
  const mockPdfSamples = [
    'public/pdfs/mocks/edexcel_medicine/mock_a_2026_predict.pdf',
    'public/pdfs/mocks/american_west/american_west_mock_a.pdf',
    'public/pdfs/mocks/cme_new/cme_mock_a.pdf',
    'public/pdfs/mocks/weimar_nazi_germany/mock_notebook_1.pdf',
    'public/pdfs/mocks/usa/usa_mock_1.pdf',
    'public/pdfs/mocks/usa/usa_mock_1_mark_scheme.pdf',
    'public/pdfs/mocks/aqa_germany/aqa_germany_mock_1_paper.pdf',
    'public/pdfs/crime_punishment_mock_a.pdf',
  ];
  const mockPdfFailures = [];
  for (const rel of mockPdfSamples) {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) {
      mockPdfFailures.push(`${rel}: missing`);
      continue;
    }
    const parsed = await pdfParse(fs.readFileSync(abs));
    const normText = parsed.text.replace(/\s+/g, ' ');
    if (/DO NOT WRITE IN THIS AREA/i.test(normText)) {
      mockPdfFailures.push(`${rel}: still contains DO NOT WRITE IN THIS AREA`);
    }
    if (/H\s*R\s*H\s*-\s*M\s*O\s*C\s*K/i.test(normText)) {
      mockPdfFailures.push(`${rel}: still contains H R H - M O C K`);
    }
    if (/there may be more space than you need/i.test(normText)) {
      mockPdfFailures.push(`${rel}: still contains Pearson boilerplate`);
    }
    if (!/not endorsed by|not affiliated with/i.test(normText)) {
      mockPdfFailures.push(`${rel}: missing non-endorsement notice`);
    }
  }
  if (mockPdfFailures.length > 0) {
    failures.push(`[10] Mock PDF verification failures: ${mockPdfFailures.join('; ')}`);
  } else {
    console.log(
      `PASS [10/10]: All ${mockPdfSamples.length} representative recompiled mock PDFs are clean and carry non-endorsement notices.`,
    );
  }

  if (failures.length > 0) {
    console.error('\n❌ IP HYGIENE AUDIT FAILED:');
    failures.forEach((f) => console.error('  - ' + f));
    process.exit(1);
  }

  console.log('\n✅ ALL 10 EXAM-BOARD IP HYGIENE CHECKS PASSED.');
}

main().catch((err) => {
  console.error('Fatal IP audit error:', err);
  process.exit(1);
});
