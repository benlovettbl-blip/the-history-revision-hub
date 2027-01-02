/**
 * Gallery Curation Registry — Mediums, Historical Eras, Verified Museum Links & Cross-Century Conversations
 * HistoryStep (historystep.co.uk)
 *
 * Keeps `masterpiece_studio.js` modular and enforces 100% commercial/archival integrity:
 * - Zero circular imports (depends only on `./museum_institutions.js`).
 * - Verified object deep-links + collection-level links via `resolveMuseumInstitution`.
 * - KS2-safe cross-century companion filtering via `allowedPool`.
 */

import {
  resolveMuseumInstitution,
  getInstitutionVisitUrl,
  isFreeEntryInstitution,
  isUkInstitution,
  isVisitableUkInstitution,
} from './museum_institutions.js';

export const GALLERY_MEDIUMS = [
  { key: 'all', label: 'All Works', shortLabel: 'All' },
  { key: 'painting', label: 'Paintings & Tapestry', shortLabel: 'Paintings' },
  { key: 'cartoon', label: 'Cartoons, Prints & Posters', shortLabel: 'Cartoons & Prints' },
  { key: 'artefact', label: 'Artefacts & Charters', shortLabel: 'Artefacts' },
  { key: 'photography', label: 'Documentary Photography', shortLabel: 'Photography' },
  { key: 'compare', label: 'Compare & Parallel Witness', shortLabel: 'Compare & Parallel' },
];

export const GALLERY_ERAS = [
  {
    key: 'ancient_medieval',
    label: 'Ancient & Medieval (to 1500)',
    shortLabel: 'Ancient & Medieval',
    range: '539 BCE – 1500',
    min: -10000,
    max: 1499,
  },
  {
    key: 'early_modern',
    label: 'Tudor & Early Modern (1500–1750)',
    shortLabel: 'Tudor & Early Modern',
    range: '1500 – 1750',
    min: 1500,
    max: 1750,
  },
  {
    key: 'revolution_empire',
    label: 'Revolution & Empire (1751–1900)',
    shortLabel: 'Revolution & Empire',
    range: '1751 – 1900',
    min: 1751,
    max: 1900,
  },
  {
    key: 'modern',
    label: 'Modern World (1901–Present)',
    shortLabel: 'Modern World',
    range: '1901 – Present',
    min: 1901,
    max: 3000,
  },
];

const MEDIUM_OVERRIDES = {
  // Paintings, illuminated maps & woven epic
  holbein_ambassadors: 'painting',
  van_eyck_arnolfini: 'painting',
  wright_air_pump: 'painting',
  sargent_gassed: 'painting',
  david_death_of_marat: 'painting',
  delacroix_liberty_leading_people: 'painting',
  goya_third_of_may: 'painting',
  velazquez_meninas: 'painting',
  brueghel_village_lawyer: 'painting',
  family_of_henry_viii_c1545: 'painting',
  cranach_martin_luther_1529: 'painting',
  peake_elizabeth_procession_1601: 'painting',
  gower_armada_portrait_1588: 'painting',
  loutherbourg_gravelines_1588: 'painting',
  ward_declaration_of_rights_1689: 'painting',
  west_grant_of_diwani: 'painting',
  trumbull_declaration_independence: 'painting',
  bayeux_tapestry_1066: 'painting',
  werner_proclamation_german_empire_1871: 'painting',
  orpen_signing_treaty_versailles_1919: 'painting',
  david_napoleon_alps_1801: 'painting',
  haydon_antislavery_1840: 'painting',
  catalan_atlas_mansa_musa_1375: 'painting',
  turner_rain_steam_speed_1844: 'painting',
  gentileschi_saint_catherine_1615: 'painting',
  butler_scotland_for_ever_1881: 'painting',
  madox_brown_work_1865: 'painting',

  // Satire, prints, broadsides & war posters
  hogarth_gin_lane: 'cartoon',
  execution_charles_i_1649: 'cartoon',
  brookes_slave_ship_broadside: 'cartoon',
  revere_boston_massacre: 'cartoon',
  leete_kitchener_wants_you_1914: 'cartoon',
  kealey_women_say_go_1915: 'cartoon',
  gillray_cow_pock_1802: 'cartoon',
  heath_monster_soup_1828: 'cartoon',
  sambourne_rhodes_colossus_1892: 'cartoon',
  partridge_temporary_triangle_1933: 'cartoon',
  raven_hill_gap_in_the_bridge_1919: 'cartoon',
  harding_threatening_situation_1914: 'cartoon',
  raven_hill_boiling_point_1912: 'cartoon',
  gillray_anti_saccharrites_1792: 'cartoon',
  leech_father_thames_1858: 'cartoon',
  wallis_mills_suffragette_jiujitsu_1910: 'cartoon',
  berryman_greek_aid_1947: 'cartoon',

  // Inscribed artefacts, helmets & charters
  cyrus_cylinder_539bce: 'artefact',
  rosetta_stone_196bce: 'artefact',
  vindolanda_tablet_291: 'artefact',
  coppergate_helmet_c775: 'artefact',
  magna_carta_1215: 'artefact',

  // Documentary photography & daguerreotypes
  kilburn_kennington_chartists_1848: 'photography',
  wolcott_belzoni_jim_crow_cinema_1939: 'photography',
  waaf_operations_room_duxford_1940: 'photography',
  pentagon_flower_power_1967: 'photography',
  philae_temple_isis: 'photography',
  cape_sounion_poseidon: 'photography',
  ribe_viking_longhouse: 'photography',
  kitty_hawk_flight_1903: 'photography',
  bletchley_colossus_1944: 'photography',
  march_on_washington_1963: 'photography',
  berlin_wall_crane_1989: 'photography',
  isfahan_shah_mosque_1840: 'painting',
  iron_bridge_coalbrookdale: 'painting',
  nightingale_scutari_1856: 'cartoon',
  benin_brass_plaque: 'artefact',
  alexander_mosaic_pompeii: 'artefact',
  cleopatra_berlin_bust: 'artefact',
  rome_villanovan_hut_urn: 'artefact',
  stonehenge_aerial_1928: 'photography',
  palenque_temple_inscriptions: 'photography',
  crystal_palace_hyde_park_1851: 'painting',
  great_fire_london_1666: 'painting',
  akbarnama_fatehpur_sikri_1590: 'painting',
  tupaia_pacific_chart_1769: 'artefact',
  promontory_golden_spike_1869: 'photography',
  ford_assembly_line_1913: 'photography',
  petrograd_womens_day_1917: 'photography',
  granada_surrender_1492: 'painting',
  nixon_mao_1972: 'photography',
  cnut_emma_liber_vitae_1031: 'painting',
  luttrell_feast_1335: 'painting',
  hogarth_noon_1738: 'cartoon',
  kings_bench_court_1460: 'painting',
  visored_bascinet_1425: 'artefact',
  wooden_rocking_horse_1937: 'artefact',
  holbein_steelyard_merchant_1532: 'painting',
  kracowski_family_portrait_1935: 'photography',
  victorian_board_school_class: 'photography',
  ordnance_survey_victorian_map: 'artefact',
  victorian_census_schedule: 'artefact',
  turner_trafalgar_1822: 'painting',

  // Compare & parallel diptychs
  compare_armada_1588_vs_1796: 'compare',
};

