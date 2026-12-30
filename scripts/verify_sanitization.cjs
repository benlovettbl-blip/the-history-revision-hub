const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const isStagedOnly = process.argv.includes('--staged');
const allFiles = execSync(
  isStagedOnly ? 'git diff --cached --name-only --diff-filter=ACMR -z' : 'git ls-files -z',
  { maxBuffer: 50 * 1024 * 1024 },
)
  .toString('utf8')
  .split('\0')
  .filter(Boolean);

const TEXT_EXTS = new Set([
  '.js',
  '.cjs',
  '.mjs',
  '.html',
  '.css',
  '.json',
  '.md',
  '.ts',
  '.py',
  '.txt',
  '.ps1',
]);

const SKIP_EXTS = new Set([
  '.pdf',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.gif',
  '.ico',
  '.woff',
  '.woff2',
  '.ttf',
  '.eot',
  '.mp3',
  '.wav',
  '.zip',
  '.pptx',
  '.docx',
  '.pyc',
]);

// Transient or backup files to ignore in audit
const IGNORED_FILES = new Set([
  'scan_summary.json',
  'scan_results.json',
  'filtered_occurrences.json',
  'sweep_modified_files.json',
  'scripts/find_targets.cjs',
  'scripts/inspect_matches.cjs',
  'scripts/analyze_lovett.cjs',
  'scripts/execute_anonymization_sweep.cjs',
  'scripts/verify_sanitization.cjs',
  'scripts/register_scheduled_cleanup.ps1',
  'scripts/populate_gcse_analysis_form_2026.py',
  '.agents/AGENTS.md',
]);

function isPedagogySurface(relPath) {
  return (
    relPath === 'index.html' ||
    relPath === 'public/open_evening_display.html' ||
    relPath === 'public/scheme_of_work.html' ||
    relPath === 'scripts/generate_guidance_manuals.cjs' ||
    relPath === 'scripts/generate_scheme_of_work.cjs' ||
    relPath.startsWith('src/') ||
    relPath.startsWith('public/history_revision_hub_guidance/') ||
    relPath.startsWith('public/pedagogy/') ||
    relPath.startsWith('public/data/')
  );
}

const BANNED_EDUCATOR_BRAND_RE =
  /\b(?:Christine\s+Counsell|Counsell|Alex\s+Quigley|The\s+Writing\s+Revolution|Writing\s+Revolution|Teach\s+Like\s+a\s+Champion|Doug\s+Lemov|Judith\s+Hochman|Natalie\s+Wexler|Dylan\s+Wiliam|Barak\s+Rosenshine|John\s+Sweller|Mary\s+Myatt|Michael\s+Fordham|Daisy\s+Christodoulou|Oliver\s+Caviglioli|Caviglioli\s+SVGs|Caviglioli\s+word\s+diagrams|Caviglioli\s+diagrams|Robert\s+Lacey|Sam\s+Wineburg|Peter\s+Seixas|Ian\s+Dawson|Denis\s+Shemilt|Arthur\s+Chapman|James\s+Woodcock|Rob\s+Coe|Timothy\s+Shanahan|Timothy\s+Rasinski|Dunlosky|Irlen|Satchel\s+One|thedignityofthethingblog|theconfidentteacher\.co\.uk|thewritingrevolution\.org|teachlikeachampion\.org|dylanwiliam\.org|clioetcetera\.com|olicav\.com|shanahanonliteracy\.com)\b/i;

const FALSE_ATTRIBUTION_RE =
  /(?:From\s+an\s+account\s+by\s+historian\s+|From\s+The\s+Coming\s+of\s+the\s+Third\s+Reich\s+by\s+Richard\s+J\.\s+Evans|Historian\s+(?:Danielle\s+L\.\s+McGuire|David\s+L\.\s+Lewis|Harvard\s+Sitkoff|Clayborne\s+Carson|Christian\s+G\.\s+Appy|Guenter\s+Lewy|Chester\s+Pach|Melvin\s+Small))/i;

const issues = [];

