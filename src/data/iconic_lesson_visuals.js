/**
 * Curated Iconic Visual Hooks for Unit Overview Lesson Cards & Split-Hero Cameos.
 *
 * Design Principle:
 * - Wide panoramic scenes (`lesson.banner`) work well for ultra-wide 1100x164 ribbons,
 *   but Unit Overview Lesson Cards (`cardImage`) (Hero Banners & Unit Cards only; legacy `heroCameo` retired)
 *   need instant, high-recognition historical faces, famous paintings, or signature artefacts
 *   (e.g. Elizabeth I in Coronation robes, the Armada Portrait, Sutton Hoo Helmet, Boudicca,
 *   Lord Kitchener, Rosa Parks, MLK) so pupils immediately recognise the topic at a glance.
 * - Keeping this registry decoupled in `src/data/` also avoids touching `data/ks2_*.json`
 *   while parallel KS2 units are authored on separate branches.
 */

export const ICONIC_LESSON_VISUALS = {
  // =========================================================================
  // GCSE: Early Elizabethan England, 1558–88 (eee)
  // =========================================================================
  eee: {
    lesson_1_1: {
      cardImage: '/images/eee/kt1/banner_l1_whitehall_palace_hollar.jpg',
      cardPosition: 'center 55%',
    },
    lesson_1_2: {
      cardImage: '/images/eee/kt1/banner_l2_coronation_procession_1559.jpg',
      cardPosition: 'center 68%',
    },
    lesson_1_3: {
      cardImage: '/images/eee/kt1/banner_l3_hogenberg_reformation_1566.jpg',
      cardPosition: 'center 42%',
    },
    lesson_1_4: {
      cardImage: '/images/eee/kt1/banner_l4_lochleven_castle_panorama.jpg',
      cardPosition: 'center 42%',
    },
    lesson_2_1: {
      cardImage: '/images/mary_queen_of_scots_execution_fotheringhay_1587.jpg',
      cardPosition: 'center 32%',
    },
    lesson_2_2: {
      cardImage: '/images/eee/kt2/boazio_drake_west_indies_raid.jpg',
      cardPosition: 'center 52%',
    },
    lesson_2_3: {
      cardImage: '/images/eee/kt2/siege_of_antwerp_1585_banner.jpg',
      cardPosition: 'center 48%',
    },
    lesson_2_4: {
      cardImage: '/images/eee/kt2/wieringen_spanish_armada_banner.jpg',
      cardPosition: 'center 48%',
    },
    lesson_3_1: {
      cardImage: '/images/eee/kt3/l9_banner_visscher_southwark.jpg',
      cardPosition: 'center 35%',
    },
    lesson_3_2: {
      cardImage: '/images/eee/kt3/l10_banner_saxton_england_1579.jpg',
      cardPosition: 'center 40%',
    },
    lesson_3_3: {
      cardImage: '/images/eee/kt3/l11_banner_ortelius_world_map_1570.jpg',
      cardPosition: 'center 45%',
    },
    lesson_3_4: {
      cardImage: '/images/eee/kt3/l12_banner_debry_virginia_coast_1590.jpg',
      cardPosition: 'center 45%',
    },
  },

  // =========================================================================
  // KS2 Primary Units (Zero-Conflict External Visual Mapping)
  // =========================================================================
  ks2_romans: {
    lesson_1: {
      cardImage: '/units/ks2_romans/assets/butser_iron_age_roundhouse.jpg',
    },
    lesson_2: {
      cardImage: '/units/ks2_romans/assets/roman_testudo_formation.jpg',
    },
    lesson_3: {
      cardImage: '/units/ks2_romans/assets/boudicca_chariot_westminster.jpg',
    },
    lesson_5: {
      cardImage: '/units/ks2_romans/assets/great_bath_aquae_sulis.jpg',
    },
    lesson_6: {
      cardImage: '/units/ks2_romans/assets/york_roman_multangular_tower.jpg',
      cardPosition: 'center 42%',
    },
  },

  ks2_anglo_saxons_vikings: {
    lesson_1: {
      cardImage: '/units/ks2_anglo_saxons_vikings/assets/nydam_oak_boat_migration.jpg',
    },
    lesson_2: {
      cardImage: '/images/upgraded/ks2-ancient/asv_l2_blk0_sutton_hoo_mounds.jpg',
      cardPosition: 'center 52%',
    },
    lesson_3: {
      cardImage: '/units/ks2_anglo_saxons_vikings/assets/gokstad_viking_longship.jpg',
    },
    lesson_4: {
      cardImage: '/units/ks2_anglo_saxons_vikings/assets/viking_palisade_shield_wall.jpg',
      cardPosition: 'center 30%',
    },
    lesson_5: {
      cardImage: '/units/ks2_anglo_saxons_vikings/assets/ribe_viking_longhouse.jpg',
      cardPosition: 'center 45%',
    },
    lesson_6: {
      cardImage: '/units/ks2_anglo_saxons_vikings/assets/hastings_1066_shield_wall.jpg',
    },
  },

  ks2_ww2: {
    lesson_1: {
      cardImage: '/images/upgraded/ks2-ww2/l01_banner_chelsea_searchlight_h1291.jpg',
      cardPosition: 'center 35%',
    },
    lesson_3: {
      cardImage: '/units/ks2_ww2/assets/kracowski_family_bialystok_1935.jpg',
    },
    lesson_4: {
      cardImage: '/units/ks2_ww2/assets/kindertransport_arrival.jpg',
    },
    lesson_5: {
      cardImage: '/units/ks2_ww2/assets/nicholas_winton_memorial_prague_station.jpg',
    },
    lesson_6: {
      cardImage: '/units/ks2_ww2/assets/st_pauls_blitz_damage_iwm_tr1693.jpg',
    },
    lesson_8: {
      cardImage: '/images/upgraded/ks2-ww2/l08_banner_land_girls_flax_harvest_d9617.jpg',
      cardPosition: 'center 35%',
    },
    lesson_9: {
      cardImage: '/units/ks2_ww2/assets/enigma_machine_bletchley.jpg',
    },
    lesson_11: {
      cardImage: '/units/ks2_ww2/assets/windermere_children_airlift_prague_1945.jpg',
    },
  },

  ks1_toys_homes_seaside: {
    th_l01: { cardImage: '/units/ks1_toys_homes_seaside/assets/baby_photo.jpg', cardPosition: 'center 25%' },
    th_l02: { cardImage: '/units/ks1_toys_homes_seaside/assets/wooden_rocking_horse.jpg' },
    th_l03: { cardImage: '/units/ks1_toys_homes_seaside/assets/colour_bricks.jpg' },
    th_l04: { cardImage: '/units/ks1_toys_homes_seaside/assets/rotary_telephone.jpg' },
    th_l05: { cardImage: '/units/ks1_toys_homes_seaside/assets/seaside_pier_uk.jpg' },
    th_l06: { cardImage: '/units/ks1_toys_homes_seaside/assets/beach_huts_uk.jpg' },
  },

  ks1_local_history_doorstep: {
    lh_l01: { cardImage: '/units/ks1_local_history_doorstep/assets/uk_high_street.jpg' },
    lh_l02: { cardImage: '/units/ks1_local_history_doorstep/assets/postbox_vr.jpg', cardPosition: 'center 35%' },
    lh_l03: { cardImage: '/units/ks1_local_history_doorstep/assets/victorian_classroom.jpg', cardPosition: 'center 25%' },
    lh_l04: { cardImage: '/units/ks1_local_history_doorstep/assets/datestone_uk.jpg' },
    lh_l05: { cardImage: '/units/ks1_local_history_doorstep/assets/stephenson_rocket.jpg' },
    lh_l06: { cardImage: '/units/ks1_local_history_doorstep/assets/blue_plaque_uk.jpg' },
  },

  ks1_castles_and_monarchs: {
    cm_l01: { cardImage: '/units/ks1_castles_and_monarchs/assets/white_tower_london.jpg' },
    cm_l02: { cardImage: '/units/ks1_castles_and_monarchs/assets/bodiam_castle.jpg' },
    cm_l03: { cardImage: '/units/ks1_castles_and_monarchs/assets/castle_great_hall.jpg' },
    cm_l04: { cardImage: '/units/ks1_castles_and_monarchs/assets/elizabeth_i_armada.jpg', cardPosition: 'center 20%' },
    cm_l05: { cardImage: '/units/ks1_castles_and_monarchs/assets/elizabeth_ii_portrait.jpg', cardPosition: 'center 20%' },
    cm_l06: { cardImage: '/units/ks1_castles_and_monarchs/assets/windsor_castle.jpg' },
  },

  ks1_great_fire_of_london: {
    gf_l01: { cardImage: '/units/ks1_great_fire_of_london/assets/old_london_bridge_1600s.jpg' },
    gf_l02: { cardImage: '/units/ks1_great_fire_of_london/assets/bakery_oven_historical.jpg' },
    gf_l03: { cardImage: '/units/ks1_great_fire_of_london/assets/samuel_pepys_portrait_1666.jpg', cardPosition: 'center 20%' },
    gf_l04: { cardImage: '/units/ks1_great_fire_of_london/assets/leather_fire_bucket_historic.jpg' },
    gf_l05: { cardImage: '/units/ks1_great_fire_of_london/assets/hollar_map_london_gutted_1666.jpg' },
    gf_l06: { cardImage: '/units/ks1_great_fire_of_london/assets/monument_great_fire_london.jpg', cardPosition: 'center 35%' },
  },

  ks1_nurses_who_changed_history: {
    nh_l01: { cardImage: '/units/ks1_nurses_who_changed_history/assets/bevan_nhs_1948.jpg', cardPosition: 'center 25%' },
    nh_l02: { cardImage: '/units/ks1_nurses_who_changed_history/assets/florence_portrait.jpg', cardPosition: 'center 20%' },
    nh_l03: { cardImage: '/units/ks1_nurses_who_changed_history/assets/florence_litho_wellcome.jpg', cardPosition: 'center 20%' },
    nh_l04: { cardImage: '/units/ks1_nurses_who_changed_history/assets/mary_seacole_portrait.jpg', cardPosition: 'center 20%' },
    nh_l05: { cardImage: '/units/ks1_nurses_who_changed_history/assets/seacole_1857_cover.jpg' },
    nh_l06: { cardImage: '/units/ks1_nurses_who_changed_history/assets/mary_seacole_statue.jpg', cardPosition: 'center 25%' },
  },

  ks1_pioneers_flight_exploration: {
    pf_l01: { cardImage: '/units/ks1_pioneers_flight_exploration/assets/montgolfier_balloon_2.jpg' },
    pf_l02: { cardImage: '/units/ks1_pioneers_flight_exploration/assets/wright_glider_1902.jpg' },
    pf_l03: { cardImage: '/units/ks1_pioneers_flight_exploration/assets/wright_first_flight_1903.jpg' },
    pf_l04: { cardImage: '/units/ks1_pioneers_flight_exploration/assets/bessie_coleman_pilot.jpg', cardPosition: 'center 22%' },
    pf_l05: { cardImage: '/units/ks1_pioneers_flight_exploration/assets/amelia_earhart_portrait.jpg', cardPosition: 'center 22%' },
    pf_l06: { cardImage: '/units/ks1_pioneers_flight_exploration/assets/apollo11_aldrin_moon.jpg', cardPosition: 'center 30%' },
  },

  ks2_stone_to_iron_age: {
    lesson_1: {
      cardImage: '/units/ks2_stone_to_iron_age/assets/woolly_mammoth_reconstruction.jpg',
    },
    lesson_2: {
      cardImage: '/units/ks2_stone_to_iron_age/assets/skara_brae_stone_dresser_hero.jpg',
    },
    lesson_3: {
      cardImage: '/units/ks2_stone_to_iron_age/assets/stonehenge_sarsen_trilithons.jpg',
    },
    lesson_4: {
      cardImage: '/units/ks2_stone_to_iron_age/assets/mold_bronze_age_gold_cape.jpg',
    },
    lesson_5: {
      cardImage: '/units/ks2_stone_to_iron_age/assets/must_farm_stilt_village_dig.jpg',
    },
    lesson_6: {
      cardImage: '/units/ks2_stone_to_iron_age/assets/maiden_castle_earth_ramparts.jpg',
    },
  },

  ks2_ancient_egypt: {
    lesson_1: {
      cardImage: '/units/ks2_ancient_egypt/assets/nile_delta_satellite_space.jpg',
    },
    lesson_2: {
      cardImage: '/units/ks2_ancient_egypt/assets/great_sphinx_giza_khafre.jpg',
    },
    lesson_3: {
      cardImage: '/units/ks2_ancient_egypt/assets/karnak_carved_hieroglyphs.jpg',
      cardPosition: 'center 40%',
    },
    lesson_4: {
      cardImage: '/units/ks2_ancient_egypt/assets/hunefer_weighing_of_the_heart.jpg',
    },
    lesson_5: {
      cardImage: '/units/ks2_ancient_egypt/assets/abu_simbel_ramesses_temples.jpg',
    },
    lesson_6: {
      cardImage: '/units/ks2_ancient_egypt/assets/tutankhamun_painted_chariot_chest.jpg',
      cardPosition: 'center 45%',
    },
  },

  ks2_ancient_greece: {
    lesson_1: {
      cardImage: '/units/ks2_ancient_greece/assets/cape_sounion_poseidon_aegean.jpg',
    },
    lesson_2: {
      cardImage: '/units/ks2_ancient_greece/assets/pnyx_speakers_platform_athens.jpg',
      cardPosition: 'center 50%',
    },
    lesson_3: {
      cardImage: '/units/ks2_ancient_greece/assets/olympia_ancient_running_track.jpg',
      cardPosition: 'center 48%',
    },
    lesson_4: {
      cardImage: '/units/ks2_ancient_greece/assets/olympias_wooden_greek_trireme.jpg',
    },
    lesson_5: {
      cardImage: '/units/ks2_ancient_greece/assets/death_of_socrates_david_painting.jpg',
    },
    lesson_6: {
      cardImage: '/units/ks2_ancient_greece/assets/alexander_mosaic_bucephalus.jpg',
    },
  },

  ks2_early_islamic_baghdad: {
    lesson_1: {
      cardImage: '/images/upgraded/ks2-world/baghdad_l1_banner_samarra_malwiya_minaret.jpg',
    },
    lesson_2: {
      cardImage: '/images/upgraded/ks2-world/baghdad_l2_banner_mustansiriya_madrasah.jpg',
      cardPosition: 'center 35%',
    },
    lesson_3: {
      cardImage: '/units/ks2_early_islamic_baghdad/assets/al_zahrawi_surgical_tools_page.jpg',
      cardPosition: 'center 48%',
    },
    lesson_4: {
      cardImage: '/units/ks2_early_islamic_baghdad/assets/wasiti_camel_caravan_silk_road.jpg',
    },
    lesson_5: {
      cardImage: '/units/ks2_early_islamic_baghdad/assets/islamic_geometric_star_tilework.jpg',
    },
    lesson_6: {
      cardImage: '/units/ks2_early_islamic_baghdad/assets/hulagu_mongol_siege_baghdad_1258.jpg',
    },
  },

  ks2_maya_civilisation: {
    lesson_1: {
      cardImage: '/units/ks2_maya_civilisation/assets/tikal_pyramids_above_rainforest.jpg',
    },
    lesson_2: {
      cardImage: '/units/ks2_maya_civilisation/assets/tikal_temple_of_the_great_jaguar.jpg',
    },
    lesson_3: {
      cardImage: '/units/ks2_maya_civilisation/assets/el_caracol_observatory_chichen_itza.jpg',
    },
    lesson_4: {
      cardImage: '/units/ks2_maya_civilisation/assets/copan_ballcourt_macaw_marker.jpg',
    },
    lesson_5: {
      cardImage: '/units/ks2_maya_civilisation/assets/kukulkan_feathered_serpent_head.jpg',
    },
    lesson_6: {
      cardImage: '/units/ks2_maya_civilisation/assets/tulum_cliffside_coastal_maya_temple.jpg',
    },
  },

  ks2_crime_and_punishment: {
    lesson_1: {
      cardImage: '/units/ks2_crime_and_punishment/assets/roman_forum_basilica_law_court.jpg',
    },
    lesson_2: {
      cardImage: '/units/ks2_crime_and_punishment/assets/west_stow_anglo_saxon_village.jpg',
    },
    lesson_3: {
      cardImage: '/units/ks2_crime_and_punishment/assets/durham_cathedral_sanctuary_knocker.jpg',
    },
    lesson_4: {
      cardImage: '/units/ks2_crime_and_punishment/assets/banner_l4_tower_of_london_thames.jpg',
    },
    lesson_5: {
      cardImage: '/units/ks2_crime_and_punishment/assets/eighteenth_century_mail_stagecoach.jpg',
    },
    lesson_6: {
      cardImage: '/units/ks2_crime_and_punishment/assets/banner_l6_new_scotland_yard_victorian.jpg',
    },
  },

  ks2_kingdom_of_benin: {
    lesson_1: {
      cardImage: "/units/ks2_kingdom_of_benin/assets/banner_l1_rainforest_nigeria_canopy.jpg",
    },
    lesson_2: {
      cardImage: "/units/ks2_kingdom_of_benin/assets/banner_l2_dapper_benin_city_panorama.jpg",
    },
    lesson_3: {
      cardImage: "/units/ks2_kingdom_of_benin/assets/beeswax_honeycomb_lost_wax.jpg",
    },
    lesson_4: {
      cardImage: "/units/ks2_kingdom_of_benin/assets/banner_l4_benin_leopard_pair_display.jpg",
    },
    lesson_5: {
      cardImage: "/units/ks2_kingdom_of_benin/assets/banner_l5_portuguese_caravel_ships_maritime.jpg",
    },
    lesson_6: {
      cardImage: "/units/ks2_kingdom_of_benin/assets/british_punitive_expedition_1897_troops.jpg",
    },
  },

  ks2_victorian_britain: {
    lesson_1: {
      cardImage: "/units/ks2_victorian_britain/assets/queen_victoria_coronation_1838_hayter.jpg",
    },
    lesson_2: {
      cardImage: "/units/ks2_victorian_britain/assets/industrial_mill_chimneys_lancashire.jpg",
    },
    lesson_3: {
      cardImage: "/units/ks2_victorian_britain/assets/southwell_workhouse_brick_wings.jpg",
    },
    lesson_4: {
      cardImage: "/units/ks2_victorian_britain/assets/london_board_school_building_1870s.jpg",
    },
    lesson_5: {
      cardImage: "/units/ks2_victorian_britain/assets/opening_great_exhibition_1851_selous.jpg",
    },
    lesson_6: {
      cardImage: "/units/ks2_victorian_britain/assets/birmingham_back_to_backs_courtyard.jpg",
    },
  },

  ks2_local_history_detective: {
    lesson_1: {
      cardImage: "/units/ks2_local_history_detective/assets/banner_l1_ordnance_survey_landscape.jpg",
    },
    lesson_2: {
      cardImage: "/units/ks2_local_history_detective/assets/l2_p1_tudor_timber_jetty_house.jpg",
    },
    lesson_3: {
      cardImage: "/units/ks2_local_history_detective/assets/banner_l3_parish_church_schoolhouse.jpg",
    },
    lesson_4: {
      cardImage: "/units/ks2_local_history_detective/assets/l4_p1_historic_market_cross_hall.jpg",
    },
    lesson_5: {
      cardImage: "/units/ks2_local_history_detective/assets/l5_p1_poppy_wreaths_cenotaph_remembrance.jpg",
    },
    lesson_6: {
      cardImage: "/units/ks2_local_history_detective/assets/l6_p1_british_pre_decimal_coins_shilling.jpg",
    },
  },

  // =========================================================================
  // KS3 Secondary Units — Iconic Focal Overrides Where Needed
  // =========================================================================
  water_and_sanitation: {
    lesson_1: {
      cardImage: "/images/ks3_was/was_l1_card_roman_aqueduct_segovia.jpg",
    },
    lesson_2: {
      cardImage: "/images/upgraded/ks3-early/was_l2_banner_medieval_plague_victims.jpg",
      cardPosition: "center 45%",
    },
    lesson_3: {
      cardImage: "/images/ks3_was/was_l3_card_great_plague_street_1665.jpg",
    },
    lesson_4: {
      cardImage: "/images/ks3_was/was_l4_card_crossness_pumping_station.jpg",
    },
    lesson_5: {
      cardImage: "/images/ks3_was/was_l5_card_board_of_health_cholera_1832.jpg",
    },
    lesson_6: {
      cardImage: "/images/upgraded/ks3-early/was_l6_banner_thames_embankment_1869.jpg",
      cardPosition: "center 48%",
    },
  },

  medieval_england: {
    lesson_1: {
      cardImage: "/images/ks3_med7/med7_l1_card_bayeux_norman_fleet_scene38.jpg",
    },
    lesson_2: {
      cardImage: "/images/ks3_med7/med7_l2_card_cliffords_tower_york_motte.jpg",
    },
    lesson_3: {
      cardImage: "/images/ks3_med7/med7_l3_card_canterbury_cathedral_towers.jpg",
    },
    lesson_4: {
      cardImage: "/images/ks3_med7/med7_l4_card_runnymede_magna_carta_monument.jpg",
    },
    lesson_5: {
      cardImage: "/images/ks3_med7/med7_l5_b1_tournai_black_death_coffins_1349.jpg",
      cardPosition: "center 38%",
    },
  },

  monarchy_religion_power: {
    lesson_1: {
      cardImage: "/images/ks3_mrp/mrp_l1_card_field_of_cloth_of_gold_1520.jpg",
    },
    lesson_2: {
      cardImage: "/images/eee/kt1/banner_l2_coronation_procession_1559.jpg",
      cardPosition: "center 68%",
    },
    lesson_3: {
      cardImage: "/images/ks3_mrp/mrp_l3_card_armada_gravelines_broadsides_1588.jpg",
    },
    lesson_4: {
      cardImage: "/images/ks3_mrp/mrp_l4_card_cromwell_at_dunbar_gow.jpg",
    },
    lesson_5: {
      cardImage: "/images/ks3_mrp/mrp_l5_card_charles_i_house_of_commons_copley.jpg",
    },
  },

  great_war: {
    lesson_1: {
      cardImage: "/images/great_war/gw1_l1_b1_bismarck_napoleon_iii_sedan_1870.jpg",
    },
    lesson_2: {
      cardImage: "/units/great_war/assets/sms_panther_agadir_1911.jpg",
    },
    lesson_3: {
      cardImage: "/images/hms_dreadnought_1906.jpg",
    },
    lesson_4: {
      cardImage: "/images/upgraded/ks3-empire-gw/gw1_l4_banner_congress_of_berlin_1878_werner.jpg",
      cardPosition: "center 45%",
    },
    lesson_5: {
      cardImage: "/images/upgraded/ks3-empire-gw/gw1_l5_banner_sarajevo_arrest_28_june_1914.jpg",
      cardPosition: "center 30%",
    },
    lesson_6: {
      cardImage: "/images/great_war/gw1_l6_b4_chain_of_friendship_1914.jpg",
    },
  },

  great_war_part2: {
    lesson_1_enlistment: {
      cardImage: "/images/upgraded/ks3-empire-gw/gw2_l1_banner_lincolnshire_recruits_1914_q53285.jpg",
      cardPosition: "center 45%",
    },
    lesson_2_trenches_haig: {
      cardImage: "/images/upgraded/ks3-empire-gw/gw2_l2_banner_somme_advance_ginchy_1916_q1302.jpg",
      cardPosition: "center 52%",
    },
    lesson_3_empire_troops: {
      cardImage: "/images/great_war_part2/gw2_l3_b1_indian_mg_crew_flanders_1914.jpg",
    },
    lesson_4_home_front_dora: {
      cardImage: "/images/great_war_part2/gw2_l4_b3_forbes_the_munition_girls_1918.jpg",
    },
    lesson_5_versailles: {
      cardImage: "/images/great_war_part2/gw2_l5_b0_compiegne_armistice_carriage_1918.jpg",
    },
  },

  interwar_ww2: {
    l1_collapse_of_democracy: {
      cardImage: "/images/interwar_ww2/l01_banner_march_on_rome_1922.jpg",
      cardPosition: "center 35%",
    },
    l2_appeasement_road_to_war: {
      cardImage: "/images/interwar_ww2/l02_banner_anschluss_vienna_1938.jpg",
      cardPosition: "center 35%",
    },
    l3_1940_survival_and_blitz: {
      cardImage: "/images/interwar_ww2/l03_b3_spitfire_raf.jpg",
      cardPosition: "center 40%",
    },
    l4_global_turning_points: {
      cardImage: "/images/interwar_ww2/l04_b4_dday_normandy_1944.jpg",
      cardPosition: "center 40%",
    },
    l5_empire_commonwealth_victory: {
      cardImage: "/images/interwar_ww2/l05_banner_indian_army_burma_1944.jpg",
      cardPosition: "center 35%",
    },
    l6_pacific_atomic_aftermath: {
      cardImage: "/images/interwar_ww2/l06_b5_yalta_big_three_1945.jpg",
      cardPosition: "center 30%",
    },
  },

  medieval_world_connected: {
    l1_baghdad_cairo_cordoba: {
      cardImage: "/images/medieval_world_connected/l01_b1_hariri_baghdad_library.jpg",
      cardPosition: "center 35%",
    },
    l2_silk_roads_indian_ocean: {
      cardImage: "/images/medieval_world_connected/l02_b3_hulagu_baghdad_1258.jpg",
      cardPosition: "center 35%",
    },
    l3_first_crusade_1095_1099: {
      cardImage: "/images/medieval_world_connected/l03_b4_crusaders_embarking.jpg",
      cardPosition: "center 40%",
    },
    l4_crusader_states_coexistence: {
      cardImage: "/images/medieval_world_connected/l04_b1_melisende_psalter_bl.jpg",
      cardPosition: "center 40%",
    },
    l5_mansa_musa_mali_timbuktu: {
      cardImage: "/images/medieval_world_connected/l05_b4_djinguereber_mosque.jpg",
      cardPosition: "center 40%",
    },
    l6_connected_worlds_before_1500: {
      cardImage: "/images/medieval_world_connected/l06_b3_benin_oba_head_met.jpg",
      cardPosition: "center 30%",
    },
  },

  age_of_revolutions: {
    l1_fall_of_old_regime: {
      cardImage: "/images/age_of_revolutions/l01_b1_awakening_third_estate_1789.jpg",
      cardPosition: "center 35%",
    },
    l2_liberty_equality_or_terror: {
      cardImage: "/images/age_of_revolutions/l02_b4_death_of_marat_1793.jpg",
      cardPosition: "center 35%",
    },
    l3_napoleon_bonaparte: {
      cardImage: "/images/age_of_revolutions/l03_b1_coronation_napoleon_david.jpg",
      cardPosition: "center 35%",
    },
    l4_revolution_abroad_reform_home: {
      cardImage: "/images/age_of_revolutions/l04_b1_delacroix_liberty_1830.jpg",
      cardPosition: "center 30%",
    },
    l5_petitions_to_deeds_not_words: {
      cardImage: "/images/age_of_revolutions/l05_banner_womens_sunday_1908.jpg",
      cardPosition: "center 35%",
    },
    l6_militancy_martyrdom_backlash: {
      cardImage: "/images/age_of_revolutions/l06_b3_cat_and_mouse_poster_1914.jpg",
      cardPosition: "center 35%",
    },
    l7_war_1918_and_equal_vote: {
      cardImage: "/images/age_of_revolutions/l07_b1_canary_girls_1917.jpg",
      cardPosition: "center 35%",
    },
  },

  pre_1066_britain: {
    l1_iron_age_roman_voices: {
      cardImage: "/images/pre_1066_britain/pre1066_l1_maiden_castle.jpg",
      cardPosition: "center 48%",
    },
    l2_kingdoms_faith_global_links: {
      cardImage: "/images/pre_1066_britain/pre1066_l2_sutton_hoo_mounds.jpg",
      cardPosition: "center 45%",
    },
    l3_alfred_aethelflaed_england: {
      cardImage: "/images/pre_1066_britain/pre1066_l3_wareham_burh.jpg",
      cardPosition: "center 45%",
    },
    l4_vikings_cnut_dark_ages_myth: {
      cardImage: "/images/pre_1066_britain/pre1066_l4_tynwald_hill.jpg",
      cardPosition: "center 45%",
    },
    l5_emma_godwin_prize_1066: {
      cardImage: "/images/pre_1066_britain/pre1066_l5_earls_barton_tower.jpg",
      cardPosition: "center 35%",
    },
  },

  medieval_lives_and_wars: {
    l1_parish_faith_calendars: {
      cardImage: "/images/medieval_lives_and_wars/mlw_l1_banner.jpg",
      cardPosition: "center 45%",
    },
    l2_medieval_women_agency: {
      cardImage: "/images/medieval_lives_and_wars/mlw_l2_banner.jpg",
      cardPosition: "center 42%",
    },
    l3_four_nations_wales_scotland: {
      cardImage: "/images/medieval_lives_and_wars/mlw_l3_banner.jpg",
      cardPosition: "center 35%",
    },
    l4_hundred_years_war_joan: {
      cardImage: "/images/medieval_lives_and_wars/mlw_l4_banner.jpg",
      cardPosition: "center 35%",
    },
    l5_wars_of_roses_bosworth: {
      cardImage: "/images/medieval_lives_and_wars/mlw_l5_banner.jpg",
      cardPosition: "center 55%",
    },
  },

  ks3_migration_britain: {
    l1_roman_anglo_saxon_viking: {
      cardImage: "/images/upgraded/ks2-ancient/romans_l4_blk1_vindolanda_ruins.jpg",
      cardPosition: "center 40%",
    },
    l2_normans_jewish_flemish: {
      cardImage: "/images/migrants_britain/l01_b4_white_tower_thames.jpg",
      cardPosition: "center 35%",
    },
    l3_black_tudors_huguenots: {
      cardImage: "/images/migrants_britain/ki_john_blanke_tournament_roll.jpg",
      cardPosition: "center 25%",
    },
    l4_georgian_empire_ayahs_lascars: {
      cardImage: "/images/migrants_britain/ki_olaudah_equiano_1789.jpg",
      cardPosition: "center 20%",
    },
    l5_irish_east_end_jewish: {
      cardImage: "/images/aqa_migration_empires/l12_b1_famine_skibbereen_1847.jpg",
      cardPosition: "center 35%",
    },
    l6_island_of_migrants_debate: {
      cardImage: "/images/migrants_britain/l12_src_d_brick_lane_synagogue_mosque.jpg",
      cardPosition: "center 30%",
    },
  },

  early_modern_empires: {
    l1_ottoman_empire_suleiman: {
      cardImage: "/images/early_modern_empires/eme_l1_constantinople_1453.jpg",
      cardPosition: "center 35%",
    },
    l2_mughal_india_akbar_nur_jahan: {
      cardImage: "/images/early_modern_empires/eme_l2_taj_mahal_agra.jpg",
      cardPosition: "center 40%",
    },
    l3_ming_qing_china_silver: {
      cardImage: "/images/early_modern_empires/eme_l3_forbidden_city_hall.jpg",
      cardPosition: "center 42%",
    },
    l4_renaissance_print_science: {
      cardImage: "/images/early_modern_empires/eme_l4_gutenberg_bible.jpg",
      cardPosition: "center 35%",
    },
    l5_aztec_inca_spanish_conquest: {
      cardImage: "/images/early_modern_empires/eme_l5_sacsayhuaman_cusco.jpg",
      cardPosition: "center 45%",
    },
    l6_early_modern_global_comparison: {
      cardImage: "/images/early_modern_empires/eme_l6_manila_galleon_goods.jpg",
      cardPosition: "center 40%",
    },
  },

  russia_china_revolutions: {
    l1_tsarist_collapse_1917: {
      cardImage: "/images/russia_china_revolutions/rcr_l1_petrograd_feb_1917.jpg",
      cardPosition: "center 38%",
    },
    l2_civil_war_stalin_terror: {
      cardImage: "/images/russia_china_revolutions/rcr_l2_dnieproges_dam.jpg",
      cardPosition: "center 42%",
    },
    l3_qing_fall_mao_1949: {
      cardImage: "/images/russia_china_revolutions/rcr_l3_banner_nanjing_1949.jpg",
      cardPosition: "center 40%",
    },
    l4_red_china_great_leap: {
      cardImage: "/images/russia_china_revolutions/rcr_l4_banner_anshan_steel_1953.jpg",
      cardPosition: "center 40%",
    },
    l5_cultural_revolution_youth: {
      cardImage: "/images/russia_china_revolutions/rcr_l5_red_guards_mao_1966.jpg",
      cardPosition: "center 35%",
    },
    l6_comparing_revolutions_1900_1976: {
      cardImage: "/images/russia_china_revolutions/rcr_l6_banner_mayday_parade.jpg",
      cardPosition: "center 40%",
    },
  },

  stuarts_civil_war: {
    l1_james_vi_gunpowder_plot: {
      cardImage: "/images/stuarts_civil_war/scw_gunpowder_conspirators_1605.jpg",
      cardPosition: "center 25%",
    },
    l2_wars_of_three_kingdoms: {
      cardImage: "/images/stuarts_civil_war/scw_national_covenant_1638.jpg",
      cardPosition: "center 35%",
    },
    l3_world_turned_upside_down: {
      cardImage: "/images/stuarts_civil_war/scw_naseby_battle_map_1792.jpg",
      cardPosition: "center 35%",
    },
    l4_witchcraft_craze_1645_1647: {
      cardImage: "/images/ks3_mrp/mrp_l5_b2_king_james_i_decritz_npg.jpg",
      cardPosition: "center 20%",
    },
    l5_cromwell_ireland_and_republic: {
      cardImage: "/images/ks3_mrp/mrp_l5_b3_execution_charles_i_whitehall_1649.jpg",
      cardPosition: "center 35%",
    },
    l6_restoration_plague_fire_1689: {
      cardImage: "/images/stuarts_civil_war/scw_great_fire_london_1666.jpg",
      cardPosition: "center 45%",
    },
  },

  ks3_local_history_detective: {
    l1_milton_keynes_map_regression: {
      cardImage: "/images/ks3_local_history_detective/lhd_l1_bradwell_abbey.jpg",
      cardPosition: "center 42%",
    },
    l2_dundee_adopt_a_house: {
      cardImage: "/images/ks3_local_history_detective/lhd_l2_dundee_lochee.jpg",
      cardPosition: "center 45%",
    },
    l3_belfast_total_war: {
      cardImage: "/images/ks3_local_history_detective/lhd_l3_belfast_cavehill.jpg",
      cardPosition: "center 42%",
    },
    l4_cardiff_butetown_oral_history: {
      cardImage: "/images/ks3_local_history_detective/lhd_l4_cardiff_pierhead_docks.jpg",
      cardPosition: "center 35%",
    },
    l5_bristol_edinburgh_public_memory: {
      cardImage: "/images/ks3_local_history_detective/lhd_l5_colston_plinth_empty.jpg",
      cardPosition: "center 42%",
    },
  },

  first_british_empire: {
    lesson_1: {
      cardImage: "/images/ks3_fbe/fbe_l1_card_clive_mir_jafar_plassey_hayman.jpg",
    },
    lesson_2: {
      cardImage: "/images/ks3_fbe/fbe_l2_card_turner_slave_ship_1840.jpg",
    },
    lesson_3: {
      cardImage: "/images/upgraded/ks3-early/fbe_l3_banner_roaring_river_jamaica_1778.jpg",
      cardPosition: "center 55%",
    },
    lesson_4: {
      cardImage: "/images/upgraded/ks3-early/fbe_l4_banner_revere_boston_landing_1768.jpg",
      cardPosition: "center 45%",
    },
    lesson_5: {
      cardImage: "/images/ks3_fbe/fbe_l5_card_treaty_of_paris_commissioners_west_1783.jpg",
    },
    lesson_6: {
      cardImage: "/images/ks3_fbe/fbe_l6_card_saint_domingue_1802.jpg",
    },
    lesson_7: {
      cardImage: "/images/ks3_fbe/fbe_l7_banner_antislavery_convention_haydon.jpg",
      cardPosition: "center 35%",
    },
  },

  industrialisation_and_empire: {
    lesson_1: {
      cardImage: "/images/upgraded/ks3-empire-gw/ind_l1_banner_iron_bridge_coalbrookdale.jpg",
      cardPosition: "center 55%",
    },
    lesson_2: {
      cardImage: "/images/ks3_ind/ind_l2_card_dinner_hour_wigan_1874.jpg",
    },
    lesson_3: {
      cardImage: "/images/ks3_ind/ind_l3_card_abbey_mills_pumping_station.jpg",
    },
    lesson_4: {
      cardImage: "/images/upgraded/ks3-empire-gw/ind_l4_banner_peterloo_st_peters_field_1819.jpg",
    },
    lesson_5: {
      cardImage: "/images/upgraded/ks3-empire-gw/ind_l5_banner_reformed_house_of_commons_1833.jpg",
    },
  },

  australia: {
    lesson_1: {
      cardImage: "/images/ks3_aus/aus_l1_card_endeavour_bark_new_holland.jpg",
    },
    lesson_2: {
      cardImage: "/images/ks3_aus/aus_l2_card_founding_australia_sydney_cove_1788.jpg",
    },
    lesson_3: {
      cardImage: "/images/ks3_aus/aus_l3_card_taking_bennelong_colbee_1789.jpg",
    },
    lesson_4: {
      cardImage: "/images/ks3_aus/aus_l4_card_ouse_river_tasmania_glover_1838.jpg",
    },
    lesson_5: {
      cardImage: "/images/ks3_aus/aus_l5_card_forest_creek_diggings_gill_1852.jpg",
    },
  },

  second_british_empire: {
    lesson_1: {
      cardImage: "/images/ks3_sbe/sbe_l1_card_hms_victory_portsmouth.jpg",
    },
    lesson_2: {
      cardImage: "/images/east_india_house.jpg",
    },
    lesson_3: {
      cardImage: "/images/ks3_sbe/sbe_l3_card_cashmere_gate_delhi_1858.jpg",
    },
    lesson_4: {
      cardImage: "/images/ks3_sbe/sbe_l4_card_battle_of_isandlwana_fripp.jpg",
    },
    lesson_5: {
      cardImage: "/images/upgraded/ks3-empire-gw/sbe_l5_banner_suez_canal_opening_1869.jpg",
      cardPosition: "center 55%",
    },
    lesson_6: {
      cardImage: "/images/aqa_migration_empires/l13_b3_suez_crisis_cairo_nasser_1956.jpg",
      cardPosition: "center 25%",
    },
  },

  the_shoah: {
    lesson_1: {
      cardImage: "/images/upgraded/ks3-modern/shoah_l1_block1_tarbut_school_poland_1933.jpg",
    },
    lesson_2: {
      cardImage: "/images/the_shoah/shoah_l2_b0_sa_boycott_shop_window_1933.jpg",
    },
    lesson_3: {
      cardImage: "/images/the_shoah/shoah_l3_b3_krochmalna_street_warsaw_ghetto.jpg",
    },
    lesson_4: {
      cardImage: "/images/upgraded/ks3-modern/shoah_l4_banner_barbarossa_eastern_front_1941.jpg",
      cardPosition: "center 45%",
    },
    lesson_5: {
      cardImage: "/images/the_shoah/shoah_l5_b3_warsaw_ghetto_uprising_burning_1943.jpg",
    },
    lesson_6: {
      cardImage: "/images/the_shoah/shoah_l6_b4_auschwitz_birkenau_aerial_1944_nara.jpg",
    },
    lesson_7: {
      cardImage: "/images/upgraded/ks3-modern/shoah_l7_banner_nuremberg_courtroom_600.jpg",
      cardPosition: "center 45%",
    },
  },

  cold_war: {
    lesson_1: {
      cardImage: "/images/gcse_cold_war/tehran_conference_1943.jpg",
    },
    lesson_2: {
      cardImage: "/images/gcse_cold_war/kt1/cw_l1_banner_cecilienhof_potsdam.jpg",
    },
    lesson_3: {
      cardImage: "/images/ks3_cold_war/cw_l3_b4_eisenhower_shape_nato_nara.jpg",
    },
    lesson_4: {
      cardImage: "/images/gcse_cold_war/kt2/cw_l6_banner_us_navy_quarantine_1962.jpg",
    },
    lesson_5: {
      cardImage: "/images/usa/kt3/usa_l11_b3_ranch_hand_c123_agent_orange_run.jpg",
    },
    lesson_6: {
      cardImage: "/images/gcse_cold_war/kt3/cw_l12_banner_brandenburg_gate_wall_1989.jpg",
    },
    lesson_7: {
      cardImage: "/images/gcse_cold_war/kt3/cw_l9_b2_apollo_soyuz_docked_1975.jpg",
    },
  },

  post_war_britain: {
    lesson_1: {
      cardImage: "/images/post_war_britain/canary_girls_chilwell_1917.jpg",
    },
    lesson_2: {
      cardImage: "/images/bevan_first_day_nhs_1948.jpg",
    },
    lesson_3: {
      cardImage: "/images/empire_windrush_1948.jpg",
    },
    lesson_4: {
      cardImage: "/images/bristol_bus_boycott_mural.jpg",
    },
    lesson_5: {
      cardImage: "/images/post_war_britain/aldermaston_cnd_demo.jpg",
    },
    lesson_6: {
      cardImage: "/images/aqa_power_people/l15_b3_jayaben_desai_grunwick.jpg",
    },
  },

  us_civil_rights: {
    l1_jim_crow_brown_till: {
      cardImage: "/images/usa/kt1/usa_l01_b1_colored_water_cooler_oklahoma_1939.jpg",
    },
    l2_montgomery_little_rock: {
      cardImage: "/units/usa/assets/sources/rosa-parks-bus-1956.jpg",
    },
    l3_sit_ins_freedom_rides: {
      cardImage: "/images/usa/kt2/usa_l2_1_s0_durham_woolworth_sitin_1960.jpg",
    },
    l4_birmingham_march_washington: {
      cardImage: "/images/usa/kt2/usa_1963_civil_rights_march_police_line_loc.jpg",
    },
    l5_selma_voting_rights: {
      cardImage: "/images/usa/kt2/usa_l2_2_s3_bloody_sunday_troopers_doj_1965.jpg",
    },
    l6_malcolm_x_black_power: {
      cardImage: "/images/usa/kt2/usa_l2_4_b1_chicago_west_side_housing_nara.jpg",
    },
    l7_global_protest_bristol_mexico: {
      cardImage: "/images/post_war_britain/pwb_l4_b1_bristol_omnibus_bus_1257.jpg",
    },
  },

  // =========================================================================
  // GCSE: Medicine, USA, Weimar & Nazi Germany, Cold War, Middle East
  // =========================================================================
  edexcel_medicine: {
    lesson_1_1: {
      cardImage: "/images/med_banner_kt1_1_supernatural_belief.jpg",
      cardPosition: "center 32%",
    },
    lesson_1_2: {
      cardImage: "/images/edexcel_medicine/kt12/med_l1_2_banner_galen_illuminated_wellcome.jpg",
      cardPosition: "center 28%",
    },
    lesson_1_3: {
      cardImage: "/images/med_banner_kt1_3_bloodletting.jpg",
      cardPosition: "center 25%",
    },
    lesson_1_4: {
      cardImage: "/images/upgraded/gcse-med-eee/med_l1_4_hotel_dieu_paris_nuns.jpg",
    },
    lesson_1_5: {
      cardImage: "/images/upgraded/gcse-med-eee/med_banner_kt1_5_florence_plague_1348.jpg",
      cardPosition: "center 45%",
    },
    lesson_2_1: {
      cardImage: "/images/renaissance_printing_house_stradanus.jpg",
    },
    lesson_2_2: {
      cardImage: "/images/med_banner_kt2_2_apothecary_hall.jpg",
      cardPosition: "center 40%",
    },
    lesson_2_3: {
      cardImage: "/images/upgraded/gcse-med-eee/med_banner_kt2_3_vesalius_dissection.jpg",
      cardPosition: "center 35%",
    },
    lesson_2_4: {
      cardImage: "/images/harvey_demonstrating_heart.jpg",
    },
    lesson_2_5: {
      cardImage: "/images/edexcel_medicine/kt12/med_l2_5_banner_plague_street_1665_wellcome_v0010608.jpg",
      cardPosition: "center 52%",
    },
    lesson_3_1: {
      cardImage: "/images/pasteur_actual_flask.jpg",
    },
    lesson_3_2: {
      cardImage: "/images/jenner_vaccinating_phipps.jpg",
    },
    lesson_3_3: {
      cardImage: "/images/edexcel_medicine/kt3/med_kt3_l3_b1_scutari_ward_simpson.jpg",
    },
    lesson_3_4: {
      cardImage: "/images/lister_carbolic_spray_apparatus.jpg",
    },
    lesson_3_5: {
      cardImage: "/images/edexcel_medicine/kt3/med_kt3_l5_b3_bazalgette_old_ford_sewers.jpg",
    },
    lesson_4_1: {
      cardImage: "/images/edexcel_medicine/kt4/med_kt4_1_banner_dna_sequencing_nci.jpg",
      cardPosition: "center 30%",
    },
    lesson_4_2: {
      cardImage: "/images/med_banner_kt4_2_ct_diagnostic_suite.jpg",
      cardPosition: "center 45%",
    },
    lesson_4_3: {
      cardImage: "/images/bevan_first_day_nhs_1948.jpg",
    },
    lesson_4_4: {
      cardImage: "/images/med_banner_kt4_4_penicillin_mass_prod.jpg",
      cardPosition: "center 35%",
    },
    lesson_4_5: {
      cardImage: "/images/edexcel_medicine/kt4/med_kt4_5_cameo_sir_richard_doll_nlm.jpg",
    },
    lesson_5_1: {
      cardImage: "/images/med_stage_trench_stretcher_bottleneck.jpg",
    },
    lesson_5_2: {
      cardImage: "/images/divisional_baths_delousing.jpg",
    },
    lesson_5_3: {
      cardImage: "/images/edexcel_medicine/kt5/med_kt5_l53_b4_55th_div_gas_casualties_q11586.jpg",
    },
    lesson_5_4: {
      cardImage: "/images/source_b_ambulance_somme_1916.jpg",
    },
    lesson_5_5: {
      cardImage: "/images/thomas_splint_authentic.jpg",
    },
    lesson_5_6: {
      cardImage: "/images/med_stage_cushing_neurosurgery.jpg",
    },
  },

  usa: {
    lesson_1_1: {
      cardImage: "/images/usa/kt1/usa_l01_b1_colored_water_cooler_oklahoma_1939.jpg",
    },
    lesson_1_2: {
      cardImage: "/images/usa/kt1/usa_l02_101st_airborne_little_rock_1957.jpg",
    },
    lesson_1_3: {
      cardImage: "/images/upgraded/gcse-p3/usa_l03_b2_montgomery_bus_2857_exterior.jpg",
      cardPosition: "center 45%",
    },
    lesson_1_4: {
      cardImage: "/images/usa/kt1/usa_l04_b4_eisenhower_signing_1957_civil_rights_act.jpg",
    },
    lesson_2_1: {
      cardImage: "/images/usa/kt2/usa_l2_1_s0_durham_woolworth_sitin_1960.jpg",
      cardPosition: "center 25%",
    },
    lesson_2_2: {
      cardImage: "/images/usa/kt2/usa_l2_2_cameo_lbj_mlk_capitol_1965.jpg",
    },
    lesson_2_3: {
      cardImage: "/images/usa/kt2/usa_l2_3_cameo_bobby_seale_panthers.jpg",
    },
    lesson_2_4: {
      cardImage: "/images/upgraded/gcse-p3/usa_l08_banner_washington_riots_troops_apr1968.jpg",
      cardPosition: "center 38%",
    },
    lesson_3_1: {
      cardImage: "/images/upgraded/gcse-p3/usa_l09_banner_ngo_dinh_diem_us_congress_1957.jpg",
      cardPosition: "center 40%",
    },
    lesson_3_2: {
      cardImage: "/images/upgraded/gcse-p3/usa_l10_banner_uss_maddox_herrick_aug1964.jpg",
      cardPosition: "center 28%",
    },
    lesson_3_3: {
      cardImage: "/images/upgraded/gcse-p3/usa_l11_banner_uh1d_helicopters_air_assault_1966.jpg",
      cardPosition: "center 50%",
    },
    lesson_3_4: {
      cardImage: "/images/upgraded/gcse-p3/usa_l12_banner_nixon_cambodia_incursion_map_1970.jpg",
      cardPosition: "center 35%",
    },
    lesson_4_1: {
      cardImage: "/images/upgraded/gcse-p3/usa_l13_banner_antiwar_protest_washington_loc.jpg",
      cardPosition: "center 40%",
    },
    lesson_4_2: {
      cardImage: "/images/upgraded/gcse-p3/usa_l14_banner_nixon_rally_silent_majority_1972.jpg",
      cardPosition: "center 35%",
    },
    lesson_4_3: {
      cardImage: "/images/upgraded/gcse-p3/usa_l15_banner_frequent_wind_uh1_overboard_1975.jpg",
      cardPosition: "center 45%",
    },
    lesson_4_4: {
      cardImage: "/images/upgraded/gcse-p3/usa_l16_banner_1st_cavalry_patrol_vietnam_1966.jpg",
      cardPosition: "center 42%",
    },
  },

  weimar_nazi_germany: {
    lesson_1_1: {
      cardImage: "/images/weimar_assembly_1919.jpg",
    },
    lesson_1_2: {
      cardImage: "/images/upgraded/gcse-p3/weimar_l02_b4_hyperinflation_berlin_bread_1923.jpg",
    },
    lesson_1_3: {
      cardImage: "/images/weimar_nazi_germany/kt1/wng_l03_b3_stresemann_geneva_league_1926.jpg",
    },
    lesson_1_4: {
      cardImage: "/images/weimar_nazi_germany/kt1/wng_l04_b2_bauhaus_dessau_gropius.jpg",
    },
    lesson_2_1: {
      cardImage: "/images/upgraded/gcse-p3/weimar_l05_banner_munich_1919_uprising.jpg",
      cardPosition: "center 50%",
    },
    lesson_2_2: {
      cardImage: "/images/upgraded/gcse-p3/weimar_l06_banner_munich_nsdap_march_nov1923.jpg",
      cardPosition: "center 48%",
    },
    lesson_2_3: {
      cardImage: "/images/upgraded/gcse-p3/weimar_l07_banner_potsdam_hitler_rally_1932.jpg",
      cardPosition: "center 25%",
    },
    lesson_2_4: {
      cardImage: "/images/upgraded/gcse-p3/weimar_l08_banner_papen_schleicher_cabinet_1932.jpg",
      cardPosition: "center 30%",
    },
    lesson_3_1: {
      cardImage: "/images/weimar_nazi_germany/kt3/wng_l9_iconic_potsdam_hitler_hindenburg_1933.jpg",
    },
    lesson_3_2: {
      cardImage: "/images/weimar_nazi_germany/kt3/wng_l10_b1_gestapo_hq_berlin_1933.jpg",
      cardPosition: "center 45%",
    },
    lesson_3_3: {
      cardImage: "/images/weimar_nazi_germany/kt3/wng_l11_banner_nuremberg_rally_1934.jpg",
      cardPosition: "center 45%",
    },
    lesson_3_4: {
      cardImage: "/images/upgraded/gcse-p3/weimar_l12_banner_august_landmesser_1936.jpg",
      cardPosition: "center 48%",
    },
    lesson_4_1: {
      cardImage: "/images/upgraded/gcse-p3/weimar_l13_banner_ns_frauenschaft_assembly.jpg",
      cardPosition: "center 42%",
    },
    lesson_4_2: {
      cardImage: "/images/upgraded/gcse-p3/weimar_l14_banner_hitler_youth_nuremberg_1935.jpg",
      cardPosition: "center 32%",
    },
    lesson_4_3: {
      cardImage: "/images/upgraded/gcse-p3/weimar_l15_banner_kdf_ship_passengers_1934.jpg",
      cardPosition: "center 52%",
    },
    lesson_4_4: {
      cardImage: "/images/upgraded/gcse-p3/weimar_l16_banner_aachen_synagogue_kristallnacht_1938.jpg",
      cardPosition: "center 50%",
    },
  },

  maos_china: {
    lesson_1: {
      cardImage: "/images/maos_china/l01_b1_yanan_mao_1945.jpg",
    },
    lesson_2: {
      cardImage: "/images/maos_china/l02_b1_mao_zhu_de_beiping_1949.jpg",
    },
    lesson_3: {
      cardImage: "/images/maos_china/l03_b1_shanghai_pla_decree_1949.jpg",
    },
    lesson_4: {
      cardImage: "/images/maos_china/l04_banner_mao_speaking_1957.jpg",
    },
    lesson_5: {
      cardImage: "/images/maos_china/l05_banner_land_reform_law_1950.jpg",
    },
    lesson_6: {
      cardImage: "/images/maos_china/l06_b1_sino_soviet_mao_stalin.jpg",
    },
    lesson_7: {
      cardImage: "/images/maos_china/l07_banner_commune_canteen_1958.jpg",
    },
    lesson_8: {
      cardImage: "/images/maos_china/l08_b1_zhou_enlai_lanzhou_1959.jpg",
    },
    lesson_9: {
      cardImage: "/images/maos_china/l09_banner_mao_yangtze_swim_1966.jpg",
    },
    lesson_10: {
      cardImage: "/images/maos_china/l10_b2_song_binbin_1966.jpg",
    },
    lesson_11: {
      cardImage: "/images/maos_china/l11_b1_liu_shaoqi_denunciation.jpg",
    },
    lesson_12: {
      cardImage: "/images/maos_china/l12_b1_beijing_rev_committee_1967.jpg",
    },
    lesson_13: {
      cardImage: "/images/maos_china/l13_b1_sunshine_mao_poster.jpg",
    },
    lesson_14: {
      cardImage: "/images/maos_china/l14_b1_bound_feet_shoes.jpg",
    },
    lesson_15: {
      cardImage: "/images/maos_china/l15_banner_barefoot_doctor.jpg",
    },
    lesson_16: {
      cardImage: "/images/maos_china/l16_banner_red_detachment_ballet.jpg",
    },
  },

  russia_soviet_union: {
    lesson_1_1: {
      cardImage: "/images/russia_soviet_union/l01_b1_tsarist_ww1_front.jpg",
    },
    lesson_1_2: {
      cardImage: "/images/russia_soviet_union/l01_b2_womens_day_petrograd.jpg",
    },
    lesson_1_3: {
      cardImage: "/images/russia_soviet_union/l02_b1_provisional_govt_cabinet.jpg",
    },
    lesson_1_4: {
      cardImage: "/images/russia_soviet_union/l03_b1_lenin_finland_station.jpg",
    },
    lesson_2_1: {
      cardImage: "/images/russia_soviet_union/l05_b1_constituent_assembly_jan1918.jpg",
    },
    lesson_2_2: {
      cardImage: "/images/russia_soviet_union/cover_kt2_bolsheviks_1917_24.jpg",
    },
    lesson_2_3: {
      cardImage: "/images/russia_soviet_union/l07_b3_kronstadt_ice_attack.jpg",
    },
    lesson_2_4: {
      cardImage: "/images/russia_soviet_union/l08_b2_goelro_electrification.jpg",
    },
    lesson_3_1: {
      cardImage: "/images/russia_soviet_union/l09_b1_lenin_funeral_1924.jpg",
    },
    lesson_3_2: {
      cardImage: "/images/russia_soviet_union/l10_b1_kirov_funeral_1934.jpg",
    },
    lesson_3_3: {
      cardImage: "/images/russia_soviet_union/l11_b2_worker_kolkhoz_woman_1937.jpg",
    },
    lesson_3_4: {
      cardImage: "/images/russia_soviet_union/l12_b1_soviet_schoolroom_1930s.jpg",
    },
    lesson_4_1: {
      cardImage: "/images/russia_soviet_union/l13_b1_kolkhoz_tractors_1930s.jpg",
    },
    lesson_4_2: {
      cardImage: "/images/russia_soviet_union/l14_b2_dnieproges_hydro_dam.jpg",
    },
    lesson_4_3: {
      cardImage: "/images/russia_soviet_union/l15_b1_urban_barracks_magnitogorsk.jpg",
    },
    lesson_4_4: {
      cardImage: "/images/russia_soviet_union/l16_b1_soviet_women_factory_1930s.jpg",
    },
  },

  cme_new: {
    lesson_0: {
      cardImage: "/images/upgraded/gcse-cw-cme/cme_l0_cairo_conference_1921.jpg",
    },
    lesson_1: {
      cardImage: "/images/upgraded/gcse-cw-cme/cme_l1_british_soldiers_jerusalem_bus_1947.jpg",
      cardPosition: "center 35%",
    },
    lesson_2: {
      cardImage: "/images/cme_bengurion_declaration_1948.jpg",
    },
    lesson_3: {
      cardImage: "/images/cme_new/kt1/cme_l3_iconic_nasser_cairo_1956.jpg",
    },
    lesson_4: {
      cardImage: "/images/upgraded/gcse-cw-cme/cme_l4_national_water_carrier_pipeline_1964.jpg",
      cardPosition: "center 45%",
    },
    lesson_5: {
      cardImage: "/units/cme_new/assets/nasser_1958.jpg",
    },
    lesson_6: {
      cardImage: "/images/cme_new/kt2/cme_l6_banner_east_jerusalem_temple_mount.jpg",
      cardPosition: "center 45%",
    },
    lesson_7: {
      cardImage: "/images/cme_munich_1972_memorial_plaque.jpg",
    },
    lesson_8: {
      cardImage: "/images/upgraded/gcse-cw-cme/cme_l8_yom_kippur_suez_pontoon_bridge_1973.jpg",
      cardPosition: "center 50%",
    },
    lesson_9: {
      cardImage: "/units/cme_new/assets/camp_david_accords.png",
    },
    lesson_10: {
      cardImage: "/images/cme_new/kt3/cme_l10_iconic_el_buss_mother_1982.jpg",
    },
    lesson_11: {
      cardImage: "/images/cme_plate_jabalia_intifada_roadblock_1988.jpg",
    },
    lesson_12: {
      cardImage: "/images/cme_oslo_handshake_1993.jpg",
    },
  },

  gcse_cold_war: {
    lesson_1: {
      cardImage: '/images/cold_war/yalta_conference_1945.jpg',
    },
    lesson_2: {
      cardImage: '/images/gcse_cold_war/kt1/cw_l2_iconic_truman_churchill_fulton_1946.jpg',
    },
    lesson_3: {
      cardImage: '/images/upgraded/gcse-cw-cme/cw_l3_berlin_airlift_tempelhof_runway_1948.jpg',
      cardPosition: 'center 30%',
    },
    lesson_4: {
      cardImage: '/images/upgraded/gcse-cw-cme/cw_l4_budapest_kossuth_square_1956.jpg',
      cardPosition: 'center 35%',
    },
    lesson_5: {
      cardImage: '/images/upgraded/gcse-cw-cme/cw_l5_kennedy_khrushchev_vienna_1961.jpg',
    },
    lesson_6: {
      cardImage: '/images/upgraded/gcse-cw-cme/cw_l6_excomm_cabinet_room_oct_1962.jpg',
    },
    lesson_7: {
      cardImage: '/images/gcse_cold_war/kt2/cw_l7_srcd_prague_spring_rip_may_1968.jpg',
      cardPosition: 'center 40%',
    },
    lesson_8: {
      cardImage: '/images/upgraded/gcse-cw-cme/cw_l8_prague_warsaw_pact_invasion_aug_1968.jpg',
    },
    lesson_9: {
      cardImage: '/images/gcse_cold_war/nixon_brezhnev_salt1_1972.jpg',
    },
    lesson_10: {
      cardImage: '/images/upgraded/gcse-cw-cme/cw_l10_reagan_afghan_delegation_1983.jpg',
    },
    lesson_11: {
      cardImage: '/images/upgraded/gcse-cw-cme/cw_l11_reagan_gorbachev_reykjavik_1986.jpg',
    },
    lesson_12: {
      cardImage: '/images/upgraded/gcse-cw-cme/cw_l12_berlin_wall_mauerfall_nov_1989.jpg',
    },
  },
  // =========================================================================
  // Queue #09: ocr_persian_empire
  // =========================================================================
  ocr_persian_empire: {
    lesson_1_1: {
      banner: "/images/ocr_ancient/q09_persia_sardis_artemis_acropolis.jpg",
      bannerAlt: "Marble Ionic columns of the Sanctuary of Artemis rising beneath the steep acropolis citadel of Sardis in Lydia",
      cardImage: "/images/ocr_ancient/q09_persia_sardis_artemis_acropolis.jpg",
    },
    lesson_1_2: {
      banner: "/images/ocr_ancient/q09_persia_babylon_processional_lion.jpg",
      bannerAlt: "Glazed blue-and-gold brick striding lion of Ishtar from Nebuchadnezzar’s Processional Way in Babylon",
      cardImage: "/images/ocr_ancient/q09_persia_babylon_processional_lion.jpg",
    },
    lesson_1_3: {
      banner: "/images/ocr_ancient/q09_persia_pasargadae_citadel_plain.jpg",
      bannerAlt: "Stone ashlar terrace walls of the Tall-e Takht citadel platform rising above the plain of Pasargadae in Fars",
      cardImage: "/images/ocr_ancient/q09_persia_pasargadae_citadel_plain.jpg",
    },
    lesson_2_1: {
      banner: "/images/ocr_ancient/q09_persia_sinai_desert_pass.jpg",
      bannerAlt: "Arid sandstone mountains and desert wadis of the Sinai Peninsula crossed by Cambyses II’s invasion army in 525 BC",
      cardImage: "/images/ocr_ancient/q09_persia_sinai_desert_pass.jpg",
    },
    lesson_2_2: {
      banner: "/images/ocr_ancient/persia_susa_lion_frieze_louvre.jpg",
      bannerAlt: "Moulded cream-and-grey siliceous brick relief of a striding roaring lion from Darius I’s palace at Susa (Louvre)",
      cardImage: "/images/ocr_ancient/persia_susa_lion_frieze_louvre.jpg",
    },
    lesson_2_3: {
      banner: "/images/ocr_ancient/q09_persia_mount_bisitun_cliff_panorama.jpg",
      bannerAlt: "Sheer limestone cliff face of Mount Behistun soaring into storm clouds above the Zagros Royal Road in western Iran",
      cardImage: "/images/ocr_ancient/q09_persia_mount_bisitun_cliff_panorama.jpg",
    },
    lesson_3_1: {
      banner: "/images/ocr_ancient/q09_persia_persepolis_grand_terrace_panorama.jpg",
      bannerAlt: "Panoramic view across the carved limestone gift-bearer reliefs of the eastern Apadana staircase at Persepolis",
      cardImage: "/images/ocr_ancient/q09_persia_persepolis_grand_terrace_panorama.jpg",
    },
    lesson_3_2: {
      banner: "/images/ocr_ancient/persia_persepolis_hundred_columns.jpg",
      bannerAlt: "Towering stone doorways and column bases of the Throne Hall (Hall of a Hundred Columns) at Persepolis",
      cardImage: "/images/ocr_ancient/persia_persepolis_hundred_columns.jpg",
    },
    lesson_3_3: {
      banner: "/images/ocr_ancient/q09_persia_didyma_apollo_ionia.jpg",
      bannerAlt: "Monumental marble columns of the Oracle Temple of Apollo at Didyma near Miletus on the Ionian coast",
      cardImage: "/images/ocr_ancient/q09_persia_didyma_apollo_ionia.jpg",
    },
    lesson_4_1: {
      banner: "/images/ocr_ancient/q09_persia_bay_of_marathon_plain.jpg",
      bannerAlt: "Curving shoreline and coastal plain of the Bay of Marathon framed by Pentelic hills in Attica",
      cardImage: "/images/ocr_ancient/q09_persia_bay_of_marathon_plain.jpg",
    },
    lesson_4_2: {
      banner: "/images/ocr_ancient/q09_persia_thermopylae_pass_kallidromon.jpg",
      bannerAlt: "Steep wooded cliffs of Mount Kallidromon towering directly above the ancient coastal pass of Thermopylae",
      cardImage: "/images/ocr_ancient/q09_persia_thermopylae_pass_kallidromon.jpg",
    },
    lesson_4_3: {
      banner: "/images/ocr_ancient/persia_athens_acropolis_rock.jpg",
      bannerAlt: "Steep limestone citadel of the Athenian Acropolis rising above the city where Xerxes’ forces torched the archaic temples in 480 BC",
      cardImage: "/images/ocr_ancient/persia_athens_acropolis_rock.jpg",
    },
  },
  // =========================================================================
  // Queue #09: ocr_alexander
  // =========================================================================
  ocr_alexander: {
    lesson_1_1: {
      banner: "/images/ocr_ancient/q09_alex_pella_palace_agora_ruins.jpg",
      bannerAlt: "Restored stone peristyle columns and courtyard foundations of the Macedonian royal capital at Pella",
      cardImage: "/images/ocr_ancient/q09_alex_pella_palace_agora_ruins.jpg",
    },
    lesson_1_2: {
      banner: "/images/ocr_alexander/cinema/c02_vergina_tomb_ii_facade.jpg",
      bannerAlt: "Painted Doric marble facade and royal hunt frieze of Royal Tomb II at Vergina (ancient Aegae) in Macedonia",
      cardImage: "/images/ocr_alexander/cinema/c02_vergina_tomb_ii_facade.jpg",
    },
    lesson_1_3: {
      banner: "/images/ocr_ancient/q09_alex_dion_zeus_sanctuary_olympus.jpg",
      bannerAlt: "Sacred Macedonian sanctuary ruins at Dion beneath the forested foothills of Mount Olympus",
      cardImage: "/images/ocr_ancient/q09_alex_dion_zeus_sanctuary_olympus.jpg",
    },
    lesson_2_1: {
      banner: "/images/ocr_ancient/q09_alex_priene_temple_athena.jpg",
      bannerAlt: "Five re-erected Ionic marble columns of the Temple of Athena Polias dedicated by Alexander the Great at Priene in Asia Minor",
      cardImage: "/images/ocr_ancient/q09_alex_priene_temple_athena.jpg",
    },
    lesson_2_2: {
      banner: "/images/ocr_ancient/q09_alex_tyre_island_causeway_ruins.jpg",
      bannerAlt: "Colonnaded Roman road, stone arch and hippodrome at Al-Bass on ancient Tyre’s silted-over 332 BC siege causeway",
      cardImage: "/images/ocr_ancient/q09_alex_tyre_island_causeway_ruins.jpg",
    },
    lesson_2_3: {
      banner: "/images/ocr_ancient/q09_alex_susa_palace_ruins_shush.jpg",
      bannerAlt: "Excavated stone column bases and royal palace terrace of Achaemenid Susa captured after Gaugamela in 331 BC",
      cardImage: "/images/ocr_ancient/q09_alex_susa_palace_ruins_shush.jpg",
    },
    lesson_3_1: {
      banner: "/images/ocr_ancient/q09_alex_herat_citadel_aria.jpg",
      bannerAlt: "Massive mud-brick and fired-brick bastions of the Citadel of Herat (Alexandria in Aria) in western Afghanistan",
      cardImage: "/images/ocr_ancient/q09_alex_herat_citadel_aria.jpg",
    },
    lesson_3_2: {
      banner: "/images/ocr_ancient/alex_ai_khanoum_bactria.jpg",
      bannerAlt: "Carved Hellenistic limestone relief of a heroic youth wearing a draped Greek cloak from Ai-Khanoum in Bactria",
      cardImage: "/images/ocr_ancient/persia_darius_cylinder_seal_bm.jpg",
      cardPosition: "center 35%",
    },
    lesson_3_3: {
      banner: "/images/ocr_ancient/alex_afrasiab_samarkand.jpg",
      bannerAlt: "Blue-ground Sogdian wall painting from Afrasiab (ancient Maracanda, Samarkand) showing bearded Central Asian envoys riding camels",
      cardImage: "/images/ocr_ancient/alex_macedonian_phalanx.jpg",
      cardPosition: "center 30%",
    },
    lesson_4_1: {
      banner: "/images/ocr_ancient/q09_alex_taxila_sirkap_indus.jpg",
      bannerAlt: "Stone stupa base and excavated street grid of Taxila in the Punjab plain entered by Alexander in 326 BC",
      cardImage: "/images/ocr_ancient/q09_alex_taxila_sirkap_indus.jpg",
    },
    lesson_4_2: {
      banner: "/images/ocr_ancient/q09_alex_ecbatana_stone_lion_hamadan.jpg",
      bannerAlt: "Weather-worn monumental stone lion sculpture at Ecbatana (modern Hamadan) associated with Alexander’s memorial to Hephaestion",
      cardImage: "/images/ocr_ancient/q09_alex_ecbatana_stone_lion_hamadan.jpg",
    },
    lesson_4_3: {
      banner: "/images/ocr_ancient/q09_alex_babylon_palace_ruins_iraq.jpg",
      bannerAlt: "Monumental brick walls and palm-lined ruins of royal Babylon where Alexander died in June 323 BC",
      cardImage: "/images/ocr_ancient/q09_alex_babylon_palace_ruins_iraq.jpg",
    },
  },
  // =========================================================================
  // Queue #09: ocr_foundations_of_rome
  // =========================================================================
  ocr_foundations_of_rome: {
    lesson_1_1: {
      banner: "/images/ocr_ancient/q09_rome_palatine_forum_panorama.jpg",
      bannerAlt: "Panoramic view from the Capitoline Hill looking southeast across the Forum valley towards the wooded ridge of the Palatine Hill and the Colosseum",
      cardImage: "/images/ocr_ancient/q09_rome_palatine_forum_panorama.jpg",
    },
    lesson_1_2: {
      banner: "/images/ocr_ancient/q09_rome_capitoline_forum_overlook.jpg",
      bannerAlt: "View over the Temple of Saturn and western Forum Romanum from the slopes of the Capitoline Asylum",
      cardImage: "/images/ocr_ancient/q09_rome_capitoline_forum_overlook.jpg",
    },
    lesson_1_3: {
      banner: "/images/ocr_ancient/q09_rome_ostia_antica_tiber_port.jpg",
      bannerAlt: "Brick horrea and riverine ruins of Ostia near the mouth of the Tiber attributed by Roman tradition to King Ancus Marcius",
      cardImage: "/images/ocr_ancient/q09_rome_ostia_antica_tiber_port.jpg",
    },
    lesson_2_1: {
      banner: "/images/ocr_ancient/q09_rome_circus_maximus_palatine.jpg",
      bannerAlt: "Long racing valley of the Circus Maximus laid out beneath the Palatine Hill during the Tarquin monarchy",
      cardImage: "/images/ocr_ancient/q09_rome_circus_maximus_palatine.jpg",
    },
    lesson_2_2: {
      banner: "/images/ocr_ancient/q09_rome_sant_omobono_archaic_temples.jpg",
      bannerAlt: "Excavated tufa podiums of the archaic twin temples of Fortuna and Mater Matuta at Sant’Omobono linked to King Servius Tullius",
      cardImage: "/images/ocr_ancient/q09_rome_sant_omobono_archaic_temples.jpg",
    },
    lesson_2_3: {
      banner: "/images/ocr_ancient/q09_rome_apollo_of_veii_terracotta.jpg",
      bannerAlt: "Archaic painted terracotta temple statue of the striding Apollo of Veii (c. 510 BC, Villa Giulia, Rome)",
      cardImage: "/images/ocr_ancient/q09_rome_apollo_of_veii_terracotta.jpg",
    },
    lesson_3_1: {
      banner: "/images/ocr_ancient/q09_rome_lapis_niger_cippus.jpg",
      bannerAlt: "Archaic tufa cippus of the Lapis Niger in the Comitium inscribed in sixth-century BC boustrophedon Latin mentioning a rex",
      cardImage: "/images/ocr_ancient/rome_rostra_forum.jpg",
      cardPosition: "center 40%",
    },
    lesson_3_2: {
      banner: "/images/ocr_ancient/q09_rome_tiber_aventine_sublicius.jpg",
      bannerAlt: "River Tiber flowing past the Aventine embankment near the traditional crossing of the wooden Pons Sublicius defended against Lars Porsenna",
      cardImage: "/images/ocr_ancient/q09_rome_tiber_aventine_sublicius.jpg",
    },
    lesson_3_3: {
      banner: "/images/ocr_ancient/q09_rome_anio_valley_monte_sacro.jpg",
      bannerAlt: "Tufa bridge and wooded banks of the River Anio at Monte Sacro where Rome’s indebted plebeians staged the First Secession of 494 BC",
      cardImage: "/images/ocr_ancient/q09_rome_anio_valley_monte_sacro.jpg",
    },
    lesson_4_1: {
      banner: "/images/ocr_ancient/q09_rome_aventine_plebeian_hill.jpg",
      bannerAlt: "Stone pine trees crowning the Aventine Hill, sacred stronghold of the plebeian assembly and Temple of Ceres",
      cardImage: "/images/ocr_ancient/q09_rome_aventine_plebeian_hill.jpg",
    },
    lesson_4_2: {
      banner: "/images/ocr_ancient/q09_rome_comitium_assembly_precinct.jpg",
      bannerAlt: "Curia Julia Senate House, Comitium assembly precinct, and Arch of Septimius Severus in the northwest Roman Forum",
      cardImage: "/images/ocr_ancient/q09_rome_comitium_assembly_precinct.jpg",
    },
    lesson_4_3: {
      banner: "/images/ocr_ancient/q09_rome_tabularium_laws_forum.jpg",
      bannerAlt: "Arched tufa gallery of the Tabularium state archive towering over the Forum Romanum at the foot of the Capitol",
      cardImage: "/images/ocr_ancient/q09_rome_tabularium_laws_forum.jpg",
    },
  },
  // =========================================================================
  // Queue #09: ocr_cleopatra
  // =========================================================================
  ocr_cleopatra: {
    lesson_1_1: {
      banner: "/images/ocr_ancient/q09_cleo_alexandria_kom_el_dikka.jpg",
      bannerAlt: "Brick vaulted Roman baths and re-erected marble columns at Kom el-Dikka in central Alexandria",
      cardImage: "/images/ocr_ancient/q09_cleo_alexandria_kom_el_dikka.jpg",
    },
    lesson_1_2: {
      banner: "/images/ocr_ancient/q09_cleo_nile_floodplain_aswan.jpg",
      bannerAlt: "Fertile green palm banks and deep blue waters of the River Nile near Aswan in Upper Egypt",
      cardImage: "/images/ocr_ancient/q09_cleo_nile_floodplain_aswan.jpg",
    },
    lesson_1_3: {
      banner: "/images/ocr_ancient/q09_cleo_ptolemaic_queen_isis_statue.jpg",
      bannerAlt: "Carved dolomitic limestone Egyptian statue of a Ptolemaic queen wearing corkscrew locks, knotted Isis-mantle and cornucopia (Metropolitan Museum of Art 89.2.660)",
      cardImage: "/images/ocr_ancient/cleo_pharos_coin.jpg",
      cardPosition: "center 45%",
    },
    lesson_2_1: {
      banner: "/images/ocr_ancient/q09_cleo_alexandria_royal_harbour.jpg",
      bannerAlt: "Fortified headland of Qaitbay marking the ancient Pharos lighthouse island at the entrance to Alexandria’s Great Harbour",
      cardImage: "/images/ocr_ancient/q09_cleo_alexandria_royal_harbour.jpg",
    },
    lesson_2_2: {
      banner: "/images/ocr_ancient/cleo_venus_genetrix.jpg",
      bannerAlt: "Panoramic view over Rome’s Imperial Fora looking across Trajan’s Forum and Augustus’s Forum toward the site of Julius Caesar’s Forum Julium and Temple of Venus Genetrix",
      cardImage: "/images/ocr_ancient/cleo_venus_genetrix.jpg",
    },
    lesson_2_3: {
      banner: "/images/ocr_ancient/q09_cleo_torre_argentina_pompey_curia.jpg",
      bannerAlt: "Excavated tufa podium at Largo di Torre Argentina in Rome marking the Curia of Pompey where Julius Caesar was assassinated on the Ides of March 44 BC",
      cardImage: "/images/ocr_ancient/q09_cleo_torre_argentina_pompey_curia.jpg",
    },
    lesson_3_1: {
      banner: "/images/ocr_ancient/q09_cleo_tarsus_cydnus_river.jpg",
      bannerAlt: "Ancient paved Roman colonnaded street at Tarsus in Cilicia where Cleopatra arrived up the nearby River Cydnus to meet Mark Antony in 41 BC",
      cardImage: "/images/ocr_ancient/q09_cleo_tarsus_cydnus_river.jpg",
    },
    lesson_3_2: {
      banner: "/images/ocr_ancient/q09_cleo_porticus_octaviae_rome.jpg",
      bannerAlt: "Corinthian marble pediment of the Porticus Octaviae in Rome named for Octavian’s sister Octavia Minor",
      cardImage: "/images/ocr_ancient/q09_cleo_porticus_octaviae_rome.jpg",
    },
    lesson_3_3: {
      banner: "/images/ocr_ancient/q09_cleo_mausoleum_of_augustus_rome.jpg",
      bannerAlt: "Concentric Roman brick drum of the Mausoleum of Augustus begun by Octavian on the Campus Martius in 28 BC",
      cardImage: "/images/ocr_ancient/q09_cleo_mausoleum_of_augustus_rome.jpg",
    },
    lesson_4_1: {
      banner: "/images/ocr_ancient/q09_cleo_ambracian_gulf_actium.jpg",
      bannerAlt: "Blue waters of the strait at the mouth of the Ambracian Gulf off Preveza where the fleets clashed at Actium on 2 September 31 BC",
      cardImage: "/images/ocr_ancient/q09_cleo_ambracian_gulf_actium.jpg",
    },
    lesson_4_2: {
      banner: "/images/ocr_ancient/q09_cleo_nicopolis_actium_monument.jpg",
      bannerAlt: "Ashlar stone podium of Octavian’s Actium Victory Monument overlooking Nicopolis in Epirus with socket holes where captured warship rams were mounted",
      cardImage: "/images/ocr_ancient/q09_cleo_nicopolis_actium_monument.jpg",
    },
    lesson_4_3: {
      banner: "/images/ocr_ancient/q09_cleo_augustus_egypt_obelisk_rome.jpg",
      bannerAlt: "Skyward red granite shaft and pyramidion of the Flaminio Obelisk carved for Seti I and Ramesses II and erected by Augustus in Rome’s Circus Maximus in 10 BC",
      cardImage: "/images/ocr_ancient/q09_cleo_augustus_egypt_obelisk_rome.jpg",
    },
  },
  // =========================================================================
  // Queue #09: aqa_germany
  // =========================================================================
  aqa_germany: {
    lesson_1: {
      cardImage: "/images/aqa_germany/l01_banner_imperial_reichstag_1900.jpg",
    },
    lesson_2: {
      cardImage: "/images/aqa_germany/l02_banner_berlin_revolution_1918.jpg",
    },
    lesson_3: {
      cardImage: "/images/aqa_germany/l03_banner_ruhr_occupation_dortmund_1923.jpg",
    },
    lesson_4: {
      cardImage: "/images/aqa_germany/l04_banner_locarno_treaties_1925.jpg",
    },
    lesson_5: {
      cardImage: "/images/aqa_germany/l05_banner_berlin_bank_run_1931.jpg",
    },
    lesson_6: {
      cardImage: "/images/aqa_germany/l06_banner_potsdam_hitler_rally_1932.jpg",
    },
    lesson_7: {
      cardImage: "/images/aqa_germany/l07_banner_brandenburg_gate_30jan1933.jpg",
    },
    lesson_8: {
      cardImage: "/images/aqa_germany/l08_banner_reichstag_fire_chamber_1933.jpg",
    },
    lesson_9: {
      cardImage: "/images/aqa_germany/l09_banner_kdf_ship_passengers_1934.jpg",
    },
    lesson_10: {
      cardImage: "/images/aqa_germany/l10_banner_hitler_youth_nuremberg_1935.jpg",
    },
    lesson_11: {
      cardImage: "/images/aqa_germany/l11_banner_aachen_synagogue_1938.jpg",
    },
    lesson_12: {
      cardImage: "/images/aqa_germany/l12_banner_august_landmesser_1936.jpg",
    },
  },
  // =========================================================================
  // aqa_america_opportunity
  // =========================================================================
  aqa_america_opportunity: {
    lesson_1: {
      cardImage: "/images/aqa_america_opportunity/l01_banner_ford_assembly_line.jpg",
    },
    lesson_2: {
      cardImage: "/images/aqa_america_opportunity/l02_b1_jazz_singer_cinema_1927.jpg",
      cardPosition: "center 35%",
    },
    lesson_3: {
      cardImage: "/images/aqa_america_opportunity/l03_banner_pouring_liquor_prohibition.jpg",
    },
    lesson_4: {
      cardImage: "/images/aqa_america_opportunity/l04_banner_ellis_island_immigrants.jpg",
    },
    lesson_5: {
      cardImage: "/images/aqa_america_opportunity/l05_b2_bank_run_depression.jpg",
      cardPosition: "center 42%",
    },
    lesson_6: {
      cardImage: "/images/aqa_america_opportunity/l06_b2_ccc_workers.jpg",
      cardPosition: "center 30%",
    },
    lesson_7: {
      cardImage: "/images/aqa_america_opportunity/l07_b5_supreme_court_1937.jpg",
      cardPosition: "center 55%",
    },
    lesson_8: {
      cardImage: "/images/aqa_america_opportunity/l08_b3_willow_run_bombers.jpg",
      cardPosition: "center 25%",
    },
    lesson_9: {
      cardImage: "/images/aqa_america_opportunity/l09_banner_levittown_1950s.jpg",
    },
    lesson_10: {
      cardImage: "/images/aqa_america_opportunity/l10_banner_march_washington_1963.jpg",
    },
    lesson_11: {
      cardImage: "/images/aqa_america_opportunity/l11_banner_mexico_olympics_1968.jpg",
    },
    lesson_12: {
      cardImage: "/images/aqa_america_opportunity/l12_banner_womens_strike_1970.jpg",
    },
  },
  // =========================================================================
  // aqa_conflict_ww1 (AQA 8145/1B/A)
  // =========================================================================
  aqa_conflict_ww1: {
    lesson_1: {
      cardImage: "/images/aqa_conflict_ww1/l01_b3_nine_sovereigns_1910.jpg",
      cardPosition: "center 30%",
    },
    lesson_2: {
      cardImage: "/images/aqa_conflict_ww1/l02_banner_dreadnought_squadron_1910.jpg",
    },
    lesson_3: {
      cardImage: "/images/aqa_conflict_ww1/l03_banner_algeciras_1906.jpg",
    },
    lesson_4: {
      cardImage: "/images/aqa_conflict_ww1/l04_banner_sarajevo_arrest_1914.jpg",
    },
    lesson_5: {
      cardImage: "/images/aqa_conflict_ww1/l05_banner_battle_marne_1914.jpg",
    },
    lesson_6: {
      cardImage: "/images/aqa_conflict_ww1/l06_b5_tank_western_front_1916.jpg",
      cardPosition: "center 42%",
    },
    lesson_7: {
      cardImage: "/images/aqa_conflict_ww1/l07_banner_somme_ginchy_1916.jpg",
    },
    lesson_8: {
      cardImage: "/images/aqa_conflict_ww1/l08_banner_anzac_cove_1915.jpg",
    },
    lesson_9: {
      cardImage: "/images/aqa_conflict_ww1/l09_banner_us_doughboys_france_1918.jpg",
    },
    lesson_10: {
      cardImage: "/images/aqa_conflict_ww1/l10_banner_german_stormtroopers_1918.jpg",
      cardFit: "contain",
      cardPosition: "center 20%",
    },
    lesson_11: {
      cardImage: "/images/aqa_conflict_ww1/l11_banner_battle_of_amiens_1918.jpg",
    },
    lesson_12: {
      cardImage: "/images/aqa_conflict_ww1/l12_banner_kiel_mutiny_1918.jpg",
    },
  },
  // =========================================================================
  // aqa_conflict_asia (AQA 8145/1B/D)
  // =========================================================================
  aqa_conflict_asia: {
    lesson_1: {
      cardImage: "/images/aqa_conflict_asia/l01_banner_korea_38th_parallel_1950.jpg",
      cardPosition: "center 30%",
    },
    lesson_2: {
      cardImage: "/images/aqa_conflict_asia/l02_banner_inchon_landing_1950.jpg",
    },
    lesson_3: {
      cardImage: "/images/aqa_conflict_asia/l03_banner_chosin_reservoir_1950.jpg",
    },
    lesson_4: {
      cardImage: "/images/aqa_conflict_asia/l04_banner_panmunjom_armistice_1953.jpg",
    },
    lesson_5: {
      cardImage: "/images/aqa_conflict_asia/l05_banner_geneva_conference_1954.jpg",
    },
    lesson_6: {
      cardImage: "/images/aqa_conflict_asia/l06_banner_uss_maddox_1964.jpg",
    },
    lesson_7: {
      cardImage: "/images/aqa_conflict_asia/l07_banner_search_and_destroy_1966.jpg",
    },
    lesson_8: {
      cardImage: "/images/aqa_conflict_asia/l08_banner_tet_hue_marines_1968.jpg",
    },
    lesson_9: {
      cardImage: "/images/aqa_conflict_asia/l09_banner_cambodia_incursion_1970.jpg",
    },
    lesson_10: {
      cardImage: "/images/aqa_conflict_asia/l10_banner_pentagon_protest_1967.jpg",
    },
    lesson_11: {
      cardImage: "/images/aqa_conflict_asia/l11_banner_frequent_wind_1975.jpg",
    },
    lesson_12: {
      cardImage: "/images/aqa_conflict_asia/l12_banner_vietnam_veterans_memorial.jpg",
    },
  },
  // =========================================================================
  // Queue #09: aqa_conflict_interwar
  // =========================================================================
  aqa_conflict_interwar: {
    lesson_1: {
      cardImage: "/images/aqa_conflict_interwar/l01_banner_big_four_paris_1919.jpg",
    },
    lesson_2: {
      cardImage: "/images/aqa_conflict_interwar/l02_banner_versailles_crowd_1919.jpg",
    },
    lesson_3: {
      cardImage: "/images/aqa_conflict_interwar/l03_banner_paris_treaties_1919.jpg",
    },
    lesson_4: {
      cardImage: "/images/aqa_conflict_interwar/l04_banner_paris_conference_table_1919.jpg",
    },
    lesson_5: {
      cardImage: "/images/aqa_conflict_interwar/l05_banner_league_assembly_geneva_1920.jpg",
    },
    lesson_6: {
      cardImage: "/images/aqa_conflict_interwar/l05_b3_peace_palace_hague.jpg",
      cardPosition: "center 35%",
    },
    lesson_7: {
      cardImage: "/images/aqa_conflict_interwar/l07_banner_locarno_1925.jpg",
    },
    lesson_8: {
      cardImage: "/images/aqa_conflict_interwar/l08_banner_japanese_troops_mukden_1931.jpg",
    },
    lesson_9: {
      cardImage: "/images/aqa_conflict_interwar/l09_b3_saar_plebiscite_1935.jpg",
      cardPosition: "center 40%",
    },
    lesson_10: {
      cardImage: "/images/aqa_conflict_interwar/l10_banner_anschluss_vienna_1938.jpg",
    },
    lesson_11: {
      cardImage: "/images/aqa_conflict_interwar/l11_banner_munich_conference_1938.jpg",
    },
    lesson_12: {
      cardImage: "/images/aqa_conflict_interwar/l12_b3_invasion_of_poland_1939.jpg",
      cardPosition: "center 45%",
    },
  },
  // =========================================================================
  // cie_russia (Cambridge IGCSE 0470/0977 Depth Study C: Russia, 1905–41)
  // =========================================================================
  cie_russia: {
    lesson_1: { cardImage: "/images/russia_soviet_union/cover_kt1_1917_revolution.jpg" },
    lesson_2: { cardImage: "/images/russia_soviet_union/l01_src_a_duma_february.jpg", cardPosition: "center 35%" },
    lesson_3: { cardImage: "/images/russia_soviet_union/l01_b2_womens_day_petrograd.jpg" },
    lesson_4: { cardImage: "/images/russia_soviet_union/l02_b1_provisional_govt_cabinet.jpg" },
    lesson_5: { cardImage: "/images/russia_soviet_union/l04_b2_aurora_cruiser.jpg", cardPosition: "center 35%" },
    lesson_6: { cardImage: "/images/russia_soviet_union/cover_kt2_bolsheviks_1917_24.jpg" },
    lesson_7: { cardImage: "/images/russia_soviet_union/l09_b1_lenin_funeral_1924.jpg" },
    lesson_8: { cardImage: "/images/russia_soviet_union/cover_kt3_stalin_dictatorship.jpg" },
    lesson_9: { cardImage: "/images/russia_soviet_union/l11_b1_cult_of_stalin_parade.jpg" },
    lesson_10: { cardImage: "/images/russia_soviet_union/l15_b3_torgsin_bread_queue_1930s.jpg", cardPosition: "center 35%" },
    lesson_11: { cardImage: "/images/russia_soviet_union/cover_kt4_economy_society.jpg", cardPosition: "center 30%" },
    lesson_12: { cardImage: "/images/russia_soviet_union/l15_b2_moscow_metro_station_1935.jpg", cardPosition: "center 35%" },
  },
  // =========================================================================
  // cie_usa (Cambridge IGCSE 0470/0977 Depth Study D: The United States, 1919–41)
  // =========================================================================
  cie_usa: {
    lesson_1: { cardImage: "/images/aqa_america_opportunity/l01_b3_wall_street_1920s.jpg" },
    lesson_2: { cardImage: "/images/aqa_america_opportunity/l01_banner_ford_assembly_line.jpg" },
    lesson_3: { cardImage: "/images/aqa_america_opportunity/l01_src_d_textile_mill_workers.jpg" },
    lesson_4: { cardImage: "/images/aqa_america_opportunity/l02_b1_jazz_singer_cinema_1927.jpg" },
    lesson_5: { cardImage: "/images/aqa_america_opportunity/l03_banner_pouring_liquor_prohibition.jpg" },
    lesson_6: { cardImage: "/images/aqa_america_opportunity/l04_banner_ellis_island_immigrants.jpg", cardPosition: "center 35%" },
    lesson_7: { cardImage: "/images/aqa_america_opportunity/l05_banner_wall_street_crash_1929.jpg" },
    lesson_8: { cardImage: "/images/aqa_america_opportunity/l07_banner_migrant_mother_1936.jpg", cardPosition: "center 25%" },
    lesson_9: { cardImage: "/images/aqa_america_opportunity/l05_ex_fdr_campaign_1932.jpg" },
    lesson_10: { cardImage: "/images/aqa_america_opportunity/l06_banner_fdr_inauguration_1933.jpg", cardPosition: "center 25%" },
    lesson_11: { cardImage: "/images/aqa_america_opportunity/l06_src_c_wpa_poster.jpg", cardPosition: "center 25%" },
    lesson_12: { cardImage: "/images/aqa_america_opportunity/l08_src_c_lend_lease_cargo.jpg" },
  },
  // =========================================================================
  // cie_ww1 (Cambridge IGCSE 0470/0977 Depth Study A: The First World War, 1914–18)
  // =========================================================================
  cie_ww1: {
    lesson_1: { cardImage: "/images/aqa_conflict_ww1/l05_banner_battle_marne_1914.jpg", cardPosition: "center 30%" },
    lesson_2: { cardImage: "/images/aqa_conflict_ww1/l06_banner_aerial_trenches_loos_1917.jpg", cardPosition: "center 40%" },
    lesson_3: { cardImage: "/images/aqa_conflict_ww1/l07_banner_somme_ginchy_1916.jpg", cardPosition: "center 35%" },
    lesson_4: { cardImage: "/images/aqa_conflict_ww1/l08_b2_eastern_front_tannenberg_1914.jpg", cardPosition: "center 25%" },
    lesson_5: { cardImage: "/images/aqa_conflict_ww1/l08_banner_anzac_cove_1915.jpg", cardPosition: "center 35%" },
    lesson_6: { cardImage: "/images/aqa_conflict_ww1/l08_b4_battle_of_jutland_1916.jpg", cardPosition: "center 35%" },
    lesson_7: { cardImage: "/images/great_war_part2/gw2_l4_b1_ministry_of_munitions_shells_q30013.jpg", cardPosition: "center 30%" },
    lesson_8: { cardImage: "/images/aqa_conflict_ww1/ki_kaiser_wilhelm_ii.jpg", cardPosition: "center 20%" },
    lesson_9: { cardImage: "/images/great_war_part2/gw2_l1_b4_women_of_britain_say_go_1915.jpg", cardPosition: "center 15%" },
    lesson_10: { cardImage: "/images/aqa_conflict_ww1/l09_banner_us_doughboys_france_1918.jpg", cardPosition: "center 25%" },
    lesson_11: { cardImage: "/images/aqa_conflict_ww1/l11_banner_battle_of_amiens_1918.jpg", cardPosition: "center 35%" },
    lesson_12: { cardImage: "/images/aqa_conflict_ww1/l12_banner_kiel_mutiny_1918.jpg", cardPosition: "center 25%" },
  },
  // =========================================================================
  // igcse_edexcel_germany (Pearson Edexcel 4HI1/01 Opt 3: Germany, 1918–45)
  // =========================================================================
  igcse_edexcel_germany: {
    lesson_1: { cardImage: "/images/aqa_germany/l02_banner_berlin_revolution_1918.jpg" },
    lesson_2: { cardImage: "/images/aqa_germany/l03_banner_ruhr_occupation_dortmund_1923.jpg" },
    lesson_3: { cardImage: "/images/aqa_germany/l04_banner_locarno_treaties_1925.jpg" },
    lesson_4: { cardImage: "/images/aqa_germany/l03_b5_munich_putsch_marienplatz_1923.jpg" },
    lesson_5: { cardImage: "/images/aqa_germany/l05_banner_berlin_bank_run_1931.jpg" },
    lesson_6: { cardImage: "/images/aqa_germany/l08_banner_reichstag_fire_chamber_1933.jpg" },
    lesson_7: { cardImage: "/images/aqa_germany/l12_b1_himmler_heydrich_1938.jpg" },
    lesson_8: { cardImage: "/images/aqa_germany/l11_banner_aachen_synagogue_1938.jpg", cardPosition: "center 30%" },
    lesson_9: { cardImage: "/images/aqa_germany/l10_banner_hitler_youth_nuremberg_1935.jpg" },
    lesson_10: { cardImage: "/images/aqa_germany/l09_banner_kdf_ship_passengers_1934.jpg" },
    lesson_11: { cardImage: "/images/aqa_germany/l12_banner_august_landmesser_1936.jpg" },
    lesson_12: { cardImage: "/images/aqa_germany/l09_b5_allied_bombing_dresden_1945.jpg", cardPosition: "center 40%" },
  },
  // =========================================================================
  // igcse_edexcel_cold_war (Pearson Edexcel 4HI1/01 Opt 6: Cold War, 1943–72)
  // =========================================================================
  igcse_edexcel_cold_war: {
    lesson_1: { cardImage: "/images/upgraded/ks3-modern/cw_l1_banner_elbe_day_torgau_1945.jpg" },
    lesson_2: { cardImage: "/images/aqa_cold_war/l01_banner_yalta_conference_1945.jpg" },
    lesson_3: { cardImage: "/images/aqa_cold_war/l02_banner_churchill_truman_fulton_1946.jpg" },
    lesson_4: { cardImage: "/images/aqa_cold_war/l03_banner_truman_congress_1947.jpg" },
    lesson_5: { cardImage: "/images/aqa_cold_war/l04_banner_berlin_airlift_tempelhof_1948.jpg" },
    lesson_6: { cardImage: "/images/aqa_cold_war/l07_banner_apollo_11_launch_1969.jpg" },
    lesson_7: { cardImage: "/images/upgraded/gcse-cw-cme/cw_l4_budapest_kossuth_square_1956.jpg" },
    lesson_8: { cardImage: "/images/upgraded/gcse-cw-cme/cw_l5_kennedy_khrushchev_vienna_1961.jpg" },
    lesson_9: { cardImage: "/images/upgraded/gcse-cw-cme/cw_l6_excomm_cabinet_room_oct_1962.jpg" },
    lesson_10: { cardImage: "/images/aqa_cold_war/l11_banner_prague_invasion_1968.jpg" },
    lesson_11: { cardImage: "/images/aqa_cold_war/l10_b5_test_ban_treaty_1963.jpg" },
    lesson_12: { cardImage: "/images/aqa_cold_war/l12_banner_nixon_brezhnev_salt1_1972.jpg" },
  },
  // =========================================================================
  // igcse_edexcel_ussr (Pearson Edexcel 4HI1/01 Opt 5: USSR, 1924–53)
  // =========================================================================
  igcse_edexcel_ussr: {
    lesson_1: { cardImage: "/images/russia_soviet_union/cover_kt3_stalin_dictatorship.jpg" },
    lesson_2: { cardImage: "/images/russia_soviet_union/ki_stalin.jpg" },
    lesson_3: { cardImage: "/images/russia_soviet_union/cover_kt4_economy_society.jpg" },
    lesson_4: { cardImage: "/images/russia_soviet_union/l14_b2_dnieproges_hydro_dam.jpg" },
    lesson_5: { cardImage: "/images/interwar_ww2/l01_src_b_gulag_work_camp.jpg" },
    lesson_6: { cardImage: "/images/interwar_ww2/l01_b3_cult_of_stalin_parade.jpg" },
    lesson_7: { cardImage: "/images/cold_war/soviet_consumer_goods_shortage_shoes.jpg" },
    lesson_8: { cardImage: "/images/russia_soviet_union/ki_anna_akhmatova.png" },
    lesson_9: { cardImage: "/images/russia_soviet_union/ki_kollontai.jpg" },
    lesson_10: { cardImage: "/images/upgraded/ks3-modern/shoah_l4_banner_barbarossa_eastern_front_1941.jpg" },
    lesson_11: { cardImage: "/images/interwar_ww2/l04_banner_stalingrad_ruins_1942.jpg" },
    lesson_12: { cardImage: "/images/cold_war/stalin_bolshoi_speech_1946.jpg" },
  },
  // =========================================================================
  // igcse_edexcel_usa (Pearson Edexcel 4HI1/02 Opt A3: The USA, 1918–41)
  // =========================================================================
  igcse_edexcel_usa: {
    lesson_1: { cardImage: "/images/aqa_america_opportunity/l01_b3_wall_street_1920s.jpg" },
    lesson_2: { cardImage: "/images/aqa_america_opportunity/l01_banner_ford_assembly_line.jpg" },
    lesson_3: { cardImage: "/images/aqa_america_opportunity/l02_b1_jazz_singer_cinema_1927.jpg" },
    lesson_4: { cardImage: "/images/aqa_america_opportunity/l01_src_d_textile_mill_workers.jpg" },
    lesson_5: { cardImage: "/images/aqa_america_opportunity/l03_banner_pouring_liquor_prohibition.jpg" },
    lesson_6: { cardImage: "/images/aqa_america_opportunity/l04_banner_ellis_island_immigrants.jpg" },
    lesson_7: { cardImage: "/images/aqa_america_opportunity/l05_banner_wall_street_crash_1929.jpg" },
    lesson_8: { cardImage: "/images/aqa_america_opportunity/l07_banner_migrant_mother_1936.jpg" },
    lesson_9: { cardImage: "/images/aqa_america_opportunity/l05_ex_fdr_campaign_1932.jpg" },
    lesson_10: { cardImage: "/images/aqa_america_opportunity/l06_banner_fdr_inauguration_1933.jpg" },
    lesson_11: { cardImage: "/images/aqa_america_opportunity/l06_src_c_wpa_poster.jpg" },
    lesson_12: { cardImage: "/images/aqa_america_opportunity/l07_b5_supreme_court_1937.jpg" },
  },
  // =========================================================================
  // igcse_edexcel_medicine (Pearson Edexcel 4HI1/02 Opt B2: Changes in medicine, c1848–c1948)
  // =========================================================================
  igcse_edexcel_medicine: {
    lesson_1: { cardImage: "/images/edexcel_medicine/kt3/med_kt3_l4_banner_liston_ether_1846.jpg" },
    lesson_2: { cardImage: "/images/edexcel_medicine/kt3/med_kt3_l3_banner_nightingale_scutari_arrival.jpg" },
    lesson_3: { cardImage: "/images/edexcel_medicine/kt3/med_kt3_l5_banner_metropolis_main_drainage.jpg" },
    lesson_4: { cardImage: "/images/edexcel_medicine/kt3/med_kt3_l1_banner_pasteur_lab.jpg" },
    lesson_5: { cardImage: "/images/aqa_health_people/l09_banner_lister_antiseptic.jpg" },
    lesson_6: { cardImage: "/images/aqa_health_people/l10_banner_pasteur_lab.jpg" },
    lesson_7: { cardImage: "/images/aqa_health_people/l12_banner_thames_embankment_sewer.jpg" },
    lesson_8: { cardImage: "/images/aqa_health_people/l15_banner_workhouse_queue.jpg" },
    lesson_9: { cardImage: "/images/edexcel_medicine/kt5/med_kt5_l55_banner_ccs_operating_theatre_l0030464.jpg" },
    lesson_10: { cardImage: "/images/edexcel_medicine/kt5/med_kt5_l56_banner_queens_hospital_sidcup_iwm3767.jpg" },
    lesson_11: { cardImage: "/images/med_banner_kt4_4_penicillin_mass_prod.jpg" },
    lesson_12: { cardImage: "/images/upgraded/gcse-med-eee/med_banner_kt4_3_st_barts_ward_nurses.jpg" },
  },
  // =========================================================================
  // igcse_edexcel_ww1 (Pearson Edexcel 4HI1/02 Opt A1: First World War, 1905–18)
  // =========================================================================
  igcse_edexcel_ww1: {
    lesson_1: { cardImage: "/images/aqa_conflict_ww1/l01_banner_triple_entente_1914.jpg" },
    lesson_2: { cardImage: "/images/aqa_conflict_ww1/l02_banner_dreadnought_squadron_1910.jpg" },
    lesson_3: { cardImage: "/images/aqa_conflict_ww1/l03_banner_algeciras_1906.jpg" },
    lesson_4: { cardImage: "/images/aqa_conflict_ww1/l04_banner_sarajevo_arrest_1914.jpg" },
    lesson_5: { cardImage: "/images/aqa_conflict_ww1/l05_banner_battle_marne_1914.jpg" },
    lesson_6: { cardImage: "/images/aqa_conflict_ww1/l06_banner_aerial_trenches_loos_1917.jpg" },
    lesson_7: { cardImage: "/images/aqa_conflict_ww1/l07_banner_somme_ginchy_1916.jpg" },
    lesson_8: { cardImage: "/images/aqa_conflict_ww1/l08_b4_battle_of_jutland_1916.jpg" },
    lesson_9: { cardImage: "/images/aqa_conflict_ww1/l12_b1_berlin_revolution_1918.jpg" },
    lesson_10: { cardImage: "/images/aqa_conflict_ww1/l09_banner_us_doughboys_france_1918.jpg" },
    lesson_11: { cardImage: "/images/aqa_conflict_ww1/l11_banner_battle_of_amiens_1918.jpg" },
    lesson_12: { cardImage: "/images/aqa_conflict_ww1/l12_banner_kiel_mutiny_1918.jpg" },
  },
  // =========================================================================
  // cie_germany (Cambridge IGCSE 0470/0977 Depth Study B: Germany, 1918–45)
  // =========================================================================
  cie_germany: {
    lesson_1: { cardImage: "/images/aqa_germany/l02_banner_berlin_revolution_1918.jpg" },
    lesson_2: { cardImage: "/images/aqa_germany/l03_banner_ruhr_occupation_dortmund_1923.jpg" },
    lesson_3: { cardImage: "/images/aqa_germany/l04_banner_locarno_treaties_1925.jpg" },
    lesson_4: { cardImage: "/images/aqa_germany/l03_b5_munich_putsch_marienplatz_1923.jpg" },
    lesson_5: { cardImage: "/images/aqa_germany/l05_banner_berlin_bank_run_1931.jpg" },
    lesson_6: { cardImage: "/images/aqa_germany/l08_banner_reichstag_fire_chamber_1933.jpg" },
    lesson_7: { cardImage: "/images/aqa_germany/l12_b1_himmler_heydrich_1938.jpg" },
    lesson_8: { cardImage: "/images/aqa_germany/l11_banner_aachen_synagogue_1938.jpg" },
    lesson_9: { cardImage: "/images/aqa_germany/l12_banner_august_landmesser_1936.jpg" },
    lesson_10: { cardImage: "/images/aqa_germany/l10_banner_hitler_youth_nuremberg_1935.jpg" },
    lesson_11: { cardImage: "/images/aqa_germany/l09_banner_kdf_ship_passengers_1934.jpg" },
    lesson_12: { cardImage: "/images/aqa_germany/l09_b5_allied_bombing_dresden_1945.jpg", cardPosition: "center 40%" },
  },
  // =========================================================================
  // cie_20c_core (Cambridge IGCSE 0470/0977 Option B Core: 1919–c.1989)
  // =========================================================================
  cie_20c_core: {
    lesson_1: { cardImage: "/images/aqa_conflict_interwar/l01_banner_big_four_paris_1919.jpg" },
    lesson_2: { cardImage: "/images/aqa_conflict_interwar/l03_b1_german_protest_versailles_1919.jpg" },
    lesson_3: { cardImage: "/images/aqa_conflict_interwar/l05_banner_league_assembly_geneva_1920.jpg" },
    lesson_4: { cardImage: "/images/aqa_conflict_interwar/l08_banner_japanese_troops_mukden_1931.jpg" },
    lesson_5: { cardImage: "/images/aqa_conflict_interwar/l09_banner_nuremberg_rearmament_1936.jpg" },
    lesson_6: { cardImage: "/images/aqa_conflict_interwar/l11_banner_munich_conference_1938.jpg" },
    lesson_7: { cardImage: "/images/aqa_cold_war/l01_banner_yalta_conference_1945.jpg" },
    lesson_8: { cardImage: "/images/aqa_cold_war/l04_banner_berlin_airlift_tempelhof_1948.jpg" },
    lesson_9: { cardImage: "/images/aqa_cold_war/l10_banner_excomm_1962.jpg" },
    lesson_10: { cardImage: "/images/aqa_conflict_asia/l08_banner_tet_hue_marines_1968.jpg" },
    lesson_11: { cardImage: "/images/aqa_cold_war/l08_banner_budapest_kossuth_1956.jpg" },
    lesson_12: { cardImage: "/images/gcse_cold_war/kt3/cw_l12_banner_brandenburg_gate_wall_1989.jpg" },
  },
  // =========================================================================
  // aqa_cold_war (AQA Paper 1B: 1945–1972)
  // =========================================================================
  aqa_cold_war: {
    lesson_1: {
      cardImage: "/images/aqa_cold_war/unit_cover_cold_war_potsdam_1945.jpg",
    },
    lesson_2: {
      cardImage: "/images/aqa_cold_war/l02_banner_churchill_truman_fulton_1946.jpg",
    },
    lesson_3: {
      cardImage: "/images/aqa_cold_war/l03_banner_truman_congress_1947.jpg",
      cardPosition: "center 25%",
    },
    lesson_4: {
      cardImage: "/images/aqa_cold_war/l04_b2_c54_skymaster_unloading_1948.jpg",
      cardPosition: "center 45%",
    },
    lesson_5: {
      cardImage: "/images/aqa_cold_war/l05_b2_sino_soviet_mao_stalin.jpg",
      cardPosition: "center 25%",
    },
    lesson_6: {
      cardImage: "/images/aqa_cold_war/l06_banner_dien_bien_phu_1954.jpg",
    },
    lesson_7: {
      cardImage: "/images/aqa_cold_war/l07_b1_castle_bravo_1954.jpg",
      cardPosition: "center 45%",
    },
    lesson_8: {
      cardImage: "/images/aqa_cold_war/l08_b2_stalin_boots_budapest_1956.jpg",
    },
    lesson_9: {
      cardImage: "/images/aqa_cold_war/l09_banner_brandenburg_wall_1961.jpg",
    },
    lesson_10: {
      cardImage: "/images/aqa_cold_war/l10_banner_excomm_1962.jpg",
    },
    lesson_11: {
      cardImage: "/images/aqa_cold_war/l11_banner_prague_invasion_1968.jpg",
    },
    lesson_12: {
      cardImage: "/images/aqa_cold_war/l12_banner_nixon_brezhnev_salt1_1972.jpg",
    },
  },
  // =========================================================================
  // Queue #09: migrants_britain
  // =========================================================================
  migrants_britain: {
    lesson_1: {
      cardImage: "/images/migrants_britain/l01_banner_gokstad_viking_ship.jpg",
    },
    lesson_2: {
      cardImage: "/images/migrants_britain/l02_banner_jews_house_lincoln.jpg",
    },
    lesson_3: {
      cardImage: "/images/migrants_britain/l03_b1_steep_hill_lincoln_stone.jpg",
      cardPosition: "center 42%",
    },
    lesson_4: {
      cardImage: "/images/migrants_britain/l04_banner_york_city_walls_monk_bar.jpg",
    },
    lesson_5: {
      cardImage: "/images/migrants_britain/l05_banner_visscher_london_bridge_1616.jpg",
    },
    lesson_6: {
      cardImage: "/images/migrants_britain/l06_banner_hollar_royal_exchange.jpg",
    },
    lesson_7: {
      cardImage: "/images/migrants_britain/l07_b1_old_dutch_house_sandwich.jpg",
      cardPosition: "center 45%",
    },
    lesson_8: {
      cardImage: "/images/migrants_britain/l08_banner_christ_church_fournier_st.jpg",
    },
    lesson_9: {
      cardImage: "/images/migrants_britain/l09_banner_canning_dock_liverpool.jpg",
    },
    lesson_10: {
      cardImage: "/images/migrants_britain/l10_banner_st_peters_italian_church_clerkenwell.jpg",
    },
    lesson_11: {
      cardImage: "/images/migrants_britain/l11_banner_liverpool_dockside_mersey.jpg",
    },
    lesson_12: {
      cardImage: "/images/migrants_britain/l12_banner_petticoat_lane_market_archival.jpg",
    },
    lesson_13: {
      cardImage: "/images/migrants_britain/l13_banner_303_polish_squadron_raf_1940.jpg",
    },
    lesson_14: {
      cardImage: "/images/migrants_britain/l14_banner_bevan_nhs_launch_july_1948.jpg",
    },
    lesson_15: {
      cardImage: "/images/migrants_britain/l15_banner_bristol_lodekka_1961_bus.jpg",
    },
    lesson_16: {
      cardImage: "/images/migrants_britain/l16_banner_belgrave_road_diwali_leicester.jpg",
    },
    lesson_17: {
      cardImage: "/images/migrants_britain/l17_banner_portobello_road_market_notting_hill.jpg",
    },
    lesson_18: {
      cardImage: "/images/migrants_britain/l18_banner_all_saints_road_48_50_w11.jpg",
    },
    lesson_19: {
      cardImage: "/images/migrants_britain/l19_banner_kensal_green_cemetery_avenue.jpg",
    },
    lesson_20: {
      cardImage: "/images/migrants_britain/l20_banner_notting_hill_carnival_1989.jpg",
    },
  },
  // =========================================================================
  // Queue #09: richard_and_john
  // =========================================================================
  richard_and_john: {
    lesson_1: {
      cardImage: "/images/richard_and_john/l01_banner_canterbury_cathedral_quire.jpg",
    },
    lesson_2: {
      cardImage: "/images/richard_and_john/l02_banner_winchester_cathedral_nave.jpg",
    },
    lesson_3: {
      cardImage: "/images/richard_and_john/l03_banner_dover_castle_great_tower.jpg",
    },
    lesson_4: {
      cardImage: "/images/richard_and_john/l04_b3_jews_house_lincoln.jpg",
      cardPosition: "center 42%",
    },
    lesson_5: {
      cardImage: "/images/richard_and_john/l05_banner_temple_church_round_nave.jpg",
    },
    lesson_6: {
      cardImage: "/images/richard_and_john/l06_banner_acre_crusader_walls.jpg",
    },
    lesson_7: {
      cardImage: "/images/richard_and_john/l07_banner_trifels_castle_palatinate.jpg",
    },
    lesson_8: {
      cardImage: "/images/richard_and_john/l08_banner_chateau_gaillard_bastion.jpg",
    },
    lesson_9: {
      cardImage: "/images/richard_and_john/l09_banner_canterbury_christ_church_gate.jpg",
    },
    lesson_10: {
      cardImage: "/images/richard_and_john/l10_banner_battle_of_bouvines_1214.jpg",
    },
    lesson_11: {
      cardImage: "/images/richard_and_john/l11_banner_lincoln_magna_carta_cathedral.jpg",
    },
    lesson_12: {
      cardImage: "/images/richard_and_john/l12_banner_gloucester_cathedral_nave.jpg",
    },
  },
  // =========================================================================
  // Queue #09: henry_viii_ministers
  // =========================================================================
  henry_viii_ministers: {
    lesson_1: {
      cardImage: "/images/henry_viii_ministers/l01_src_a_coronation_henry_catherine_1509.jpg",
      cardPosition: "center 38%",
    },
    lesson_2: {
      cardImage: "/images/henry_viii_ministers/l02_banner_hampton_court_tudor_gatehouse.jpg",
    },
    lesson_3: {
      cardImage: "/images/henry_viii_ministers/l03_banner_embarkation_dover_1520.jpg",
    },
    lesson_4: {
      cardImage: "/images/henry_viii_ministers/l04_banner_castel_sant_angelo_rome.jpg",
    },
    lesson_5: {
      cardImage: "/images/henry_viii_ministers/l05_banner_whitehall_westminster_hollar.jpg",
    },
    lesson_6: {
      cardImage: "/images/henry_viii_ministers/l06_b1_anne_boleyn_gateway_hampton_court.jpg",
      cardPosition: "center 58%",
    },
    lesson_7: {
      cardImage: "/images/henry_viii_ministers/l07_banner_westminster_hall_roof.jpg",
    },
    lesson_8: {
      cardImage: "/images/henry_viii_ministers/l08_banner_hampton_court_great_hall.jpg",
    },
    lesson_9: {
      cardImage: "/images/henry_viii_ministers/l09_banner_old_st_pauls_cathedral_hollar.jpg",
    },
    lesson_10: {
      cardImage: "/images/henry_viii_ministers/l10_b2_thomas_more_family_lockey_holbein.jpg",
      cardPosition: "center 32%",
    },
    lesson_11: {
      cardImage: "/images/henry_viii_ministers/l11_banner_rievaulx_abbey_ruins.jpg",
    },
    lesson_12: {
      cardImage: "/images/henry_viii_ministers/l12_banner_york_micklegate_bar_walls.jpg",
    },
  },
  // =========================================================================
  // Queue #09: anglo_saxon_norman
  // =========================================================================
  anglo_saxon_norman: {
    lesson_1: {
      cardImage: "/images/anglo_saxon_norman/l01_banner_west_stow_village.jpg",
    },
    lesson_2: {
      cardImage: "/images/anglo_saxon_norman/l02_banner_bayeux_harold_coronation.jpg",
    },
    lesson_3: {
      cardImage: "/images/anglo_saxon_norman/l03_banner_bayeux_norman_fleet.jpg",
    },
    lesson_4: {
      cardImage: "/images/anglo_saxon_norman/l04_banner_bayeux_scene50_charge.jpg",
    },
    lesson_5: {
      cardImage: "/images/anglo_saxon_norman/l05_banner_bayeux_hastings_motte.jpg",
    },
    lesson_6: {
      cardImage: "/images/anglo_saxon_norman/l06_banner_ely_cathedral_fens.jpg",
    },
    lesson_7: {
      cardImage: "/images/anglo_saxon_norman/l07_b1_domesday_sneculfcros_yorkshire.jpg",
    },
    lesson_8: {
      cardImage: "/images/anglo_saxon_norman/l08_b2_crowland_abbey_waltheof.jpg",
      cardPosition: "center 35%",
    },
    lesson_9: {
      cardImage: "/images/anglo_saxon_norman/l09_banner_white_tower_thames.jpg",
    },
    lesson_10: {
      cardImage: "/images/anglo_saxon_norman/l10_banner_durham_cathedral_nave.jpg",
    },
    lesson_11: {
      cardImage: "/images/anglo_saxon_norman/l11_banner_great_domesday_book.jpg",
    },
    lesson_12: {
      cardImage: "/images/anglo_saxon_norman/l12_banner_abbaye_aux_hommes_caen.jpg",
    },
  },
  // =========================================================================
  // Queue #09: american_west
  // =========================================================================
  american_west: {
    lesson_1: {
      cardImage: "/images/american_west/l01_banner_lakota_camp.jpg",
    },
    lesson_2: {
      cardImage: "/images/american_west/l02_banner_american_progress.jpg",
    },
    lesson_3: {
      cardImage: "/images/american_west/l03_banner_mining_camp.jpg",
    },
    lesson_4: {
      cardImage: "/images/american_west/l04_banner_fort_laramie_miller.jpg",
    },
    lesson_5: {
      cardImage: "/images/american_west/l05_banner_sod_house_nebraska.jpg",
    },
    lesson_6: {
      cardImage: "/images/american_west/cinema/cinema_l06_cowboys_roundup_1887.jpg",
      cardPosition: "center 62%",
    },
    lesson_7: {
      cardImage: "/images/american_west/cinema/cinema_l07_union_pacific_camp_1868.jpg",
      cardPosition: "center 40%",
    },
    lesson_8: {
      cardImage: "/images/american_west/l08_banner_fort_laramie_1868.jpg",
    },
    lesson_9: {
      cardImage: "/images/american_west/l09_banner_oklahoma_land_rush.jpg",
    },
    lesson_10: {
      cardImage: "/images/american_west/l10_banner_tombstone_arizona.jpg",
    },
    lesson_11: {
      cardImage: "/images/american_west/l11_banner_amos_bad_heart_bull_warriors.jpg",
    },
    lesson_12: {
      cardImage: "/images/american_west/l12_banner_buffalo_skulls_pile.jpg",
    },
  },
  // =========================================================================
  // Paper 2 P1: spain_new_world (Spain and the ‘New World’, c1490–c1555)
  // =========================================================================
  spain_new_world: {
    lesson_1: {
      cardImage: "/images/spain_new_world/l01_banner_granada_1492.jpg",
      cardPosition: "center 28%",
    },
    lesson_2: {
      cardImage: "/images/spain_new_world/l02_banner_columbus_1492.jpg",
      cardPosition: "center 25%",
    },
    lesson_3: {
      cardImage: "/images/spain_new_world/l03_banner_cantino_map.jpg",
    },
    lesson_4: {
      cardImage: "/images/spain_new_world/l04_banner_santo_domingo.jpg",
      cardPosition: "center 25%",
    },
    lesson_5: {
      cardImage: "/images/spain_new_world/l05_banner_cuba_baracoa.jpg",
    },
    lesson_6: {
      cardImage: "/images/spain_new_world/l06_banner_magellan_strait.jpg",
    },
    lesson_7: {
      cardImage: "/images/spain_new_world/l06_banner_cortes_montezuma.jpg",
      cardPosition: "center 25%",
    },
    lesson_8: {
      cardImage: "/images/spain_new_world/l07_banner_fall_tenochtitlan.jpg",
      cardPosition: "center 25%",
    },
    lesson_9: {
      cardImage: "/images/spain_new_world/l08_banner_new_spain_mexico.jpg",
      cardPosition: "center 30%",
    },
    lesson_10: {
      cardImage: "/images/spain_new_world/l09_banner_inca_machu_cuzco.jpg",
      cardPosition: "center 25%",
    },
    lesson_11: {
      cardImage: "/images/spain_new_world/l10_banner_cajamarca_1532.jpg",
      cardPosition: "center 25%",
    },
    lesson_12: {
      cardImage: "/images/spain_new_world/l12_banner_new_spain_plaza.jpg",
    },
    lesson_13: {
      cardImage: "/images/spain_new_world/l11_banner_potosi_cerro_rico.jpg",
    },
    lesson_14: {
      cardImage: "/images/spain_new_world/l05_p1_waldseemuller_1507.jpg",
      cardPosition: "center 28%",
    },
  },
  // =========================================================================
  // Paper 2 P2: british_america (British America, 1713–83)
  // =========================================================================
  british_america: {
    lesson_1: {
      cardImage: "/images/british_america/plate_georgia_savannah_1734.jpg",
      cardPosition: "center 28%",
    },
    lesson_2: {
      cardImage: "/images/british_america/l02_banner_blackbeard_battle.jpg",
      cardPosition: "center 28%",
    },
    lesson_3: {
      cardImage: "/images/british_america/plate_virginia_tobacco_ad.jpg",
      cardPosition: "center 28%",
    },
    lesson_4: {
      cardImage: "/images/british_america/plate_fort_mose.jpg",
      cardPosition: "center 28%",
    },
    lesson_5: {
      cardImage: "/images/british_america/l05_banner_fur_trade.jpg",
      cardPosition: "center 28%",
    },
    lesson_6: {
      cardImage: "/images/british_america/l06_banner_whitefield_preaching.jpg",
      cardPosition: "center 28%",
    },
    lesson_7: {
      cardImage: "/images/british_america/l07_banner_franklin_printing.jpg",
      cardPosition: "center 28%",
    },
    lesson_8: {
      cardImage: "/images/british_america/l08_banner_louisbourg_1745.jpg",
      cardPosition: "center 28%",
    },
    lesson_9: {
      cardImage: "/images/british_america/l09_banner_quebec_1759.jpg",
      cardPosition: "center 28%",
    },
    lesson_10: {
      cardImage: "/images/british_america/l10_banner_pontiac_council.jpg",
      cardPosition: "center 28%",
    },
    lesson_11: {
      cardImage: "/images/british_america/plate_proclamation_1763.jpg",
      cardPosition: "center 28%",
    },
    lesson_12: {
      cardImage: "/images/british_america/l12_banner_boston_massacre.jpg",
      cardPosition: "center 28%",
    },
    lesson_13: {
      cardImage: "/images/british_america/l13_banner_boston_tea_party.jpg",
      cardPosition: "center 28%",
    },
    lesson_14: {
      cardImage: "/images/british_america/l14_banner_saratoga_1777.jpg",
      cardPosition: "center 28%",
    },
    lesson_15: {
      cardImage: "/images/british_america/l15_banner_yorktown_1781.jpg",
      cardPosition: "center 28%",
    },
    lesson_16: {
      cardImage: "/images/british_america/l16_banner_loyalists_nova_scotia.jpg",
      cardPosition: "center 28%",
    },
  },
  // =========================================================================
  // Queue #09: crime_punishment
  // =========================================================================
  crime_punishment: {
    lesson_1_1: {
      cardImage: "/units/ks2_crime_and_punishment/assets/west_stow_anglo_saxon_village.jpg",
    },
    lesson_1_2: {
      cardImage: "/units/ks2_crime_and_punishment/assets/new_forest_royal_deer_oaks.jpg",
      cardPosition: "center 35%",
    },
    lesson_1_3: {
      cardImage: "/images/crime_punishment/cinema/cp_westminster_hall_interior.jpg",
      cardPosition: "center 62%",
    },
    lesson_1_4: {
      cardImage: "/units/ks2_crime_and_punishment/assets/durham_cathedral_sanctuary_knocker.jpg",
    },
    lesson_2_1: {
      cardImage: "/images/crime_punishment/kt2_smithfield_burning_foxes_martyrs.jpg",
    },
    lesson_2_2: {
      cardImage: "/images/crime_punishment/kt2_bridewell_house_of_correction.jpg",
    },
    lesson_2_3: {
      cardImage: "/images/crime_punishment/kt2_gunpowder_plot_execution_1606.jpg",
    },
    lesson_2_4: {
      cardImage: "/images/crime_punishment/cinema/cp_discovery_of_witches_1647.jpg",
      cardPosition: "center 42%",
    },
    lesson_3_1: {
      cardImage: "/units/ks2_crime_and_punishment/assets/eighteenth_century_mail_stagecoach.jpg",
    },
    lesson_3_2: {
      cardImage: "/images/crime_punishment/kt3_tolpuddle_martyrs_plaque.jpg",
    },
    lesson_3_3: {
      cardImage: "/images/crime_punishment/kt3_bow_street_public_office.jpg",
    },
    lesson_3_4: {
      cardImage: "/images/crime_punishment/kt3_elizabeth_fry_reading_newgate.jpg",
    },
    lesson_4_1: {
      cardImage: "/images/crime_punishment/kt4_british_police_patrol_car_modern.jpg",
    },
    lesson_4_2: {
      cardImage: "/units/ks2_crime_and_punishment/assets/dna_forensic_laboratory_pipette.jpg",
      cardPosition: "center 48%",
    },
    lesson_4_3: {
      cardImage: "/images/crime_punishment/kt4_ww1_conscientious_objectors_dyce_dartmoor.jpg",
    },
    lesson_4_4: {
      cardImage: "/images/crime_punishment/kt5_old_bailey_courtroom_19c.jpg",
    },
    lesson_5_1: {
      cardImage: "/images/crime_punishment/kt5_peabody_buildings_whitechapel.jpg",
    },
    lesson_5_2: {
      cardImage: "/images/crime_punishment/cinema/kt5_herkomer_lodging_house_1872.jpg",
      cardPosition: "center 35%",
    },
    lesson_5_3: {
      cardImage: "/images/crime_punishment/cinema/kt5_bloody_sunday_iln_1887.jpg",
      cardPosition: "center 32%",
    },
    lesson_5_4: {
      cardImage: "/images/crime_punishment/kt5_illustrated_police_news_1888_whitechapel.jpg",
      cardPosition: "center 22%",
    },
  },

  // =========================================================================
  // AQA 8145/2B/A: Norman England, c1066–c1100
  // =========================================================================
  aqa_norman_england: {
    lesson_1: {
      cardImage: "/images/aqa_norman_england/l01_bayeux_harold_coronation.jpg",
    },
    lesson_2: {
      cardImage: "/images/aqa_norman_england/l02_bayeux_william_unmasks.jpg",
    },
    lesson_3: {
      cardImage: "/images/aqa_norman_england/l03_cliffords_tower_york.jpg",
    },
    lesson_4: {
      cardImage: "/images/aqa_norman_england/l04_william_tomb_caen.jpg",
      cardPosition: "center 52%",
    },
    lesson_5: {
      cardImage: "/images/aqa_norman_england/l05_bayeux_dinan.jpg",
    },
    lesson_6: {
      cardImage: "/images/aqa_norman_england/l06_domesday_yorkshire.jpg",
    },
    lesson_7: {
      cardImage: "/images/aqa_norman_england/l07_saxon_ploughmen_ms.jpg",
    },
    lesson_8: {
      cardImage: "/images/aqa_norman_england/l08_wareham_burh.jpg",
    },
    lesson_9: {
      cardImage: "/images/aqa_norman_england/l09_bayeux_odo_blessing.jpg",
    },
    lesson_10: {
      cardImage: "/images/aqa_norman_england/l10_peterborough_cathedral_nave.jpg",
    },
    lesson_11: {
      cardImage: "/images/aqa_norman_england/l04_rufus_stone.jpg",
    },
    lesson_12: {
      cardImage: "/images/aqa_norman_england/he_2029_castle_acre_west_front.jpg",
    },
    lesson_13: {
      cardImage: "/images/aqa_norman_england/he_2028_white_tower_thames.jpg",
    },
  },

  // =========================================================================
  // Edexcel 1HI0/12: Warfare and British Society, c1250–present
  // =========================================================================
  warfare_british_society: {
    lesson_1: {
      cardImage: "/images/warfare_british_society/l01_b1_mounted_knight_luttrell.jpg",
      cardPosition: "center 38%",
    },
    lesson_2: {
      cardImage: "/images/warfare_british_society/l02_b1_archery_butts_luttrell.jpg",
      cardPosition: "center 48%",
    },
    lesson_3: {
      cardImage: "/images/warfare_british_society/l03_b1_stirling_bridge.jpg",
      cardPosition: "center 42%",
    },
    lesson_5: {
      cardImage: "/images/warfare_british_society/l05_src_d_dragoon_soldier.jpg",
      cardPosition: "center 32%",
    },
    lesson_8: {
      cardImage: "/images/warfare_british_society/l08_b4_naseby_field.jpg",
      cardPosition: "center 48%",
    },
    lesson_10: {
      cardImage: "/images/warfare_british_society/l10_b3_fenton_valley_shadow_death.jpg",
      cardPosition: "center 55%",
    },
  },

  // =========================================================================
  // AQA 8145: Elizabethan England, c1568–1603
  // =========================================================================
  aqa_elizabethan_england: {
    lesson_1: {
      cardImage: "/images/aqa_elizabethan_england/l01_banner_hampton_court.jpg",
      cardPosition: "center 45%",
    },
    lesson_2: {
      cardImage: "/images/aqa_elizabethan_england/l02_banner_elizabeth_parliament.jpg",
      cardPosition: "center 42%",
    },
    lesson_3: {
      cardImage: "/images/aqa_elizabethan_england/elizabeth_coronation_portrait.jpg",
      cardPosition: "center 28%",
    },
    lesson_4: {
      cardImage: "/images/aqa_elizabethan_england/l01_s_whitehall_hollar.jpg",
      cardPosition: "center 48%",
    },
    lesson_5: {
      cardImage: "/images/aqa_elizabethan_england/l05_banner_hardwick_hall.jpg",
      cardPosition: "center 45%",
    },
    lesson_6: {
      cardImage: "/images/aqa_elizabethan_england/l06_banner_visscher_southwark.jpg",
      cardPosition: "center 40%",
    },
    lesson_7: {
      cardImage: "/images/aqa_elizabethan_england/l07_banner_bruegel_harvesters.jpg",
      cardPosition: "center 45%",
    },
    lesson_8: {
      cardImage: "/images/aqa_elizabethan_england/l08_banner_vroom_galleons.jpg",
      cardPosition: "center 48%",
    },
    lesson_9: {
      cardImage: "/images/aqa_elizabethan_england/l09_banner_coronation_1559.jpg",
      cardPosition: "center 55%",
    },
    lesson_10: {
      cardImage: "/images/aqa_elizabethan_england/l10_banner_reformation_1566.jpg",
      cardPosition: "center 42%",
    },
    lesson_11: {
      cardImage: "/images/aqa_elizabethan_england/l11_banner_lochleven_castle.jpg",
      cardPosition: "center 45%",
    },
    lesson_12: {
      cardImage: "/images/aqa_elizabethan_england/l12_banner_spanish_armada.jpg",
      cardPosition: "center 48%",
    },
    lesson_13: {
      cardImage: "/images/aqa_elizabethan_england/he_2028_kenilworth_castle_aerial.jpg",
      cardPosition: "center 45%",
    },
  },
};

export function getIconicLessonVisuals(unitId, lesson) {
  if (!unitId || !lesson) return null;
  const uMap = ICONIC_LESSON_VISUALS[unitId];
  if (!uMap) return null;
  return (lesson.id && uMap[lesson.id]) || null;
}
