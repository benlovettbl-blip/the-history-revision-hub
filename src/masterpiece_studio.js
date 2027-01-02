/**
 * The Gallery — Minimalist Dark-Room Art History & Two-Voice Cinema Stage
 *
 * "Less is More" Edition:
 *  - View 1: Pure dark-room gallery wall (#070a11) — frameless luminous canvases + 2 lines only
 *            (Title · Year + a single 7-word hook). Zero white cards, zero dashboard clutter.
 *  - View 2: Full-bleed <dialog> Cinema Stage (90% artwork, 10% floating frosted-glass pill bar):
 *            • 1-Tap "Visual Dare" before listening (VTS agency)
 *            • Two-Voice ("Glitch-First") synchronized GPU pan-and-zoom story
 *            • Discreet "••• Teacher" popover housing Pause & Predict, Spotter Pen,
 *              and 3-Minute Turn & Talk Westminster Chime Timer (hidden by default).
 */

import { MASTERPIECES_DATA } from './data/masterpieces_data.js';
import {
  findMasterpieceByImagePath,
  getLessonsForMasterpiece,
  PENDING_STUDIO_AUDIO_IDS,
} from './data/lesson_masterpiece_map.js';
import { getAssetUrl } from './engine/assets.js';
import {
  primeAudioElementForIos,
  tryConfigureIosPlaybackSession,
} from './engine/ios_audio_unlock.js';
import {
  recordGalleryCuratorStamp,
  hasGalleryCuratorStamp,
} from './engine/gallery_curator_stamps.js';
import {
  preloadUnitSourceTours,
  SOURCE_TOUR_REGISTRY,
  stopActiveSourceTourAudio,
} from './engine/source_tour_engine.js';
import { isKs2ActiveContext, isKs2PortalSession, isKs2UnitId } from './utils/ks2_mode.js';
import {
  GALLERY_MEDIUMS,
  GALLERY_ERAS,
  resolveGalleryMedium,
  resolveGalleryWorkType,
  resolveGallerySortYear,
  formatTimelineYear,
  resolveGalleryEra,
  resolveGalleryMuseumLink,
  getGalleryConversations,
} from './data/gallery_curation_registry.js';

const COMPARE_PAIRS = {
  gower_armada_portrait_1588: {
    compareId: 'compare_armada_1588_vs_1796',
    label: 'Compare 1588 vs 1796',
  },
  loutherbourg_gravelines_1588: {
    compareId: 'compare_armada_1588_vs_1796',
    label: 'Compare 1588 vs 1796',
  },
};

const MASTERPIECE_TOUR_IDS = {
  holbein_ambassadors: 'masterpiece_holbein_ambassadors',
  sargent_gassed: 'masterpiece_sargent_gassed',
  wright_air_pump: 'masterpiece_wright_air_pump',
  gower_armada_portrait_1588: 'masterpiece_armada_portrait',
  bayeux_tapestry_1066: 'masterpiece_bayeux_tapestry',
  execution_charles_i_1649: 'masterpiece_charles_i_execution',
  hogarth_gin_lane: 'masterpiece_hogarth_gin_lane',
  orpen_signing_treaty_versailles_1919: 'masterpiece_versailles_1919',
  werner_proclamation_german_empire_1871: 'masterpiece_werner_versailles_1871',
  revere_boston_massacre: 'masterpiece_boston_massacre',
  west_grant_of_diwani: 'masterpiece_grant_of_diwani',
  leete_kitchener_wants_you_1914: 'masterpiece_kitchener_wants_you',
  magna_carta_1215: 'masterpiece_magna_carta_1215',
  ward_declaration_of_rights_1689: 'masterpiece_declaration_of_rights_1689',
  david_death_of_marat: 'masterpiece_death_of_marat',
  delacroix_liberty_leading_people: 'masterpiece_liberty_leading_people',
  family_of_henry_viii_c1545: 'masterpiece_family_of_henry_viii',
  brookes_slave_ship_broadside: 'masterpiece_brookes_slave_ship',
  goya_third_of_may: 'masterpiece_goya_third_of_may',
  trumbull_declaration_independence: 'masterpiece_declaration_independence',
  van_eyck_arnolfini: 'masterpiece_van_eyck_arnolfini',
  cranach_martin_luther_1529: 'masterpiece_cranach_luther_1529',
  velazquez_meninas: 'masterpiece_velazquez_meninas',
  brueghel_village_lawyer: 'masterpiece_brueghel_village_lawyer',
  peake_elizabeth_procession_1601: 'masterpiece_peake_elizabeth_procession',
  loutherbourg_gravelines_1588: 'masterpiece_loutherbourg_gravelines_1588',
  parallel_cme_1948_haifa_galilee: 'parallel_cme_1948_haifa_galilee',
  parallel_cme_1950_two_tent_cities: 'parallel_cme_1950_two_tent_cities',
  parallel_cme_1967_wall_and_bridge: 'parallel_cme_1967_wall_and_bridge',
  parallel_cme_1982_border_children: 'parallel_cme_1982_border_children',
  parallel_cme_1994_oslo_prayer_candles: 'parallel_cme_1994_oslo_prayer_candles',
  parallel_cw_1948_berlin_blockade: 'parallel_cw_1948_berlin_blockade',
  parallel_cw_1956_hungarian_uprising: 'parallel_cw_1956_hungarian_uprising',
  parallel_cw_1961_berlin_wall: 'parallel_cw_1961_berlin_wall',
  parallel_cw_1962_cuban_missile_crisis: 'parallel_cw_1962_cuban_missile_crisis',
  parallel_cw_1989_fall_of_wall: 'parallel_cw_1989_fall_of_wall',
  compare_armada_1588_vs_1796: 'compare_armada_1588_vs_1796',
  gillray_cow_pock_1802: 'cartoon_gillray_cow_pock_1802',
  heath_monster_soup_1828: 'cartoon_heath_monster_soup_1828',
  sambourne_rhodes_colossus_1892: 'cartoon_sambourne_rhodes_colossus_1892',
  partridge_temporary_triangle_1933: 'cartoon_partridge_temporary_triangle_1933',
  raven_hill_gap_in_the_bridge_1919: 'cartoon_raven_hill_gap_in_the_bridge_1919',
  cyrus_cylinder_539bce: 'artefact_cyrus_cylinder_539bce',
  coppergate_helmet_c775: 'artefact_coppergate_helmet_c775',
  harding_threatening_situation_1914: 'cartoon_harding_threatening_situation_1914',
  raven_hill_boiling_point_1912: 'cartoon_raven_hill_boiling_point_1912',
  gillray_anti_saccharrites_1792: 'cartoon_gillray_anti_saccharrites_1792',
  leech_father_thames_1858: 'cartoon_leech_father_thames_1858',
  wallis_mills_suffragette_jiujitsu_1910: 'cartoon_wallis_mills_suffragette_jiujitsu_1910',
  berryman_greek_aid_1947: 'cartoon_berryman_greek_aid_1947',
  rosetta_stone_196bce: 'artefact_rosetta_stone_196bce',
  vindolanda_tablet_291: 'artefact_vindolanda_tablet_291',
  catalan_atlas_mansa_musa_1375: 'masterpiece_catalan_atlas_mansa_musa_1375',
  waaf_operations_room_duxford_1940: 'masterpiece_waaf_operations_room_duxford_1940',
  wolcott_belzoni_jim_crow_cinema_1939: 'masterpiece_wolcott_belzoni_jim_crow_cinema_1939',
  david_napoleon_alps_1801: 'masterpiece_david_napoleon_alps_1801',
  kilburn_kennington_chartists_1848: 'masterpiece_kilburn_kennington_chartists_1848',
  haydon_antislavery_1840: 'masterpiece_haydon_antislavery_1840',
  pentagon_flower_power_1967: 'masterpiece_pentagon_flower_power_1967',
  turner_rain_steam_speed_1844: 'masterpiece_turner_rain_steam_speed',
  gentileschi_saint_catherine_1615: 'masterpiece_gentileschi_saint_catherine',
  butler_scotland_for_ever_1881: 'masterpiece_butler_scotland_for_ever',
  madox_brown_work_1865: 'masterpiece_madox_brown_work',
  philae_temple_isis: 'masterpiece_philae_temple_isis',
  cape_sounion_poseidon: 'masterpiece_cape_sounion_poseidon',
  isfahan_shah_mosque_1840: 'masterpiece_isfahan_shah_mosque_1840',
  ribe_viking_longhouse: 'masterpiece_ribe_viking_longhouse',
  benin_brass_plaque: 'masterpiece_benin_brass_plaque',
  iron_bridge_coalbrookdale: 'masterpiece_iron_bridge_coalbrookdale',
  nightingale_scutari_1856: 'masterpiece_nightingale_scutari_1856',
  kitty_hawk_flight_1903: 'masterpiece_kitty_hawk_flight_1903',
  bletchley_colossus_1944: 'masterpiece_bletchley_colossus_1944',
  march_on_washington_1963: 'masterpiece_march_on_washington_1963',
  berlin_wall_crane_1989: 'masterpiece_berlin_wall_crane_1989',
  alexander_mosaic_pompeii: 'masterpiece_alexander_mosaic_pompeii',
  cleopatra_berlin_bust: 'masterpiece_cleopatra_berlin_bust',
  rome_villanovan_hut_urn: 'masterpiece_rome_villanovan_hut_urn',
  stonehenge_aerial_1928: 'masterpiece_stonehenge_aerial_1928',
  palenque_temple_inscriptions: 'masterpiece_palenque_temple_inscriptions',
  crystal_palace_hyde_park_1851: 'masterpiece_crystal_palace_hyde_park_1851',
  great_fire_london_1666: 'masterpiece_great_fire_london_1666',
  akbarnama_fatehpur_sikri_1590: 'masterpiece_akbarnama_fatehpur_sikri_1590',
  tupaia_pacific_chart_1769: 'masterpiece_tupaia_pacific_chart_1769',
  promontory_golden_spike_1869: 'masterpiece_promontory_golden_spike_1869',
  ford_assembly_line_1913: 'masterpiece_ford_assembly_line_1913',
  petrograd_womens_day_1917: 'masterpiece_petrograd_womens_day_1917',
  granada_surrender_1492: 'masterpiece_granada_surrender_1492',
  nixon_mao_1972: 'masterpiece_nixon_mao_1972',
  cnut_emma_liber_vitae_1031: 'masterpiece_cnut_emma_liber_vitae_1031',
  luttrell_feast_1335: 'masterpiece_luttrell_feast_1335',
  hogarth_noon_1738: 'masterpiece_hogarth_noon_1738',
  kings_bench_court_1460: 'masterpiece_kings_bench_court_1460',
  visored_bascinet_1425: 'masterpiece_visored_bascinet_1425',
  wooden_rocking_horse_1937: 'masterpiece_wooden_rocking_horse_1937',
  holbein_steelyard_merchant_1532: 'masterpiece_holbein_steelyard_merchant_1532',
  kracowski_family_portrait_1935: 'masterpiece_kracowski_family_portrait_1935',
  victorian_board_school_class: 'masterpiece_victorian_board_school_class',
  ordnance_survey_victorian_map: 'masterpiece_ordnance_survey_victorian_map',
  victorian_census_schedule: 'masterpiece_victorian_census_schedule',
  turner_trafalgar_1822: 'masterpiece_turner_trafalgar_1822',
};

// Razor-sharp 1-line teen intrigue hooks + Key Stage mapping (zero museum-placard bloat)
const GALLERY_CURATION_META = {
  holbein_ambassadors: {
    stage: 'GCSE',
    hook: 'Two rich spies, one snapped string, and a hidden skull.',
  },
  sargent_gassed: {
    stage: 'KS3',
    hook: 'One soldier steps over thin air in a golden sunset.',
  },
  brueghel_village_lawyer: {
    stage: 'KS3',
    hook: 'Desperate villagers bribe a crooked lawyer with dead chickens.',
  },
  david_death_of_marat: {
    stage: 'KS3',
    hook: 'A murdered revolutionary painted like a saint in his bath.',
  },
  delacroix_liberty_leading_people: {
    stage: 'KS3',
    hook: 'Barricades, smoke, and a fearless rebel charging over bodies.',
  },
  van_eyck_arnolfini: {
    stage: 'KS3',
    hook: 'Zoom into the mirror on the back wall to spot the witness.',
  },
  wright_air_pump: {
    stage: 'GCSE',
    hook: 'A white bird gasps for air while a family watches by candlelight.',
  },
  goya_third_of_may: {
    stage: 'KS3',
    hook: 'Faceless rifles aimed at one man blazing in a white shirt.',
  },
  hogarth_gin_lane: {
    stage: 'GCSE',
    hook: 'London melts into chaos while only the pawnbroker gets rich.',
  },
  velazquez_meninas: {
    stage: 'KS3',
    hook: 'Who is the painter actually looking at — the princess, or you?',
  },
  family_of_henry_viii_c1545: {
    stage: 'GCSE',
    hook: 'Henry paints his dead third wife back into the room.',
  },
  cranach_martin_luther_1529: {
    stage: 'GCSE',
    hook: 'The monk whose printed words split Europe in two.',
  },
  peake_elizabeth_procession_1601: {
    stage: 'GCSE',
    hook: 'An ageing queen airbrushed back to eternal youth.',
  },
  gower_armada_portrait_1588: {
    stage: 'GCSE',
    hook: 'Her hand rests casually on the globe while Spain’s fleet sinks.',
  },
  loutherbourg_gravelines_1588: {
    stage: 'GCSE',
    hook: 'Burning fireships scatter the largest fleet in Europe.',
  },
  execution_charles_i_1649: {
    stage: 'KS3',
    hook: 'Spectators faint in the snow as England executes its own king.',
  },
  ward_declaration_of_rights_1689: {
    stage: 'KS3',
    hook: 'A crown offered with strings attached for the very first time.',
  },
  west_grant_of_diwani: {
    stage: 'KS3',
    hook: 'How a London trading company staged a Mughal tax takeover.',
  },
  brookes_slave_ship_broadside: {
    stage: 'KS3',
    hook: 'The cold geometric diagram that shocked Parliament’s conscience.',
  },
  revere_boston_massacre: {
    stage: 'KS3',
    hook: 'Spot the clever lies hidden inside America’s most famous print.',
  },
  trumbull_declaration_independence: {
    stage: 'KS3',
    hook: 'Forty-two men signing their own death warrants if they lose.',
  },
  bayeux_tapestry_1066: {
    stage: 'KS2',
    hook: 'Seventy metres of stitched propaganda telling the winners’ story.',
  },
  magna_carta_1215: {
    stage: 'KS2',
    hook: 'Tiny cramped Latin ink proving even a king must obey the law.',
  },
  werner_proclamation_german_empire_1871: {
    stage: 'GCSE',
    hook: 'Bismarck wears white so every eye in Versailles lands on him.',
  },
  orpen_signing_treaty_versailles_1919: {
    stage: 'GCSE',
    hook: 'Tiny politicians dwarfed by giant mirrors in a hall of ghosts.',
  },
  leete_kitchener_wants_you_1914: {
    stage: 'KS2',
    hook: 'The pointing finger engineered to follow you across the street.',
  },
  kealey_women_say_go_1915: {
    stage: 'KS3',
    hook: 'Quiet domestic guilt weaponised into wartime recruitment.',
  },
  parallel_cme_1948_haifa_galilee: {
    stage: 'GCSE',
    kind: 'parallel_witness',
    hook: 'One war, two opposite journeys: arrival at Haifa and exile in Galilee.',
  },
  parallel_cme_1950_two_tent_cities: {
    stage: 'GCSE',
    kind: 'parallel_witness',
    hook: 'Nearly identical canvas tents on the same coast — separated by citizenship and law.',
  },
  parallel_cme_1967_wall_and_bridge: {
    stage: 'GCSE',
    kind: 'parallel_witness',
    hook: 'Six days in June: stunned awe at the Western Wall and families crossing a broken bridge.',
  },
  parallel_cme_1982_border_children: {
    stage: 'GCSE',
    kind: 'parallel_witness',
    hook: 'Children caught on either side of the northern border: rubble in Sidon and a shelter in Galilee.',
  },
  parallel_cme_1994_oslo_prayer_candles: {
    stage: 'GCSE',
    kind: 'parallel_witness',
    hook: 'Prayer in Jerusalem and candlelight in Tel Aviv as extremists struck at the Oslo peace process.',
  },
  parallel_cw_1948_berlin_blockade: {
    stage: 'GCSE',
    kind: 'parallel_witness',
    hook: 'Airlift planes over Tempelhof rubble while East Berliners queued under guard for stamped banknotes.',
  },
  parallel_cw_1956_hungarian_uprising: {
    stage: 'GCSE',
    kind: 'parallel_witness',
    hook: 'One Hungarian fighter beside a Soviet tank, and the shattered boulevard where Moscow crushed the revolt.',
  },
  parallel_cw_1961_berlin_wall: {
    stage: 'GCSE',
    kind: 'parallel_witness',
    hook: 'Armed East German militia sealing Brandenburg Gate while West Berliners halted at the Achtung sign.',
  },
  parallel_cw_1962_cuban_missile_crisis: {
    stage: 'GCSE',
    kind: 'parallel_witness',
    hook: 'Public protest in Hyde Park alongside a US Navy bomber and destroyer shadowing a Soviet missile ship.',
  },
  parallel_cw_1989_fall_of_wall: {
    stage: 'GCSE',
    kind: 'parallel_witness',
    hook: 'Trabants pouring across Bornholmer Straße and midnight pedestrians strolling past Checkpoint Charlie.',
  },
  compare_armada_1588_vs_1796: {
    stage: 'GCSE',
    kind: 'compare_canvas',
    hook: 'Elizabeth’s calm 1588 court myth beside Loutherbourg’s fiery 1796 Georgian war drama.',
  },
  gillray_cow_pock_1802: {
    stage: 'GCSE',
    kind: 'cartoon',
    hook: 'Tiny cows burst from patients’ noses while Gillray skewers anti-vaccine panic.',
  },
  heath_monster_soup_1828: {
    stage: 'GCSE',
    kind: 'cartoon',
    hook: 'A dropped teacup reveals nightmare beasts swirling inside London’s tap water.',
  },
  sambourne_rhodes_colossus_1892: {
    stage: 'GCSE',
    kind: 'cartoon',
    hook: 'Cecil Rhodes spans an empty black silhouette of Africa clutching a telegraph wire.',
  },
  partridge_temporary_triangle_1933: {
    stage: 'GCSE',
    kind: 'cartoon',
    hook: 'Nine days after becoming Chancellor, Hitler already steers Hindenburg and von Papen.',
  },
  raven_hill_gap_in_the_bridge_1919: {
    stage: 'GCSE',
    kind: 'cartoon',
    hook: 'Uncle Sam lounges against the missing keystone while Europe’s peace arch wobbles.',
  },
  cyrus_cylinder_539bce: {
    stage: 'GCSE',
    kind: 'artefact',
    hook: 'Forty-five lines of clay cuneiform — part Persian toleration, part royal Babylon spin.',
  },
  coppergate_helmet_c775: {
    stage: 'KS2',
    kind: 'artefact',
    hook: 'Golden animal eyebrows and a secret Latin prayer hidden down a York water well.',
  },
  harding_threatening_situation_1914: {
    stage: 'GCSE',
    kind: 'cartoon',
    hook: 'Tiny Serbia squares up while five Great Powers line up behind in an alliance chain.',
  },
  raven_hill_boiling_point_1912: {
    stage: 'GCSE',
    kind: 'cartoon',
    hook: 'Five rival empires strain atop a steaming Balkan cauldron days before war erupts.',
  },
  gillray_anti_saccharrites_1792: {
    stage: 'GCSE',
    kind: 'cartoon',
    hook: 'King George III slurps sugarless tea while mocking Britain’s 1792 slave-sugar boycott.',
  },
  leech_father_thames_1858: {
    stage: 'GCSE',
    kind: 'cartoon',
    hook: 'A rotting river giant introduces Diphtheria, Scrofula, and Cholera during the Great Stink.',
  },
  wallis_mills_suffragette_jiujitsu_1910: {
    stage: 'GCSE',
    kind: 'cartoon',
    hook: 'Twenty burly London constables cower while one Suffragette guards a Votes for Women sign.',
  },
  berryman_greek_aid_1947: {
    stage: 'GCSE',
    kind: 'cartoon',
    hook: 'Vandenberg and Truman grip a $400 million Senate sack while Wallace begs $17 billion for Moscow.',
  },
  rosetta_stone_196bce: {
    stage: 'KS2',
    kind: 'artefact',
    hook: 'One royal decree carved in three scripts — the key that unlocked Egyptian hieroglyphs.',
  },
  vindolanda_tablet_291: {
    stage: 'KS2',
    kind: 'artefact',
    hook: 'Paper-thin birchwood from muddy fort ditches carrying a birthday invite and Claudia’s own signature.',
  },
  catalan_atlas_mansa_musa_1375: {
    stage: 'KS3',
    kind: 'painting',
    hook: 'A European crown, a French sceptre, real Saharan towns — and hammered gold leaf at the centre of the medieval world.',
  },
  waaf_operations_room_duxford_1940: {
    stage: 'KS2',
    kind: 'photography',
    hook: 'Wicker garden chairs, a ‘Careless Talk’ poster, and four WAAF operators holding the Battle of Britain sky.',
  },
  wolcott_belzoni_jim_crow_cinema_1939: {
    stage: 'KS3',
    kind: 'photography',
    hook: 'A smiling Dr. Pepper billboard above a harsh outside staircase — exposing Jim Crow without a single caption.',
  },
  david_napoleon_alps_1801: {
    stage: 'KS3',
    kind: 'painting',
    hook: 'Five versions of a rearing white stallion hiding a real Alpine mule ride in a grey greatcoat.',
  },
  kilburn_kennington_chartists_1848: {
    stage: 'KS3',
    kind: 'photography',
    hook: 'A mirror-reversed carriage number on silver copper — proving calm Chartist petitioning without Paris barricades.',
  },
  haydon_antislavery_1840: {
    stage: 'GCSE',
    kind: 'painting',
    hook: 'A Jamaican deacon placed front-centre while women delegates sit sidelined — capturing abolition’s triumph and fracture.',
  },
  pentagon_flower_power_1967: {
    stage: 'GCSE',
    kind: 'photography',
    hook: 'A single red carnation held before Military Police — shot by an official U.S. Army sergeant.',
  },
  turner_rain_steam_speed_1844: {
    stage: 'KS3',
    kind: 'painting',
    hook: 'A roaring steam locomotive tearing across a flooded bridge — with a tiny fleeing hare on the track ahead.',
  },
  gentileschi_saint_catherine_1615: {
    stage: 'KS3',
    kind: 'painting',
    hook: 'Italy’s trailblazing Baroque master locks eyes with the viewer while gripping a spiked torture wheel.',
  },
  butler_scotland_for_ever_1881: {
    stage: 'KS3',
    kind: 'painting',
    hook: 'The Scots Greys thunder straight out of the Waterloo smoke — painted by a woman who broke the Academy’s gate.',
  },
  madox_brown_work_1865: {
    stage: 'KS3',
    kind: 'painting',
    hook: 'Trench navvies bathed in sunlight, rich riders halted behind, and philosophers watching on one London street.',
  },
  philae_temple_isis: {
    stage: 'KS2',
    kind: 'photography',
    hook: 'Towering Nile pylons sliced into 40,000 blocks and rebuilt above rising floodwaters.',
  },
  cape_sounion_poseidon: {
    stage: 'KS2',
    kind: 'photography',
    hook: 'Sixteen-flute marble columns high above the Aegean guiding Athenian sailors home.',
  },
  isfahan_shah_mosque_1840: {
    stage: 'KS2',
    kind: 'painting',
    hook: 'Soaring turquoise tile geometry painted so Europeans could gasp at Persian architecture.',
  },
  ribe_viking_longhouse: {
    stage: 'KS2',
    kind: 'photography',
    hook: 'Slanted oak buttresses and sprouting turf ridges built to defeat North Sea gales.',
  },
  benin_brass_plaque: {
    stage: 'KS2',
    kind: 'artefact',
    hook: 'Two Edo chiefs stepping straight out of solid lost-wax brass with a palace nail hole intact.',
  },
  iron_bridge_coalbrookdale: {
    stage: 'KS3',
    kind: 'painting',
    hook: 'The world’s first cast-iron bridge locked together with wooden carpentry joints.',
  },
  nightingale_scutari_1856: {
    stage: 'KS2',
    kind: 'cartoon',
    hook: 'No glowing lamp — Florence Nightingale holding reports inside a scrubbed, sunlit ward.',
  },
  kitty_hawk_flight_1903: {
    stage: 'KS2',
    kind: 'photography',
    hook: 'Twelve freezing seconds off Carolina sand — snapped by a first-time photographer.',
  },
  bletchley_colossus_1944: {
    stage: 'KS2',
    kind: 'photography',
    hook: 'Two Wrens running 5,000 characters a second through top-secret glass valves.',
  },
  march_on_washington_1963: {
    stage: 'KS3',
    kind: 'photography',
    hook: 'Crisp printed signs and linked hands built the coalition behind the Dream speech.',
  },
  berlin_wall_crane_1989: {
    stage: 'KS3',
    kind: 'photography',
    hook: 'A green crane plucks out a wall slab reading “Eventually every wall falls.”',
  },
  alexander_mosaic_pompeii: {
    stage: 'GCSE',
    kind: 'artefact',
    hook: 'Over a million tiny stones freeze Darius’s outstretched hand mid-charge.',
  },
  cleopatra_berlin_bust: {
    stage: 'GCSE',
    kind: 'artefact',
    hook: 'No Hollywood eyeliner — just cool marble, a hooked nose, and a royal Greek ribbon.',
  },
  rome_villanovan_hut_urn: {
    stage: 'GCSE',
    kind: 'artefact',
    hook: 'A tiny hammered-bronze house with a latched door made to guard ashes before Rome existed.',
  },
  stonehenge_aerial_1928: {
    stage: 'KS2',
    kind: 'photography',
    hook: 'Cars parked beside Stonehenge — and 56 chalk dots invisible from the grass.',
  },
  palenque_temple_inscriptions: {
    stage: 'KS2',
    kind: 'photography',
    hook: 'Nine limestone steps and a hidden floor slab plunging to King Pakal’s jade tomb.',
  },
  crystal_palace_hyde_park_1851: {
    stage: 'KS2',
    kind: 'painting',
    hook: 'A gardener’s blotting-paper doodle built tall enough to trap live park elms inside.',
  },
  great_fire_london_1666: {
    stage: 'KS2',
    kind: 'painting',
    hook: 'Flames roar over Old St Paul’s while wooden boats rescue Londoners in the dark.',
  },
  akbarnama_fatehpur_sikri_1590: {
    stage: 'KS3',
    kind: 'painting',
    hook: 'An emperor embraces his son — while red ink credits two named Hindu artists below.',
  },
  tupaia_pacific_chart_1769: {
    stage: 'KS3',
    kind: 'artefact',
    hook: 'Seventy islands mapped across 4,000 kilometres from stars, swells, and pure memory.',
  },
  promontory_golden_spike_1869: {
    stage: 'GCSE',
    kind: 'photography',
    hook: 'Two engines touch noses and champagne flies — spot who got left outside the lens.',
  },
  ford_assembly_line_1913: {
    stage: 'GCSE',
    kind: 'photography',
    hook: 'Bolt bins at waist height cut twenty minutes to five — at a brutal human rhythm.',
  },
  petrograd_womens_day_1917: {
    stage: 'GCSE',
    kind: 'photography',
    hook: 'Headscarved workers stop a tram — and armed Tsarist soldiers stand quietly beside them.',
  },
  granada_surrender_1492: {
    stage: 'GCSE',
    kind: 'painting',
    hook: 'Boabdil hands over the brass keys to Granada as two rival worlds meet before the red towers.',
  },
  nixon_mao_1972: {
    stage: 'GCSE',
    kind: 'photography',
    hook: 'One handshake inside a Beijing study rewrites the Cold War balance across the globe.',
  },
  cnut_emma_liber_vitae_1031: {
    stage: 'KS3',
    kind: 'painting',
    hook: 'A Danish king and Norman queen lay a golden cross on Winchester’s altar — watched from above.',
  },
  luttrell_feast_1335: {
    stage: 'KS3',
    kind: 'painting',
    hook: 'Silver goblets, carved swans, and watchful dogs frame a fourteenth-century lord’s feast.',
  },
  hogarth_noon_1738: {
    stage: 'GCSE',
    kind: 'cartoon',
    hook: 'French Huguenot refugees step out in silk beside a rowdy London alley overflowing with pie.',
  },
  kings_bench_court_1460: {
    stage: 'KS2',
    kind: 'painting',
    hook: 'Red-robed judges, whispering clerks, and shackled prisoners crowd England’s highest court.',
  },
  visored_bascinet_1425: {
    stage: 'KS2',
    kind: 'artefact',
    hook: 'A hinged iron snout with breathing holes built to turn away arrows and keep a knight alive.',
  },
  wooden_rocking_horse_1937: {
    stage: 'KS2',
    kind: 'artefact',
    hook: 'Carved pine, leather saddle, and swinging iron brackets — playtime long before batteries existed.',
  },
  holbein_steelyard_merchant_1532: {
    stage: 'KS3',
    kind: 'painting',
    hook: 'A German merchant in Tudor London slicing open shipping news beside gold coins and a brass seal.',
  },
  kracowski_family_portrait_1935: {
    stage: 'KS3',
    kind: 'photography',
    hook: 'Nine ordinary lives in a late-summer garden — four years to the day before invasion changed everything.',
  },
  victorian_board_school_class: {
    stage: 'KS2',
    kind: 'photography',
    hook: 'Zero smiles in four rows — not miserable children, just slow old cameras freezing still.',
  },
  ordnance_survey_victorian_map: {
    stage: 'KS2',
    kind: 'artefact',
    hook: 'Striped roofs hide a Theatre Royal, a Fire Station — and an ancient Roman temple underneath.',
  },
  victorian_census_schedule: {
    stage: 'KS3',
    kind: 'artefact',
    hook: 'Dip-pen ink preserves a sixteen-year-old Swindon servant living under one Chelsea roof.',
  },
  turner_trafalgar_1822: {
    stage: 'KS3',
    kind: 'painting',
    hook: 'Golden victory sails soar above while torn flags and clinging sailors haunt the dark sea below.',
  },
};

