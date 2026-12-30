/**
 * Smart Change-Aware Pre-Commit Runner
 *
 * Keeps local milestone commits fast (~1-15s) by scoping heavy 84-unit scans
 * to the areas actually touched by staged files, while keeping security,
 * privacy, lockfile, and sanitization gates active.
 *
 * The complete 13-gate + build + SEO suite still runs unconditionally via:
 *   npm run audit:pre-push
 *   node scripts/run_smart_precommit.cjs --full
 */

const { execSync } = require('child_process');

const forceFull = process.argv.includes('--full');

function run(cmd, label) {
  const t0 = Date.now();
  try {
    execSync(cmd, { stdio: 'inherit' });
    const secs = ((Date.now() - t0) / 1000).toFixed(1);
    console.log(`  [ok] ${label} (${secs}s)`);
  } catch (err) {
    console.error(`\n[FAIL] Pre-commit gate failed: ${label}`);
    process.exit(err.status || 1);
  }
}

function getStagedFiles() {
  const raw = execSync('git diff --cached --name-only --diff-filter=ACMRD -z', {
    maxBuffer: 20 * 1024 * 1024,
  }).toString('utf8');
  return raw.split('\0').filter(Boolean);
}

const DOCS_META_RE =
  /^(\.agents\/|audits\/|\.github\/|\.husky\/|scripts\/archive\/|scripts\/CANONICAL_ENTRYPOINTS\.md$|scripts\/worktree_manager\.ps1$|\.gitignore$|[^/]+\.md$)/i;

const staged = forceFull ? ['__FULL__'] : getStagedFiles();
const startAll = Date.now();

if (!forceFull && staged.length === 0) {
  console.log('[smart-precommit] No staged files detected — nothing to check.');
  process.exit(0);
}

// 1. Always verify lockfile sync (<0.5s)
run('node scripts/verify_lockfile_sync.cjs', 'lockfile sync');

// 2. Fast path: docs / agent rules / audits / archived scripts only
const docsOnly = !forceFull && staged.every((f) => DOCS_META_RE.test(f));
if (docsOnly) {
  run('node scripts/verify_sanitization.cjs --staged', 'sanitization (staged files)');
  const total = ((Date.now() - startAll) / 1000).toFixed(1);
  console.log(
    `\n[smart-precommit] Docs/meta-only fast path PASSED in ${total}s (${staged.length} file(s)). Full 13-gate suite runs on npm run audit:pre-push.`,
  );
  process.exit(0);
}

const touchesSrcOrApp =
  forceFull || staged.some((f) => /^(src\/|functions\/|index\.html$|vite\.config\.|package(-lock)?\.json$)/i.test(f));
const touchesCurriculumData =
  forceFull ||
  staged.some((f) => /^(data\/|public\/data\/|public\/database\.json$|units\/|public\/units\/)/i.test(f));
const touchesImagesOrVisuals =
  forceFull ||
  staged.some((f) => /^(public\/images\/|data\/|src\/data\/|public\/units\/)/i.test(f));
const touchesTextbooks =
  forceFull ||
  staged.some((f) => /(textbook|render_.*_textbook|compile_master_textbook|digital_textbook_reader)/i.test(f)) ||
  staged.some((f) => /^data\/[^/]+\.json$/i.test(f));
const touchesQuizOrVault =
  forceFull ||
  staged.some((f) => /^(data\/|public\/data\/|public\/database\.json$|scripts\/.*(quiz|vault|sync_unit|build_database))/i.test(f));
const touchesScriptsOnly =
  !forceFull && !touchesSrcOrApp && !touchesCurriculumData && !touchesImagesOrVisuals && staged.every((f) => /^(scripts\/|\.husky\/|\.agents\/|audits\/|[^/]+\.md$)/i.test(f));

// 3. Always run core security, privacy, and calibration guards on code/data/scripts
run('node scripts/audit_staff_security_gate.mjs', 'staff security gate');
run('node scripts/audit_privacy_compliance.cjs', 'privacy compliance');

if (touchesSrcOrApp || touchesCurriculumData) {
  run('node scripts/audit_model_calibration.cjs --labs --strict', 'exam-lab calibration guard');
  run('node scripts/audit_historian_attribution.cjs', 'historian attribution');
  run('node scripts/audit_exam_uniformity_blindspots.cjs', 'exam uniformity');
}

if (touchesTextbooks) {
  run('node scripts/audit_textbook_pure_narrative_gate.cjs', 'pure-narrative textbook gate');
}

if (touchesImagesOrVisuals) {
  run('node scripts/verify_images.cjs', 'image integrity');
}

if (forceFull) {
  run('node scripts/verify_sanitization.cjs', 'sanitization (full repo)');
} else {
  run('node scripts/verify_sanitization.cjs --staged', 'sanitization (staged files)');
}

if (touchesQuizOrVault) {
  run('node scripts/verify_vault_answers.cjs', 'vault answers');
  run('node scripts/audit_quiz_distractor_lengths.cjs --gate', 'quiz psychometrics');
  run('node scripts/audit_quiz_semantics.cjs --gate', 'quiz semantics');
  run('node scripts/verify_unit_freshness.cjs', 'unit freshness');
}

const total = ((Date.now() - startAll) / 1000).toFixed(1);
console.log(
  `\n[smart-precommit] PASSED in ${total}s (${staged.length} staged file(s)). Full release gate runs on npm run audit:pre-push.`,
);