const EXPLICIT_SORT_YEARS = {
  stonehenge_aerial_1928: -2500,
  rome_villanovan_hut_urn: -800,
  cyrus_cylinder_539bce: -539,
  cape_sounion_poseidon: -444,
  rosetta_stone_196bce: -196,
  philae_temple_isis: -180,
  alexander_mosaic_pompeii: -100,
  cleopatra_berlin_bust: -40,
  vindolanda_tablet_291: 100,
  palenque_temple_inscriptions: 683,
  coppergate_helmet_c775: 765,
  ribe_viking_longhouse: 900,
  cnut_emma_liber_vitae_1031: 1031,
  bayeux_tapestry_1066: 1075,
  magna_carta_1215: 1215,
  luttrell_feast_1335: 1335,
  catalan_atlas_mansa_musa_1375: 1375,
  visored_bascinet_1425: 1425,
  van_eyck_arnolfini: 1434,
  kings_bench_court_1460: 1460,
  granada_surrender_1492: 1492,
  cranach_martin_luther_1529: 1529,
  holbein_steelyard_merchant_1532: 1532,
  holbein_ambassadors: 1533,
  family_of_henry_viii_c1545: 1545,
  benin_brass_plaque: 1550,
  gower_armada_portrait_1588: 1588,
  compare_armada_1588_vs_1796: 1588,
  akbarnama_fatehpur_sikri_1590: 1590,
  peake_elizabeth_procession_1601: 1601,
  brueghel_village_lawyer: 1618,
  execution_charles_i_1649: 1649,
  velazquez_meninas: 1656,
  great_fire_london_1666: 1666,
  ward_declaration_of_rights_1689: 1689,
  hogarth_noon_1738: 1738,
  hogarth_gin_lane: 1751,
  wright_air_pump: 1768,
  tupaia_pacific_chart_1769: 1769,
  revere_boston_massacre: 1770,
  iron_bridge_coalbrookdale: 1781,
  brookes_slave_ship_broadside: 1788,
  gillray_anti_saccharrites_1792: 1792,
  david_death_of_marat: 1793,
  west_grant_of_diwani: 1795,
  loutherbourg_gravelines_1588: 1796,
  david_napoleon_alps_1801: 1801,
  gillray_cow_pock_1802: 1802,
  goya_third_of_may: 1814,
  trumbull_declaration_independence: 1819,
  heath_monster_soup_1828: 1828,
  turner_trafalgar_1822: 1822,
  delacroix_liberty_leading_people: 1830,
  isfahan_shah_mosque_1840: 1840,
  haydon_antislavery_1840: 1841,
  crystal_palace_hyde_park_1851: 1851,
  nightingale_scutari_1856: 1856,
  promontory_golden_spike_1869: 1869,
  kitty_hawk_flight_1903: 1903,
  ford_assembly_line_1913: 1913,
  petrograd_womens_day_1917: 1917,
  bletchley_colossus_1944: 1944,
  march_on_washington_1963: 1963,
  berlin_wall_crane_1989: 1989,
  kilburn_kennington_chartists_1848: 1848,
  leech_father_thames_1858: 1858,
  gentileschi_saint_catherine_1615: 1616,
  turner_rain_steam_speed_1844: 1844,
  madox_brown_work_1865: 1865,
  butler_scotland_for_ever_1881: 1881,
  werner_proclamation_german_empire_1871: 1885,
  sambourne_rhodes_colossus_1892: 1892,
  ordnance_survey_victorian_map: 1885,
  victorian_census_schedule: 1881,
  victorian_board_school_class: 1895,
  wallis_mills_suffragette_jiujitsu_1910: 1910,
  raven_hill_boiling_point_1912: 1912,
  leete_kitchener_wants_you_1914: 1914,
  harding_threatening_situation_1914: 1914,
  kealey_women_say_go_1915: 1915,
  sargent_gassed: 1919,
  orpen_signing_treaty_versailles_1919: 1919,
  raven_hill_gap_in_the_bridge_1919: 1919,
  partridge_temporary_triangle_1933: 1933,
  kracowski_family_portrait_1935: 1935,
  wooden_rocking_horse_1937: 1937,
  wolcott_belzoni_jim_crow_cinema_1939: 1939,
  waaf_operations_room_duxford_1940: 1940,
  berryman_greek_aid_1947: 1947,
  parallel_cme_1948_haifa_galilee: 1948,
  parallel_cw_1948_berlin_blockade: 1948,
  parallel_cme_1950_two_tent_cities: 1950,
  parallel_cw_1956_hungarian_uprising: 1956,
  parallel_cw_1961_berlin_wall: 1961,
  parallel_cw_1962_cuban_missile_crisis: 1962,
  parallel_cme_1967_wall_and_bridge: 1967,
  pentagon_flower_power_1967: 1967,
  nixon_mao_1972: 1972,
  parallel_cme_1982_border_children: 1982,
  parallel_cw_1989_fall_of_wall: 1989,
  parallel_cme_1994_oslo_prayer_candles: 1994,
};