function isKs2GallerySafeguardActive() {
  if (typeof window === 'undefined') return false;
  try {
    if (isKs2PortalSession() || isKs2ActiveContext()) return true;
    if (document.body?.classList.contains('ks2-portal-active')) return true;
  } catch (_) {}
  return false;
}

export const studioState = {
  currentId: 'holbein_ambassadors',
  activeFilter: 'all',
  activeMedium: 'all',
  activeEra: 'all',
  activeStage: 'all',
  ukFreeOnly: false,
  searchQuery: '',
  viewMode: 'wall',
  timerSeconds: 180,
  timerDuration: 180,
  isRunning: false,
  timerInterval: null,
  isMuted: false,
  riddleRevealed: false,
  atelierOpen: false,
  projectorMode: false,
  theaterFocus: false,
  magnifierActive: false,
  spotterActive: false,
  spotterPins: [],
  activeCustomItem: null,
  pauseBetweenBeats: false,
  subtitlesEnabled: true,
};

try {
  const savedMuted = localStorage.getItem('masterpiece_timer_muted');
  if (savedMuted !== null) studioState.isMuted = savedMuted === 'true';
  const savedCc = localStorage.getItem('hrh_gallery_cc');
  if (savedCc !== null) studioState.subtitlesEnabled = savedCc !== 'false';
} catch (_) {}

function splitBeatIntoRollingLines(text = '') {
  const raw = String(text || '').trim();
  if (!raw) return [''];
  // Split cleanly on sentence boundaries (. ! ?) or em-dash clauses if long
  const sentences = raw
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const chunks = [];
  for (const s of sentences) {
    if (s.length > 98 && s.includes(' — ')) {
      const parts = s.split(/\s+—\s+/);
      parts.forEach((p, idx) => chunks.push(idx < parts.length - 1 ? `${p.trim()} —` : p.trim()));
    } else {
      chunks.push(s);
    }
  }
  return chunks.length ? chunks : [raw];
}

function pickRollingChunkForTime(beat, nextBeatStartSec, currentTime, totalDurSec) {
  const chunks = beat._chunks || (beat._chunks = splitBeatIntoRollingLines(beat.subtitle));
  if (chunks.length === 1) return chunks[0];
  const start = Number(beat.startSec) || 0;
  const rawSpan = (Number.isFinite(nextBeatStartSec) ? nextBeatStartSec : totalDurSec) - start;
  // Exclude the trailing silent linger on the final pull-back beat so text rolls with speech
  const speechSpan = Math.max(1.5, beat.isPullBack ? rawSpan - 1.6 : rawSpan - 0.2);
  const elapsed = Math.max(0, currentTime - start);
  const totalChars = chunks.reduce((acc, c) => acc + c.length, 0) || 1;
  let accTime = 0;
  for (let i = 0; i < chunks.length; i++) {
    accTime += (chunks[i].length / totalChars) * speechSpan;
    if (elapsed <= accTime || i === chunks.length - 1) return chunks[i];
  }
  return chunks[chunks.length - 1];
}

function getMasterpieceTourId(item) {
  return item && item.id ? MASTERPIECE_TOUR_IDS[item.id] || null : null;
}

function getGalleryMeta(item) {
  const m = (item && GALLERY_CURATION_META[item.id]) || null;
  if (m) return m;
  return {
    stage: 'GCSE',
    kind: item?.kind || 'painting',
    hook: (item?.curatorHook || 'Look closer — every brushstroke hides a choice.').split('.')[0] + '.',
  };
}

export function getGalleryPassCatalog({ ks2Only = false } = {}) {
  return MASTERPIECES_DATA.filter((m) => {
    if (PENDING_STUDIO_AUDIO_IDS.has(m.id)) return false;
    const hasTour = Boolean(MASTERPIECE_TOUR_IDS[m.id]);
    if (!hasTour) return false;
    if (ks2Only) {
      const meta = getGalleryMeta(m);
      if (m.kind === 'parallel_witness' || m.kind === 'compare_canvas' || meta.kind === 'parallel_witness' || meta.kind === 'compare_canvas') {
        return false;
      }
      return HOMEPAGE_SPOTLIGHT_POOL_KS2.includes(m.id);
    }
    return true;
  }).map((m) => {
    const meta = getGalleryMeta(m);
    const workType = resolveGalleryWorkType(m, meta);
    return {
      id: m.id,
      title: m.title,
      artist: cleanArtistName(m.artist),
      date: m.date,
      image: m.image,
      kind: m.kind || meta.kind || workType.key,
      workType: workType.key,
      museumLabel: workType.museumLabel,
      stage: meta.stage,
    };
  });
}

function pickBestLessonLink(masterpieceId) {
  if (!masterpieceId) return null;
  let links = getLessonsForMasterpiece(masterpieceId);
  if (!links.length) return null;
  const ks2Only = isKs2GallerySafeguardActive();
  if (ks2Only) {
    links = links.filter((l) => isKs2UnitId(l.unitId));
    if (!links.length) return null;
  }
  const activeUnit = typeof window !== 'undefined' ? window.currentUnitId || '' : '';
  const activeLessonId = typeof window !== 'undefined' ? window.currentActiveLesson?.id || '' : '';
  const filtered = links.filter((l) => !(l.unitId === activeUnit && l.lessonId === activeLessonId));
  if (!filtered.length) return null;

  let pinnedSet = new Set();
  try {
    const raw =
      localStorage.getItem('hh_pinned_units') || localStorage.getItem('hh_pinned_units_v1') || '[]';
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) pinnedSet = new Set(parsed.map((x) => String(x || '').trim()));
  } catch (_) {}

  const sorted = [...filtered].sort((a, b) => {
    const ap = pinnedSet.has(a.unitId) ? 0 : 1;
    const bp = pinnedSet.has(b.unitId) ? 0 : 1;
    return ap - bp;
  });
  return sorted[0] || null;
}

function cleanShortTitle(raw = '') {
  const noParen = String(raw).split('(')[0].trim();
  if (/^\d{4}/.test(noParen)) return noParen;
  return noParen.split(':')[0].trim();
}

function cleanArtistName(raw = '') {
  return String(raw || '')
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/^Attributed to\s+/i, '')
    .trim();
}

function cleanMuseumName(raw = '') {
  return String(raw || '').split('/')[0].trim();
}

let galleryHeroIdx = null;

function fmtMmSs(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

export function formatTime(seconds) {
  const m = Math.floor(Math.max(0, seconds) / 60);
  const s = Math.max(0, seconds) % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function getActivePhase(seconds, totalDuration = 180) {
  const ratio = totalDuration > 0 ? seconds / totalDuration : 0;
  if (ratio > 0.66) return 1;
  if (ratio > 0.17) return 2;
  return 3;
}

export function getActiveMasterpiece() {
  if (studioState.activeCustomItem) return studioState.activeCustomItem;
  return MASTERPIECES_DATA.find((m) => m.id === studioState.currentId) || MASTERPIECES_DATA[0];
}

export function buildDynamicStudioItem(payload) {
  if (!payload) return MASTERPIECES_DATA[0];
  const source = payload.source || null;
  const lesson = payload.lesson || (typeof window !== 'undefined' ? window.currentActiveLesson : null);
  const bannerObj =
    payload.type === 'banner' && lesson && typeof lesson.banner === 'object' ? lesson.banner : null;
  const rawTitle =
    (source && source.title) ||
    payload.title ||
    (payload.type === 'banner' ? bannerObj?.title || lesson?.title : '') ||
    'Historical Artwork';
  const cleanTitle =
    rawTitle
      .replace(/^Source\s+[A-Z](?:\s*\([^)]*\))?\s*:\s*/i, '')
      .replace(/^(?:Enquiry|Lesson)\s*\d+\s*:\s*/i, '')
      .trim() || 'Historical Artwork';
  const image =
    (source && (source.image || source.url || source.src)) ||
    payload.image ||
    (payload.type === 'banner'
      ? bannerObj?.image ||
        lesson?.banner_image ||
        lesson?.hero_image ||
        (typeof lesson?.banner === 'string' ? lesson.banner : '')
      : '') ||
    '';

  const indexedHit = image ? findMasterpieceByImagePath(image) : null;
  if (indexedHit) {
    const byIndex = MASTERPIECES_DATA.find((m) => m.id === indexedHit.id);
    if (byIndex) return byIndex;
  }

  const targetBase = image.split('/').pop().toLowerCase().replace(/\.[a-z0-9]+$/, '');
  const existing = MASTERPIECES_DATA.find((m) => {
    if (PENDING_STUDIO_AUDIO_IDS.has(m.id)) return false;
    if (payload.id && m.id === payload.id) return true;
    const mb = (m.image || '').split('/').pop().toLowerCase().replace(/\.[a-z0-9]+$/, '');
    return targetBase && mb && (mb === targetBase || (targetBase.length > 5 && mb.includes(targetBase)));
  });
  if (existing) return existing;

  const caption =
    (source && source.caption) ||
    payload.caption ||
    (payload.type === 'banner' ? bannerObj?.caption || lesson?.banner_caption || lesson?.hero_caption : '') ||
    '';
  return {
    id: 'dynamic_' + (targetBase || Date.now()),
    _isDynamicFallback: true,
    weekTitle: 'Gallery Piece',
    title: cleanTitle,
    artist: (source && source.author) || payload.artist || 'Archival Artwork',
    artistDates: '',
    date: (source && source.date) || payload.date || 'Primary Visual Record',
    medium: 'Visual Source',
    location: (source && source.citation) || payload.citation || 'Archival Collection',
    image,
    curatorBadge: 'Visual Culture',
    curatorHook: caption || 'Examine every detail carefully before forming your judgement.',
    starterQuestions: [
      { step: 1, phaseName: 'What’s Going On?', question: 'Look silently for 30 seconds. Where do your eyes go first?' },
      { step: 2, phaseName: 'Evidence', question: 'Turn to your partner: What specific visual detail makes you say that?' },
      { step: 3, phaseName: 'Deeper Layer', question: 'What is the creator hiding, exaggerating, or leaving out?' },
    ],
    detectiveRiddle: null,
  };
}

export function playTransitionChime(stage) {
  if (studioState.isMuted) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') ctx.resume();
    const now = ctx.currentTime;
    const notes = stage === 2 ? [369.99, 440.0] : stage === 3 ? [587.33, 739.99] : [587.33, 739.99, 880.0];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.24);
      gain.gain.setValueAtTime(0.26, now + idx * 0.24);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.24 + 1.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.24);
      osc.stop(now + idx * 0.24 + 1.2);
    });
  } catch (_) {}
}

export function playClassroomChime() {
  playTransitionChime(0);
}

export function flashStageTransitionPulse() {}

export function updateTimerDOM() {
  const txt = formatTime(studioState.timerSeconds);
  document.querySelectorAll('.hrh-gal-timer-digits, .masterpiece-timer-digits').forEach((el) => {
    el.textContent = txt;
  });
  document.querySelectorAll('.hrh-gal-timer-toggle, .masterpiece-timer-toggle-btn').forEach((btn) => {
    btn.innerHTML = studioState.isRunning
      ? '<i class="fa-solid fa-pause"></i> Pause'
      : '<i class="fa-solid fa-play"></i> Start 3m';
  });
}

export function startTimer() {
  if (studioState.isRunning) return;
  studioState.isRunning = true;
  if (studioState.timerSeconds <= 0) studioState.timerSeconds = studioState.timerDuration;
  updateTimerDOM();
  studioState.timerInterval = setInterval(() => {
    studioState.timerSeconds = Math.max(0, studioState.timerSeconds - 1);
    if (studioState.timerSeconds === 120) playTransitionChime(2);
    else if (studioState.timerSeconds === 30) playTransitionChime(3);
    else if (studioState.timerSeconds === 0) {
      pauseTimer();
      playTransitionChime(0);
    }
    updateTimerDOM();
  }, 1000);
}

export function pauseTimer() {
  studioState.isRunning = false;
  if (studioState.timerInterval) {
    clearInterval(studioState.timerInterval);
    studioState.timerInterval = null;
  }
  updateTimerDOM();
}

export function toggleTimer() {
  if (studioState.isRunning) pauseTimer();
  else startTimer();
}

export function resetTimer(seconds = 180) {
  pauseTimer();
  studioState.timerDuration = seconds;
  studioState.timerSeconds = seconds;
  updateTimerDOM();
}

export function adjustTimer(delta) {
  studioState.timerSeconds = Math.max(0, studioState.timerSeconds + delta);
  updateTimerDOM();
}

export function toggleMute() {
  studioState.isMuted = !studioState.isMuted;
  try {
    localStorage.setItem('masterpiece_timer_muted', String(studioState.isMuted));
  } catch (_) {}
}

function pauseOtherPageAudio(exceptEl = null) {
  stopActiveSourceTourAudio();
  if (window.speechSynthesis && window.speechSynthesis.speaking) {
    try {
      window.speechSynthesis.cancel();
    } catch (_) {}
  }
  document.querySelectorAll('audio').forEach((el) => {
    if (el !== exceptEl && !el.paused) {
      try {
        el.pause();
      } catch (_) {}
    }
  });
}

