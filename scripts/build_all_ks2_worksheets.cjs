/**
 * scripts/build_all_ks2_worksheets.cjs
 *
 * One-command unified builder for ALL 77 KS2 worksheets across all 12 KS2 units:
 *  - ks2_anglo_saxons_vikings (6)
 *  - ks2_romans (6)
 *  - ks2_stone_to_iron_age (6)
 *  - 8 World & British KS2 units via render_ks2_world_units_print_suite.cjs (48)
 *  - ks2_ww2 via render_ks2_ww2_worksheets.cjs (11)
 * Automatically runs scripts/audit_ks2_worksheets.cjs at the end.
 */

const { execFileSync } = require('child_process');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

const STEPS = [
  ['scripts/render_ks2_saxons_print_suite.cjs', '--worksheets-only'],
  ['scripts/render_ks2_romans_print_suite.cjs', '--worksheets-only'],
  ['scripts/render_ks2_stone_age_print_suite.cjs', '--worksheets-only'],
  ['scripts/render_ks2_world_units_print_suite.cjs', '--worksheets-only'],
  ['scripts/render_ks2_ww2_worksheets.cjs'],
  ['scripts/audit_ks2_worksheets.cjs'],
];

for (const args of STEPS) {
  console.log(`\n▶ Running: node ${args.join(' ')}`);
  execFileSync(process.execPath, args, { cwd: ROOT, stdio: 'inherit' });
}

console.log('\n🎉 ALL 77 KS2 WORKSHEETS BUILT & AUDITED VIA UNIFIED ENGINE (ks2-primary-v2)!');