// Verified HTTP-200 official museum object/deep-zoom pages; all others fall back cleanly
// to stable official collection roots from `museum_institutions.js`.
export const GALLERY_OBJECT_DEEP_LINKS = {
  holbein_ambassadors: {
    url: 'https://www.nationalgallery.org.uk/paintings/hans-holbein-the-younger-the-ambassadors',
    label: 'Inspect Ultra-Zoom at National Gallery',
  },
  van_eyck_arnolfini: {
    url: 'https://www.nationalgallery.org.uk/paintings/jan-van-eyck-the-arnolfini-portrait',
    label: 'Inspect Ultra-Zoom at National Gallery',
  },
  wright_air_pump: {
    url: 'https://www.nationalgallery.org.uk/paintings/joseph-wright-of-derby-an-experiment-on-a-bird-in-the-air-pump',
    label: 'Inspect Ultra-Zoom at National Gallery',
  },
  gower_armada_portrait_1588: {
    url: 'https://www.rmg.co.uk/collections/objects/rmgc-object-14141',
    label: 'Inspect Object at Royal Museums Greenwich',
  },
  compare_armada_1588_vs_1796: {
    url: 'https://www.rmg.co.uk/collections/objects/rmgc-object-14141',
    label: 'Inspect Object at Royal Museums Greenwich',
  },
  loutherbourg_gravelines_1588: {
    url: 'https://www.rmg.co.uk/collections/objects/rmgc-object-11756',
    label: 'Inspect Painting at Royal Museums Greenwich',
  },
  delacroix_liberty_leading_people: {
    url: 'https://collections.louvre.fr/en/ark:/53355/cl010065872',
    label: 'Inspect Work at Musée du Louvre',
  },
  turner_rain_steam_speed_1844: {
    url: 'https://www.nationalgallery.org.uk/paintings/joseph-mallord-william-turner-rain-steam-and-speed-the-great-western-railway',
    label: 'Inspect Ultra-Zoom at National Gallery',
  },
  gentileschi_saint_catherine_1615: {
    url: 'https://www.nationalgallery.org.uk/paintings/artemisia-gentileschi-self-portrait-as-saint-catherine-of-alexandria',
    label: 'Inspect Ultra-Zoom at National Gallery',
  },
};

export function resolveGalleryMedium(item = {}, meta = {}) {
  const id = String(item?.id || '');
  if (MEDIUM_OVERRIDES[id]) return MEDIUM_OVERRIDES[id];
  const rawKind = String(item?.kind || meta?.kind || '').toLowerCase();
  if (rawKind === 'parallel_witness' || rawKind === 'compare_canvas' || rawKind === 'compare') {
    return 'compare';
  }
  if (rawKind === 'cartoon' || rawKind === 'artefact' || rawKind === 'photography' || rawKind === 'painting') {
    return rawKind;
  }
  const badge = String(item?.categoryBadge || item?.medium || '').toLowerCase();
  if (/photograph|daguerreotype|camera/i.test(badge)) return 'photography';
  if (/cartoon|punch|etching|engraving|broadside|poster/i.test(badge)) return 'cartoon';
  if (/cylinder|tablet|helmet|stone|charter|artefact/i.test(badge)) return 'artefact';
  return 'painting';
}

const WORK_TYPE_OVERRIDES = {
  // Posters
  leete_kitchener_wants_you_1914: 'poster',
  kealey_women_say_go_1915: 'poster',

  // Historical prints, engravings & broadsides
  hogarth_gin_lane: 'print',
  hogarth_noon_1738: 'print',
  execution_charles_i_1649: 'print',
  brookes_slave_ship_broadside: 'print',
  revere_boston_massacre: 'print',

  // Tapestry, illuminated map & royal charter
  bayeux_tapestry_1066: 'tapestry',
  catalan_atlas_mansa_musa_1375: 'map',
  magna_carta_1215: 'charter',
};