for (const relPath of allFiles) {
  if (IGNORED_FILES.has(relPath)) continue;
  if (relPath.startsWith('temp_backups/')) continue;
  const ext = path.extname(relPath).toLowerCase();
  if (SKIP_EXTS.has(ext)) continue;
  if (!TEXT_EXTS.has(ext)) continue;
  if (!fs.existsSync(relPath)) continue;

  try {
    const lines = fs.readFileSync(relPath, 'utf8').split('\n');
    lines.forEach((rawLine, idx) => {
      // Strip inlined base64 data URIs so binary character sequences do not produce false positives
      const line = rawLine.replace(/data:image\/[a-zA-Z0-9+\/;,=_-]+/g, '');
      // Check meoncross
      if (/meoncross|meon\s+cross/i.test(line)) {
        issues.push({ file: relPath, line: idx + 1, type: 'meoncross', text: line.trim() });
      }

      // Check great-great-grandson / student family links
      if (/great-great-grandson/i.test(line)) {
        issues.push({
          file: relPath,
          line: idx + 1,
          type: 'great-great-grandson',
          text: line.trim(),
        });
      }
      if (/john\s+pearson/i.test(line)) {
        issues.push({ file: relPath, line: idx + 1, type: 'john pearson', text: line.trim() });
      }

      // Check teacher lovett (excluding historical Chartist William Lovett)
      if (/lovett/i.test(line)) {
        const isHistoricalWilliamLovett =
          /william[_\s-]*lovett|aqa_pp_ki_lovett|leaders\s+like\s+lovett|lovett['’]?\s*(?:and|\(moral\)|vs)\b|moral\s+force|physical\s+force|six\s+points|o['’]?connor|cabinet-maker\s+lovett|lovett['’]?s\s+educators|shaftesbury,\s+lovett|poor\s+law.*lovett|chartist|charter|people['’]s\s+charter/i.test(
            line,
          );
        if (!isHistoricalWilliamLovett) {
          issues.push({ file: relPath, line: idx + 1, type: 'teacher_lovett', text: line.trim() });
        }
      }

      // Check cognita / blenheim / OFG
      if (/\bcognita\b/i.test(line)) {
        issues.push({ file: relPath, line: idx + 1, type: 'cognita', text: line.trim() });
      }
      if (/\bblenheim\s+schools?\b/i.test(line)) {
        issues.push({ file: relPath, line: idx + 1, type: 'blenheim', text: line.trim() });
      }
      if (/outcomes\s+first\s+group/i.test(line)) {
        issues.push({ file: relPath, line: idx + 1, type: 'ofg', text: line.trim() });
      }
      if (/\bwarrior\s+2\b/i.test(line)) {
        issues.push({ file: relPath, line: idx + 1, type: 'tutor_group_warrior_2', text: line.trim() });
      }

      // Check third-party living educator names, commercial EdTech brands, and personal blogs on app/public surfaces
      if (isPedagogySurface(relPath)) {
        const sanitizedLine = line
          .replace(/["']mode["']\s*:\s*["']caviglioli_svg["']/gi, '')
          .replace(/\.caviglioli-svg/gi, '');
        if (BANNED_EDUCATOR_BRAND_RE.test(sanitizedLine)) {
          issues.push({
            file: relPath,
            line: idx + 1,
            type: 'third_party_educator_brand',
            text: line.trim(),
          });
        }
        if (FALSE_ATTRIBUTION_RE.test(line)) {
          issues.push({
            file: relPath,
            line: idx + 1,
            type: 'false_book_attribution',
            text: line.trim(),
          });
        }
      }
    });
  } catch (err) {
    console.error(`Error reading ${relPath}:`, err.message);
  }
}

console.log(`\n================ SANITIZATION AUDIT REPORT ================`);
console.log(`Total files inspected: ${allFiles.length}`);
console.log(`Total issues detected: ${issues.length}`);

if (issues.length > 0) {
  console.log('\nBreakdown by type:');
  const byType = {};
  issues.forEach((i) => {
    byType[i.type] = (byType[i.type] || 0) + 1;
  });
  console.log(byType);

  console.log('\nFirst 50 issues:');
  issues.slice(0, 50).forEach((i) => {
    console.log(`[${i.type}] ${i.file}:${i.line} -> ${i.text.substring(0, 100)}`);
  });
  console.error(
    '\n❌ COMMIT REJECTED: Sanitization audit failed! Prohibited school or private identifiers detected.\n',
  );
  console.log(`===========================================================\n`);
  process.exit(1);
} else {
  console.log(
    '🎉 100% CLEAN: Zero matches for meoncross, teacher lovett, great-great-grandson, cognita, blenheim, ofg, or third-party educator brands!',
  );
  console.log(`===========================================================\n`);
  process.exit(0);
}
