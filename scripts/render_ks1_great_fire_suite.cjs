/**
 * scripts/render_ks1_great_fire_suite.cjs
 *
 * Thin wrapper delegating to the shared reusable KS1 suite engine.
 */
const { renderKs1UnitSuite } = require('./components/render_ks1_unit_suite.cjs');

renderKs1UnitSuite('ks1_great_fire_of_london').catch((err) => {
  console.error('❌ KS1 Great Fire suite build failed:', err);
  process.exit(1);
});