const WORK_TYPE_DESCRIPTORS = {
  painting: {
    key: 'painting',
    label: 'Painting',
    spotlightLabel: 'TODAY’S PAINTING',
    heroLabel: 'Today’s Painting',
    pillLabel: 'Two-Voice',
    pillIcon: 'fa-headphones',
    museumLabel: 'Two-Voice Story',
  },
  poster: {
    key: 'poster',
    label: 'Poster',
    spotlightLabel: 'TODAY’S POSTER',
    heroLabel: 'Today’s Poster',
    pillLabel: 'Poster',
    pillIcon: 'fa-bullhorn',
    museumLabel: 'Historical Poster',
  },
  print: {
    key: 'print',
    label: 'Print',
    spotlightLabel: 'TODAY’S PRINT',
    heroLabel: 'Today’s Print',
    pillLabel: 'Print',
    pillIcon: 'fa-file-lines',
    museumLabel: 'Historical Print',
  },
  cartoon: {
    key: 'cartoon',
    label: 'Cartoon',
    spotlightLabel: 'TODAY’S CARTOON',
    heroLabel: 'Today’s Cartoon',
    pillLabel: 'Cartoon',
    pillIcon: 'fa-newspaper',
    museumLabel: 'Political Cartoon',
  },
  photography: {
    key: 'photography',
    label: 'Photograph',
    spotlightLabel: 'TODAY’S PHOTOGRAPH',
    heroLabel: 'Today’s Photograph',
    pillLabel: 'Photo',
    pillIcon: 'fa-camera',
    museumLabel: 'Archival Photograph',
  },
  tapestry: {
    key: 'tapestry',
    label: 'Tapestry',
    spotlightLabel: 'TODAY’S TAPESTRY',
    heroLabel: 'Today’s Tapestry',
    pillLabel: 'Tapestry',
    pillIcon: 'fa-scroll',
    museumLabel: 'Historic Tapestry',
  },
  charter: {
    key: 'charter',
    label: 'Charter',
    spotlightLabel: 'TODAY’S CHARTER',
    heroLabel: 'Today’s Charter',
    pillLabel: 'Charter',
    pillIcon: 'fa-scroll',
    museumLabel: 'Royal Charter',
  },
  map: {
    key: 'map',
    label: 'Map',
    spotlightLabel: 'TODAY’S MAP',
    heroLabel: 'Today’s Map',
    pillLabel: 'Map',
    pillIcon: 'fa-map',
    museumLabel: 'Illuminated Map',
  },
  artefact: {
    key: 'artefact',
    label: 'Artefact',
    spotlightLabel: 'TODAY’S ARTEFACT',
    heroLabel: 'Today’s Artefact',
    pillLabel: 'Artefact',
    pillIcon: 'fa-landmark',
    museumLabel: 'Iconic Artefact',
  },
  compare_canvas: {
    key: 'compare_canvas',
    label: 'Comparison',
    spotlightLabel: 'TODAY’S COMPARISON',
    heroLabel: 'Today’s Comparison',
    pillLabel: 'Compare',
    pillIcon: 'fa-scale-balanced',
    museumLabel: 'Compare Diptych',
  },
  parallel_witness: {
    key: 'parallel_witness',
    label: 'Parallel Witness',
    spotlightLabel: 'TODAY’S PARALLEL WITNESS',
    heroLabel: 'Today’s Parallel Witness',
    pillLabel: 'Parallel Witness',
    pillIcon: 'fa-scale-balanced',
    museumLabel: 'Parallel Witness',
  },
};

export function resolveGalleryWorkType(item = {}, meta = {}) {
  const id = String(item?.id || '');
  if (WORK_TYPE_OVERRIDES[id]) {
    return WORK_TYPE_DESCRIPTORS[WORK_TYPE_OVERRIDES[id]];
  }
  const rawKind = String(item?.kind || meta?.kind || '').toLowerCase();
  if (rawKind === 'compare_canvas') return WORK_TYPE_DESCRIPTORS.compare_canvas;
  if (rawKind === 'parallel_witness') return WORK_TYPE_DESCRIPTORS.parallel_witness;

  const mediumBucket = resolveGalleryMedium(item, meta);
  if (mediumBucket === 'photography') return WORK_TYPE_DESCRIPTORS.photography;
  if (mediumBucket === 'compare') return WORK_TYPE_DESCRIPTORS.parallel_witness;

  const descriptorText = `${item?.medium || ''} ${item?.categoryBadge || ''} ${item?.title || ''}`.toLowerCase();
  if (/\bposter\b/i.test(descriptorText)) return WORK_TYPE_DESCRIPTORS.poster;
  if (/\btapestry\b/i.test(descriptorText)) return WORK_TYPE_DESCRIPTORS.tapestry;
  if (/\bcharter\b/i.test(descriptorText)) return WORK_TYPE_DESCRIPTORS.charter;
  if (/\batlas\b|\bportolan\b/i.test(descriptorText)) return WORK_TYPE_DESCRIPTORS.map;

  if (mediumBucket === 'cartoon') {
    if (rawKind === 'cartoon' || /\bcartoon\b|\bpunch\b|\beditorial\b/i.test(descriptorText)) {
      return WORK_TYPE_DESCRIPTORS.cartoon;
    }
    if (/\betching\b|\bengraving\b|\bbroadside\b|\bwoodcut\b|\blithograph\b/i.test(descriptorText)) {
      return WORK_TYPE_DESCRIPTORS.print;
    }
    return WORK_TYPE_DESCRIPTORS.cartoon;
  }

  if (mediumBucket === 'artefact') return WORK_TYPE_DESCRIPTORS.artefact;
  return WORK_TYPE_DESCRIPTORS.painting;
}

