/**
 * Lightweight Key People v2 Unit Classifiers (~0.4 KB)
 * Extracted from `people_v2_data.js` so navigation, views, quiz_zone, and
 * narrative_annotator never statically bundle the 150 KB curated People v2 dataset.
 */

const SOLEMN_PEOPLE_UNITS = new Set(['the_shoah']);

export function isSolemnPeopleUnit(unitId) {
  return SOLEMN_PEOPLE_UNITS.has(String(unitId || '').trim().toLowerCase());
}

export function isPeopleStudioV2Unit(unitId) {
  const id = String(unitId || '').trim().toLowerCase();
  if (!id) return false;
  return !id.startsWith('ks1_');
}