function ensureGalleryStyles() {
  if (typeof document === 'undefined' || document.getElementById('hrh-minimal-gallery-styles')) return;
  const style = document.createElement('style');
  style.id = 'hrh-minimal-gallery-styles';
  style.textContent = `
    .hrh-gal-shell {
      background:
        radial-gradient(ellipse 90% 440px at 50% 0%, rgba(251, 191, 36, 0.065) 0%, rgba(15, 23, 42, 0.45) 45%, #060911 100%),
        #060911;
      color: #f8fafc;
      min-height: calc(100vh - 64px);
      padding: 32px clamp(18px, 4vw, 48px) 84px;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
    }
    .hrh-gal-inner {
      max-width: 1320px;
      margin-inline: auto;
    }
    .hrh-gal-topbar {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 20px;
      padding-bottom: 24px;
      margin-bottom: 32px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    .hrh-gal-kicker {
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #d4af37;
      margin-bottom: 6px;
    }
    .hrh-gal-wordmark {
      font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);
      font-size: clamp(1.85rem, 3.1vw, 2.55rem);
      font-weight: 600;
      letter-spacing: -0.02em;
      color: #f8fafc;
      margin: 0;
      line-height: 1.08;
    }
    .hrh-gal-sub {
      display: inline-block;
      font-family: 'Inter', system-ui, sans-serif;
      font-size: 0.88rem;
      color: #94a3b8;
      margin-left: 14px;
      font-weight: 400;
      letter-spacing: 0;
    }
    .hrh-gal-pills {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      flex-wrap: balance;
    }
    .hrh-gal-pill {
      background: rgba(255, 255, 255, 0.03);
      color: #cbd5e1;
      border: 1px solid rgba(255, 255, 255, 0.12);
      padding: 7px 14px;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.18s ease;
    }
    .hrh-gal-pill:hover {
      color: #f8fafc;
      border-color: rgba(251, 191, 36, 0.35);
      background: rgba(251, 191, 36, 0.08);
    }
    .hrh-gal-pill.is-active {
      background: #f8fafc;
      color: #060911;
      border-color: #f8fafc;
    }

    /* Exhibition Hero Showcase */
    .hrh-gal-hero {
      display: grid;
      grid-template-columns: minmax(0, 1.32fr) minmax(300px, 0.9fr);
      border-radius: 14px;
      overflow: clip;
      border: 1px solid rgba(251, 191, 36, 0.22);
      background: linear-gradient(135deg, rgba(16, 23, 38, 0.95) 0%, rgba(8, 12, 22, 0.98) 100%);
      box-shadow: 0 28px 64px rgba(0, 0, 0, 0.65);
      margin-bottom: 48px;
    }
    .hrh-gal-hero-stage {
      position: relative;
      height: clamp(270px, 34vw, 410px);
      padding: 26px 30px;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: center;
      background: radial-gradient(ellipse 78% 62% at 50% 0%, rgba(251, 191, 36, 0.12) 0%, rgba(19, 27, 44, 0.74) 54%, #070a12 100%);
      cursor: pointer;
      overflow: clip;
    }
    .hrh-gal-hero-stage img {
      max-width: 100%;
      max-height: 100%;
      width: auto;
      height: auto;
      object-fit: contain;
      display: block;
      border-radius: 2px;
      box-shadow:
        0 0 0 1px rgba(255, 248, 225, 0.22),
        0 24px 56px rgba(0, 0, 0, 0.85),
        0 6px 14px rgba(0, 0, 0, 0.65);
      transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .hrh-gal-hero-stage:hover img {
      transform: scale(1.02);
    }
    .hrh-gal-hero-plaque {
      padding: clamp(22px, 3vw, 34px);
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 14px;
      border-left: 1px solid rgba(255, 255, 255, 0.08);
    }
    .hrh-gal-hero-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .hrh-gal-hero-eyebrow {
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #fbbf24;
    }
    .hrh-gal-hero-nav {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.74rem;
      color: #94a3b8;
      font-weight: 600;
    }
    .hrh-gal-hero-navbtn {
      width: 28px;
      height: 28px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.16);
      background: rgba(255, 255, 255, 0.05);
      color: #f8fafc;
      font-size: 0.95rem;
      line-height: 1;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: all 0.16s ease;
    }
    .hrh-gal-hero-navbtn:hover {
      border-color: rgba(251, 191, 36, 0.45);
      background: rgba(251, 191, 36, 0.12);
    }
    .hrh-gal-hero-title {
      font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);
      font-size: clamp(1.5rem, 2.3vw, 2.15rem);
      font-weight: 600;
      color: #f8fafc;
      line-height: 1.15;
      margin: 0;
    }
    .hrh-gal-hero-attr {
      font-size: 0.85rem;
      color: #cbd5e1;
      font-weight: 500;
      line-height: 1.4;
    }
    .hrh-gal-hero-museum {
      display: block;
      font-size: 0.77rem;
      color: #64748b;
      margin-top: 2px;
    }
    .hrh-gal-hero-hook {
      font-size: 0.94rem;
      color: #cbd5e1;
      line-height: 1.5;
      margin: 0;
    }
    .hrh-gal-hero-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .hrh-gal-hero-tag {
      font-size: 0.72rem;
      font-weight: 700;
      color: #fde68a;
      background: rgba(251, 191, 36, 0.1);
      border: 1px solid rgba(251, 191, 36, 0.25);
      padding: 4px 10px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .hrh-gal-hero-actions {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 4px;
    }
    .hrh-gal-cta-primary {
      background: #f8fafc;
      color: #060911;
      border: none;
      border-radius: 999px;
      padding: 10px 18px;
      font-size: 0.83rem;
      font-weight: 800;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: all 0.18s ease;
    }
    .hrh-gal-cta-primary:hover {
      background: #fde68a;
    }
    .hrh-gal-cta-ghost {
      background: rgba(255, 255, 255, 0.05);
      color: #e2e8f0;
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 999px;
      padding: 9px 16px;
      font-size: 0.81rem;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      transition: all 0.18s ease;
    }
    .hrh-gal-cta-ghost:hover {
      background: rgba(255, 255, 255, 0.1);
      border-color: rgba(255, 255, 255, 0.3);
      color: #ffffff;
    }

    /* Wing Headings */
    .hrh-gal-wing-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px 16px;
      margin-bottom: 22px;
    }
    .hrh-gal-wing-head.is-archive {
      margin-top: 12px;
      padding-top: 40px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
    }
    .hrh-gal-wing-title {
      font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);
      font-size: 1.28rem;
      font-weight: 600;
      color: #f8fafc;
      margin: 0;
    }
    .hrh-gal-wing-note {
      font-size: 0.8rem;
      color: #64748b;
      margin: 0;
    }

    /* Museum Card Grids with Subgrid Plaque Alignment */
    .hrh-gal-featured {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
      gap: 36px 28px;
      margin-bottom: 44px;
    }
    .hrh-gal-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 270px), 1fr));
      gap: 32px 26px;
    }
    .hrh-gal-piece {
      cursor: pointer;
      display: grid;
      grid-template-rows: auto 1fr;
      gap: 14px;
      outline: none;
    }
    @supports (grid-template-rows: subgrid) {
      .hrh-gal-featured > .hrh-gal-piece,
      .hrh-gal-grid > .hrh-gal-piece {
        grid-row: span 2;
        grid-template-rows: subgrid;
      }
    }
    .hrh-gal-piece:focus-visible {
      outline: 2px solid #fbbf24;
      outline-offset: 6px;
      border-radius: 12px;
    }
    .hrh-gal-frame {
      position: relative;
      background: radial-gradient(ellipse 82% 62% at 50% 0%, rgba(251, 191, 36, 0.085) 0%, rgba(19, 27, 44, 0.72) 52%, #070a12 100%);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-top-color: rgba(251, 191, 36, 0.16);
      border-radius: 10px;
      overflow: clip;
      aspect-ratio: 16 / 10;
      padding: 18px 20px;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 18px 40px rgba(0, 0, 0, 0.52);
      transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.32s ease, border-color 0.25s ease;
    }
    .hrh-gal-grid .hrh-gal-frame {
      aspect-ratio: 4 / 3;
      padding: 16px;
    }
    .hrh-gal-piece:hover .hrh-gal-frame {
      transform: translateY(-4px);
      border-color: rgba(251, 191, 36, 0.35);
      box-shadow: 0 26px 54px rgba(0, 0, 0, 0.78), 0 0 0 1px rgba(251, 191, 36, 0.2);
    }
    .hrh-gal-frame img {
      max-width: 100%;
      max-height: 100%;
      width: auto;
      height: auto;
      object-fit: contain;
      display: block;
      border-radius: 2px;
      box-shadow:
        0 0 0 1px rgba(255, 248, 225, 0.18),
        0 16px 36px rgba(0, 0, 0, 0.82),
        0 4px 10px rgba(0, 0, 0, 0.62);
      transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .hrh-gal-piece:hover .hrh-gal-frame img {
      transform: scale(1.022);
    }
    .hrh-gal-hover-cue {
      position: absolute;
      bottom: 10px;
      right: 10px;
      width: 32px;
      height: 32px;
      border-radius: 999px;
      background: rgba(7, 10, 17, 0.86);
      border: 1px solid rgba(251, 191, 36, 0.45);
      color: #fde68a;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.72rem;
      opacity: 0;
      transform: scale(0.9);
      transition: opacity 0.2s ease, transform 0.2s ease;
      pointer-events: none;
    }
    .hrh-gal-piece:hover .hrh-gal-hover-cue,
    .hrh-gal-piece:focus-visible .hrh-gal-hover-cue {
      opacity: 1;
      transform: scale(1);
    }
    .hrh-gal-plaque {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
    }
    .hrh-gal-meta-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 2px;
    }
    .hrh-gal-stage-pill {
      font-size: 0.66rem;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #94a3b8;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      padding: 2px 8px;
      border-radius: 999px;
    }
    .hrh-gal-story-pill {
      font-size: 0.68rem;
      font-weight: 700;
      color: #fde68a;
      background: rgba(251, 191, 36, 0.11);
      border: 1px solid rgba(251, 191, 36, 0.28);
      padding: 2px 9px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      white-space: nowrap;
    }
    .hrh-gal-story-pill.is-archive {
      color: #94a3b8;
      background: rgba(255, 255, 255, 0.04);
      border-color: rgba(255, 255, 255, 0.1);
    }
    .hrh-gal-title {
      font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);
      font-size: 1.08rem;
      font-weight: 600;
      color: #f8fafc;
      line-height: 1.24;
      margin: 0;
    }
    .hrh-gal-byline {
      font-size: 0.77rem;
      font-weight: 500;
      color: #64748b;
      margin: 0;
      line-height: 1.35;
    }
    .hrh-gal-hook {
      font-size: 0.83rem;
      color: #94a3b8;
      line-height: 1.45;
      margin: 3px 0 0 0;
    }
    @media (max-width: 900px) {
      .hrh-gal-hero {
        grid-template-columns: 1fr;
      }
      .hrh-gal-hero-plaque {
        border-left: none;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
      }
    }
    @media (max-width: 768px) {
      .hrh-gal-shell {
        padding: 20px 16px 96px;
      }
      .hrh-gal-sub {
        display: block;
        margin-left: 0;
        margin-top: 6px;
      }
      .hrh-gal-hero-stage {
        height: 240px;
        padding: 16px;
      }
      .hrh-gal-frame {
        padding: 14px;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .hrh-gal-hero-stage img,
      .hrh-gal-frame,
      .hrh-gal-frame img,
      .hrh-gal-hover-cue {
        transition: none !important;
      }
    }

    /* Full-Bleed Cinema Stage (<dialog>) — Strict 4-Row Zero-Overlap Grid */
    dialog.hrh-cinema-dialog {
      position: fixed;
      inset: 0;
      width: 100vw;
      max-width: 100vw;
      height: 100dvh;
      max-height: 100dvh;
      margin: 0;
      padding: 0;
      border: none;
      background: #04060b;
      color: #f8fafc;
      overflow: hidden;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
    }
    dialog.hrh-cinema-dialog[open] {
      display: grid;
      grid-template-rows: auto minmax(0, 1fr) auto auto;
    }
    dialog.hrh-cinema-dialog::backdrop {
      background: #04060b;
    }
    .hrh-cinema-top {
      padding: 14px 24px 8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      z-index: 10;
      transition: opacity 0.4s ease;
    }
    .hrh-cinema-dialog.is-playing .hrh-cinema-top {
      opacity: 0.45;
    }
    .hrh-cinema-dialog.is-playing .hrh-cinema-top:hover {
      opacity: 1;
    }
    @media (max-width: 768px), (hover: none) {
      .hrh-cinema-top {
        padding: 10px 14px 6px;
        gap: 10px;
      }
      .hrh-cinema-dialog.is-playing .hrh-cinema-top {
        opacity: 0.9;
      }
    }
    .hrh-cinema-dialog.is-diptych .hrh-cinema-top,
    .hrh-cinema-dialog.is-diptych.is-playing .hrh-cinema-top {
      opacity: 1 !important;
      background: linear-gradient(180deg, rgba(15, 23, 42, 0.96) 0%, rgba(4, 6, 11, 0.92) 100%);
      border-bottom: 1px solid rgba(148, 163, 184, 0.22);
      padding: 10px 20px;
    }
    .hrh-diptych-banner {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 3px;
    }
    .hrh-diptych-kicker {
      font-size: 0.67rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #cbd5e1;
    }
    .hrh-diptych-lens-pill {
      font-size: 0.66rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      padding: 2px 9px;
      border-radius: 999px;
      background: rgba(56, 189, 248, 0.14);
      color: #bae6fd;
      border: 1px solid rgba(56, 189, 248, 0.35);
    }
    .hrh-diptych-lens-pill.is-a {
      background: rgba(251, 191, 36, 0.16);
      color: #fde68a;
      border-color: rgba(251, 191, 36, 0.4);
    }
    .hrh-diptych-lens-pill.is-b {
      background: rgba(56, 189, 248, 0.16);
      color: #bae6fd;
      border-color: rgba(56, 189, 248, 0.4);
    }
    .hrh-diptych-stage {
      flex: 1 1 0%;
      min-width: 0;
      min-height: 0;
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      gap: 14px;
      width: 100%;
      height: 100%;
      padding: 8px 14px;
      box-sizing: border-box;
    }
    .hrh-diptych-pane {
      display: flex;
      flex-direction: column;
      min-width: 0;
      min-height: 0;
      height: 100%;
      background: #080d17;
      border: 1px solid rgba(148, 163, 184, 0.2);
      border-radius: 10px;
      overflow: hidden;
      will-change: opacity;
      transition: opacity 0.65s ease, border-color 0.65s ease, box-shadow 0.65s ease;
    }
    .hrh-diptych-stage[data-active-frame="A"] .hrh-diptych-pane[data-frame="A"] {
      border-color: rgba(251, 191, 36, 0.58);
      box-shadow: 0 0 0 1px rgba(251, 191, 36, 0.25), 0 18px 44px rgba(0, 0, 0, 0.7);
    }
    .hrh-diptych-stage[data-active-frame="B"] .hrh-diptych-pane[data-frame="B"] {
      border-color: rgba(56, 189, 248, 0.58);
      box-shadow: 0 0 0 1px rgba(56, 189, 248, 0.25), 0 18px 44px rgba(0, 0, 0, 0.7);
    }
    .hrh-diptych-stage[data-active-frame="A"] .hrh-diptych-pane[data-frame="B"],
    .hrh-diptych-stage[data-active-frame="B"] .hrh-diptych-pane[data-frame="A"] {
      opacity: 0.56;
    }
    .hrh-diptych-viewport {
      position: relative;
      flex: 1 1 auto;
      min-width: 0;
      min-height: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      background: #03050a;
      padding: 6px;
      box-sizing: border-box;
    }
    .hrh-diptych-label {
      flex-shrink: 0;
      padding: 7px 12px;
      font-size: 0.76rem;
      font-weight: 600;
      color: #cbd5e1;
      background: rgba(15, 23, 42, 0.92);
      border-top: 1px solid rgba(148, 163, 184, 0.16);
      text-align: center;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .hrh-gal-diptych-thumb {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      width: 100%;
      height: 100%;
      align-items: center;
      justify-items: center;
    }
    .hrh-gal-diptych-thumb img {
      max-width: 100%;
      max-height: 100%;
      width: auto;
      height: auto;
      object-fit: contain;
    }
    @media (max-width: 768px) {
      .hrh-cinema-dialog.is-diptych .hrh-cinema-top {
        padding: 8px 12px;
      }
      .hrh-diptych-stage {
        flex: 1 1 0%;
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: minmax(0, 1fr) minmax(0, 1fr);
        gap: 8px;
        padding: 6px 8px;
      }
      .hrh-diptych-label {
        font-size: 0.69rem;
        padding: 5px 8px;
      }
    }
    .hrh-cinema-close {
      width: 36px;
      height: 36px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.16);
      background: rgba(15, 23, 42, 0.65);
      color: #f8fafc;
      font-size: 1.2rem;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .hrh-cinema-workspace {
      display: flex;
      width: 100%;
      height: 100%;
      min-height: 0;
      overflow: hidden;
    }
    .hrh-cinema-stage {
      position: relative;
      flex: 1 1 auto;
      min-width: 0;
      height: 100%;
      min-height: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      user-select: none;
      padding: 4px 20px;
      box-sizing: border-box;
    }
    .hrh-cinema-img {
      max-width: 100%;
      max-height: 100%;
      width: auto;
      height: auto;
      object-fit: contain;
      will-change: transform;
      transform-origin: 50% 50%;
      backface-visibility: hidden;
    }

    /* Dedicated Letterbox Matte BELOW the Painting (0% Overlap on Artwork, Fixed Height = Zero Stage Shift) */
    .hrh-cinema-matte {
      height: 72px;
      box-sizing: border-box;
      padding: 6px 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      background: #04060b;
      overflow: hidden;
      z-index: 12;
    }
    .hrh-cinema-dare {
      max-width: min(740px, 92vw);
      color: #fde68a;
      font-size: 0.86rem;
      font-weight: 500;
      line-height: 1.4;
    }
    .hrh-cinema-caption {
      max-width: min(820px, 92vw);
      display: none;
      font-size: clamp(0.9rem, 1.3vw, 1.02rem);
      line-height: 1.45;
      color: #f1f5f9;
      letter-spacing: -0.005em;
    }
    .hrh-cinema-dialog.has-started .hrh-cinema-caption {
      display: block;
    }
    .hrh-cinema-dialog.has-started .hrh-cinema-dare {
      display: none;
    }
    .hrh-cinema-dialog.cc-off.has-started .hrh-cinema-caption {
      visibility: hidden;
    }
    .hrh-speaker-tag {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 0.68rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-right: 9px;
      vertical-align: middle;
    }
    .hrh-speaker-a { color: #fbbf24; }
    .hrh-speaker-b { color: #38bdf8; }

    /* Compact Bottom Pill Row */
    .hrh-cinema-bar-wrap {
      padding: 4px 16px 18px;
      display: flex;
      justify-content: center;
      background: #04060b;
      z-index: 20;
    }
    .hrh-cinema-bar {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: rgba(15, 23, 42, 0.82);
      backdrop-filter: blur(16px);
      border: 1px solid rgba(255, 255, 255, 0.14);
      padding: 7px 11px;
      border-radius: 999px;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.7);
      max-width: 96vw;
      flex-wrap: wrap;
      justify-content: center;
    }
    .hrh-cbtn {
      background: transparent;
      color: #e2e8f0;
      border: 1px solid transparent;
      padding: 7px 14px;
      border-radius: 999px;
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      white-space: nowrap;
      transition: all 0.16s ease;
    }
    .hrh-cbtn:hover {
      background: rgba(255, 255, 255, 0.08);
      color: #ffffff;
    }
    .hrh-cbtn-primary {
      background: #f8fafc;
      color: #070a11;
      font-weight: 700;
    }
    .hrh-cbtn-primary:hover {
      background: #fde68a;
      color: #070a11;
    }
    .hrh-cbtn.is-on {
      background: rgba(251, 191, 36, 0.2);
      color: #fde68a;
      border-color: rgba(251, 191, 36, 0.45);
    }
    .hrh-beat-dots {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 0 6px;
    }
    .hrh-beat-dot {
      width: 7px;
      height: 7px;
      border-radius: 999px;
      border: none;
      padding: 0;
      background: rgba(255, 255, 255, 0.25);
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .hrh-beat-dot.is-active {
      width: 20px;
      background: #fbbf24;
    }
    @media (max-width: 768px) {
      .hrh-cinema-bar-wrap {
        padding: 4px 10px max(12px, env(safe-area-inset-bottom, 12px));
      }
      .hrh-cinema-bar {
        display: flex;
        width: 100%;
        max-width: 100%;
        box-sizing: border-box;
        border-radius: 18px;
        padding: 8px 10px;
        gap: 6px;
      }
      .hrh-cbtn {
        padding: 6px 10px;
        font-size: 0.74rem;
        gap: 5px;
      }
      .hrh-beat-dots {
        gap: 4px;
        padding: 0 3px;
      }
      .hrh-beat-dot {
        width: 6px;
        height: 6px;
      }
      .hrh-beat-dot.is-active {
        width: 16px;
      }
      .hrh-teacher-drawer {
        bottom: 108px;
        left: 10px;
        right: 10px;
        width: auto;
      }
    }

    /* Discreet Teacher Tools Popover */
    .hrh-teacher-drawer {
      position: absolute;
      bottom: 76px;
      right: max(16px, calc(50vw - 240px));
      width: min(340px, 92vw);
      background: rgba(15, 23, 42, 0.96);
      backdrop-filter: blur(18px);
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 16px;
      padding: 16px;
      z-index: 30;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.85);
      display: none;
      color: #e2e8f0;
      font-size: 0.82rem;
    }
    .hrh-teacher-drawer.is-open {
      display: block;
    }
    .hrh-dare-ripple {
      position: fixed;
      width: 44px;
      height: 44px;
      margin-left: -22px;
      margin-top: -22px;
      border-radius: 50%;
      border: 2.5px solid #fbbf24;
      pointer-events: none;
      z-index: 26;
      animation: hrhDarePulse 0.85s ease-out forwards;
    }
    @keyframes hrhDarePulse {
      0% { transform: scale(0.4); opacity: 1; }
      100% { transform: scale(2.1); opacity: 0; }
    }
    .hrh-spotter-pin {
      position: fixed;
      width: 26px;
      height: 26px;
      margin-left: -13px;
      margin-top: -13px;
      border-radius: 50%;
      background: #ef4444;
      color: #ffffff;
      border: 2px solid #ffffff;
      font-size: 0.74rem;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 24;
      pointer-events: none;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.6);
    }

    /* Painter Pill & Post-Story Class Challenge Pill */
    .hrh-painter-pill {
      margin-left: 12px;
      background: rgba(251, 191, 36, 0.12);
      border: 1px solid rgba(251, 191, 36, 0.42);
      color: #fde68a;
      padding: 6px 13px;
      font-size: 0.78rem;
      font-weight: 700;
    }
    .hrh-painter-pill:hover {
      background: rgba(251, 191, 36, 0.24);
      border-color: rgba(251, 191, 36, 0.7);
      color: #ffffff;
    }
    .hrh-painter-pill.is-on {
      background: rgba(251, 191, 36, 0.26);
      border-color: rgba(251, 191, 36, 0.65);
      color: #fef3c7;
    }

    /* Seamless "Up Next: Meet the Artist" Transition Card */
    .hrh-upnext-card {
      position: absolute;
      left: 50%;
      bottom: 20px;
      transform: translateX(-50%) translateY(16px);
      width: min(520px, calc(100% - 28px));
      background: rgba(9, 14, 26, 0.94);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      border: 1px solid rgba(251, 191, 36, 0.45);
      border-radius: 16px;
      box-shadow: 0 22px 54px rgba(0, 0, 0, 0.75);
      color: #f8fafc;
      z-index: 26;
      overflow: hidden;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.28s ease, transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .hrh-upnext-card.is-visible {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
      pointer-events: auto;
    }
    .hrh-upnext-body {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 14px 16px;
    }
    .hrh-upnext-thumb {
      width: 60px;
      height: 74px;
      flex-shrink: 0;
      border-radius: 10px;
      object-fit: cover;
      object-position: top center;
      border: 1px solid rgba(251, 191, 36, 0.4);
      background: #0f172a;
    }
    .hrh-upnext-meta {
      flex: 1;
      min-width: 0;
    }
    .hrh-upnext-kicker {
      font-size: 0.68rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #fbbf24;
      margin-bottom: 3px;
    }
    .hrh-upnext-title {
      font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);
      font-size: 1.04rem;
      font-weight: 600;
      color: #ffffff;
      line-height: 1.25;
      margin: 0 0 3px;
    }
    .hrh-upnext-sub {
      font-size: 0.8rem;
      color: #cbd5e1;
      line-height: 1.35;
      margin: 0 0 10px;
    }
    .hrh-upnext-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    .hrh-upnext-btn-play {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      color: #070a11;
      border: 1px solid rgba(253, 230, 138, 0.7);
      border-radius: 999px;
      padding: 6px 14px;
      font-size: 0.78rem;
      font-weight: 800;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .hrh-upnext-btn-play:hover {
      background: #fde68a;
    }
    .hrh-upnext-btn-stay {
      background: rgba(255, 255, 255, 0.06);
      color: #cbd5e1;
      border: 1px solid rgba(255, 255, 255, 0.18);
      border-radius: 999px;
      padding: 6px 12px;
      font-size: 0.76rem;
      font-weight: 600;
      cursor: pointer;
    }
    .hrh-upnext-btn-stay:hover {
      background: rgba(255, 255, 255, 0.14);
      color: #ffffff;
    }
    .hrh-upnext-bar {
      height: 3px;
      width: 100%;
      background: rgba(255, 255, 255, 0.08);
    }
    .hrh-upnext-fill {
      height: 100%;
      width: 100%;
      background: linear-gradient(90deg, #fbbf24 0%, #f59e0b 100%);
      transform-origin: left center;
    }
    @media (max-width: 560px) {
      .hrh-upnext-body {
        padding: 12px;
        gap: 11px;
      }
      .hrh-upnext-thumb {
        width: 48px;
        height: 60px;
      }
    }
    .hrh-cbtn-challenge {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      color: #070a11;
      font-weight: 800;
      border-color: rgba(253, 230, 138, 0.6);
      display: none;
    }
    .hrh-cbtn-challenge.is-visible {
      display: inline-flex;
      animation: hrhChallengePop 0.35s ease-out;
    }
    .hrh-cbtn-challenge:hover {
      background: #fde68a;
      color: #070a11;
    }
    @keyframes hrhChallengePop {
      0% { opacity: 0; transform: scale(0.92); }
      100% { opacity: 1; transform: scale(1); }
    }

    /* 3-Choice Post-Story Class Challenge Split-Stage Right Pane */
    .hrh-challenge-pane {
      width: 0;
      opacity: 0;
      overflow: hidden;
      pointer-events: none;
      flex-shrink: 0;
      border-left: 0 solid rgba(255, 255, 255, 0.12);
      background: rgba(11, 16, 28, 0.96);
      color: #f8fafc;
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
      transition: width 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease;
    }
    .hrh-challenge-pane.is-open {
      width: min(410px, 36vw);
      opacity: 1;
      pointer-events: auto;
      padding: 20px 22px;
      overflow-y: auto;
      border-left: 1px solid rgba(255, 255, 255, 0.12);
    }
    @media (max-width: 820px) {
      .hrh-cinema-workspace {
        flex-direction: column;
      }
      .hrh-cinema-stage,
      .hrh-diptych-stage {
        height: auto;
        flex: 1 1 0%;
        min-height: 0;
      }
      .hrh-challenge-pane {
        width: 100%;
        height: 0;
        max-height: 0;
        padding: 0;
        border-left: none;
        transition: max-height 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease;
      }
      .hrh-challenge-pane.is-open {
        width: 100%;
        height: auto;
        max-height: 44dvh;
        border-left: none;
        border-top: 1px solid rgba(255, 255, 255, 0.12);
        padding: 14px 16px;
      }
    }
    .hrh-challenge-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin: 14px 0 16px;
    }
    .hrh-challenge-tab {
      background: rgba(255, 255, 255, 0.06);
      color: #cbd5e1;
      border: 1px solid rgba(255, 255, 255, 0.14);
      padding: 7px 12px;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .hrh-challenge-tab.is-active {
      background: #fbbf24;
      color: #070a11;
      border-color: #fbbf24;
    }
    .hrh-challenge-panel {
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 14px;
      padding: 16px 18px;
      line-height: 1.55;
    }

    /* Visually hidden status region for screen readers */
    .hrh-gal-sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    /* 2-Tier Dark-Room Discovery Controls */
    .hrh-gal-controls {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 28px;
    }
    .hrh-gal-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px 12px;
      padding: 10px 14px;
      border-radius: 12px;
      background: rgba(15, 23, 42, 0.68);
      border: 1px solid rgba(255, 255, 255, 0.09);
    }
    .hrh-gal-toolbar-left {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      flex: 1 1 460px;
      min-width: 0;
    }
    .hrh-gal-select {
      background: rgba(6, 9, 17, 0.9);
      color: #e2e8f0;
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 999px;
      padding: 7px 13px;
      font-size: 0.78rem;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
      min-height: 34px;
    }
    .hrh-gal-select:hover,
    .hrh-gal-select:focus-visible {
      border-color: rgba(251, 191, 36, 0.45);
      outline: none;
    }
    .hrh-gal-search-wrap {
      position: relative;
      flex: 1 1 200px;
      max-width: 300px;
      min-width: 160px;
      display: flex;
      align-items: center;
    }
    .hrh-gal-search-icon {
      position: absolute;
      left: 12px;
      font-size: 0.75rem;
      color: #64748b;
      pointer-events: none;
    }
    .hrh-gal-search {
      width: 100%;
      background: rgba(6, 9, 17, 0.9);
      color: #f8fafc;
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 999px;
      padding: 7px 30px 7px 32px;
      font-size: 0.78rem;
      font-family: inherit;
      min-height: 34px;
      box-sizing: border-box;
    }
    .hrh-gal-search::placeholder {
      color: #64748b;
    }
    .hrh-gal-search:focus-visible {
      outline: none;
      border-color: rgba(251, 191, 36, 0.55);
      box-shadow: 0 0 0 2px rgba(251, 191, 36, 0.14);
    }
    .hrh-gal-search-clear {
      position: absolute;
      right: 8px;
      background: none;
      border: none;
      color: #94a3b8;
      cursor: pointer;
      font-size: 0.9rem;
      line-height: 1;
      padding: 3px 5px;
    }
    .hrh-gal-view-switch {
      display: inline-flex;
      align-items: center;
      padding: 3px;
      border-radius: 999px;
      background: rgba(6, 9, 17, 0.92);
      border: 1px solid rgba(255, 255, 255, 0.14);
      gap: 2px;
      flex-shrink: 0;
    }
    .hrh-gal-view-btn {
      background: transparent;
      color: #94a3b8;
      border: none;
      border-radius: 999px;
      padding: 5px 12px;
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.16s ease;
    }
    .hrh-gal-view-btn.is-active {
      background: #fbbf24;
      color: #060911;
    }
    .hrh-gal-status-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      padding: 2px 2px 14px;
      font-size: 0.8rem;
      color: #94a3b8;
    }
    .hrh-gal-reset-btn {
      background: rgba(251, 191, 36, 0.12);
      color: #fde68a;
      border: 1px solid rgba(251, 191, 36, 0.35);
      border-radius: 999px;
      padding: 4px 12px;
      font-size: 0.74rem;
      font-weight: 700;
      cursor: pointer;
    }

    /* Museum Attribution & Free Entry Pills */
    .hrh-gal-museum-line {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 4px;
      font-size: 0.74rem;
      color: #94a3b8;
    }
    .hrh-gal-free-pill {
      font-size: 0.64rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: #86efac;
      background: rgba(22, 163, 74, 0.14);
      border: 1px solid rgba(74, 222, 128, 0.32);
      padding: 1px 7px;
      border-radius: 999px;
      white-space: nowrap;
    }
    .hrh-gal-hero-museum-link {
      color: #fde68a;
      text-decoration: none;
      font-weight: 600;
      border-bottom: 1px dotted rgba(251, 191, 36, 0.45);
    }
    .hrh-gal-hero-museum-link:hover {
      color: #ffffff;
      border-bottom-color: #ffffff;
    }
    .hrh-gal-piece,
    .hrh-gal-tl-node {
      content-visibility: auto;
      contain-intrinsic-size: 320px;
    }

    /* Chronological Timeline View */
    .hrh-gal-era-section {
      margin-bottom: 42px;
    }
    .hrh-gal-era-header {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px 16px;
      padding-bottom: 10px;
      margin-bottom: 22px;
      border-bottom: 1px solid rgba(251, 191, 36, 0.24);
    }
    .hrh-gal-era-title {
      font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);
      font-size: 1.32rem;
      font-weight: 600;
      color: #fef3c7;
      margin: 0;
    }
    .hrh-gal-era-range {
      font-size: 0.76rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #94a3b8;
    }
    .hrh-gal-tl-spine {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 20px;
      padding-left: 34px;
    }
    .hrh-gal-tl-spine::before {
      content: '';
      position: absolute;
      left: 11px;
      top: 16px;
      bottom: 16px;
      width: 2px;
      background: linear-gradient(180deg, rgba(251, 191, 36, 0.55) 0%, rgba(251, 191, 36, 0.14) 100%);
    }
    .hrh-gal-tl-node {
      position: relative;
      display: grid;
      grid-template-columns: 92px 156px minmax(0, 1fr);
      gap: 18px;
      align-items: center;
      padding: 14px 18px;
      border-radius: 12px;
      background: linear-gradient(135deg, rgba(16, 23, 38, 0.85) 0%, rgba(8, 12, 22, 0.92) 100%);
      border: 1px solid rgba(255, 255, 255, 0.09);
      cursor: pointer;
      transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
    }
    .hrh-gal-tl-node::before {
      content: '';
      position: absolute;
      left: -28px;
      top: 50%;
      transform: translateY(-50%);
      width: 12px;
      height: 12px;
      border-radius: 999px;
      background: #fbbf24;
      border: 3px solid #060911;
      box-shadow: 0 0 0 1px rgba(251, 191, 36, 0.5);
    }
    .hrh-gal-tl-node:hover {
      transform: translateX(4px);
      border-color: rgba(251, 191, 36, 0.42);
      box-shadow: 0 16px 36px rgba(0, 0, 0, 0.6);
    }
    .hrh-gal-tl-year {
      font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);
      font-size: 1.18rem;
      font-weight: 700;
      color: #fde68a;
      line-height: 1.15;
    }
    .hrh-gal-tl-thumb {
      width: 156px;
      height: 102px;
      border-radius: 8px;
      background: radial-gradient(circle at 50% 20%, #1c263b 0%, #070a12 100%);
      border: 1px solid rgba(255, 255, 255, 0.1);
      padding: 6px;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: clip;
    }
    .hrh-gal-tl-thumb img {
      max-width: 100%;
      max-height: 100%;
      width: auto;
      height: auto;
      object-fit: contain;
      display: block;
    }
    .hrh-gal-tl-body {
      min-width: 0;
    }
    .hrh-gal-empty {
      text-align: center;
      padding: 48px 20px;
      border-radius: 14px;
      border: 1px dashed rgba(255, 255, 255, 0.16);
      background: rgba(15, 23, 42, 0.4);
      color: #cbd5e1;
    }

    /* Cinema Stage Museum Link & "In Conversation With..." Drawer */
    .hrh-cinema-museum-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 11px;
      border-radius: 999px;
      border: 1px solid rgba(134, 239, 172, 0.32);
      background: rgba(22, 163, 74, 0.12);
      color: #bbf7d0;
      font-size: 0.73rem;
      font-weight: 700;
      text-decoration: none;
      white-space: nowrap;
      transition: background 0.16s ease, border-color 0.16s ease;
    }
    .hrh-cinema-museum-link.is-standard {
      border-color: rgba(255, 255, 255, 0.18);
      background: rgba(255, 255, 255, 0.06);
      color: #cbd5e1;
    }
    .hrh-cinema-museum-link:hover {
      background: rgba(251, 191, 36, 0.18);
      border-color: rgba(251, 191, 36, 0.5);
      color: #fef3c7;
    }
    .hrh-conv-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-top: 14px;
    }
    .hrh-conv-card {
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 12px;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .hrh-conv-top {
      display: flex;
      gap: 12px;
      align-items: center;
    }
    .hrh-conv-thumb {
      width: 82px;
      height: 62px;
      flex-shrink: 0;
      border-radius: 7px;
      background: #070a12;
      border: 1px solid rgba(255, 255, 255, 0.12);
      padding: 4px;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .hrh-conv-thumb img {
      max-width: 100%;
      max-height: 100%;
      width: auto;
      height: auto;
      object-fit: contain;
    }
    .hrh-conv-thread {
      font-size: 0.67rem;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #fbbf24;
    }
    .hrh-conv-prompt {
      margin: 0;
      font-size: 0.81rem;
      color: #cbd5e1;
      line-height: 1.45;
    }
    .hrh-upnext-conv-strip {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
    }
    @media (max-width: 768px) {
      .hrh-gal-select,
      .hrh-gal-search {
        font-size: 16px;
      }
      .hrh-gal-search-wrap {
        max-width: none;
        flex: 1 1 100%;
      }
      .hrh-gal-tl-spine {
        padding-left: 18px;
      }
      .hrh-gal-tl-spine::before {
        left: 4px;
      }
      .hrh-gal-tl-node {
        grid-template-columns: 1fr;
        gap: 10px;
      }
      .hrh-gal-tl-node::before {
        left: -19px;
        top: 22px;
        transform: none;
      }
      .hrh-gal-tl-thumb {
        width: 100%;
        height: 140px;
      }
      .hrh-cinema-museum-link {
        display: none;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .hrh-gal-tl-node,
      .hrh-gal-view-btn {
        transition: none !important;
      }
    }
  `;
  document.head.appendChild(style);
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function openPrintableAnnotationMat(item, tour) {
  if (!item || !tour) return;
  const isDiptych = tour.layout === 'diptych';
  const hotspots = Array.isArray(tour.annotationHotspots) ? tour.annotationHotspots : [];
  const leftSpots = isDiptych
    ? hotspots.filter((s) => !s.frame || s.frame === 'A').slice(0, 2)
    : hotspots.slice(0, 3);
  const rightSpots = isDiptych
    ? hotspots.filter((s) => s.frame === 'B').slice(0, 2)
    : hotspots.slice(3, 5);
  const facts = Array.isArray(tour.classChallenge?.written?.contextFacts)
    ? tour.classChallenge.written.contextFacts
    : [];
  const workType = resolveGalleryWorkType(item, getGalleryMeta(item));
  const plaqueTask =
    tour.classChallenge?.written?.task ||
    (isDiptych
      ? 'Write a focused Paper 2 paragraph explaining two lasting consequences of this turning point using both photographs.'
      : `Write a 3-sentence museum label explaining what this ${workType.label.toLowerCase()} reveals about the era.`);
  const imgUrl = getAssetUrl(tour.image || item.image);
  const imgAUrl = getAssetUrl(tour.imageA || tour.image || item.image);
  const imgBUrl = getAssetUrl(tour.imageB || item.imageB || tour.image || item.image);
  const painter = tour.painterTrack || null;
  const painterImgUrl = painter?.image ? getAssetUrl(painter.image) : '';
  const painterName = painter?.name || item.artist || 'The Artist';
  const painterDates = painter?.dates || item.artistDates || '';
  const painterPrompt =
    painter?.matPrompt ||
    'From “Meet the Painter”: What world did they come from, and what risk or shock shaped this canvas?';
  const title = cleanShortTitle(item.title);
  const artistLine = `${item.artist || ''}${item.date ? ` (${item.date})` : ''}`;

  const renderCalloutBox = (spot) => {
    const cue = spot.cue || spot.label || `Detail ${spot.num}`;
    const prompt = spot.prompt || '';
    const lineCount = isDiptych ? 4 : 3;
    return `
    <div class="callout-box">
      <div class="callout-head">
        <span class="callout-num">${spot.num}</span>
        <div>
          <div class="callout-lbl">${escapeHtml(cue)}</div>
          ${prompt ? `<div class="callout-prompt">${escapeHtml(prompt)}</div>` : ''}
        </div>
      </div>
      <div class="lines-stack">
        ${Array.from({ length: lineCount }, () => '<div class="ruled-line"></div>').join('')}
      </div>
    </div>
  `;
  };

  const centerStageHtml = isDiptych
    ? `
      <div class="center-stage">
        <div class="center-art-holder">
          <div class="diptych-mat-pair">
            <div class="diptych-mat-card">
              <div class="diptych-mat-cap">${escapeHtml(tour.labelA || 'Lens 1')}</div>
              <div class="img-wrap diptych-img-wrap">
                <img src="${escapeHtml(imgAUrl)}" alt="${escapeHtml(tour.labelA || title)}" />
                ${hotspots
                  .filter((s) => !s.frame || s.frame === 'A')
                  .map(
                    (s) =>
                      `<span class="pin-marker" style="left:${Number(s.x)}%;top:${Number(s.y)}%;">${s.num}</span>`
                  )
                  .join('')}
              </div>
            </div>
            <div class="diptych-mat-card">
              <div class="diptych-mat-cap">${escapeHtml(tour.labelB || 'Lens 2')}</div>
              <div class="img-wrap diptych-img-wrap">
                <img src="${escapeHtml(imgBUrl)}" alt="${escapeHtml(tour.labelB || title)}" />
                ${hotspots
                  .filter((s) => s.frame === 'B')
                  .map(
                    (s) =>
                      `<span class="pin-marker" style="left:${Number(s.x)}%;top:${Number(s.y)}%;">${s.num}</span>`
                  )
                  .join('')}
              </div>
            </div>
          </div>
          <div class="credit-line">${escapeHtml(tour.credit || '')}</div>
        </div>
        ${
          facts.length
            ? `
          <div class="facts-box">
            <div class="facts-title">Historical Context</div>
            <ul class="facts-list">
              ${facts.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
            </ul>
          </div>
        `
            : ''
        }
      </div>
    `
    : `
      <div class="center-stage">
        <div class="center-art-holder">
          <div class="img-wrap">
            <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(title)}" />
            ${hotspots
              .map(
                (s) =>
                  `<span class="pin-marker" style="left:${Number(s.x)}%;top:${Number(s.y)}%;">${s.num}</span>`
              )
              .join('')}
          </div>
          <div class="credit-line">${escapeHtml(tour.credit || '')}</div>
        </div>
        ${
          facts.length
            ? `
          <div class="facts-box">
            <div class="facts-title">Historical Context</div>
            <ul class="facts-list">
              ${facts.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
            </ul>
          </div>
        `
            : ''
        }
      </div>
    `;

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)} — Gallery Study Mat | HistoryStep</title>
<style>
  @page {
    size: A4 landscape;
    margin: 9mm;
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    background: #f1f5f9;
    color: #000000;
    font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
  }
  .toolbar {
    position: sticky;
    top: 0;
    z-index: 50;
    background: #0f172a;
    color: #f8fafc;
    padding: 10px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    font-size: 13px;
  }
  .toolbar-actions { display: flex; gap: 8px; }
  .tbtn {
    border: 1px solid rgba(255,255,255,0.22);
    background: rgba(255,255,255,0.08);
    color: #f8fafc;
    padding: 6px 14px;
    border-radius: 6px;
    font-weight: 700;
    font-size: 12.5px;
    cursor: pointer;
  }
  .tbtn-primary {
    background: #fbbf24;
    color: #070a11;
    border-color: #fbbf24;
  }
  .sheet {
    width: 279mm;
    height: 190mm;
    max-height: 190mm;
    margin: 12px auto;
    background: #ffffff;
    padding: 3.5mm 4.5mm;
    box-shadow: 0 8px 30px rgba(0,0,0,0.12);
    display: grid;
    grid-template-rows: auto auto minmax(0, 1fr) auto;
    gap: 2.2mm;
    overflow: hidden;
  }
  .mat-header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    border-bottom: 1.5pt solid #000000;
    padding-bottom: 1.4mm;
  }
  .step1-strip {
    border: 0.9pt solid #000000;
    background: #f8fafc;
    padding: 1.2mm 2.5mm;
    font-size: 7.5pt;
    line-height: 1.28;
    border-radius: 3px;
  }
  .mat-brand {
    font-size: 8pt;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }
  .mat-title {
    font-family: Georgia, 'Times New Roman', serif;
    font-size: 13.5pt;
    font-weight: 700;
    margin: 0;
  }
  .mat-sub {
    font-size: 8.8pt;
    font-weight: 600;
  }
  .mat-body {
    display: grid;
    grid-template-columns: 76mm minmax(0, 1fr) 76mm;
    gap: 3.5mm;
    align-items: stretch;
    min-height: 0;
  }
  .col-stack {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 2.2mm;
    min-height: 0;
  }
  .callout-box {
    border: 0.9pt solid #000000;
    border-radius: 3px;
    padding: 1.6mm 2.4mm;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .painter-box {
    border: 1.2pt solid #000000;
    border-radius: 3px;
    padding: 1.8mm 2.4mm;
    flex: 1.15;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: #fafafa;
  }
  .painter-top {
    display: flex;
    align-items: flex-start;
    gap: 2.2mm;
  }
  .painter-thumb {
    width: 15mm;
    height: 18mm;
    object-fit: cover;
    border: 0.9pt solid #000000;
    flex-shrink: 0;
    filter: grayscale(100%) contrast(1.1);
  }
  body.is-colour .painter-thumb {
    filter: none;
  }
  .painter-kicker {
    font-size: 6.6pt;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  .painter-name {
    font-size: 8pt;
    font-weight: 800;
    line-height: 1.18;
    margin-top: 0.3mm;
  }
  .callout-head {
    display: flex;
    align-items: flex-start;
    gap: 5px;
    margin-bottom: 0.6mm;
  }
  .callout-num {
    flex-shrink: 0;
    width: 15px;
    height: 15px;
    border-radius: 50%;
    border: 1.2pt solid #000000;
    font-size: 8pt;
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .callout-lbl {
    font-size: 7.9pt;
    font-weight: 800;
    line-height: 1.18;
  }
  .callout-prompt {
    font-size: 7.1pt;
    font-style: italic;
    line-height: 1.2;
    margin-top: 0.4mm;
  }
  .lines-stack {
    display: flex;
    flex-direction: column;
    gap: 0;
    margin-top: auto;
    padding-bottom: 0.8mm;
  }
  .ruled-line {
    border-bottom: 0.7pt solid #475569;
    height: 6.4mm;
    width: 100%;
  }
  .center-stage {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    gap: 1.8mm;
    min-height: 0;
  }
  .center-art-holder {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
  }
  .img-wrap {
    position: relative;
    display: inline-block;
    max-width: 100%;
    max-height: 82mm;
    border: 1pt solid #000000;
  }
  .img-wrap img {
    display: block;
    max-width: 100%;
    max-height: 80mm;
    width: auto;
    height: auto;
    filter: grayscale(100%) brightness(1.14) contrast(1.08);
    transition: filter 0.2s ease;
  }
  .diptych-mat-pair {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 3mm;
    width: 100%;
    align-items: start;
  }
  .diptych-mat-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 0;
  }
  .diptych-mat-cap {
    font-size: 6.8pt;
    font-weight: 800;
    text-align: center;
    margin-bottom: 1mm;
    line-height: 1.15;
  }
  .diptych-img-wrap {
    max-height: 58mm;
  }
  .diptych-img-wrap img {
    max-height: 56mm;
  }
  body.is-colour .img-wrap img {
    filter: none;
  }
  .pin-marker {
    position: absolute;
    transform: translate(-50%, -50%);
    width: 17px;
    height: 17px;
    border-radius: 50%;
    background: #ffffff;
    color: #000000;
    border: 1.5pt solid #000000;
    box-shadow: 0 0 0 2px #ffffff;
    font-size: 8pt;
    font-weight: 900;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .credit-line {
    font-size: 6.5pt;
    margin-top: 1mm;
    text-align: center;
  }
  .facts-box {
    width: 100%;
    border: 0.9pt solid #000000;
    border-radius: 3px;
    padding: 1.6mm 2.4mm;
  }
  .facts-title {
    font-size: 7.4pt;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border-bottom: 0.7pt solid #000000;
    padding-bottom: 0.6mm;
    margin-bottom: 1mm;
  }
  .facts-list {
    margin: 0;
    padding-left: 3.6mm;
    font-size: 7pt;
    line-height: 1.26;
  }
  .facts-list li { margin-bottom: 0.6mm; }
  .plaque-footer {
    border-top: 1.3pt solid #000000;
    padding-top: 1.5mm;
  }
  .plaque-prompt {
    font-size: 7.9pt;
    margin-bottom: 0.6mm;
  }
  .plaque-line {
    border-bottom: 0.7pt solid #000000;
    height: 7.8mm;
    width: 100%;
  }
  @media print {
    html, body { background: #ffffff; }
    .no-print { display: none !important; }
    .sheet {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 190mm;
      max-height: 190mm;
      box-shadow: none;
      page-break-after: avoid !important;
      break-after: avoid !important;
    }
  }
</style>
</head>
<body>
  <div class="toolbar no-print">
    <span><strong>HistoryStep</strong> · Landscape A4 Gallery Annotation Mat (Calibrated for B&amp;W Photocopiers)</span>
    <div class="toolbar-actions">
      <button type="button" class="tbtn" onclick="document.body.classList.toggle('is-colour'); this.textContent = document.body.classList.contains('is-colour') ? 'Switch to Photocopier B&W' : 'Toggle Photocopier B&W / Colour';">Toggle Photocopier B&amp;W / Colour</button>
      <button type="button" class="tbtn tbtn-primary" onclick="window.print()">Print / Save PDF</button>
    </div>
  </div>
  <main class="sheet">
    <header class="mat-header">
      <div>
        <span class="mat-brand">HistoryStep · ${isDiptych ? 'Parallel Witness Study Mat' : 'Gallery Study Mat'}</span>
        <h1 class="mat-title">${escapeHtml(title)}${isDiptych ? '' : ` — ${escapeHtml(artistLine)}`}</h1>
      </div>
      <div class="mat-sub">Name: ___________________________ &nbsp; Date: _____________</div>
    </header>
    <div class="step1-strip">
      ${
        isDiptych
          ? '<strong>STEP 1 — PAIRED PHOTOGRAPH CLUES (1–4):</strong> Examine Pins <strong>1–2</strong> on Lens 1 (left) and Pins <strong>3–4</strong> on Lens 2 (right). &nbsp;|&nbsp; <strong>STEP 2 — HISTORICAL CONTEXT:</strong> Weave at least two facts below into your Paper 2 bridge.'
          : '<strong>STEP 1 — CANVAS CLUES (1–5):</strong> Follow pins <strong>1–5</strong> during the main story and note <em>what you spot + what it means</em>. &nbsp;|&nbsp; <strong>STEP 2 — BEHIND THE BRUSH:</strong> Listen to <em>Meet the Painter</em> and complete the Artist box.'
      }
    </div>
    <section class="mat-body" style="${isDiptych ? 'grid-template-columns: 64mm minmax(0, 1fr) 64mm;' : ''}">
      <div class="col-stack">
        ${leftSpots.map(renderCalloutBox).join('')}
      </div>
      ${centerStageHtml}
      <div class="col-stack">
        ${rightSpots.map(renderCalloutBox).join('')}
        ${
          !isDiptych
            ? `<div class="painter-box">
          <div class="painter-top">
            ${painterImgUrl ? `<img class="painter-thumb" src="${escapeHtml(painterImgUrl)}" alt="${escapeHtml(painterName)}" />` : ''}
            <div>
              <div class="painter-kicker">Step 2 · Behind the Brush</div>
              <div class="painter-name">${escapeHtml(painterName)}${painterDates ? ` (${escapeHtml(painterDates)})` : ''}</div>
              <div class="callout-prompt">${escapeHtml(painterPrompt)}</div>
            </div>
          </div>
          <div class="lines-stack">
            <div class="ruled-line"></div>
            <div class="ruled-line"></div>
          </div>
        </div>`
            : ''
        }
      </div>
    </section>
    <footer class="plaque-footer">
      <div class="plaque-prompt"><strong>${isDiptych ? 'STEP 3 — PAPER 2 CONSEQUENCES BRIDGE:' : 'STEP 3 — 3-SENTENCE CURATOR PLAQUE:'}</strong> ${escapeHtml(plaqueTask)}</div>
      <div class="plaque-line"></div>
      <div class="plaque-line"></div>
      <div class="plaque-line"></div>
    </footer>
  </main>
</body>
</html>`;

  const w = window.open('', '_blank');
  if (w) {
    w.document.open();
    w.document.write(html);
    w.document.close();
  }
}

let activeCinemaCleanup = null;

export async function openProjectorMode(targetItemOrId) {
  ensureGalleryStyles();
  await preloadUnitSourceTours('masterpiece_gallery');

  const ks2Safeguard = isKs2GallerySafeguardActive();
  const ks2AllowedSet = ks2Safeguard ? new Set(HOMEPAGE_SPOTLIGHT_POOL_KS2) : null;
  const allowedPool = MASTERPIECES_DATA.filter((m) => {
    if (PENDING_STUDIO_AUDIO_IDS.has(m.id)) return false;
    if (ks2Safeguard) {
      const k = m.kind || getGalleryMeta(m).kind || 'painting';
      if (k === 'parallel_witness' || k === 'compare_canvas') return false;
      return ks2AllowedSet.has(m.id);
    }
    return true;
  });

  let item = getActiveMasterpiece();
  if (typeof targetItemOrId === 'string') {
    const found = MASTERPIECES_DATA.find((m) => m.id === targetItemOrId);
    if (found) {
      if (ks2Safeguard && !ks2AllowedSet.has(found.id)) {
        const safeFallback = allowedPool[0] || found;
        studioState.currentId = safeFallback.id;
        studioState.activeCustomItem = null;
        item = safeFallback;
      } else {
        studioState.currentId = found.id;
        studioState.activeCustomItem = null;
        item = found;
      }
    }
  } else if (targetItemOrId && typeof targetItemOrId === 'object') {
    item = buildDynamicStudioItem(targetItemOrId);
    studioState.activeCustomItem = item;
  }

  closeProjectorMode();
  pauseOtherPageAudio();

  const tourId = getMasterpieceTourId(item);
  const tour = tourId ? SOURCE_TOUR_REGISTRY[tourId] : null;
  const workType = resolveGalleryWorkType(item, getGalleryMeta(item));
  const museumLink = resolveGalleryMuseumLink(item);
  const conversations = getGalleryConversations(item.id, allowedPool);
  const isDynamicFallback = Boolean(item._isDynamicFallback || String(item.id || '').startsWith('dynamic_'));
  const isDiptych = tour?.layout === 'diptych' && Boolean(tour?.imageA && tour?.imageB);
  const imgUrl = getAssetUrl(tour?.image || item.image);
  const imgAUrl = getAssetUrl(tour?.imageA || tour?.image || item.image);
  const imgBUrl = getAssetUrl(tour?.imageB || item.imageB || tour?.image || item.image);
  const isSolemn = tour?.tone === 'solemn';
  const dare = !isSolemn && !isDiptych ? tour?.visualDare || null : null;
  const solemnPrompt = isSolemn
    ? tour?.archivalPrompt || `Take a quiet moment with the full ${workType.label.toLowerCase()} before pressing Listen.`
    : null;

  const rawComparePair = COMPARE_PAIRS[item.id] || null;
  const comparePair =
    rawComparePair && !PENDING_STUDIO_AUDIO_IDS.has(rawComparePair.compareId)
      ? rawComparePair
      : null;
  const bestLessonLink = pickBestLessonLink(item.id);

  const dialog = document.createElement('dialog');
  dialog.className = `hrh-cinema-dialog ${isDiptych ? 'is-diptych' : ''} ${studioState.subtitlesEnabled ? '' : 'cc-off'}`.trim();
  dialog.setAttribute('aria-label', item.title);

  const stageHtml = isDiptych
    ? `
      <div class="hrh-diptych-stage" data-cinema-stage data-active-frame="both">
        <div class="hrh-diptych-pane" data-frame="A">
          <div class="hrh-diptych-viewport" data-diptych-viewport="A">
            <img class="hrh-cinema-img hrh-diptych-img" data-diptych-img="A" src="${imgAUrl}" alt="${escapeHtml(tour.labelA || item.title)}" draggable="false" />
          </div>
          <div class="hrh-diptych-label">${escapeHtml(tour.labelA || 'Lens 1')}</div>
        </div>
        <div class="hrh-diptych-pane" data-frame="B">
          <div class="hrh-diptych-viewport" data-diptych-viewport="B">
            <img class="hrh-cinema-img hrh-diptych-img" data-diptych-img="B" src="${imgBUrl}" alt="${escapeHtml(tour.labelB || item.title)}" draggable="false" />
          </div>
          <div class="hrh-diptych-label">${escapeHtml(tour.labelB || 'Lens 2')}</div>
        </div>
        <div class="hrh-stamp-toast" data-stamp-toast hidden style="position:absolute;top:14px;left:50%;transform:translateX(-50%);z-index:25;background:rgba(15,23,42,0.92);border:1px solid rgba(251,191,36,0.6);color:#fef3c7;padding:7px 14px;border-radius:999px;font-size:0.78rem;font-weight:800;display:none;align-items:center;gap:7px;box-shadow:0 8px 24px rgba(0,0,0,0.65);pointer-events:none;"></div>
      </div>
    `
    : `
      <div class="hrh-cinema-stage" data-cinema-stage style="cursor:${dare ? 'crosshair' : 'default'};">
        <img class="hrh-cinema-img" src="${imgUrl}" alt="${item.title}" draggable="false" />
        ${
          tour
            ? `<div class="hrh-upnext-card" data-upnext-card role="region" aria-live="polite" hidden></div>`
            : ''
        }
        <div class="hrh-stamp-toast" data-stamp-toast hidden style="position:absolute;top:14px;left:50%;transform:translateX(-50%);z-index:25;background:rgba(15,23,42,0.92);border:1px solid rgba(251,191,36,0.6);color:#fef3c7;padding:7px 14px;border-radius:999px;font-size:0.78rem;font-weight:800;display:none;align-items:center;gap:7px;box-shadow:0 8px 24px rgba(0,0,0,0.65);pointer-events:none;"></div>
      </div>
    `;

  const museumTopPillHtml = museumLink.visitUrl || museumLink.url
    ? `<a class="hrh-cinema-museum-link ${museumLink.isFreeEntry ? '' : 'is-standard'}" href="${escapeHtml(museumLink.visitUrl || museumLink.url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(museumLink.label || museumLink.name)}">
        <i class="fa-solid fa-landmark"></i>
        <span>${escapeHtml(museumLink.name)}${museumLink.isFreeEntry ? ' &middot; Free entry' : ''} &#8599;</span>
      </a>`
    : '';

  const topHeaderHtml = isDiptych
    ? `
      <div style="min-width:0;">
        <div class="hrh-diptych-banner">
          <span class="hrh-diptych-kicker">${escapeHtml(tour.stageBanner || 'DUAL HISTORICAL PERSPECTIVES · CONFLICT IN THE MIDDLE EAST (1945–1995)')}</span>
          <span class="hrh-diptych-lens-pill" data-diptych-lens-pill>Both Lenses</span>
        </div>
        <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;">
          <span data-cinema-heading style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);font-size:1.02rem;font-weight:600;color:#f8fafc;">${cleanShortTitle(item.title)}</span>
          <span data-cinema-subhead style="font-size:0.78rem;color:#94a3b8;margin-left:4px;">${escapeHtml(tour.eyebrow || `${item.artist} · ${item.date}`)}</span>
          ${museumTopPillHtml}
        </div>
      </div>
    `
    : `
      <div style="display:flex;align-items:center;flex-wrap:wrap;gap:8px;min-width:0;">
        <span data-cinema-heading style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);font-size:1.05rem;font-weight:600;color:#f8fafc;">${cleanShortTitle(item.title)}</span>
        <span data-cinema-subhead style="font-size:0.8rem;color:#94a3b8;">${escapeHtml(item.artist)}${item.date ? ` &middot; ${escapeHtml(item.date)}` : ''}</span>
        ${
          tour?.painterTrack
            ? `<button type="button" class="hrh-cbtn hrh-painter-pill" data-toggle-painter title="45-second audio portrait of the artist">🎨 ${tour.painterTrack.buttonLabel}</button>`
            : ''
        }
        ${museumTopPillHtml}
      </div>
    `;

  dialog.innerHTML = `
    <div class="hrh-cinema-top">
      ${topHeaderHtml}
      <button type="button" class="hrh-cinema-close" data-cinema-close aria-label="Close" title="Close (Esc)">&times;</button>
    </div>

    <div class="hrh-cinema-workspace" data-cinema-workspace>
      ${stageHtml}

      <aside class="hrh-challenge-pane" data-challenge-overlay aria-label="Class Challenge">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
          <div>
            <div style="font-size:0.7rem;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;color:#fbbf24;">Follow-Up Challenge</div>
            <h3 style="margin:2px 0 0;font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);font-size:1.18rem;color:#f8fafc;">${cleanShortTitle(item.title)}</h3>
          </div>
          <button type="button" data-challenge-close aria-label="Close Class Challenge" style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.16);color:#f8fafc;width:30px;height:30px;border-radius:999px;cursor:pointer;font-size:1.05rem;">&times;</button>
        </div>

        <div class="hrh-challenge-tabs" role="tablist">
          <button type="button" class="hrh-challenge-tab is-active" data-ch-tab="verbal">${isDiptych ? '💬 60s Joint Analysis' : '💬 60s Turn &amp; Talk'}</button>
          <button type="button" class="hrh-challenge-tab" data-ch-tab="written">${isDiptych ? '✍️ Paper 2 Bridge' : '✍️ 3-Sentence Plaque'}</button>
          <button type="button" class="hrh-challenge-tab" data-ch-tab="spotter">${isDiptych ? '📌 Evidence Spotter' : '📌 Cold-Call Prove It'}</button>
        </div>

        <div class="hrh-challenge-panel" data-ch-panel></div>

        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:auto;padding-top:16px;">
          ${
            tour?.annotationHotspots
              ? `<button type="button" class="hrh-cbtn" data-print-mat style="border-color:rgba(255,255,255,0.2);background:rgba(255,255,255,0.06);"><i class="fa-solid fa-print"></i> Print A4 Mat</button>`
              : '<span></span>'
          }
          <button type="button" class="hrh-cbtn hrh-cbtn-primary" data-challenge-close>Close Panel</button>
        </div>
      </aside>

      <aside class="hrh-challenge-pane hrh-conv-pane" data-conv-overlay aria-label="In Conversation With">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
          <div>
            <div style="font-size:0.7rem;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;color:#fbbf24;">Conversing With History</div>
            <h3 style="margin:2px 0 0;font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);font-size:1.14rem;color:#f8fafc;">In Conversation With&hellip;</h3>
          </div>
          <button type="button" data-conv-close aria-label="Close Conversations" style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.16);color:#f8fafc;width:30px;height:30px;border-radius:999px;cursor:pointer;font-size:1.05rem;">&times;</button>
        </div>
        <p style="margin:8px 0 0;font-size:0.78rem;color:#94a3b8;line-height:1.45;">Put <strong style="color:#f8fafc;">${escapeHtml(cleanShortTitle(item.title))}</strong> in dialogue with works from other centuries.</p>

        <div class="hrh-conv-list">
          ${conversations
            .map((conv) => {
              const comp = conv.item;
              return `
                <article class="hrh-conv-card">
                  <div class="hrh-conv-top">
                    <div class="hrh-conv-thumb">
                      <img src="${getAssetUrl(comp.image)}" alt="${escapeHtml(cleanShortTitle(comp.title))}" />
                    </div>
                    <div style="min-width:0;flex:1;">
                      <div class="hrh-conv-thread">${escapeHtml(conv.thread)}</div>
                      <div style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);font-size:0.96rem;font-weight:600;color:#f8fafc;line-height:1.25;margin-top:2px;">${escapeHtml(cleanShortTitle(comp.title))}</div>
                      <div style="font-size:0.74rem;color:#94a3b8;margin-top:2px;">${escapeHtml(cleanArtistName(comp.artist))} &middot; ${escapeHtml(conv.yearLabel)} <span style="color:#fde68a;font-weight:700;">(${escapeHtml(conv.gapLabel)})</span></div>
                    </div>
                  </div>
                  <p class="hrh-conv-prompt">${escapeHtml(conv.prompt)}</p>
                  <button type="button" class="hrh-cbtn hrh-cbtn-primary" data-conv-jump="${comp.id}" style="align-self:flex-start;padding:6px 13px;font-size:0.76rem;">
                    <span>Open in Cinema Stage &rarr;</span>
                  </button>
                </article>
              `;
            })
            .join('')}
        </div>

        <div style="margin-top:auto;padding-top:16px;display:flex;justify-content:flex-end;">
          <button type="button" class="hrh-cbtn" data-conv-close style="border-color:rgba(255,255,255,0.2);background:rgba(255,255,255,0.06);">Close Panel</button>
        </div>
      </aside>
    </div>

    <div class="hrh-cinema-matte">
      ${
        solemnPrompt
          ? `<div class="hrh-cinema-dare" data-cinema-dare style="color:#cbd5e1;font-style:italic;">${solemnPrompt}</div>`
          : dare
            ? `<div class="hrh-cinema-dare" data-cinema-dare>✨ ${dare.prompt}</div>`
            : isDynamicFallback
              ? `<div class="hrh-cinema-dare" data-cinema-dare>Examine every detail closely, or click Show Caption for full archival context.</div>`
              : `<div class="hrh-cinema-dare" data-cinema-dare>${getGalleryMeta(item).hook}</div>`
      }
      <div class="hrh-cinema-caption" aria-live="polite" data-cinema-subtitle></div>
    </div>

    <div class="hrh-teacher-drawer" data-teacher-drawer>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
        <span style="font-size:0.72rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#94a3b8;">Classroom Controls</span>
        <button type="button" data-teacher-close style="background:none;border:none;color:#94a3b8;cursor:pointer;font-size:1rem;">&times;</button>
      </div>

      ${
        tour
          ? `
      <button type="button" data-toggle-pause-predict style="width:100%;text-align:left;padding:8px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.04);color:#f8fafc;font-size:0.8rem;font-weight:600;cursor:pointer;margin-bottom:8px;display:flex;align-items:center;justify-content:space-between;">
        <span><i class="fa-solid fa-chalkboard-user" style="color:#fbbf24;margin-right:6px;"></i> Pause Between Beats</span>
        <span data-pp-state style="font-size:0.72rem;color:#94a3b8;">Off</span>
      </button>
      `
          : ''
      }

      <div style="display:flex;gap:6px;margin-bottom:8px;">
        <button type="button" data-toggle-spotter style="flex:1;padding:8px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.04);color:#f8fafc;font-size:0.78rem;font-weight:600;cursor:pointer;">
          <i class="fa-solid fa-thumbtack" style="color:#ef4444;margin-right:5px;"></i> Spotter Pins
        </button>
        <button type="button" data-clear-pins style="padding:8px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.12);background:transparent;color:#94a3b8;font-size:0.76rem;cursor:pointer;">Clear</button>
      </div>

      ${
        tour?.classChallenge
          ? `
      <div style="display:flex;gap:6px;margin-bottom:10px;">
        <button type="button" data-open-challenge-drawer style="flex:1;padding:8px 10px;border-radius:8px;border:1px solid rgba(251,191,36,0.35);background:rgba(251,191,36,0.1);color:#fde68a;font-size:0.78rem;font-weight:700;cursor:pointer;">
          <i class="fa-solid fa-bolt" style="margin-right:5px;"></i> Class Challenge
        </button>
        ${
          tour.annotationHotspots
            ? `<button type="button" data-print-mat-drawer style="padding:8px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.15);background:rgba(255,255,255,0.05);color:#f8fafc;font-size:0.78rem;font-weight:600;cursor:pointer;" title="Print A4 Annotation Mat"><i class="fa-solid fa-print"></i> Mat</button>`
            : ''
        }
      </div>
      `
          : ''
      }

      <div style="padding:10px;border-radius:10px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);margin-bottom:10px;display:flex;align-items:center;justify-content:space-between;">
        <span class="hrh-gal-timer-digits" style="font-family:monospace;font-size:1.35rem;font-weight:800;color:#f8fafc;">${formatTime(studioState.timerSeconds)}</span>
        <div style="display:flex;gap:6px;">
          <button type="button" class="hrh-gal-timer-toggle" style="padding:5px 10px;border-radius:6px;border:none;background:#2563eb;color:#fff;font-size:0.75rem;font-weight:700;cursor:pointer;">
            <i class="fa-solid fa-play"></i> Start 3m
          </button>
          <button type="button" data-timer-reset style="padding:5px 8px;border-radius:6px;border:1px solid rgba(255,255,255,0.15);background:transparent;color:#cbd5e1;font-size:0.75rem;cursor:pointer;">Reset</button>
        </div>
      </div>

      ${
        museumLink.name
          ? `
      <div style="padding:10px;border-radius:10px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.09);margin-bottom:10px;">
        <div style="font-size:0.68rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#fbbf24;margin-bottom:3px;">See It in Person</div>
        <div style="font-size:0.81rem;font-weight:600;color:#f8fafc;">${escapeHtml(museumLink.name)}</div>
        ${museumLink.cityTag ? `<div style="font-size:0.72rem;color:#94a3b8;margin-top:1px;">${escapeHtml(museumLink.cityTag)}</div>` : ''}
        ${
          museumLink.visitUrl || museumLink.url
            ? `<a href="${escapeHtml(museumLink.visitUrl || museumLink.url)}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:5px;margin-top:7px;font-size:0.75rem;font-weight:700;color:#bae6fd;text-decoration:none;">
                <i class="fa-solid fa-arrow-up-right-from-square"></i> ${escapeHtml(museumLink.isVisitableUk ? 'Plan a Visit' : museumLink.label || 'Visit Official Collection')}
              </a>`
            : ''
        }
        ${
          museumLink.isVisitableUk && museumLink.institutionId
            ? `<button type="button" data-drawer-see-real="${escapeHtml(museumLink.institutionId)}" style="display:inline-flex;align-items:center;gap:5px;margin-top:7px;margin-left:10px;padding:3px 9px;border-radius:999px;border:1px solid rgba(245,200,92,0.45);background:rgba(212,175,55,0.14);color:#fde68a;font-size:0.72rem;font-weight:700;cursor:pointer;">
                <i class="fa-solid fa-map-location-dot"></i> Spotter Trail &amp; More Here
              </button>`
            : ''
        }
      </div>
      `
          : ''
      }

      <details style="border-top:1px solid rgba(255,255,255,0.08);padding-top:8px;">
        <summary style="cursor:pointer;font-size:0.76rem;font-weight:700;color:#fde68a;">${isDynamicFallback ? 'Discussion Prompts &amp; Caption' : 'Discussion Prompts &amp; Secret'}</summary>
        <div style="margin-top:8px;display:flex;flex-direction:column;gap:6px;font-size:0.76rem;color:#cbd5e1;line-height:1.4;">
          ${(item.starterQuestions || []).map((q, idx) => `<div><strong>${idx + 1}.</strong> ${q.question}</div>`).join('')}
          ${
            isDynamicFallback && item.curatorHook
              ? `<div style="margin-top:4px;padding-top:6px;border-top:1px dashed rgba(255,255,255,0.12);color:#fde68a;"><strong>Caption:</strong> ${escapeHtml(item.curatorHook)}</div>`
              : item.detectiveRiddle?.reveal
                ? `<div style="margin-top:4px;padding-top:6px;border-top:1px dashed rgba(255,255,255,0.12);color:#fde68a;"><strong>Secret:</strong> ${item.detectiveRiddle.reveal}</div>`
                : ''
          }
        </div>
      </details>
    </div>

    <div class="hrh-cinema-bar-wrap">
      <div class="hrh-cinema-bar">
        ${
          tour
            ? `
          <button type="button" class="hrh-cbtn hrh-cbtn-primary" data-cinema-play title="Play / Pause (Space)">
            <i class="fa-solid fa-play"></i>
            <span>${tour.ctaLabel || `Listen (${fmtMmSs(tour.durationSec)})`}</span>
          </button>
          <div class="hrh-beat-dots" role="tablist" aria-label="Story moments">
            ${tour.beats
              .map(
                (b, i) =>
                  `<button type="button" class="hrh-beat-dot ${i === 0 ? 'is-active' : ''}" data-beat-idx="${i}" title="${b.label}"></button>`
              )
              .join('')}
          </div>
          <button type="button" class="hrh-cbtn ${studioState.subtitlesEnabled ? 'is-on' : ''}" data-cinema-cc title="Toggle Subtitles (C)" aria-pressed="${studioState.subtitlesEnabled}">
            <i class="fa-regular fa-closed-captioning"></i>
            <span>CC</span>
          </button>
          <button type="button" class="hrh-cbtn" data-cinema-speed title="Cycle playback speed (0.85×, 1×, 1.15×)" aria-label="Playback speed 1×">1×</button>
        `
            : isDynamicFallback
              ? `
          <button type="button" class="hrh-cbtn hrh-cbtn-primary" data-reveal-secret>
            <i class="fa-solid fa-align-left"></i>
            <span>Show Caption</span>
          </button>
        `
              : `
          <button type="button" class="hrh-cbtn hrh-cbtn-primary" data-reveal-secret>
            <i class="fa-solid fa-sparkles"></i>
            <span>Reveal Curator’s Secret</span>
          </button>
        `
        }
        ${
          comparePair
            ? `<button type="button" class="hrh-cbtn" data-open-compare="${comparePair.compareId}" style="border-color:rgba(251,191,36,0.42);background:rgba(251,191,36,0.12);color:#fde68a;" title="Compare side-by-side">
                <i class="fa-solid fa-scale-balanced"></i>
                <span>${escapeHtml(comparePair.label)}</span>
              </button>`
            : ''
        }
        ${
          bestLessonLink
            ? `<button type="button" class="hrh-cbtn" data-jump-lesson="${escapeHtml(bestLessonLink.unitId)}" data-jump-lesson-id="${escapeHtml(bestLessonLink.lessonId)}" style="border-color:rgba(56,189,248,0.4);background:rgba(56,189,248,0.1);color:#bae6fd;" title="Open the matching lesson">
                <i class="fa-solid fa-book-open"></i>
                <span>Study: ${escapeHtml(bestLessonLink.unitLabel)} &rarr;</span>
              </button>`
            : ''
        }
        ${
          conversations.length > 0
            ? `<button type="button" class="hrh-cbtn" data-open-conversations title="Compare with companion works across history">
                <i class="fa-solid fa-comments"></i>
                <span>In Conversation</span>
              </button>`
            : ''
        }
        ${
          tour?.classChallenge
            ? `<button type="button" class="hrh-cbtn hrh-cbtn-challenge" data-open-challenge>Next: Class Challenge ▸</button>`
            : ''
        }
        <button type="button" class="hrh-cbtn" data-cinema-teacher-btn title="Classroom & Whiteboard Tools" aria-label="Teacher tools">
          <i class="fa-solid fa-ellipsis"></i>
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(dialog);
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');

  const stageEl = dialog.querySelector('[data-cinema-stage]');
  const imgEl = dialog.querySelector('.hrh-cinema-img');
  const viewportAEl = isDiptych ? dialog.querySelector('[data-diptych-viewport="A"]') : null;
  const viewportBEl = isDiptych ? dialog.querySelector('[data-diptych-viewport="B"]') : null;
  const imgAEl = isDiptych ? dialog.querySelector('[data-diptych-img="A"]') : null;
  const imgBEl = isDiptych ? dialog.querySelector('[data-diptych-img="B"]') : null;
  const lensPillEl = isDiptych ? dialog.querySelector('[data-diptych-lens-pill]') : null;
  const dareEl = dialog.querySelector('[data-cinema-dare]');
  const subEl = dialog.querySelector('[data-cinema-subtitle]');
  const teacherBtn = dialog.querySelector('[data-cinema-teacher-btn]');
  const teacherDrawer = dialog.querySelector('[data-teacher-drawer]');
  const playBtn = dialog.querySelector('[data-cinema-play]');
  const ccBtn = dialog.querySelector('[data-cinema-cc]');
  const speedBtn = dialog.querySelector('[data-cinema-speed]');
  const secretBtn = dialog.querySelector('[data-reveal-secret]');
  const painterBtn = dialog.querySelector('[data-toggle-painter]');
  const headingEl = dialog.querySelector('[data-cinema-heading]');
  const subheadEl = dialog.querySelector('[data-cinema-subhead]');
  const dotsWrap = dialog.querySelector('.hrh-beat-dots');
  const challengeBtn = dialog.querySelector('[data-open-challenge]');
  const challengeOverlay = dialog.querySelector('[data-challenge-overlay]');
  const challengePanel = dialog.querySelector('[data-ch-panel]');
  const convBtn = dialog.querySelector('[data-open-conversations]');
  const convOverlay = dialog.querySelector('[data-conv-overlay]');
  const upNextCard = dialog.querySelector('[data-upnext-card]');
  const stampToast = dialog.querySelector('[data-stamp-toast]');
  const compareBtn = dialog.querySelector('[data-open-compare]');
  const jumpLessonBtn = dialog.querySelector('[data-jump-lesson]');
  let beatDots = Array.from(dialog.querySelectorAll('.hrh-beat-dot'));
  let upNextTimer = null;
  let stampRecorded = false;

  const awardCuratorStampOnce = () => {
    if (stampRecorded || activeTrackMode !== 'main') return;
    stampRecorded = true;
    const { newlyEarned } = recordGalleryCuratorStamp(item.id);
    if (newlyEarned && stampToast) {
      stampToast.innerHTML = `<i class="fa-solid fa-landmark" style="color:#fbbf24;"></i> Curator’s Stamp Earned &middot; Added to My Museum`;
      stampToast.hidden = false;
      stampToast.style.display = 'inline-flex';
      setTimeout(() => {
        if (stampToast) {
          stampToast.style.display = 'none';
          stampToast.hidden = true;
        }
      }, 4500);
    }
  };

  if (compareBtn) {
    compareBtn.onclick = () => {
      const targetId = compareBtn.dataset.openCompare;
      if (targetId) openProjectorMode(targetId);
    };
  }
  if (jumpLessonBtn) {
    jumpLessonBtn.onclick = () => {
      const targetUnit = jumpLessonBtn.dataset.jumpLesson;
      const targetLessonId = jumpLessonBtn.dataset.jumpLessonId;
      closeProjectorMode();
      if (typeof window !== 'undefined' && typeof window.switchView === 'function' && targetUnit) {
        window.switchView('lessons', targetUnit, false, { lessonId: targetLessonId });
      }
    };
  }

  const clearUpNext = (hideCard = true) => {
    if (upNextTimer) {
      clearInterval(upNextTimer);
      upNextTimer = null;
    }
    if (hideCard && upNextCard) {
      upNextCard.classList.remove('is-visible');
      upNextCard.hidden = true;
    }
  };

  const toggleSubtitles = () => {
    studioState.subtitlesEnabled = !studioState.subtitlesEnabled;
    dialog.classList.toggle('cc-off', !studioState.subtitlesEnabled);
    if (ccBtn) {
      ccBtn.classList.toggle('is-on', studioState.subtitlesEnabled);
      ccBtn.setAttribute('aria-pressed', String(studioState.subtitlesEnabled));
    }
    try {
      localStorage.setItem('hrh_gallery_cc', String(studioState.subtitlesEnabled));
    } catch (_) {}
  };
  if (ccBtn) ccBtn.onclick = toggleSubtitles;

  let audio = null;
  let activeTrackMode = 'main'; // 'main' | 'painter'
  let currentImgUrl = imgUrl;
  let currentBeatIdx = -1;
  let lastRenderedChunk = '';
  let pausedAtBeat = -1;
  let spotterOn = false;
  const pinEls = [];

  const getActiveTrack = () =>
    activeTrackMode === 'painter' && tour?.painterTrack ? tour.painterTrack : tour;

  const fmtCamTransform = (cam) =>
    `translate3d(${cam.dx.toFixed(1)}px, ${cam.dy.toFixed(1)}px, 0) scale(${cam.scale.toFixed(4)})`;

  function createPaneCamera(targetViewport, targetImg) {
    let currentCam = { dx: 0, dy: 0, scale: 1 };
    let activeCamAnim = null;
    if (targetImg) {
      targetImg.style.transform = 'translate3d(0.0px, 0.0px, 0) scale(1.0000)';
      if (typeof targetImg.decode === 'function') {
        targetImg.decode().catch(() => {});
      }
    }

    const readLiveCam = () => {
      try {
        const raw = window.getComputedStyle(targetImg).transform;
        if (raw && raw !== 'none' && typeof DOMMatrix === 'function') {
          const m = new DOMMatrix(raw);
          if (Number.isFinite(m.a) && m.a > 0) {
            return { dx: m.e, dy: m.f, scale: m.a };
          }
        }
      } catch (_) {}
      return { ...currentCam };
    };

    const clampCamForScale = (dx, dy, scale) => {
      const baseW = targetImg.offsetWidth || 800;
      const baseH = targetImg.offsetHeight || 600;
      const vpW = targetViewport.clientWidth || window.innerWidth;
      const vpH = targetViewport.clientHeight || window.innerHeight;
      const maxDx = Math.max(0, (baseW * scale - vpW * 0.9) / 2);
      const maxDy = Math.max(0, (baseH * scale - vpH * 0.9) / 2);
      return {
        dx: Math.max(-maxDx, Math.min(maxDx, dx)),
        dy: Math.max(-maxDy, Math.min(maxDy, dy)),
        scale,
      };
    };

    const computeState = (beat) => {
      const scale = Math.max(1, Number(beat?.scale) || 1);
      if (scale <= 1.04) return { dx: 0, dy: 0, scale: 1 };
      const ox = Math.max(0, Math.min(100, Number(beat.originX ?? 50))) / 100;
      const oy = Math.max(0, Math.min(100, Number(beat.originY ?? 50))) / 100;
      const baseW = targetImg.offsetWidth || 800;
      const baseH = targetImg.offsetHeight || 600;
      const idealDx = (0.5 - ox) * baseW * scale;
      const idealDy = (0.5 - oy) * baseH * scale;
      return clampCamForScale(idealDx, idealDy, scale);
    };

    const glideTo = (target, { instant = false, pullingBack = false, durationOverride = null } = {}) => {
      const prefersReduced =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const from = activeCamAnim ? readLiveCam() : { ...currentCam };

      if (activeCamAnim) {
        try {
          activeCamAnim.cancel();
        } catch (_) {}
        activeCamAnim = null;
      }

      const samePos =
        Math.abs(target.dx - from.dx) < 0.8 &&
        Math.abs(target.dy - from.dy) < 0.8 &&
        Math.abs(target.scale - from.scale) < 0.008;

      if (instant || prefersReduced || samePos || typeof targetImg.animate !== 'function') {
        currentCam = { ...target };
        targetImg.style.transform = fmtCamTransform(target);
        return;
      }

      const span = Math.max(targetViewport.clientWidth || 1000, targetViewport.clientHeight || 600, 500);
      const panFrac = Math.hypot(target.dx - from.dx, target.dy - from.dy) / span;
      const scaleDelta = Math.abs(target.scale - from.scale);

      const duration =
        durationOverride ||
        (pullingBack
          ? Math.round(Math.min(3600, Math.max(2600, 2400 + scaleDelta * 480 + panFrac * 520)))
          : Math.round(Math.min(3600, Math.max(2400, 2250 + panFrac * 1100 + scaleDelta * 580))));

      const keyframes = [{ transform: fmtCamTransform(from) }];
      if (!pullingBack && from.scale > 1.55 && target.scale > 1.55 && panFrac > 0.36) {
        const midScale = Math.max(1.25, Math.min(from.scale, target.scale) * 0.84);
        const midCam = clampCamForScale((from.dx + target.dx) / 2, (from.dy + target.dy) / 2, midScale);
        keyframes.push({ transform: fmtCamTransform(midCam), offset: 0.5 });
      }
      keyframes.push({ transform: fmtCamTransform(target) });

      currentCam = { ...target };
      const anim = targetImg.animate(keyframes, {
        duration,
        easing: 'cubic-bezier(0.33, 0.0, 0.2, 1)',
        fill: 'forwards',
      });
      activeCamAnim = anim;
      anim.onfinish = () => {
        if (activeCamAnim !== anim) return;
        targetImg.style.transform = fmtCamTransform(target);
        try {
          anim.cancel();
        } catch (_) {}
        activeCamAnim = null;
      };
    };

    const cancel = () => {
      if (activeCamAnim) {
        try {
          activeCamAnim.cancel();
        } catch (_) {}
        activeCamAnim = null;
      }
    };

    const isAnimating = () => Boolean(activeCamAnim);

    return { computeState, glideTo, cancel, isAnimating };
  }

  const camSingle = !isDiptych ? createPaneCamera(stageEl, imgEl) : null;
  const camA = isDiptych ? createPaneCamera(viewportAEl, imgAEl) : null;
  const camB = isDiptych ? createPaneCamera(viewportBEl, imgBEl) : null;

  const setDiptychFrame = (frame = 'both') => {
    if (!isDiptych || !stageEl) return;
    stageEl.dataset.activeFrame = frame;
    if (lensPillEl) {
      lensPillEl.classList.remove('is-a', 'is-b');
      if (frame === 'A') {
        lensPillEl.textContent = 'Lens 1 of 2';
        lensPillEl.classList.add('is-a');
      } else if (frame === 'B') {
        lensPillEl.textContent = 'Lens 2 of 2';
        lensPillEl.classList.add('is-b');
      } else {
        lensPillEl.textContent = 'Both Lenses';
      }
    }
  };

  const glideCameraTo = (target, opts = {}) => {
    if (isDiptych) {
      camA.glideTo(target, opts);
      camB.glideTo(target, opts);
      if (target.scale <= 1.04) setDiptychFrame('both');
    } else if (camSingle) {
      camSingle.glideTo(target, opts);
    }
  };

  const renderRollingCaption = (beatIdx, currentTime = 0) => {
    const track = getActiveTrack();
    if (!subEl || !track) return;
    const beat = track.beats[beatIdx];
    if (!beat) return;
    const nextBeat = track.beats[beatIdx + 1];
    const nextStart = nextBeat ? nextBeat.startSec : audio?.duration || track.durationSec;
    const chunkText = pickRollingChunkForTime(beat, nextStart, currentTime, audio?.duration || track.durationSec);
    const sig = `${activeTrackMode}|${beatIdx}|${chunkText}`;
    if (sig === lastRenderedChunk) return;
    lastRenderedChunk = sig;
    const isB =
      beat.voiceKey === 'male_historian' ||
      (beat.voiceKey && !/female|woman|clara|isla|mary/i.test(beat.voiceKey) && beat.speaker !== 'Painter’s Eye');
    subEl.innerHTML = `<span class="hrh-speaker-tag ${isB ? 'hrh-speaker-b' : 'hrh-speaker-a'}">● ${beat.speaker || (isB ? 'Historian' : 'Painter’s Eye')}</span>${chunkText}`;
  };

  const applyBeat = (idx, currentTime = 0, { instant = false } = {}) => {
    const track = getActiveTrack();
    if (!track) return;
    const beat = track.beats[idx] || track.beats[0];
    if (!beat) return;
    const pullingBack = Boolean(beat.isPullBack) || (currentBeatIdx > 0 && (Number(beat.scale) || 1) <= 1.04);
    currentBeatIdx = idx;
    if (isDiptych) {
      const frame = beat.targetFrame || 'both';
      setDiptychFrame(frame);
      if (frame === 'A') {
        camA.glideTo(camA.computeState(beat), { instant, pullingBack });
        camB.glideTo({ dx: 0, dy: 0, scale: 1 }, { instant, pullingBack: true });
      } else if (frame === 'B') {
        camB.glideTo(camB.computeState(beat), { instant, pullingBack });
        camA.glideTo({ dx: 0, dy: 0, scale: 1 }, { instant, pullingBack: true });
      } else {
        camA.glideTo({ dx: 0, dy: 0, scale: 1 }, { instant, pullingBack: true });
        camB.glideTo({ dx: 0, dy: 0, scale: 1 }, { instant, pullingBack: true });
      }
    } else if (camSingle) {
      camSingle.glideTo(camSingle.computeState(beat), { instant, pullingBack });
    }
    renderRollingCaption(idx, currentTime || beat.startSec);
    beatDots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
  };

  let stageResizeObserver = null;
  if (typeof ResizeObserver === 'function' && stageEl) {
    let lastStageW = stageEl.clientWidth;
    let lastStageH = stageEl.clientHeight;
    stageResizeObserver = new ResizeObserver(() => {
      const nextW = stageEl.clientWidth;
      const nextH = stageEl.clientHeight;
      if (Math.abs(nextW - lastStageW) < 2 && Math.abs(nextH - lastStageH) < 2) return;
      lastStageW = nextW;
      lastStageH = nextH;
      const track = getActiveTrack();
      if (!track || currentBeatIdx < 0 || !track.beats[currentBeatIdx]) return;
      const beat = track.beats[currentBeatIdx];
      if (isDiptych) {
        if (!camA.isAnimating() && !camB.isAnimating()) {
          applyBeat(currentBeatIdx, audio?.currentTime || beat.startSec, { instant: true });
        }
      } else if (camSingle && !camSingle.isAnimating()) {
        camSingle.glideTo(camSingle.computeState(beat), { instant: true });
      }
    });
    stageResizeObserver.observe(stageEl);
  }

  if (tour) {
    audio = new Audio(getAssetUrl(tour.audio));
    audio.preload = 'auto';
    audio.preservesPitch = true;
    const GALLERY_SPEEDS = [0.85, 1, 1.15];
    let gallerySpeed = 1;
    try {
      const saved = Number(localStorage.getItem('hrh_gallery_speed'));
      if (GALLERY_SPEEDS.includes(saved)) gallerySpeed = saved;
    } catch (_) {}
    const applyGallerySpeed = (val) => {
      gallerySpeed = val;
      if (audio) {
        audio.preservesPitch = true;
        audio.playbackRate = val;
      }
      if (speedBtn) {
        speedBtn.textContent = `${val}×`;
        speedBtn.setAttribute('aria-label', `Playback speed ${val}×`);
        speedBtn.classList.toggle('is-on', val !== 1);
      }
      try {
        localStorage.setItem('hrh_gallery_speed', String(val));
      } catch (_) {}
    };
    applyGallerySpeed(gallerySpeed);
    if (speedBtn) {
      speedBtn.onclick = () => {
        const next = GALLERY_SPEEDS[(GALLERY_SPEEDS.indexOf(gallerySpeed) + 1) % GALLERY_SPEEDS.length];
        applyGallerySpeed(next);
      };
    }

    let lastPlayBtnIcon = '';
    let lastPlayBtnText = '';

    const syncPlayUi = () => {
      const track = getActiveTrack();
      const playing = !audio.paused && !audio.ended;
      dialog.classList.toggle('is-playing', playing);
      if (playBtn && track) {
        const defaultLbl =
          activeTrackMode === 'painter'
            ? `Listen (${fmtMmSs(track.durationSec)})`
            : tour.ctaLabel || `Listen (${fmtMmSs(tour.durationSec)})`;
        const nextIcon = playing ? 'fa-solid fa-pause' : 'fa-solid fa-play';
        const nextText = playing
          ? `${fmtMmSs(audio.currentTime)} / ${fmtMmSs(audio.duration || track.durationSec)}`
          : audio.ended
            ? 'Replay'
            : audio.currentTime > 0
              ? 'Resume'
              : defaultLbl;
        const iconEl = playBtn.querySelector('i');
        const labelEl = playBtn.querySelector('span');
        if (iconEl && labelEl) {
          if (nextIcon !== lastPlayBtnIcon) {
            iconEl.className = nextIcon;
            lastPlayBtnIcon = nextIcon;
          }
          if (nextText !== lastPlayBtnText) {
            labelEl.textContent = nextText;
            lastPlayBtnText = nextText;
          }
        } else {
          playBtn.innerHTML = `<i class="${nextIcon}"></i><span>${nextText}</span>`;
          lastPlayBtnIcon = nextIcon;
          lastPlayBtnText = nextText;
        }
      }
    };

    const startOrToggle = () => {
      clearUpNext(true);
      if (audio.paused) {
        pauseOtherPageAudio(audio);
        if (audio.ended) {
          audio.currentTime = 0;
          currentBeatIdx = -1;
          lastRenderedChunk = '';
        }
        dialog.classList.add('has-started');
        if (currentBeatIdx < 0 || audio.currentTime === 0) {
          applyBeat(0, 0);
        }
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
    };

    const bindBeatDots = () => {
      beatDots.forEach((dot) => {
        dot.onclick = () => {
          clearUpNext(true);
          const track = getActiveTrack();
          const idx = Number(dot.dataset.beatIdx);
          const b = track?.beats?.[idx];
          if (!b) return;
          dialog.classList.add('has-started');
          audio.currentTime = b.startSec;
          applyBeat(idx, b.startSec);
          if (audio.paused) {
            pauseOtherPageAudio(audio);
            audio.play().catch(() => {});
          }
        };
      });
    };
    bindBeatDots();

    const switchTrackMode = (mode) => {
      if (!tour.painterTrack || activeTrackMode === mode) return;
      clearUpNext(true);
      audio.pause();
      activeTrackMode = mode;
      currentBeatIdx = -1;
      lastRenderedChunk = '';
      pausedAtBeat = -1;

      const track = getActiveTrack();
      currentImgUrl = getAssetUrl(track.image);
      glideCameraTo({ dx: 0, dy: 0, scale: 1 }, { instant: true });
      imgEl.src = currentImgUrl;
      audio.src = getAssetUrl(track.audio);
      audio.preservesPitch = true;
      audio.playbackRate = gallerySpeed;

      if (dotsWrap) {
        dotsWrap.innerHTML = track.beats
          .map(
            (b, i) =>
              `<button type="button" class="hrh-beat-dot ${i === 0 ? 'is-active' : ''}" data-beat-idx="${i}" title="${b.label}"></button>`
          )
          .join('');
        beatDots = Array.from(dotsWrap.querySelectorAll('.hrh-beat-dot'));
        bindBeatDots();
      }

      if (mode === 'painter') {
        if (painterBtn) {
          painterBtn.classList.add('is-on');
          painterBtn.textContent = `← Back to ${workType.label}`;
        }
        if (headingEl) headingEl.textContent = tour.painterTrack.name;
        if (subheadEl) subheadEl.textContent = tour.painterTrack.caption || tour.painterTrack.dates || '';
        dialog.classList.add('has-started');
        tryConfigureIosPlaybackSession();
        applyBeat(0, 0);
        pauseOtherPageAudio(audio);
        audio.play().catch(() => {});
        if (!imgEl.complete) {
          imgEl.addEventListener(
            'load',
            () => {
              if (activeTrackMode === 'painter') {
                applyBeat(currentBeatIdx >= 0 ? currentBeatIdx : 0, audio.currentTime || 0, {
                  instant: true,
                });
              }
            },
            { once: true },
          );
        }
      } else {
        if (painterBtn) {
          painterBtn.classList.remove('is-on');
          painterBtn.textContent = `🎨 ${tour.painterTrack.buttonLabel}`;
        }
        if (headingEl) headingEl.textContent = cleanShortTitle(item.title);
        if (subheadEl) subheadEl.textContent = `${item.artist} · ${item.date}`;
        dialog.classList.remove('has-started', 'is-playing');
        if (subEl) subEl.innerHTML = '';
        syncPlayUi();
      }
    };

    if (painterBtn) {
      painterBtn.onclick = () => {
        switchTrackMode(activeTrackMode === 'painter' ? 'main' : 'painter');
      };
    }
    if (subheadEl && tour?.painterTrack) {
      subheadEl.style.cursor = 'pointer';
      subheadEl.title = `Click to ${tour.painterTrack.buttonLabel || 'meet the artist'}`;
      subheadEl.onclick = () => {
        switchTrackMode(activeTrackMode === 'painter' ? 'main' : 'painter');
      };
    }

    audio.addEventListener('timeupdate', () => {
      const track = getActiveTrack();
      if (!track) return;
      let target = 0;
      for (let i = track.beats.length - 1; i >= 0; i--) {
        if (audio.currentTime >= track.beats[i].startSec) {
          target = i;
          break;
        }
      }
      if (target !== currentBeatIdx) {
        const shouldPause =
          studioState.pauseBetweenBeats &&
          !audio.paused &&
          currentBeatIdx >= 0 &&
          target > currentBeatIdx &&
          pausedAtBeat !== target;
        applyBeat(target, audio.currentTime);
        if (shouldPause) {
          pausedAtBeat = target;
          audio.pause();
          audio.currentTime = track.beats[target].startSec;
          lastRenderedChunk = '';
          subEl.innerHTML = `<span class="hrh-speaker-tag hrh-speaker-a">⏸ Pause &amp; Predict</span>What do you notice here? Press Space to hear the next turn.`;
        }
      } else if (!audio.paused) {
        renderRollingCaption(currentBeatIdx, audio.currentTime);
      }
      if (
        activeTrackMode === 'main' &&
        !stampRecorded &&
        audio.duration > 0 &&
        audio.currentTime / audio.duration >= 0.85
      ) {
        awardCuratorStampOnce();
      }
      syncPlayUi();
    });

    const showUpNextPainter = () => {
      if (!upNextCard || !tour?.painterTrack) return;
      clearUpNext(false);
      const pt = tour.painterTrack;
      const thumbUrl = getAssetUrl(pt.image);
      const durText = fmtMmSs(pt.durationSec || 45);
      const artistLabel = escapeHtml(pt.name || cleanArtistName(item.artist));
      const datesLabel = pt.dates ? ` (${escapeHtml(pt.dates)})` : '';
      const manualOnly = Boolean(studioState.pauseBetweenBeats);
      const creatorWord =
        workType.key === 'painting'
          ? 'painter'
          : workType.key === 'photography'
            ? 'photographer'
            : 'artist';
      let secsLeft = 5;

      upNextCard.innerHTML = `
        <div class="hrh-upnext-body">
          <img class="hrh-upnext-thumb" src="${thumbUrl}" alt="${artistLabel}" />
          <div class="hrh-upnext-meta">
            <div class="hrh-upnext-kicker">Up Next · Meet the Artist (${durText})</div>
            <div class="hrh-upnext-title">${artistLabel}${datesLabel}</div>
            <p class="hrh-upnext-sub" data-upnext-countdown>${
              manualOnly
                ? `Now meet the ${creatorWord} behind this ${workType.label.toLowerCase()} — press Play when ready.`
                : `Now let’s meet the ${creatorWord} — starting in ${secsLeft}s…`
            }</p>
            <div class="hrh-upnext-actions">
              <button type="button" class="hrh-upnext-btn-play" data-upnext-play>
                <i class="fa-solid fa-play"></i> Play Now
              </button>
              <button type="button" class="hrh-upnext-btn-stay" data-upnext-stay>
                Stay on ${escapeHtml(workType.label)}
              </button>
            </div>
          </div>
        </div>
        ${manualOnly ? '' : '<div class="hrh-upnext-bar"><div class="hrh-upnext-fill" data-upnext-fill></div></div>'}
      `;

      upNextCard.hidden = false;
      requestAnimationFrame(() => {
        upNextCard.classList.add('is-visible');
        const fillEl = upNextCard.querySelector('[data-upnext-fill]');
        if (fillEl) {
          fillEl.style.transition = 'none';
          fillEl.style.width = '100%';
          void fillEl.offsetWidth;
          fillEl.style.transition = 'width 5s linear';
          fillEl.style.width = '0%';
        }
      });

      const playNowBtn = upNextCard.querySelector('[data-upnext-play]');
      const stayBtn = upNextCard.querySelector('[data-upnext-stay]');
      const countEl = upNextCard.querySelector('[data-upnext-countdown]');

      if (playNowBtn) {
        playNowBtn.onclick = (e) => {
          e.stopPropagation();
          clearUpNext(true);
          switchTrackMode('painter');
        };
      }
      if (stayBtn) {
        stayBtn.onclick = (e) => {
          e.stopPropagation();
          clearUpNext(true);
        };
      }

      if (!manualOnly) {
        upNextTimer = setInterval(() => {
          secsLeft -= 1;
          if (secsLeft <= 0) {
            clearUpNext(true);
            switchTrackMode('painter');
          } else if (countEl) {
            countEl.textContent = `Now let’s meet the ${creatorWord} — starting in ${secsLeft}s…`;
          }
        }, 1000);
      }
    };

    const showPainterFinished = () => {
      if (!upNextCard || !tour?.painterTrack) return;
      clearUpNext(false);
      const paintingTitle = escapeHtml(cleanShortTitle(item.title));
      const convJumpChipsHtml = conversations.length
        ? `<div class="hrh-upnext-conv-strip">
            <span style="font-size:0.7rem;font-weight:700;color:#fbbf24;align-self:center;">In Conversation:</span>
            ${conversations
              .map(
                (c) =>
                  `<button type="button" class="hrh-upnext-btn-stay" data-upnext-conv="${c.item.id}" style="font-size:0.72rem;padding:4px 10px;">${escapeHtml(cleanShortTitle(c.item.title))} (${escapeHtml(c.yearLabel)}) &rarr;</button>`
              )
              .join('')}
          </div>`
        : '';

      upNextCard.innerHTML = `
        <div class="hrh-upnext-body">
          <img class="hrh-upnext-thumb" src="${imgUrl}" alt="${paintingTitle}" />
          <div class="hrh-upnext-meta">
            <div class="hrh-upnext-kicker">Artist Portrait Complete</div>
            <div class="hrh-upnext-title">Return to ${paintingTitle}</div>
            <p class="hrh-upnext-sub">Go back to the full ${escapeHtml(workType.label.toLowerCase())}, launch the Class Challenge, or follow a cross-century link.</p>
            <div class="hrh-upnext-actions">
              <button type="button" class="hrh-upnext-btn-play" data-upnext-back>
                ← Back to ${escapeHtml(workType.label)}
              </button>
              ${
                tour?.classChallenge
                  ? '<button type="button" class="hrh-upnext-btn-stay" data-upnext-challenge>Class Challenge ▸</button>'
                  : ''
              }
            </div>
            ${convJumpChipsHtml}
          </div>
        </div>
      `;
      upNextCard.hidden = false;
      requestAnimationFrame(() => upNextCard.classList.add('is-visible'));

      const backBtn = upNextCard.querySelector('[data-upnext-back]');
      if (backBtn) {
        backBtn.onclick = (e) => {
          e.stopPropagation();
          clearUpNext(true);
          switchTrackMode('main');
        };
      }
      const chBtn = upNextCard.querySelector('[data-upnext-challenge]');
      if (chBtn) {
        chBtn.onclick = (e) => {
          e.stopPropagation();
          clearUpNext(true);
          switchTrackMode('main');
          setChallengeOpen(true);
        };
      }
      upNextCard.querySelectorAll('[data-upnext-conv]').forEach((btn) => {
        btn.onclick = (e) => {
          e.stopPropagation();
          const tid = btn.dataset.upnextConv;
          if (tid) openProjectorMode(tid);
        };
      });
    };

    const showUpNextConversations = () => {
      if (!upNextCard || (!conversations.length && !tour?.classChallenge && !museumLink.isVisitableUk)) return;
      clearUpNext(false);
      const lead = conversations[0];
      const realVisitStripHtml =
        museumLink.isVisitableUk && museumLink.institutionId
          ? `<div style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.14);display:flex;align-items:center;flex-wrap:wrap;gap:7px;font-size:0.74rem;color:#d1fae5;">
              <span>&#127963; See it for real: <strong>${escapeHtml(museumLink.name)}</strong>${museumLink.cityTag ? ` (${escapeHtml(museumLink.cityTag)})` : ''}</span>
              ${museumLink.visitUrl ? `<a href="${escapeHtml(museumLink.visitUrl)}" target="_blank" rel="noopener noreferrer" class="hrh-upnext-btn-stay" style="text-decoration:none;padding:4px 9px;font-size:0.72rem;">Plan a Visit &#8599;</a>` : ''}
              <button type="button" class="hrh-upnext-btn-stay" data-upnext-see-real="${escapeHtml(museumLink.institutionId)}" style="padding:4px 9px;font-size:0.72rem;">Spotter Trail &amp; More Here</button>
            </div>`
          : '';
      upNextCard.innerHTML = `
        <div class="hrh-upnext-body">
          <img class="hrh-upnext-thumb" src="${lead ? getAssetUrl(lead.item.image) : imgUrl}" alt="${lead ? escapeHtml(cleanShortTitle(lead.item.title)) : escapeHtml(cleanShortTitle(item.title))}" />
          <div class="hrh-upnext-meta">
            <div class="hrh-upnext-kicker">${lead ? 'Conversing With History' : 'Tour Complete'}</div>
            <div class="hrh-upnext-title">${lead ? `Next: ${escapeHtml(cleanShortTitle(lead.item.title))} (${escapeHtml(lead.gapLabel)})` : escapeHtml(cleanShortTitle(item.title))}</div>
            <p class="hrh-upnext-sub">${lead ? escapeHtml(lead.prompt) : 'Compare this work, open the Class Challenge, or plan a real museum visit.'}</p>
            <div class="hrh-upnext-actions">
              ${
                conversations.length
                  ? `<button type="button" class="hrh-upnext-btn-play" data-upnext-open-conv>
                      <i class="fa-solid fa-comments"></i> Compare ${conversations.length} Works
                    </button>`
                  : ''
              }
              ${
                tour?.classChallenge
                  ? '<button type="button" class="hrh-upnext-btn-stay" data-upnext-challenge>Class Challenge ▸</button>'
                  : ''
              }
              <button type="button" class="hrh-upnext-btn-stay" data-upnext-stay>Stay</button>
            </div>
            ${realVisitStripHtml}
          </div>
        </div>
      `;
      upNextCard.hidden = false;
      requestAnimationFrame(() => upNextCard.classList.add('is-visible'));

      const openConvBtn = upNextCard.querySelector('[data-upnext-open-conv]');
      if (openConvBtn) {
        openConvBtn.onclick = (e) => {
          e.stopPropagation();
          clearUpNext(true);
          setConversationsOpen(true);
        };
      }
      const chBtn = upNextCard.querySelector('[data-upnext-challenge]');
      if (chBtn) {
        chBtn.onclick = (e) => {
          e.stopPropagation();
          clearUpNext(true);
          setChallengeOpen(true);
        };
      }
      const realBtn = upNextCard.querySelector('[data-upnext-see-real]');
      if (realBtn) {
        realBtn.onclick = (e) => {
          e.stopPropagation();
          const vid = realBtn.getAttribute('data-upnext-see-real');
          if (dialog.open) dialog.close();
          window.hhOpenSeeItReal?.({ venueId: vid });
        };
      }
      const stayBtn = upNextCard.querySelector('[data-upnext-stay]');
      if (stayBtn) {
        stayBtn.onclick = (e) => {
          e.stopPropagation();
          clearUpNext(true);
        };
      }
    };

    audio.addEventListener('play', syncPlayUi);
    audio.addEventListener('pause', syncPlayUi);
    audio.addEventListener('ended', () => {
      syncPlayUi();
      awardCuratorStampOnce();
      glideCameraTo({ dx: 0, dy: 0, scale: 1 }, { pullingBack: true });
      if (challengeBtn) {
        challengeBtn.classList.add('is-visible');
      }
      if (activeTrackMode === 'main' && tour?.painterTrack) {
        showUpNextPainter();
      } else if (activeTrackMode === 'main') {
        showUpNextConversations();
      } else if (activeTrackMode === 'painter') {
        showPainterFinished();
      }
    });

    if (playBtn) playBtn.onclick = startOrToggle;

    // Step 0: 1-Tap Visual Dare on the painting canvas before playback starts
    if (dare) {
      stageEl.addEventListener('click', (e) => {
        if (activeTrackMode !== 'main' || spotterOn || dialog.classList.contains('has-started')) return;
        const rect = imgEl.getBoundingClientRect();
        if (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        ) {
          return;
        }
        const pctX = ((e.clientX - rect.left) / rect.width) * 100;
        const pctY = ((e.clientY - rect.top) / rect.height) * 100;
        const dist = Math.hypot(pctX - dare.targetX, pctY - dare.targetY);

        const ripple = document.createElement('div');
        ripple.className = 'hrh-dare-ripple';
        ripple.style.left = `${e.clientX}px`;
        ripple.style.top = `${e.clientY}px`;
        dialog.appendChild(ripple);
        setTimeout(() => ripple.remove(), 900);

        if (dareEl) {
          dareEl.textContent = dist <= (dare.radius || 16) ? `🎯 ${dare.hitText}` : `👀 ${dare.missText}`;
        }
        primeAudioElementForIos(audio, () => !dialog.classList.contains('has-started'));
        setTimeout(() => {
          if (audio && audio.paused && activeTrackMode === 'main') startOrToggle();
        }, 1250);
      });
    }
  } else if (secretBtn) {
    let shown = false;
    secretBtn.onclick = () => {
      shown = !shown;
      dialog.classList.toggle('has-started', shown);
      if (shown && subEl) {
        if (isDynamicFallback) {
          subEl.innerHTML = `<span class="hrh-speaker-tag hrh-speaker-a">● Archival Caption</span>${escapeHtml(item.curatorHook || 'Examine every detail carefully before forming your judgement.')}`;
        } else {
          subEl.innerHTML = `<span class="hrh-speaker-tag hrh-speaker-a">● Curator’s Secret</span>${item.detectiveRiddle?.reveal || item.curatorHook}`;
        }
      }
      if (isDynamicFallback) {
        secretBtn.innerHTML = shown
          ? `<i class="fa-solid fa-eye-slash"></i><span>Hide Caption</span>`
          : `<i class="fa-solid fa-align-left"></i><span>Show Caption</span>`;
      } else {
        secretBtn.innerHTML = shown
          ? `<i class="fa-solid fa-eye-slash"></i><span>Hide Secret</span>`
          : `<i class="fa-solid fa-sparkles"></i><span>Reveal Curator’s Secret</span>`;
      }
    };
  }

  // Discreet Teacher Popover
  if (teacherBtn && teacherDrawer) {
    teacherBtn.onclick = (e) => {
      e.stopPropagation();
      teacherDrawer.classList.toggle('is-open');
      teacherBtn.classList.toggle('is-on', teacherDrawer.classList.contains('is-open'));
    };
    const tClose = teacherDrawer.querySelector('[data-teacher-close]');
    if (tClose) {
      tClose.onclick = () => {
        teacherDrawer.classList.remove('is-open');
        teacherBtn.classList.remove('is-on');
      };
    }
  }

  const ppBtn = dialog.querySelector('[data-toggle-pause-predict]');
  if (ppBtn) {
    ppBtn.onclick = () => {
      studioState.pauseBetweenBeats = !studioState.pauseBetweenBeats;
      pausedAtBeat = -1;
      const lbl = ppBtn.querySelector('[data-pp-state]');
      if (lbl) {
        lbl.textContent = studioState.pauseBetweenBeats ? 'On' : 'Off';
        lbl.style.color = studioState.pauseBetweenBeats ? '#fbbf24' : '#94a3b8';
      }
    };
  }

  const spotBtn = dialog.querySelector('[data-toggle-spotter]');
  const setSpotterActive = (nextState) => {
    spotterOn = Boolean(nextState);
    if (spotBtn) spotBtn.style.borderColor = spotterOn ? '#ef4444' : 'rgba(255,255,255,0.12)';
    stageEl.style.cursor = spotterOn ? 'crosshair' : dare ? 'crosshair' : 'default';
  };
  if (spotBtn) {
    spotBtn.onclick = () => setSpotterActive(!spotterOn);
  }

  // 3-Choice Post-Story Class Challenge Overlay & Printable A4 Mat
  const chTabs = Array.from(dialog.querySelectorAll('[data-ch-tab]'));
  const renderChallengeTab = (key = 'verbal') => {
    if (!challengePanel || !tour?.classChallenge) return;
    chTabs.forEach((t) => t.classList.toggle('is-active', t.dataset.chTab === key));
    const ch = tour.classChallenge;
    if (key === 'verbal' && ch.verbal) {
      challengePanel.innerHTML = `
        <div style="font-size:0.74rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#fbbf24;margin-bottom:6px;">${escapeHtml(ch.verbal.title)}</div>
        <div style="font-size:1.06rem;font-weight:600;color:#ffffff;margin-bottom:10px;">${escapeHtml(ch.verbal.prompt)}</div>
        ${ch.verbal.tip ? `<div style="font-size:0.84rem;color:#94a3b8;"><strong style="color:#cbd5e1;">Pair Move:</strong> ${escapeHtml(ch.verbal.tip)}</div>` : ''}
      `;
    } else if (key === 'written' && ch.written) {
      challengePanel.innerHTML = `
        <div style="font-size:0.74rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#38bdf8;margin-bottom:8px;">${escapeHtml(ch.written.title)}</div>
        <div style="font-size:0.76rem;font-weight:700;text-transform:uppercase;color:#94a3b8;margin-bottom:6px;">Historical Context to Weave In:</div>
        <ul style="margin:0 0 12px;padding-left:18px;font-size:0.88rem;color:#e2e8f0;display:flex;flex-direction:column;gap:5px;">
          ${(ch.written.contextFacts || []).map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
        </ul>
        <div style="background:rgba(56,189,248,0.1);border-left:3px solid #38bdf8;padding:10px 12px;border-radius:6px;font-size:0.9rem;color:#f8fafc;">
          <strong>Task:</strong> ${escapeHtml(ch.written.task)}
        </div>
      `;
    } else if (key === 'spotter' && ch.spotter) {
      challengePanel.innerHTML = `
        <div style="font-size:0.74rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#f87171;margin-bottom:6px;">${escapeHtml(ch.spotter.title)}</div>
        <div style="font-size:0.98rem;font-weight:600;color:#ffffff;margin-bottom:14px;">${escapeHtml(ch.spotter.prompt)}</div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          <button type="button" class="hrh-cbtn hrh-cbtn-primary" data-activate-spotter-challenge>
            <i class="fa-solid fa-thumbtack" style="color:#dc2626;"></i> ${spotterOn ? 'Spotter Active — Tap canvas on the left' : 'Drop 2 Spotter Pins on Canvas'}
          </button>
          <button type="button" class="hrh-cbtn" data-clear-pins-challenge style="border-color:rgba(255,255,255,0.2);background:rgba(255,255,255,0.06);">Clear Pins</button>
        </div>
      `;
      const actBtn = challengePanel.querySelector('[data-activate-spotter-challenge]');
      if (actBtn) {
        actBtn.onclick = () => {
          if (activeTrackMode === 'painter' && painterBtn) painterBtn.click();
          glideCameraTo({ dx: 0, dy: 0, scale: 1 }, { pullingBack: true });
          setSpotterActive(true);
          actBtn.innerHTML = '<i class="fa-solid fa-thumbtack" style="color:#dc2626;"></i> Spotter Active — Tap canvas on the left';
        };
      }
      const clrBtn = challengePanel.querySelector('[data-clear-pins-challenge]');
      if (clrBtn) {
        clrBtn.onclick = () => {
          while (pinEls.length) pinEls.pop().remove();
        };
      }
    }
  };

  const setConversationsOpen = (openState) => {
    if (!convOverlay) return;
    const isOpen = Boolean(openState);
    if (isOpen) {
      clearUpNext(true);
      if (teacherDrawer) {
        teacherDrawer.classList.remove('is-open');
        if (teacherBtn) teacherBtn.classList.remove('is-on');
      }
      if (challengeOverlay) {
        challengeOverlay.classList.remove('is-open');
      }
    }
    convOverlay.classList.toggle('is-open', isOpen);
    if (convBtn) convBtn.classList.toggle('is-on', isOpen);
    dialog.classList.toggle('is-challenge-open', isOpen || Boolean(challengeOverlay?.classList.contains('is-open')));
  };

  const setChallengeOpen = (openState) => {
    if (!challengeOverlay || !tour?.classChallenge) return;
    const isOpen = Boolean(openState);
    if (isOpen) {
      clearUpNext(true);
      if (teacherDrawer) {
        teacherDrawer.classList.remove('is-open');
        if (teacherBtn) teacherBtn.classList.remove('is-on');
      }
      if (convOverlay) {
        convOverlay.classList.remove('is-open');
        if (convBtn) convBtn.classList.remove('is-on');
      }
      renderChallengeTab('verbal');
    }
    challengeOverlay.classList.toggle('is-open', isOpen);
    dialog.classList.toggle('is-challenge-open', isOpen || Boolean(convOverlay?.classList.contains('is-open')));
  };

  if (convBtn) {
    convBtn.onclick = () => setConversationsOpen(!convOverlay?.classList.contains('is-open'));
  }
  dialog.querySelectorAll('[data-conv-close]').forEach((b) => {
    b.onclick = () => setConversationsOpen(false);
  });
  dialog.querySelectorAll('[data-conv-jump]').forEach((b) => {
    b.onclick = () => {
      const targetId = b.dataset.convJump;
      if (targetId) openProjectorMode(targetId);
    };
  });

  if (challengeBtn) {
    challengeBtn.onclick = () => setChallengeOpen(!challengeOverlay?.classList.contains('is-open'));
  }
  const drawerChBtn = dialog.querySelector('[data-open-challenge-drawer]');
  if (drawerChBtn) drawerChBtn.onclick = () => setChallengeOpen(true);

  chTabs.forEach((t) => {
    t.onclick = () => renderChallengeTab(t.dataset.chTab || 'verbal');
  });

  dialog.querySelectorAll('[data-challenge-close]').forEach((b) => {
    b.onclick = () => setChallengeOpen(false);
  });

  dialog.querySelectorAll('[data-print-mat], [data-print-mat-drawer]').forEach((b) => {
    b.onclick = () => openPrintableAnnotationMat(item, tour);
  });

  dialog.querySelectorAll('[data-drawer-see-real]').forEach((b) => {
    b.onclick = () => {
      const vid = b.getAttribute('data-drawer-see-real');
      if (dialog.open) dialog.close();
      window.hhOpenSeeItReal?.({ venueId: vid });
    };
  });

  const clearBtn = dialog.querySelector('[data-clear-pins]');
  if (clearBtn) {
    clearBtn.onclick = () => {
      while (pinEls.length) pinEls.pop().remove();
    };
  }

  stageEl.addEventListener('click', (e) => {
    if (!spotterOn) return;
    const pin = document.createElement('div');
    pin.className = 'hrh-spotter-pin';
    pin.textContent = String(pinEls.length + 1);
    pin.style.left = `${e.clientX}px`;
    pin.style.top = `${e.clientY}px`;
    dialog.appendChild(pin);
    pinEls.push(pin);
  });

  const tToggle = dialog.querySelector('.hrh-gal-timer-toggle');
  if (tToggle) tToggle.onclick = toggleTimer;
  const tReset = dialog.querySelector('[data-timer-reset]');
  if (tReset) tReset.onclick = () => resetTimer(180);

  const onKeyDown = (e) => {
    if (e.key === ' ' || e.code === 'Space') {
      if (playBtn && document.activeElement?.tagName !== 'BUTTON') {
        e.preventDefault();
        playBtn.click();
      }
    } else if ((e.key === 'c' || e.key === 'C') && ccBtn) {
      e.preventDefault();
      ccBtn.click();
    } else if (e.key === 'ArrowRight' && tour && beatDots[currentBeatIdx + 1]) {
      e.preventDefault();
      beatDots[currentBeatIdx + 1].click();
    } else if (e.key === 'ArrowLeft' && tour && beatDots[currentBeatIdx - 1]) {
      e.preventDefault();
      beatDots[currentBeatIdx - 1].click();
    }
  };
  document.addEventListener('keydown', onKeyDown);

  const closeEl = dialog.querySelector('[data-cinema-close]');
  if (closeEl) closeEl.onclick = closeProjectorMode;
  dialog.addEventListener('cancel', () => closeProjectorMode());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) closeProjectorMode();
  });

  activeCinemaCleanup = () => {
    clearUpNext(true);
    document.removeEventListener('keydown', onKeyDown);
    if (stageResizeObserver) {
      try {
        stageResizeObserver.disconnect();
      } catch (_) {}
      stageResizeObserver = null;
    }
    camSingle?.cancel();
    camA?.cancel();
    camB?.cancel();
    pauseTimer();
    if (audio) {
      try {
        audio.pause();
        audio.src = '';
      } catch (_) {}
    }
    if (dialog.open) {
      try {
        dialog.close();
      } catch (_) {}
    }
    dialog.remove();
  };
}

export function closeProjectorMode() {
  if (activeCinemaCleanup) {
    activeCinemaCleanup();
    activeCinemaCleanup = null;
  }
}

export async function launchMasterpieceAudioTour(masterpieceId) {
  await openProjectorMode(masterpieceId);
  const playBtn = document.querySelector('.hrh-cinema-dialog [data-cinema-play]');
  if (playBtn) playBtn.click();
}

export function selectMasterpiece(id) {
  openProjectorMode(id);
}

export function toggleMagnifier() {}
export function toggleSpotter() {}
export function clearSpotterPins() {}
export function addSpotterPin() {}
export function toggleBrowserFullscreen() {}
export function toggleTheaterFocus() {}
export function getArtistSpotlightCardHtml() {
  return '';
}
export function getMasterpieceStarterStripHtml() {
  return '';
}
export function attachStarterStripEvents() {}
export function getMasterpieceArchiveTrayHtml() {
  return '';
}

function renderGalleryPieceCard(m) {
  const tourId = getMasterpieceTourId(m);
  const tour = tourId ? SOURCE_TOUR_REGISTRY[tourId] : null;
  const meta = getGalleryMeta(m);
  const medium = resolveGalleryMedium(m, meta);
  const workType = resolveGalleryWorkType(m, meta);
  const museumLink = resolveGalleryMuseumLink(m);
  const durLabel = tour?.durationSec ? fmtMmSs(tour.durationSec) : '1:45';
  const artistName = cleanArtistName(m.artist);
  const shortTitle = cleanShortTitle(m.title);
  const dateDisplay = m.date || m.year || '';
  const isParallel = medium === 'compare';
  const isStamped = hasGalleryCuratorStamp(m.id);

  const frameInnerHtml = m.imageB
    ? `<div class="hrh-gal-diptych-thumb">
        <img src="${getAssetUrl(m.image)}" alt="${escapeHtml(shortTitle)} (Lens 1)" loading="lazy" decoding="async" />
        <img src="${getAssetUrl(m.imageB)}" alt="${escapeHtml(shortTitle)} (Lens 2)" loading="lazy" decoding="async" />
      </div>`
    : `<img src="${getAssetUrl(m.image)}" alt="${escapeHtml(shortTitle)}" loading="lazy" decoding="async" />`;

  const badgeHtml = isParallel
    ? `<span class="hrh-gal-story-pill"><i class="fa-solid ${workType.pillIcon}"></i> ${workType.pillLabel} · ${durLabel}</span>`
    : tourId
      ? `<span class="hrh-gal-story-pill"><i class="fa-solid ${workType.pillIcon}"></i> ${workType.pillLabel} · ${durLabel}</span>`
      : `<span class="hrh-gal-story-pill is-archive"><i class="fa-solid fa-magnifying-glass"></i> Study</span>`;

  const stampPillHtml = isStamped
    ? `<span class="hrh-gal-stage-pill" style="color:#fde68a;border-color:rgba(251,191,36,0.45);background:rgba(251,191,36,0.12);">✓ Stamped</span>`
    : '';

  const museumLineHtml = museumLink.name
    ? `<div class="hrh-gal-museum-line">
        <span><i class="fa-solid fa-landmark" style="font-size:0.66rem;margin-right:4px;color:#64748b;"></i>${escapeHtml(museumLink.name)}</span>
        ${museumLink.isUkFree ? `<span class="hrh-gal-free-pill">UK Free Entry</span>` : ''}
      </div>`
    : '';

  return `
    <article class="hrh-gal-piece" data-open-piece="${m.id}" tabindex="0" role="button" aria-label="Open ${escapeHtml(shortTitle)} in Cinema Stage">
      <div class="hrh-gal-frame">
        ${frameInnerHtml}
        <span class="hrh-gal-hover-cue" aria-hidden="true"><i class="fa-solid ${tourId ? 'fa-play' : 'fa-magnifying-glass-plus'}"></i></span>
      </div>
      <div class="hrh-gal-plaque">
        <div class="hrh-gal-meta-row">
          <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
            <span class="hrh-gal-stage-pill">${escapeHtml(meta.stage)}</span>
            ${stampPillHtml}
          </div>
          ${badgeHtml}
        </div>
        <h3 class="hrh-gal-title">${escapeHtml(shortTitle)}</h3>
        <p class="hrh-gal-byline">${escapeHtml(artistName)}${dateDisplay ? ` &middot; ${escapeHtml(dateDisplay)}` : ''}</p>
        ${museumLineHtml}
        <p class="hrh-gal-hook">${escapeHtml(meta.hook)}</p>
      </div>
    </article>
  `;
}

function renderGalleryHeroHtml() {
  const pool = getSpotlightPool(isKs2GallerySafeguardActive());
  if (!pool.length) return '';
  if (galleryHeroIdx === null) {
    galleryHeroIdx = Math.floor(Date.now() / 86400000) % pool.length;
  }
  const safeIdx = ((galleryHeroIdx % pool.length) + pool.length) % pool.length;
  const item = pool[safeIdx];
  const tourId = getMasterpieceTourId(item);
  const tour = tourId ? SOURCE_TOUR_REGISTRY[tourId] : null;
  const durLabel = tour?.durationSec ? fmtMmSs(tour.durationSec) : '1:55';
  const meta = getGalleryMeta(item);
  const workType = resolveGalleryWorkType(item, meta);
  const museumLink = resolveGalleryMuseumLink(item);
  const shortTitle = cleanShortTitle(item.title);
  const artistName = cleanArtistName(item.artist);
  const museumName = museumLink.name || cleanMuseumName(item.location);

  return `
    <article class="hrh-gal-hero" aria-label="Exhibition Spotlight">
      <div class="hrh-gal-hero-stage" data-open-piece="${item.id}" role="button" tabindex="0" aria-label="Examine ${escapeHtml(shortTitle)} in Cinema Stage">
        <img src="${getAssetUrl(item.image)}" alt="${escapeHtml(shortTitle)}" fetchpriority="high" decoding="async" />
      </div>
      <div class="hrh-gal-hero-plaque">
        <div class="hrh-gal-hero-top">
          <span class="hrh-gal-hero-eyebrow">Exhibition Spotlight &middot; ${escapeHtml(workType.heroLabel)}</span>
          <div class="hrh-gal-hero-nav">
            <button type="button" class="hrh-gal-hero-navbtn" data-hero-nav="-1" aria-label="Previous spotlight work" title="Previous work">&lsaquo;</button>
            <span>${safeIdx + 1} / ${pool.length}</span>
            <button type="button" class="hrh-gal-hero-navbtn" data-hero-nav="1" aria-label="Next spotlight work" title="Next work">&rsaquo;</button>
          </div>
        </div>
        <h2 class="hrh-gal-hero-title">${escapeHtml(shortTitle)}</h2>
        <div class="hrh-gal-hero-attr">
          ${escapeHtml(artistName)}${item.date ? ` &middot; ${escapeHtml(item.date)}` : ''}
          ${
            museumName
              ? `<span class="hrh-gal-hero-museum">${
                  museumLink.url
                    ? `<a class="hrh-gal-hero-museum-link" href="${escapeHtml(museumLink.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(museumName)}${museumLink.isFreeEntry ? ' · Free entry' : ''} &#8599;</a>`
                    : escapeHtml(museumName)
                }</span>`
              : ''
          }
        </div>
        <p class="hrh-gal-hero-hook">${escapeHtml(meta.hook)}</p>
        <div class="hrh-gal-hero-tags">
          <span class="hrh-gal-hero-tag"><i class="fa-solid fa-headphones"></i> Two-Voice Story &middot; ${durLabel}</span>
          ${
            tour?.painterTrack
              ? `<span class="hrh-gal-hero-tag"><i class="fa-solid fa-palette"></i> ${escapeHtml(
                  tour.painterTrack.buttonLabel ||
                    (workType.key === 'painting' ? 'Meet the Painter' : 'Meet the Artist')
                )}</span>`
              : ''
          }
          <span class="hrh-gal-stage-pill">${escapeHtml(meta.stage)}</span>
        </div>
        <div class="hrh-gal-hero-actions">
          <button type="button" class="hrh-gal-cta-primary" data-hero-listen="${item.id}">
            <i class="fa-solid fa-play"></i> Launch Cinema Story
          </button>
          <button type="button" class="hrh-gal-cta-ghost" data-open-piece="${item.id}">
            <i class="fa-solid fa-magnifying-glass"></i> Examine ${escapeHtml(workType.label)}
          </button>
        </div>
      </div>
    </article>
  `;
}

function getVisibleGalleryPool(ks2Safeguard) {
  const ks2AllowedSet = ks2Safeguard ? new Set(HOMEPAGE_SPOTLIGHT_POOL_KS2) : null;
  return MASTERPIECES_DATA.filter((m) => {
    if (PENDING_STUDIO_AUDIO_IDS.has(m.id)) return false;
    const kind = m.kind || getGalleryMeta(m).kind || 'painting';
    if (ks2Safeguard) {
      if (kind === 'parallel_witness' || kind === 'compare_canvas') return false;
      return ks2AllowedSet.has(m.id);
    }
    return true;
  });
}

function sanitizeStudioFilters(visiblePool, ks2Safeguard) {
  if (ks2Safeguard && (studioState.activeMedium === 'compare' || studioState.activeStage === 'KS3' || studioState.activeStage === 'GCSE')) {
    studioState.activeMedium = 'all';
    studioState.activeStage = 'all';
  }
  const hasMediumItems =
    studioState.activeMedium === 'all' ||
    visiblePool.some((m) => resolveGalleryMedium(m, getGalleryMeta(m)) === studioState.activeMedium);
  if (!hasMediumItems) studioState.activeMedium = 'all';
}

function filterGalleryPool(visiblePool) {
  const q = String(studioState.searchQuery || '').trim().toLowerCase();
  return visiblePool.filter((m) => {
    const meta = getGalleryMeta(m);
    const medium = resolveGalleryMedium(m, meta);
    if (studioState.activeMedium !== 'all' && medium !== studioState.activeMedium) return false;
    if (studioState.activeEra !== 'all' && resolveGalleryEra(m) !== studioState.activeEra) return false;
    if (studioState.activeStage !== 'all' && meta.stage !== studioState.activeStage) return false;
    if (studioState.ukFreeOnly && !resolveGalleryMuseumLink(m).isUkFree) return false;
    if (q) {
      const museumLink = resolveGalleryMuseumLink(m);
      const hay = [
        m.title,
        m.artist,
        m.date,
        m.year,
        m.location,
        museumLink.name,
        m.category,
        m.curatorHook,
        meta.hook,
        ...(Array.isArray(m.thematicLinks) ? m.thematicLinks : []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function isAnyGalleryFilterActive() {
  return (
    studioState.activeMedium !== 'all' ||
    studioState.activeEra !== 'all' ||
    studioState.activeStage !== 'all' ||
    studioState.ukFreeOnly ||
    Boolean(String(studioState.searchQuery || '').trim())
  );
}

function renderGalleryTimelineHtml(filtered) {
  if (!filtered.length) {
    return `
      <div class="hrh-gal-empty">
        <p style="font-size:1rem;font-weight:600;margin:0 0 8px;">No works match this filter combination.</p>
        <p style="font-size:0.84rem;color:#94a3b8;margin:0 0 14px;">Try clearing your search or switching back to All Eras.</p>
        <button type="button" class="hrh-gal-reset-btn" data-gal-reset>Reset Filters</button>
      </div>
    `;
  }

  const sorted = [...filtered].sort((a, b) => resolveGallerySortYear(a) - resolveGallerySortYear(b));
  return GALLERY_ERAS.map((era) => {
    const eraItems = sorted.filter((m) => resolveGalleryEra(m) === era.key);
    if (!eraItems.length) return '';
    return `
      <section class="hrh-gal-era-section" aria-label="${escapeHtml(era.label)}">
        <header class="hrh-gal-era-header">
          <h2 class="hrh-gal-era-title">${escapeHtml(era.shortLabel)} <span style="font-size:0.86rem;font-weight:500;color:#94a3b8;">(${eraItems.length})</span></h2>
          <span class="hrh-gal-era-range">${escapeHtml(era.range)}</span>
        </header>
        <div class="hrh-gal-tl-spine">
          ${eraItems
            .map((m) => {
              const meta = getGalleryMeta(m);
              const medium = resolveGalleryMedium(m, meta);
              const mediumLabel = GALLERY_MEDIUMS.find((x) => x.key === medium)?.shortLabel || 'Work';
              const museumLink = resolveGalleryMuseumLink(m);
              const tourId = getMasterpieceTourId(m);
              const tour = tourId ? SOURCE_TOUR_REGISTRY[tourId] : null;
              const durLabel = tour?.durationSec ? fmtMmSs(tour.durationSec) : '';
              const shortTitle = cleanShortTitle(m.title);
              const artistName = cleanArtistName(m.artist);
              const yearText = formatTimelineYear(m);

              return `
                <article class="hrh-gal-tl-node" data-open-piece="${m.id}" tabindex="0" role="button" aria-label="Open ${escapeHtml(shortTitle)} (${escapeHtml(yearText)}) in Cinema Stage">
                  <div class="hrh-gal-tl-year">${escapeHtml(yearText)}</div>
                  <div class="hrh-gal-tl-thumb">
                    <img src="${getAssetUrl(m.image)}" alt="${escapeHtml(shortTitle)}" loading="lazy" decoding="async" />
                  </div>
                  <div class="hrh-gal-tl-body">
                    <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:4px;">
                      <span class="hrh-gal-stage-pill">${escapeHtml(mediumLabel)}</span>
                      <span class="hrh-gal-stage-pill">${escapeHtml(meta.stage)}</span>
                      ${
                        tourId
                          ? `<span class="hrh-gal-story-pill"><i class="fa-solid fa-headphones"></i> ${durLabel || 'Audio'}</span>`
                          : ''
                      }
                      ${museumLink.isUkFree ? `<span class="hrh-gal-free-pill">UK Free Entry</span>` : ''}
                    </div>
                    <h3 class="hrh-gal-title" style="font-size:1.05rem;">${escapeHtml(shortTitle)}</h3>
                    <p class="hrh-gal-byline" style="margin-top:2px;">${escapeHtml(artistName)}${museumLink.name ? ` &middot; ${escapeHtml(museumLink.name)}` : ''}</p>
                    <p class="hrh-gal-hook" style="margin-top:4px;">${escapeHtml(meta.hook)}</p>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      </section>
    `;
  }).join('');
}

function renderGalleryBodyHtml(visiblePool, filtered) {
  const showStatus = isAnyGalleryFilterActive() || studioState.viewMode === 'timeline';
  const statusBarHtml = showStatus
    ? `<div class="hrh-gal-status-bar">
        <span>Showing <strong style="color:#f8fafc;">${filtered.length}</strong> of ${visiblePool.length} works${studioState.viewMode === 'timeline' ? ' &middot; Chronological order (oldest first)' : ''}</span>
        ${isAnyGalleryFilterActive() ? `<button type="button" class="hrh-gal-reset-btn" data-gal-reset>Reset Filters</button>` : ''}
      </div>`
    : '';

  if (studioState.viewMode === 'timeline') {
    return `${statusBarHtml}${renderGalleryTimelineHtml(filtered)}`;
  }

  if (!filtered.length) {
    return `
      ${statusBarHtml}
      <div class="hrh-gal-empty">
        <p style="font-size:1rem;font-weight:600;margin:0 0 8px;">No works match this filter combination.</p>
        <p style="font-size:0.84rem;color:#94a3b8;margin:0 0 14px;">Try clearing your search or switching back to All Works.</p>
        <button type="button" class="hrh-gal-reset-btn" data-gal-reset>Reset Filters</button>
      </div>
    `;
  }

  const featured = filtered.filter((m) => !!getMasterpieceTourId(m));
  const rest = filtered.filter((m) => !getMasterpieceTourId(m));
  const showHero = !isAnyGalleryFilterActive();

  return `
    ${statusBarHtml}
    ${showHero ? renderGalleryHeroHtml() : ''}
    ${
      featured.length > 0
        ? `
          <div class="hrh-gal-wing-head">
            <h2 class="hrh-gal-wing-title">Audio-Guided Collection (${featured.length})</h2>
            <p class="hrh-gal-wing-note">Synchronised pan-and-zoom stories &middot; Meet the Painter &middot; Official Museum Links</p>
          </div>
          <div class="hrh-gal-featured">${featured.map(renderGalleryPieceCard).join('')}</div>
        `
        : ''
    }
    ${
      rest.length > 0
        ? `
          <div class="hrh-gal-wing-head ${featured.length > 0 ? 'is-archive' : ''}">
            <h2 class="hrh-gal-wing-title">Visual Archive Plates (${rest.length})</h2>
            <p class="hrh-gal-wing-note">Uncropped full-canvas inspection &middot; High-resolution artwork &amp; Turn &amp; Talk timer</p>
          </div>
          <div class="hrh-gal-grid">${rest.map(renderGalleryPieceCard).join('')}</div>
        `
        : ''
    }
  `;
}

let galleryUrlHydrated = false;

function hydrateGalleryFiltersFromUrl() {
  if (galleryUrlHydrated || typeof window === 'undefined') return;
  galleryUrlHydrated = true;
  try {
    const params = new URLSearchParams(window.location.search);
    const v = (params.get('view') || '').toLowerCase();
    if (v && v !== 'gallery' && v !== 'masterpiece') return;

    const validMediums = new Set(['all', 'painting', 'cartoon', 'artefact', 'photography', 'compare']);
    const validEras = new Set(['all', 'ancient_medieval', 'early_modern', 'revolution_empire', 'modern']);
    const validStages = new Set(['all', 'KS2', 'KS3', 'GCSE']);

    const med = (params.get('medium') || '').toLowerCase().trim();
    if (validMediums.has(med)) studioState.activeMedium = med;

    const era = (params.get('era') || '').toLowerCase().trim();
    if (validEras.has(era)) studioState.activeEra = era;

    const stg = (params.get('stage') || '').toUpperCase().trim();
    if (validStages.has(stg)) studioState.activeStage = stg;

    const ukf = (params.get('ukfree') || '').toLowerCase().trim();
    if (ukf === '1' || ukf === 'true') studioState.ukFreeOnly = true;

    const q = params.get('q');
    if (typeof q === 'string' && q.trim()) studioState.searchQuery = q.trim();

    const mode = (params.get('mode') || params.get('viewMode') || '').toLowerCase().trim();
    if (mode === 'timeline' || mode === 'wall') studioState.viewMode = mode;
  } catch (_) {}
}

function syncGalleryUrlFromState() {
  if (typeof window === 'undefined' || !window.history?.replaceState) return;
  try {
    const url = new URL(window.location.href);
    const v = (url.searchParams.get('view') || '').toLowerCase();
    if (v && v !== 'gallery' && v !== 'masterpiece') return;
    if (!v) return;

    const setOrDel = (key, val, def) => {
      if (!val || val === def) url.searchParams.delete(key);
      else url.searchParams.set(key, String(val));
    };

    setOrDel('medium', studioState.activeMedium, 'all');
    setOrDel('era', studioState.activeEra, 'all');
    setOrDel('stage', studioState.activeStage, 'all');
    setOrDel('ukfree', studioState.ukFreeOnly ? '1' : '', '');
    setOrDel('q', String(studioState.searchQuery || '').trim(), '');
    setOrDel('mode', studioState.viewMode, 'wall');
    url.searchParams.delete('viewMode');

    window.history.replaceState(window.history.state || {}, '', url.toString());
  } catch (_) {}
}

export function getMasterpieceStudioHtml() {
  ensureGalleryStyles();
  hydrateGalleryFiltersFromUrl();
  const ks2Safeguard = isKs2GallerySafeguardActive();
  const visiblePool = getVisibleGalleryPool(ks2Safeguard);
  sanitizeStudioFilters(visiblePool, ks2Safeguard);

  const mediumCounts = { all: visiblePool.length };
  for (const m of visiblePool) {
    const med = resolveGalleryMedium(m, getGalleryMeta(m));
    mediumCounts[med] = (mediumCounts[med] || 0) + 1;
  }
  const ukFreeCount = visiblePool.filter((m) => resolveGalleryMuseumLink(m).isUkFree).length;
  const filtered = filterGalleryPool(visiblePool);

  const mediumIcons = {
    all: '',
    painting: 'fa-palette',
    cartoon: 'fa-newspaper',
    artefact: 'fa-landmark',
    photography: 'fa-camera',
    compare: 'fa-scale-balanced',
  };

  return `
    <section class="hrh-gal-shell">
      <div class="hrh-gal-inner">
        <header class="hrh-gal-topbar" style="margin-bottom:20px;padding-bottom:18px;">
          <div>
            <div class="hrh-gal-kicker">HistoryStep &middot; Two-Voice Art History</div>
            <h1 class="hrh-gal-wordmark">The Gallery<span class="hrh-gal-sub">Look closer. Every canvas hides an argument.</span></h1>
          </div>
          <div class="hrh-gal-view-switch" role="group" aria-label="Gallery layout">
            <button type="button" class="hrh-gal-view-btn ${studioState.viewMode === 'wall' ? 'is-active' : ''}" data-gal-view="wall" aria-pressed="${studioState.viewMode === 'wall'}">
              <i class="fa-solid fa-table-cells-large"></i> Wall
            </button>
            <button type="button" class="hrh-gal-view-btn ${studioState.viewMode === 'timeline' ? 'is-active' : ''}" data-gal-view="timeline" aria-pressed="${studioState.viewMode === 'timeline'}">
              <i class="fa-solid fa-timeline"></i> Timeline
            </button>
          </div>
        </header>

        <div class="hrh-gal-controls" aria-label="Gallery discovery filters">
          <nav class="hrh-gal-pills" aria-label="Filter by medium">
            ${GALLERY_MEDIUMS.filter((m) => (mediumCounts[m.key] || 0) > 0)
              .map((m) => {
                const active = studioState.activeMedium === m.key;
                const icon = mediumIcons[m.key] ? `<i class="fa-solid ${mediumIcons[m.key]}"></i> ` : '';
                return `<button type="button" class="hrh-gal-pill ${active ? 'is-active' : ''}" data-gal-medium="${m.key}" aria-pressed="${active}">${icon}${escapeHtml(m.shortLabel)} (${mediumCounts[m.key] || 0})</button>`;
              })
              .join('')}
          </nav>

          <div class="hrh-gal-toolbar">
            <div class="hrh-gal-toolbar-left">
              <select class="hrh-gal-select" data-gal-era aria-label="Filter by historical era">
                <option value="all" ${studioState.activeEra === 'all' ? 'selected' : ''}>All Eras (539 BCE–Present)</option>
                ${GALLERY_ERAS.map(
                  (e) =>
                    `<option value="${e.key}" ${studioState.activeEra === e.key ? 'selected' : ''}>${escapeHtml(e.label)}</option>`
                ).join('')}
              </select>

              ${
                !ks2Safeguard
                  ? `<select class="hrh-gal-select" data-gal-stage aria-label="Filter by Key Stage">
                      <option value="all" ${studioState.activeStage === 'all' ? 'selected' : ''}>All Key Stages</option>
                      <option value="KS2" ${studioState.activeStage === 'KS2' ? 'selected' : ''}>KS2 (Ages 7–11)</option>
                      <option value="KS3" ${studioState.activeStage === 'KS3' ? 'selected' : ''}>KS3 (Ages 11–14)</option>
                      <option value="GCSE" ${studioState.activeStage === 'GCSE' ? 'selected' : ''}>GCSE (Ages 14–16)</option>
                    </select>`
                  : ''
              }

              ${
                ukFreeCount > 0
                  ? `<button type="button" class="hrh-gal-pill ${studioState.ukFreeOnly ? 'is-active' : ''}" data-gal-ukfree aria-pressed="${studioState.ukFreeOnly}" title="Filter to works in free-entry UK public museums">
                      <i class="fa-solid fa-landmark"></i> UK Free to Visit (${ukFreeCount})
                    </button>`
                  : ''
              }
              <button type="button" class="hrh-gal-pill" data-gal-see-it-real title="Browse UK museums holding HistoryStep objects and print A4 Spotter Trails">
                <i class="fa-solid fa-map-location-dot" aria-hidden="true"></i> UK Museums &amp; Spotter Trails
              </button>
            </div>

            <div class="hrh-gal-search-wrap">
              <i class="fa-solid fa-magnifying-glass hrh-gal-search-icon" aria-hidden="true"></i>
              <input type="search" class="hrh-gal-search" data-gal-search value="${escapeHtml(studioState.searchQuery)}" placeholder="Search artist, museum, or topic…" aria-label="Search artworks by artist, museum, or topic" />
              ${
                studioState.searchQuery
                  ? `<button type="button" class="hrh-gal-search-clear" data-gal-search-clear aria-label="Clear search">&times;</button>`
                  : ''
              }
            </div>
          </div>
        </div>

        <p class="hrh-gal-sr-only" role="status" data-gal-status></p>
        <div data-gal-body>
          ${renderGalleryBodyHtml(visiblePool, filtered)}
        </div>
      </div>
    </section>
  `;
}

function bindGalleryBodyEvents(container) {
  if (!container) return;
  container.querySelectorAll('[data-hero-nav]').forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const len = getSpotlightPool(isKs2GallerySafeguardActive()).length || 1;
      const delta = Number(btn.dataset.heroNav) || 1;
      const cur = galleryHeroIdx ?? 0;
      galleryHeroIdx = (((cur + delta) % len) + len) % len;
      refreshGalleryBody(container);
    };
  });

  container.querySelectorAll('[data-hero-listen]').forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const id = btn.dataset.heroListen;
      if (id) launchMasterpieceAudioTour(id);
    };
  });

  container.querySelectorAll('[data-open-piece]').forEach((card) => {
    const open = () => {
      const id = card.dataset.openPiece;
      if (id) openProjectorMode(id);
    };
    card.onclick = open;
    card.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    };
  });

  container.querySelectorAll('[data-gal-reset]').forEach((btn) => {
    btn.onclick = () => {
      studioState.activeMedium = 'all';
      studioState.activeEra = 'all';
      studioState.activeStage = 'all';
      studioState.ukFreeOnly = false;
      studioState.searchQuery = '';
      syncGalleryUrlFromState();
      container.innerHTML = getMasterpieceStudioHtml();
      attachStudioEvents(container);
    };
  });
}

function refreshGalleryBody(container, announcement = '') {
  if (!container) return;
  const bodyEl = container.querySelector('[data-gal-body]');
  if (!bodyEl) return;
  const ks2Safeguard = isKs2GallerySafeguardActive();
  const visiblePool = getVisibleGalleryPool(ks2Safeguard);
  sanitizeStudioFilters(visiblePool, ks2Safeguard);
  syncGalleryUrlFromState();
  const filtered = filterGalleryPool(visiblePool);
  bodyEl.innerHTML = renderGalleryBodyHtml(visiblePool, filtered);
  bindGalleryBodyEvents(container);
  const statusEl = container.querySelector('[data-gal-status]');
  if (statusEl) {
    statusEl.textContent = announcement || `Showing ${filtered.length} of ${visiblePool.length} works`;
  }
}

export function attachStudioEvents(container) {
  if (!container) return;
  ensureGalleryStyles();

  // Preload tour durations once so badges show exact MM:SS without losing search focus
  preloadUnitSourceTours('masterpiece_gallery').then((loadedNew) => {
    if (loadedNew && document.body.contains(container)) {
      refreshGalleryBody(container);
    }
  });

  container.querySelectorAll('[data-gal-medium]').forEach((btn) => {
    btn.onclick = () => {
      studioState.activeMedium = btn.dataset.galMedium || 'all';
      container.querySelectorAll('[data-gal-medium]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      refreshGalleryBody(container);
    };
  });

  const eraSelect = container.querySelector('[data-gal-era]');
  if (eraSelect) {
    eraSelect.onchange = () => {
      studioState.activeEra = eraSelect.value || 'all';
      refreshGalleryBody(container);
    };
  }

  const stageSelect = container.querySelector('[data-gal-stage]');
  if (stageSelect) {
    stageSelect.onchange = () => {
      studioState.activeStage = stageSelect.value || 'all';
      refreshGalleryBody(container);
    };
  }

  const ukFreeBtn = container.querySelector('[data-gal-ukfree]');
  if (ukFreeBtn) {
    ukFreeBtn.onclick = () => {
      studioState.ukFreeOnly = !studioState.ukFreeOnly;
      ukFreeBtn.classList.toggle('is-active', studioState.ukFreeOnly);
      ukFreeBtn.setAttribute('aria-pressed', String(studioState.ukFreeOnly));
      refreshGalleryBody(container);
    };
  }

  const seeItRealBtn = container.querySelector('[data-gal-see-it-real]');
  if (seeItRealBtn) {
    seeItRealBtn.onclick = () => {
      window.hhOpenSeeItReal?.();
    };
  }

  container.querySelectorAll('[data-gal-view]').forEach((btn) => {
    btn.onclick = () => {
      studioState.viewMode = btn.dataset.galView === 'timeline' ? 'timeline' : 'wall';
      container.querySelectorAll('[data-gal-view]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      refreshGalleryBody(container, `Switched to ${studioState.viewMode} view`);
    };
  });

  const searchInput = container.querySelector('[data-gal-search]');
  if (searchInput) {
    searchInput.oninput = () => {
      studioState.searchQuery = searchInput.value || '';
      const clearBtn = container.querySelector('[data-gal-search-clear]');
      if (clearBtn) clearBtn.style.display = studioState.searchQuery ? '' : 'none';
      refreshGalleryBody(container);
    };
  }

  const searchClearBtn = container.querySelector('[data-gal-search-clear]');
  if (searchClearBtn) {
    searchClearBtn.onclick = () => {
      studioState.searchQuery = '';
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
      searchClearBtn.style.display = 'none';
      refreshGalleryBody(container);
    };
  }

  bindGalleryBodyEvents(container);
}

export function mountMasterpieceStudio(container) {
  if (!container) return;
  container.innerHTML = getMasterpieceStudioHtml();
  attachStudioEvents(container);
}

const HOMEPAGE_SPOTLIGHT_POOL_ALL = [
  'holbein_ambassadors',
  'wright_air_pump',
  'gower_armada_portrait_1588',
  'sargent_gassed',
  'bayeux_tapestry_1066',
  'execution_charles_i_1649',
  'hogarth_gin_lane',
  'orpen_signing_treaty_versailles_1919',
  'werner_proclamation_german_empire_1871',
  'revere_boston_massacre',
  'west_grant_of_diwani',
  'leete_kitchener_wants_you_1914',
  'magna_carta_1215',
  'ward_declaration_of_rights_1689',
  'david_death_of_marat',
  'delacroix_liberty_leading_people',
  'family_of_henry_viii_c1545',
  'brookes_slave_ship_broadside',
  'goya_third_of_may',
  'trumbull_declaration_independence',
  'van_eyck_arnolfini',
  'cranach_martin_luther_1529',
  'velazquez_meninas',
  'brueghel_village_lawyer',
  'peake_elizabeth_procession_1601',
  'loutherbourg_gravelines_1588',
  'gillray_cow_pock_1802',
  'heath_monster_soup_1828',
  'sambourne_rhodes_colossus_1892',
  'partridge_temporary_triangle_1933',
  'raven_hill_gap_in_the_bridge_1919',
  'cyrus_cylinder_539bce',
  'coppergate_helmet_c775',
  'harding_threatening_situation_1914',
  'raven_hill_boiling_point_1912',
  'gillray_anti_saccharrites_1792',
  'leech_father_thames_1858',
  'wallis_mills_suffragette_jiujitsu_1910',
  'berryman_greek_aid_1947',
  'rosetta_stone_196bce',
  'vindolanda_tablet_291',
  'catalan_atlas_mansa_musa_1375',
  'waaf_operations_room_duxford_1940',
  'wolcott_belzoni_jim_crow_cinema_1939',
  'david_napoleon_alps_1801',
  'kilburn_kennington_chartists_1848',
  'haydon_antislavery_1840',
  'pentagon_flower_power_1967',
  'turner_rain_steam_speed_1844',
  'gentileschi_saint_catherine_1615',
  'butler_scotland_for_ever_1881',
  'madox_brown_work_1865',
  'philae_temple_isis',
  'cape_sounion_poseidon',
  'isfahan_shah_mosque_1840',
  'ribe_viking_longhouse',
  'benin_brass_plaque',
  'iron_bridge_coalbrookdale',
  'nightingale_scutari_1856',
  'kitty_hawk_flight_1903',
  'bletchley_colossus_1944',
  'march_on_washington_1963',
  'berlin_wall_crane_1989',
  'alexander_mosaic_pompeii',
  'cleopatra_berlin_bust',
  'rome_villanovan_hut_urn',
  'stonehenge_aerial_1928',
  'palenque_temple_inscriptions',
  'crystal_palace_hyde_park_1851',
  'great_fire_london_1666',
  'akbarnama_fatehpur_sikri_1590',
  'tupaia_pacific_chart_1769',
  'promontory_golden_spike_1869',
  'ford_assembly_line_1913',
  'petrograd_womens_day_1917',
];
const HOMEPAGE_SPOTLIGHT_POOL_KS2 = [
  'holbein_ambassadors',
  'wright_air_pump',
  'gower_armada_portrait_1588',
  'bayeux_tapestry_1066',
  'coppergate_helmet_c775',
  'rosetta_stone_196bce',
  'vindolanda_tablet_291',
  'orpen_signing_treaty_versailles_1919',
  'werner_proclamation_german_empire_1871',
  'west_grant_of_diwani',
  'leete_kitchener_wants_you_1914',
  'magna_carta_1215',
  'ward_declaration_of_rights_1689',
  'family_of_henry_viii_c1545',
  'trumbull_declaration_independence',
  'kings_bench_court_1460',
  'visored_bascinet_1425',
  'wooden_rocking_horse_1937',
  'holbein_steelyard_merchant_1532',
  'victorian_board_school_class',
  'ordnance_survey_victorian_map',
  'victorian_census_schedule',
  'turner_trafalgar_1822',
  'cnut_emma_liber_vitae_1031',
  'luttrell_feast_1335',
  'van_eyck_arnolfini',
  'cranach_martin_luther_1529',
  'velazquez_meninas',
  'brueghel_village_lawyer',
  'peake_elizabeth_procession_1601',
  'catalan_atlas_mansa_musa_1375',
  'waaf_operations_room_duxford_1940',
  'david_napoleon_alps_1801',
  'kilburn_kennington_chartists_1848',
  'turner_rain_steam_speed_1844',
  'gentileschi_saint_catherine_1615',
  'butler_scotland_for_ever_1881',
  'madox_brown_work_1865',
  'philae_temple_isis',
  'cape_sounion_poseidon',
  'isfahan_shah_mosque_1840',
  'ribe_viking_longhouse',
  'benin_brass_plaque',
  'iron_bridge_coalbrookdale',
  'nightingale_scutari_1856',
  'kitty_hawk_flight_1903',
  'bletchley_colossus_1944',
  'march_on_washington_1963',
  'berlin_wall_crane_1989',
  'alexander_mosaic_pompeii',
  'cleopatra_berlin_bust',
  'rome_villanovan_hut_urn',
  'stonehenge_aerial_1928',
  'palenque_temple_inscriptions',
  'crystal_palace_hyde_park_1851',
  'great_fire_london_1666',
  'akbarnama_fatehpur_sikri_1590',
  'tupaia_pacific_chart_1769',
  'ford_assembly_line_1913',
];

function getSpotlightPool(ks2Only = false) {
  const ids = (ks2Only ? HOMEPAGE_SPOTLIGHT_POOL_KS2 : HOMEPAGE_SPOTLIGHT_POOL_ALL).filter(
    (id) => !PENDING_STUDIO_AUDIO_IDS.has(id)
  );
  return ids.map((id) => MASTERPIECES_DATA.find((m) => m.id === id)).filter(Boolean);
}

let homepageSpotlightIdx = null;

export function getHomepageGallerySpotlightHtml({ ks2Only = false } = {}) {
  const pool = getSpotlightPool(ks2Only);
  if (!pool.length) return '';
  if (homepageSpotlightIdx === null) {
    homepageSpotlightIdx = Math.floor(Date.now() / 86400000) % pool.length;
  }
  const safeIdx = ((homepageSpotlightIdx % pool.length) + pool.length) % pool.length;
  const item = pool[safeIdx];
  const meta = getGalleryMeta(item);
  const tourId = getMasterpieceTourId(item);
  const tour = tourId ? SOURCE_TOUR_REGISTRY[tourId] : null;
  const isDynamicFallback = Boolean(item._isDynamicFallback || String(item.id || '').startsWith('dynamic_'));
  const durLabel = tour?.durationSec ? fmtMmSs(tour.durationSec) : '';
  const workType = resolveGalleryWorkType(item, meta);
  const spotlightEyebrow = `${workType.spotlightLabel} &bull; TWO-VOICE STORY`;
  const isStamped = hasGalleryCuratorStamp(item.id);

  return `
    <div class="hrh-home-gallery-strip no-print" data-ks2-only="${ks2Only ? '1' : '0'}" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;background:radial-gradient(ellipse 60% 120% at 12% 0%,rgba(251,191,36,0.08) 0%,rgba(9,13,22,0) 60%),linear-gradient(135deg,#070b14 0%,#111827 100%);border:1px solid rgba(251,191,36,0.28);border-radius:14px;padding:12px 16px;margin-bottom:18px;box-shadow:0 10px 28px rgba(2,6,23,0.22);color:#f8fafc;">
      <div class="hrh-spot-main" style="display:flex;align-items:center;gap:14px;flex:1 1 360px;min-width:0;">
        <button type="button" class="hrh-spot-thumb" data-spot-open="${item.id}" title="Open in The Gallery Cinema Stage" style="width:118px;height:76px;flex-shrink:0;padding:5px;border:1px solid rgba(251,191,36,0.26);border-radius:8px;overflow:clip;background:radial-gradient(circle at 50% 20%,#1c263b 0%,#070a12 100%);cursor:pointer;position:relative;display:flex;align-items:center;justify-content:center;">
          <img class="hrh-spot-thumb-bg" src="${getAssetUrl(item.image)}" alt="" aria-hidden="true" style="position:absolute;inset:-10px;width:calc(100% + 20px);height:calc(100% + 20px);object-fit:cover;filter:blur(14px) brightness(0.42) saturate(1.1);opacity:0.78;transform:scale(1.15);pointer-events:none;" />
          <img class="hrh-spot-thumb-fg" src="${getAssetUrl(item.image)}" alt="${escapeHtml(cleanShortTitle(item.title))}" style="position:relative;z-index:2;max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;display:block;border-radius:2px;box-shadow:0 4px 12px rgba(0,0,0,0.82),0 0 0 1px rgba(255,248,225,0.22);" />
        </button>
        <div class="hrh-spot-body" style="min-width:0;flex:1;">
          <div class="hrh-spot-meta-row" style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-bottom:3px;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0;">
              <span style="font-size:0.65rem;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#fbbf24;">${spotlightEyebrow}</span>
              ${isStamped ? `<span style="font-size:0.64rem;font-weight:800;color:#fde68a;background:rgba(251,191,36,0.14);border:1px solid rgba(251,191,36,0.35);padding:1px 7px;border-radius:999px;">✓ Stamped</span>` : ''}
            </div>
            <div class="hrh-spot-nav" style="display:inline-flex;align-items:center;gap:4px;flex-shrink:0;">
              <span style="font-size:0.66rem;font-weight:700;color:#cbd5e1;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.12);padding:1px 7px;border-radius:999px;">${safeIdx + 1} / ${pool.length}</span>
              <button type="button" data-spot-nav="-1" aria-label="Previous work" title="Previous work" style="width:24px;height:24px;border-radius:999px;border:1px solid rgba(255,255,255,0.18);background:rgba(255,255,255,0.06);color:#e2e8f0;font-size:0.85rem;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;">&lsaquo;</button>
              <button type="button" data-spot-nav="1" aria-label="Next work" title="Next work" style="width:24px;height:24px;border-radius:999px;border:1px solid rgba(255,255,255,0.18);background:rgba(255,255,255,0.06);color:#e2e8f0;font-size:0.85rem;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;">&rsaquo;</button>
            </div>
          </div>
          <div class="hrh-spot-title" style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);font-size:1.02rem;font-weight:700;color:#f8fafc;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
            ${escapeHtml(cleanShortTitle(item.title))}
          </div>
          <div class="hrh-spot-byline" title="${escapeHtml(cleanArtistName(item.artist))} &middot; ${escapeHtml(item.date)}" style="font-family:'Inter',sans-serif;font-size:0.73rem;font-weight:500;color:#94a3b8;margin-top:2px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
            ${escapeHtml(cleanArtistName(item.artist))} &middot; ${escapeHtml(item.date)}
          </div>
          <div class="hrh-spot-hook" style="font-size:0.79rem;color:#cbd5e1;line-height:1.35;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
            ${escapeHtml(meta.hook)}
          </div>
        </div>
      </div>

      <div class="hrh-spot-actions" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex-shrink:0;">
        <button type="button" data-spot-listen="${item.id}" style="background:#f8fafc;color:#070a11;border:none;border-radius:999px;padding:7px 14px;font-size:0.78rem;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;">
          <i class="fa-solid fa-play"></i>
          <span>Listen${durLabel ? ` (${durLabel})` : ''}</span>
        </button>
        <button type="button" data-spot-gallery style="background:rgba(251,191,36,0.14);color:#fde68a;border:1px solid rgba(251,191,36,0.35);border-radius:999px;padding:7px 13px;font-size:0.77rem;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;">
          <span>The Gallery</span>
          <i class="fa-solid fa-arrow-right" style="font-size:0.68rem;"></i>
        </button>
      </div>
    </div>
  `;
}

export function attachHomepageGallerySpotlightEvents(container) {
  if (!container) return;
  const strip = container.querySelector('.hrh-home-gallery-strip');
  const ks2Only = strip?.dataset?.ks2Only === '1';

  const rerender = () => {
    container.innerHTML = getHomepageGallerySpotlightHtml({ ks2Only });
    attachHomepageGallerySpotlightEvents(container);
  };

  preloadUnitSourceTours('masterpiece_gallery').then((loadedNew) => {
    if (loadedNew && document.body.contains(container)) rerender();
  });

  container.querySelectorAll('[data-spot-nav]').forEach((btn) => {
    btn.onclick = () => {
      const pool = getSpotlightPool(ks2Only);
      if (!pool.length) return;
      const delta = Number(btn.dataset.spotNav) || 1;
      const cur = homepageSpotlightIdx ?? 0;
      homepageSpotlightIdx = (((cur + delta) % pool.length) + pool.length) % pool.length;
      rerender();
    };
  });

  const openBtn = container.querySelector('[data-spot-open]');
  if (openBtn) {
    openBtn.onclick = () => openProjectorMode(openBtn.dataset.spotOpen);
  }

  const listenBtn = container.querySelector('[data-spot-listen]');
  if (listenBtn) {
    listenBtn.onclick = () => launchMasterpieceAudioTour(listenBtn.dataset.spotListen);
  }

  const galleryBtn = container.querySelector('[data-spot-gallery]');
  if (galleryBtn) {
    galleryBtn.onclick = () => {
      if (typeof window !== 'undefined' && window.switchView) {
        window.switchView('masterpiece');
      }
    };
  }
}

if (typeof window !== 'undefined') {
  window.openMasterpieceProjector = openProjectorMode;
  window.closeMasterpieceProjector = closeProjectorMode;
  window.launchMasterpieceAudioTour = launchMasterpieceAudioTour;
  window.toggleMasterpieceTimer = toggleTimer;
  window.selectMasterpiece = selectMasterpiece;
  window.studioState = studioState;
  window.updateTimerDOM = updateTimerDOM;
}