export function resolveGallerySortYear(item = {}) {
  const id = String(item?.id || '');
  if (Object.prototype.hasOwnProperty.call(EXPLICIT_SORT_YEARS, id)) {
    return EXPLICIT_SORT_YEARS[id];
  }
  const raw = String(item?.date || item?.year || '').trim();
  const bceMatch = raw.match(/(\d{1,4})\s*(?:BCE|BC)\b/i);
  if (bceMatch) return -Math.abs(parseInt(bceMatch[1], 10));
  const yearMatch = raw.match(/\b(\d{3,4})\b/);
  if (yearMatch) return parseInt(yearMatch[1], 10);
  return 1800;
}

export function formatTimelineYear(item = {}) {
  const raw = String(item?.date || item?.year || '').trim();
  if (raw) {
    if (/BCE|BC/i.test(raw)) {
      const m = raw.match(/(\d{1,4})\s*(?:BCE|BC)/i);
      return m ? `${m[1]} BCE` : raw;
    }
    const y = resolveGallerySortYear(item);
    return y < 0 ? `${Math.abs(y)} BCE` : String(y);
  }
  const y = resolveGallerySortYear(item);
  return y < 0 ? `${Math.abs(y)} BCE` : String(y);
}

export function resolveGalleryEra(itemOrYear) {
  const year = typeof itemOrYear === 'number' ? itemOrYear : resolveGallerySortYear(itemOrYear);
  for (const era of GALLERY_ERAS) {
    if (year >= era.min && year <= era.max) return era.key;
  }
  return 'modern';
}

export function resolveGalleryMuseumLink(item = {}) {
  const id = String(item?.id || '');
  const locText = String(item?.location || item?.credit || '').trim();
  const institution = resolveMuseumInstitution(locText) || resolveMuseumInstitution(item?.credit || '');
  const deepLink = GALLERY_OBJECT_DEEP_LINKS[id] || null;
  const isFreeEntry = isFreeEntryInstitution(institution);
  const isUk = isUkInstitution(institution);
  const isVisitableUk = isVisitableUkInstitution(institution);
  const url = deepLink?.url || institution?.url || '';
  const visitUrl = getInstitutionVisitUrl(institution);
  const name = institution?.name || locText.split('/')[0].trim() || '';
  const cityTag = institution?.location || '';
  const label =
    deepLink?.label ||
    (institution ? `View ${institution.name} Collection` : '');

  return {
    institution,
    institutionId: institution?.id || '',
    name,
    cityTag,
    url,
    visitUrl,
    label,
    isObjectDeepLink: Boolean(deepLink),
    isFreeEntry,
    isUk,
    isUkFree: Boolean(isUk && isFreeEntry),
    isVisitableUk,
    familyTip: institution?.familyTip || '',
  };
}

/**
 * Curated cross-century pairings ("In Conversation With...")
 * Each entry points to 2 works that illuminate a shared visual argument across eras.
 */
const GALLERY_CONVERSATIONS = {
  holbein_ambassadors: [
    {
      targetId: 'gower_armada_portrait_1588',
      thread: 'Tudor Power & Hidden Symbols',
      prompt: '55 years after Holbein coded religious fracture into two diplomats, Elizabeth I turned globes and crowns into state theatre.',
    },
    {
      targetId: 'van_eyck_arnolfini',
      thread: 'Mirrors, Wealth & Secret Witnesses',
      prompt: 'Compare Holbein’s optical skull trick with van Eyck’s convex mirror painted 99 years earlier in Bruges.',
    },
  ],
  van_eyck_arnolfini: [
    {
      targetId: 'holbein_ambassadors',
      thread: 'Northern Realism & Coded Interiors',
      prompt: 'See how Holbein inherited van Eyck’s microscopic oil detail a century later in Tudor London.',
    },
    {
      targetId: 'velazquez_meninas',
      thread: 'Who Watches the Viewer?',
      prompt: '222 years later, Velázquez borrowed van Eyck’s mirror-in-the-background trick to place the viewer inside the royal room.',
    },
  ],
  gower_armada_portrait_1588: [
    {
      targetId: 'holbein_ambassadors',
      thread: 'Court Propaganda & Globes',
      prompt: 'Put Elizabeth’s confident palm on the globe next to Holbein’s anxious diplomats from 1533.',
    },
    {
      targetId: 'family_of_henry_viii_c1545',
      thread: 'Staging Tudor Legitimacy',
      prompt: 'Compare Elizabeth alone on her throne with her father’s 1545 family canvas where her mother was written out.',
    },
  ],
  family_of_henry_viii_c1545: [
    {
      targetId: 'gower_armada_portrait_1588',
      thread: 'From Forgotten Princess to Sovereign',
      prompt: 'Spot the young Elizabeth standing on the far wing here — then see how she commanded the whole canvas in 1588.',
    },
    {
      targetId: 'execution_charles_i_1649',
      thread: 'The Crown Put on Trial',
      prompt: 'A century after Tudor divine certainty, printed broadsides turned a king’s public execution into European news.',
    },
  ],
  wright_air_pump: [
    {
      targetId: 'holbein_ambassadors',
      thread: 'Science Meets Mortality',
      prompt: 'Compare Wright’s candlelit Enlightenment bird-glass with Holbein’s Renaissance shelf of astronomical dials.',
    },
    {
      targetId: 'gillray_cow_pock_1802',
      thread: 'Fear & Wonder at New Science',
      prompt: '34 years after Wright painted awe at an experiment, Gillray mocked public panic over Edward Jenner’s smallpox vaccine.',
    },
  ],
  goya_third_of_may: [
    {
      targetId: 'sargent_gassed',
      thread: 'Exposing the Truth of Modern War',
      prompt: 'A century before Sargent’s blinded Tommy line on the Western Front, Goya shattered heroic war painting in Madrid.',
    },
    {
      targetId: 'david_napoleon_alps_1801',
      thread: 'Heroic Spin vs Bloody Reality',
      prompt: 'Contrast David’s rearing white stallion propaganda of 1801 with what Napoleon’s invasion actually meant in 1808.',
    },
  ],
  sargent_gassed: [
    {
      targetId: 'goya_third_of_may',
      thread: 'Anti-Heroic Witnesses of War',
      prompt: 'Place Sargent’s 1919 mustard-gas frieze beside Goya’s 1814 firing squad: both refuse glory and ask who pays.',
    },
    {
      targetId: 'leete_kitchener_wants_you_1914',
      thread: '1914 Poster vs 1919 Aftermath',
      prompt: 'Look at Kitchener’s commanding 1914 finger — then look at the men blinded in the Flanders dressing station.',
    },
  ],
  hogarth_gin_lane: [
    {
      targetId: 'leech_father_thames_1858',
      thread: 'London’s Street Crises in Print',
      prompt: 'A century after Hogarth’s 1751 street satire forced Parliament to pass the Gin Act, Punch’s Thames cartoon forced sewer reform.',
    },
    {
      targetId: 'heath_monster_soup_1828',
      thread: 'Satire as Public Health Weapon',
      prompt: 'Compare Hogarth’s moral panic over cheap gin with Heath’s microscopic shock over dirty London drinking water.',
    },
  ],
  brookes_slave_ship_broadside: [
    {
      targetId: 'haydon_antislavery_1840',
      thread: 'From Blueprint to Global Convention',
      prompt: '53 years after the Brookes diagram shocked Britain, abolitionists gathered in Exeter Hall — yet sidelined women delegates.',
    },
    {
      targetId: 'gillray_anti_saccharrites_1792',
      thread: 'Boycott & Everyday Complicity',
      prompt: 'Pair the stark cargo plan with Gillray’s 1792 cartoon mocking royals and families giving up slave-grown sugar.',
    },
  ],
  delacroix_liberty_leading_people: [
    {
      targetId: 'david_death_of_marat',
      thread: 'Two Revolutions in Paint',
      prompt: 'Compare 1793 Jacobin martyrdom in a quiet bath with 1830 street barricades surging forward behind the tricolour.',
    },
    {
      targetId: 'kilburn_kennington_chartists_1848',
      thread: 'Barricades in Paris vs Cameras in London',
      prompt: '18 years later, Europe erupted again — yet Britain’s earliest crowd photograph shows peaceful Chartists on Kennington Common.',
    },
  ],
  cyrus_cylinder_539bce: [
    {
      targetId: 'magna_carta_1215',
      thread: 'Rulers Putting Promises in Writing',
      prompt: '1,754 years separate baked Babylonian clay from Runnymede sheepskin — both limit or justify royal authority through text.',
    },
    {
      targetId: 'rosetta_stone_196bce',
      thread: 'Speaking to Subjects in Stone & Clay',
      prompt: 'Compare Cyrus’s Akkadian cylinder in Babylon with Ptolemy V’s three-script stone decree in Egypt.',
    },
  ],
  rosetta_stone_196bce: [
    {
      targetId: 'cyrus_cylinder_539bce',
      thread: 'Ancient Imperial Decrees',
      prompt: 'Two British Museum pillars of ancient rule: one baked clay in cuneiform, one granodiorite in three scripts.',
    },
    {
      targetId: 'vindolanda_tablet_291',
      thread: 'Stone Decrees vs Everyday Ink',
      prompt: 'Leave royal propaganda behind for a tiny birchwood birthday invitation written by a Roman officer’s wife in Britain.',
    },
  ],
  bayeux_tapestry_1066: [
    {
      targetId: 'coppergate_helmet_c775',
      thread: 'Warrior Prestige Before & After 1066',
      prompt: 'Hold the Anglo-Saxon brass-crested York helmet beside Norman embroidered knights three centuries later.',
    },
    {
      targetId: 'gower_armada_portrait_1588',
      thread: 'Invasions Survived & Remembered',
      prompt: 'Compare 1066 Norman victory embroidery with 1588 English survival propaganda 522 years on.',
    },
  ],
  west_grant_of_diwani: [
    {
      targetId: 'sambourne_rhodes_colossus_1892',
      thread: 'Staging Empire Across a Century',
      prompt: 'From West’s polite 1795 oil painting of East India Company takeover to Punch’s 1892 Cape-to-Cairo colossus.',
    },
    {
      targetId: 'catalan_atlas_mansa_musa_1375',
      thread: 'How Maps & Canvases Frame Wealth',
      prompt: 'Compare a medieval European cartographer’s awe at Mali’s Mansa Musa with 18th-century British imperial confidence.',
    },
  ],
  kilburn_kennington_chartists_1848: [
    {
      targetId: 'haydon_antislavery_1840',
      thread: 'Reform Crowds in Early Victorian London',
      prompt: 'Both scenes capture organised British campaigning — one in Exeter Hall oil paint, one on an 1848 silver camera plate.',
    },
    {
      targetId: 'pentagon_flower_power_1967',
      thread: 'Cameras Facing the Crowd',
      prompt: 'Jump 119 years from Prince Albert’s secret Chartist daguerreotype to an Army sergeant’s photograph at the Pentagon.',
    },
  ],
  wolcott_belzoni_jim_crow_cinema_1939: [
    {
      targetId: 'pentagon_flower_power_1967',
      thread: 'American Architecture & Dissent',
      prompt: 'From quiet Jim Crow segregation in 1939 Mississippi to open street confrontation outside the Pentagon in 1967.',
    },
    {
      targetId: 'wallis_mills_suffragette_jiujitsu_1910',
      thread: 'How Visual Media Frames Protest',
      prompt: 'Compare a 1910 Punch joke mocking suffragettes with a 1939 FSA photograph documenting everyday racial exclusion.',
    },
  ],
  waaf_operations_room_duxford_1940: [
    {
      targetId: 'leete_kitchener_wants_you_1914',
      thread: 'Home Fronts Across Two World Wars',
      prompt: '26 years after Kitchener called men into trenches, women operators in Duxford plotted the Battle of Britain sky.',
    },
    {
      targetId: 'sargent_gassed',
      thread: 'Behind the Lines vs The Front Line',
      prompt: 'Compare the quiet concentration of the 1940 plotting table with Sargent’s sunlit 1919 dressing station.',
    },
  ],
  turner_rain_steam_speed_1844: [
    {
      targetId: 'wright_air_pump',
      thread: 'From Candlelight Science to Steam Speed',
      prompt: '76 years after Wright painted awe at a laboratory glass jar, Turner dissolved the Industrial Revolution into blazing steam and iron.',
    },
    {
      targetId: 'madox_brown_work_1865',
      thread: 'Who Built Victorian Britain?',
      prompt: 'Contrast Turner’s sublime racing locomotive with Madox Brown’s close-up of the muscular navvies digging London’s streets.',
    },
  ],
  gentileschi_saint_catherine_1615: [
    {
      targetId: 'velazquez_meninas',
      thread: 'Painters Staging Themselves in the Frame',
      prompt: '40 years before Velázquez painted himself inside the Spanish court, Artemisia Gentileschi painted her own fearless gaze as Saint Catherine.',
    },
    {
      targetId: 'gower_armada_portrait_1588',
      thread: 'Symbols of Defiance & Power',
      prompt: 'Compare Queen Elizabeth’s state crown and globe with Artemisia’s golden crown and spiked breaking wheel.',
    },
  ],
  butler_scotland_for_ever_1881: [
    {
      targetId: 'sargent_gassed',
      thread: 'Romantic Glory vs Modern Reality',
      prompt: 'Place Lady Butler’s thundering 1881 Waterloo cavalry beside Sargent’s 1919 blinded soldiers: how did war painting change in 38 years?',
    },
    {
      targetId: 'david_napoleon_alps_1801',
      thread: 'Two Sides of Napoleonic Horsepower',
      prompt: 'Compare David’s lone imperial myth of 1801 with Elizabeth Butler’s raw, mud-splattered charge of ordinary British troopers.',
    },
  ],
  madox_brown_work_1865: [
    {
      targetId: 'hogarth_gin_lane',
      thread: 'Reading London’s Streets in Art',
      prompt: '114 years after Hogarth’s grim warning on St Giles, Madox Brown packed every Victorian social class onto one Hampstead pavement.',
    },
    {
      targetId: 'leech_father_thames_1858',
      thread: 'Pipes, Sewers & Public Reform',
      prompt: 'Put Leech’s 1858 Thames sewer crisis next to the navvies digging new Victorian water mains in Hampstead.',
    },
  ],
  alexander_mosaic_pompeii: [
    {
      targetId: 'cyrus_cylinder_539bce',
      thread: 'Two Faces of Persian Power',
      prompt: 'Compare Cyrus presenting himself as a merciful conqueror in clay with Darius III fleeing Alexander’s charge in Roman mosaic.',
    },
    {
      targetId: 'butler_scotland_for_ever_1881',
      thread: 'Staging Cavalry Speed Across 2,000 Years',
      prompt: 'Place the plunging horses of Pompeii beside Lady Butler’s 1881 Waterloo charge: how do both artists aim hooves straight at the viewer?',
    },
  ],
  cleopatra_berlin_bust: [
    {
      targetId: 'gower_armada_portrait_1588',
      thread: 'How Female Rulers Control Their Image',
      prompt: 'Contrast Cleopatra’s un-idealised marble realism with Elizabeth I’s airbrushed royal Mask of Youth.',
    },
    {
      targetId: 'rosetta_stone_196bce',
      thread: 'Two Greek-Speaking Rulers of Egypt',
      prompt: 'Compare the multilingual decree of Cleopatra’s ancestors with her own cool Greek royal diadem.',
    },
  ],
  tupaia_pacific_chart_1769: [
    {
      targetId: 'catalan_atlas_mansa_musa_1375',
      thread: 'Mapping the World Beyond Europe',
      prompt: 'Place Majorca’s 1375 gold-leaf portrait of West Africa beside Tupaia’s 1769 Polynesian star-and-swell chart of the Pacific.',
    },
    {
      targetId: 'gower_armada_portrait_1588',
      thread: 'Two Very Different Claims to the Globe',
      prompt: 'Contrast Elizabeth’s fingertips resting on an imperial globe with Tupaia mapping 4,000 kilometres of living ocean from memory.',
    },
  ],
  promontory_golden_spike_1869: [
    {
      targetId: 'turner_rain_steam_speed_1844',
      thread: 'Steam Railroads — Wonder or Disruption?',
      prompt: 'Compare Turner’s lone locomotive rushing past a fleeing hare with the 1869 photograph hiding the human cost of uniting a continent.',
    },
    {
      targetId: 'ford_assembly_line_1913',
      thread: 'Who Built American Speed?',
      prompt: 'Put the missing railroad workers of 1869 beside Ford’s tightly spaced assembly-line hands 44 years later.',
    },
  ],
  petrograd_womens_day_1917: [
    {
      targetId: 'delacroix_liberty_leading_people',
      thread: 'Mythic Barricade vs Real Revolution',
      prompt: 'Contrast Delacroix’s romantic Parisian allegory with the real headscarved textile workers who toppled the Romanovs in freezing snow.',
    },
    {
      targetId: 'wallis_mills_suffragette_jiujitsu_1910',
      thread: 'Women Challenging State Power',
      prompt: 'Compare Britain’s 1910 Punch cartoon mocking suffragettes with Petrograd’s garrison soldiers standing quietly beside marching women in 1917.',
    },
  ],
};

function formatYearGapLabel(yearA, yearB) {
  const diff = yearB - yearA;
  if (diff === 0) return 'Same year';
  const abs = Math.abs(diff);
  if (abs <= 5) return diff > 0 ? `${abs} yrs later` : `${abs} yrs earlier`;
  if (abs < 15) return diff > 0 ? `~${abs} yrs later` : `~${abs} yrs earlier`;
  return diff > 0 ? `${abs} years later` : `${abs} years earlier`;
}

export function getGalleryConversations(itemId, allowedPool = []) {
  const pool = Array.isArray(allowedPool) ? allowedPool : [];
  const byId = new Map(pool.map((m) => [m.id, m]));
  const current = byId.get(itemId);
  if (!current) return [];

  const curYear = resolveGallerySortYear(current);
  const curMedium = resolveGalleryMedium(current);
  const curEra = resolveGalleryEra(curYear);
  const results = [];
  const usedIds = new Set([itemId]);

  const curated = GALLERY_CONVERSATIONS[itemId] || [];
  for (const entry of curated) {
    const companion = byId.get(entry.targetId);
    if (!companion || usedIds.has(companion.id)) continue;
    usedIds.add(companion.id);
    const compYear = resolveGallerySortYear(companion);
    results.push({
      item: companion,
      thread: entry.thread,
      prompt: entry.prompt,
      gapLabel: formatYearGapLabel(curYear, compYear),
      yearLabel: formatTimelineYear(companion),
    });
    if (results.length >= 2) return results;
  }

  // Deterministic cross-era fallback respecting allowedPool (including KS2 safeguard)
  const candidates = pool
    .filter((m) => !usedIds.has(m.id))
    .map((m) => {
      const mYear = resolveGallerySortYear(m);
      const mMedium = resolveGalleryMedium(m);
      const mEra = resolveGalleryEra(mYear);
      let score = 0;
      if (mEra !== curEra) score += 3;
      if (mMedium === curMedium) score += 2;
      if (curMedium === 'compare' && mMedium === 'compare') score += 2;
      score += Math.min(2, Math.abs(mYear - curYear) / 100);
      return { m, mYear, mMedium, score };
    })
    .sort((a, b) => b.score - a.score || a.mYear - b.mYear);

  for (const cand of candidates) {
    if (results.length >= 2) break;
    usedIds.add(cand.m.id);
    const compEra = GALLERY_ERAS.find((e) => e.key === resolveGalleryEra(cand.mYear))?.shortLabel || 'Another Era';
    results.push({
      item: cand.m,
      thread: cand.mMedium === curMedium ? `Across Eras · ${compEra}` : 'Visual Contrast Across Time',
      prompt: `Compare how ${formatTimelineYear(cand.m)} frames power, protest, or public memory alongside ${formatTimelineYear(current)}.`,
      gapLabel: formatYearGapLabel(curYear, cand.mYear),
      yearLabel: formatTimelineYear(cand.m),
    });
  }

  return results;
}
