/**
 * Curated Iconic Visual Hooks for Unit Overview Lesson Cards & Split-Hero Cameos.
 *
 * Design Principle:
 * - Wide panoramic scenes (`lesson.banner`) work well for ultra-wide 1100x164 ribbons,
 *   but Unit Overview Lesson Cards (`cardImage`) and key portrait-led lessons (`heroCameo`)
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
      heroCameo: '/images/eee/kt1/cameo_l1_elizabeth_darnley_portrait_npg2082.jpg',
      cameoAlt: 'The Darnley Portrait of Queen Elizabeth I (c. 1575, National Portrait Gallery, London, NPG 2082)',
    },
    lesson_1_2: {
      cardImage: '/images/eee/kt1/banner_l2_coronation_procession_1559.jpg',
      cardPosition: 'center 68%',
      heroCameo: '/images/eee/kt1/cameo_l2_elizabeth_pelican_portrait_1575.jpg',
      cameoAlt: 'The Pelican Portrait of Queen Elizabeth I (c. 1575, attributed to Nicholas Hilliard, Walker Art Gallery)',
    },
    lesson_1_3: {
      cardImage: '/images/eee/kt1/banner_l3_hogenberg_reformation_1566.jpg',
      cardPosition: 'center 42%',
      heroCameo: '/images/eee/kt1/cameo_l3_pope_pius_iv_pulzone.jpg',
      cameoAlt: 'Portrait of Pope Pius IV (1559–65, Circle of Scipione Pulzone)',
    },
    lesson_1_4: {
      cardImage: '/images/eee/kt1/banner_l4_lochleven_castle_panorama.jpg',
      cardPosition: 'center 42%',
      heroCameo: '/images/eee/kt1/cameo_l4_mary_stuart_clouet_miniature.jpg',
      cameoAlt: 'Portrait miniature of Mary, Queen of Scots in crimson Renaissance court dress (François Clouet, c. 1558–60, Royal Collection)',
    },
    lesson_2_1: {
      cardImage: '/images/mary_queen_of_scots_execution_fotheringhay_1587.jpg',
      cardPosition: 'center 32%',
      heroCameo: '/images/eee/kt2/pope_pius_v_passarotti_walters.jpg',
      cameoAlt: 'Pope Pius V (c. 1566, by Bartolomeo Passarotti, Walters Art Museum 37.453), author of the 1570 papal bull Regnans in Excelsis',
    },
    lesson_2_2: {
      cardImage: '/images/eee/kt2/boazio_drake_west_indies_raid.jpg',
      cardPosition: 'center 52%',
      heroCameo: '/images/eee/kt2/elizabeth_i_sieve_portrait_1583.jpg',
      cameoAlt: 'Queen Elizabeth I, The Sieve Portrait (1583, by Quentin Metsys the Younger, Pinacoteca Nazionale di Siena)',
    },
    lesson_2_3: {
      cardImage: '/images/eee/kt2/siege_of_antwerp_1585_banner.jpg',
      cardPosition: 'center 48%',
      heroCameo: '/images/eee/kt2/charles_howard_nottingham_admiral.jpg',
      cameoAlt: 'Charles Howard, 1st Earl of Nottingham and 2nd Baron Howard of Effingham, Lord High Admiral of England in 1588',
    },
    lesson_2_4: {
      cardImage: '/images/eee/kt2/wieringen_spanish_armada_banner.jpg',
      cardPosition: 'center 48%',
      heroCameo: '/images/eee/kt2/sir_martin_frobisher_ketel_1577.jpg',
      cameoAlt: 'Sir Martin Frobisher (1577, by Cornelis Ketel, Bodleian Libraries LP 50), English squadron commander knighted after Gravelines in 1588',
    },
    lesson_3_1: {
      cardImage: '/images/eee/kt3/l9_banner_visscher_southwark.jpg',
      cardPosition: 'center 35%',
      heroCameo: '/images/eee/kt3/eee_l9_cameo_bess_of_hardwick_npg203.jpg',
      cameoAlt: 'Elizabeth Talbot (“Bess of Hardwick”), Countess of Shrewsbury (c. 1590, National Portrait Gallery NPG 203)',
    },
    lesson_3_2: {
      cardImage: '/images/eee/kt3/l10_banner_saxton_england_1579.jpg',
      cardPosition: 'center 40%',
      heroCameo: '/images/eee/kt3/eee_l10_cameo_elizabeth_i_silver_shilling.jpg',
      cameoAlt: 'Hammered silver shilling of Queen Elizabeth I showing crowned royal bust and quartered Tudor shield (1583–1603)',
    },
    lesson_3_3: {
      cardImage: '/images/eee/kt3/l11_banner_ortelius_world_map_1570.jpg',
      cardPosition: 'center 45%',
      heroCameo: '/images/upgraded/gcse-med-eee/eee_drake_1591_rmg_bhc2662.jpg',
      cameoAlt: 'Sir Francis Drake with his hand resting on the terrestrial globe (Marcus Gheeraerts the Younger, 1591, RMG BHC2662)',
    },
    lesson_3_4: {
      cardImage: '/images/eee/kt3/l12_banner_debry_virginia_coast_1590.jpg',
      cardPosition: 'center 45%',
      heroCameo: '/images/eee/kt3/eee_l12_cameo_raleigh_hilliard_miniature_1585.jpg',
      cameoAlt: 'Portrait miniature of Sir Walter Raleigh in a fine lace ruff by Nicholas Hilliard (c. 1585, National Portrait Gallery NPG 4106)',
    },
  },

  // =========================================================================
  // KS2 Primary Units (Zero-Conflict External Visual Mapping)
  // =========================================================================
  ks2_romans: {
    lesson_1: {
      cardImage: '/units/ks2_romans/assets/butser_iron_age_roundhouse.jpg',
      heroCameo: '/units/ks2_romans/assets/snettisham_great_torc.jpg',
      cameoAlt: 'The Snettisham Great Gold Torc (British Museum)',
    },
    lesson_2: {
      cardImage: '/units/ks2_romans/assets/roman_testudo_formation.jpg',
      heroCameo: '/units/ks2_romans/assets/emperor_claudius_bust.jpg',
      cameoAlt: 'Marble Bust of Roman Emperor Claudius',
    },
    lesson_3: {
      cardImage: '/units/ks2_romans/assets/boudicca_chariot_westminster.jpg',
      heroCameo: '/units/ks2_romans/assets/boudicca_chariot_westminster.jpg',
      cameoAlt: 'Queen Boudicca in Her War Chariot (Westminster)',
    },
    lesson_5: {
      cardImage: '/units/ks2_romans/assets/great_bath_aquae_sulis.jpg',
      heroCameo: '/units/ks2_romans/assets/fishbourne_cupid_dolphin_mosaic.jpg',
      cameoAlt: 'Cupid on a Dolphin Roman Mosaic at Fishbourne Palace',
    },
    lesson_6: {
      cardImage: '/units/ks2_romans/assets/york_roman_multangular_tower.jpg',
      cardPosition: 'center 42%',
      heroCameo: '/units/ks2_romans/assets/constantine_statue_york_minster.jpg',
      cameoAlt: 'Emperor Constantine the Great at York (Eboracum)',
    },
  },

  ks2_anglo_saxons_vikings: {
    lesson_1: {
      cardImage: '/units/ks2_anglo_saxons_vikings/assets/nydam_oak_boat_migration.jpg',
    },
    lesson_2: {
      cardImage: '/images/upgraded/ks2-ancient/asv_l2_blk0_sutton_hoo_mounds.jpg',
      cardPosition: 'center 52%',
      heroCameo: '/units/ks2_anglo_saxons_vikings/assets/sutton_hoo_helmet_closeup.jpg',
      cameoAlt: 'The Iconic Sutton Hoo Helmet (British Museum)',
    },
    lesson_3: {
      cardImage: '/units/ks2_anglo_saxons_vikings/assets/gokstad_viking_longship.jpg',
    },
    lesson_4: {
      cardImage: '/units/ks2_anglo_saxons_vikings/assets/viking_palisade_shield_wall.jpg',
      cardPosition: 'center 30%',
      heroCameo: '/units/ks2_anglo_saxons_vikings/assets/alfred_jewel_ashmolean.jpg',
      cameoAlt: 'The Gold and Rock-Crystal Alfred Jewel (Ashmolean Museum)',
    },
    lesson_5: {
      cardImage: '/units/ks2_anglo_saxons_vikings/assets/ribe_viking_longhouse.jpg',
      cardPosition: 'center 45%',
      heroCameo: '/units/ks2_anglo_saxons_vikings/assets/coppergate_helmet_york.jpg',
      cameoAlt: 'Coppergate Helmet from Viking-Age York',
    },
    lesson_6: {
      cardImage: '/units/ks2_anglo_saxons_vikings/assets/hastings_1066_shield_wall.jpg',
      heroCameo: '/units/ks2_anglo_saxons_vikings/assets/king_athelstan_portrait_934.jpg',
      cameoAlt: 'Illuminated Portrait of King Athelstan (c. AD 934)',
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
      heroCameo: '/units/ks2_ww2/assets/sir_nicholas_winton_portrait_2007.jpg',
      cameoAlt: 'Sir Nicholas Winton (1909–2015)',
    },
    lesson_6: {
      cardImage: '/units/ks2_ww2/assets/st_pauls_blitz_damage_iwm_tr1693.jpg',
      heroCameo: '/units/ks2_ww2/assets/st_pauls_blitz_damage_iwm_tr1693.jpg',
      cameoAlt: "St Paul's Cathedral standing above bomb-damaged London rubble (1944)",
    },
    lesson_8: {
      cardImage: '/images/upgraded/ks2-ww2/l08_banner_land_girls_flax_harvest_d9617.jpg',
      cardPosition: 'center 35%',
    },
    lesson_9: {
      cardImage: '/units/ks2_ww2/assets/enigma_machine_bletchley.jpg',
      heroCameo: '/units/ks2_ww2/assets/alan_turing_portrait.jpg',
      cameoAlt: 'Alan Turing (1912–1954)',
    },
    lesson_11: {
      cardImage: '/units/ks2_ww2/assets/windermere_children_airlift_prague_1945.jpg',
    },
  },

  ks2_stone_to_iron_age: {
    lesson_1: {
      cardImage: '/units/ks2_stone_to_iron_age/assets/woolly_mammoth_reconstruction.jpg',
      heroCameo: '/units/ks2_stone_to_iron_age/assets/star_carr_antler_headdress.jpg',
      cameoAlt: '11,000-Year-Old Carved Red-Deer Antler Headdress from Star Carr',
    },
    lesson_2: {
      cardImage: '/units/ks2_stone_to_iron_age/assets/skara_brae_stone_dresser_hero.jpg',
    },
    lesson_3: {
      cardImage: '/units/ks2_stone_to_iron_age/assets/stonehenge_sarsen_trilithons.jpg',
    },
    lesson_4: {
      cardImage: '/units/ks2_stone_to_iron_age/assets/mold_bronze_age_gold_cape.jpg',
      heroCameo: '/units/ks2_stone_to_iron_age/assets/mold_bronze_age_gold_cape.jpg',
      cameoAlt: 'The Mold Bronze Age Gold Cape (c. 1900–1600 BC)',
    },
    lesson_5: {
      cardImage: '/units/ks2_stone_to_iron_age/assets/must_farm_stilt_village_dig.jpg',
    },
    lesson_6: {
      cardImage: '/units/ks2_stone_to_iron_age/assets/maiden_castle_earth_ramparts.jpg',
      heroCameo: '/units/ks2_stone_to_iron_age/assets/waterloo_bridge_horned_helmet.jpg',
      cameoAlt: 'The Waterloo Bridge Ceremonial Bronze Horned Helmet (British Museum)',
    },
  },

  ks2_ancient_egypt: {
    lesson_1: {
      cardImage: '/units/ks2_ancient_egypt/assets/nile_delta_satellite_space.jpg',
      heroCameo: '/units/ks2_ancient_egypt/assets/narmer_palette_unification.jpg',
      cameoAlt: 'The Carved Narmer Palette Uniting Upper and Lower Egypt (c. 3100 BC)',
    },
    lesson_2: {
      cardImage: '/units/ks2_ancient_egypt/assets/great_sphinx_giza_khafre.jpg',
    },
    lesson_3: {
      cardImage: '/units/ks2_ancient_egypt/assets/karnak_carved_hieroglyphs.jpg',
      cardPosition: 'center 40%',
      heroCameo: '/units/ks2_ancient_egypt/assets/rosetta_stone_three_scripts.jpg',
      cameoAlt: 'The Rosetta Stone Inscribed in Three Scripts (196 BC)',
    },
    lesson_4: {
      cardImage: '/units/ks2_ancient_egypt/assets/hunefer_weighing_of_the_heart.jpg',
      heroCameo: '/units/ks2_ancient_egypt/assets/anubis_jackal_shrine_statue.jpg',
      cameoAlt: 'Bronze and Gold-Leaf Statue of Anubis Facing a Kneeling Worshipper',
    },
    lesson_5: {
      cardImage: '/units/ks2_ancient_egypt/assets/abu_simbel_ramesses_temples.jpg',
      heroCameo: '/units/ks2_ancient_egypt/assets/queen_nefertiti_painted_bust.jpg',
      cameoAlt: 'Painted Limestone Royal Bust of Queen Nefertiti',
    },
    lesson_6: {
      cardImage: '/units/ks2_ancient_egypt/assets/tutankhamun_painted_chariot_chest.jpg',
      cardPosition: 'center 45%',
      heroCameo: '/units/ks2_ancient_egypt/assets/tutankhamun_golden_death_mask.jpg',
      cameoAlt: 'Golden Funerary Mask of Boy-Pharaoh Tutankhamun (KV62)',
    },
  },

  ks2_ancient_greece: {
    lesson_1: {
      cardImage: '/units/ks2_ancient_greece/assets/cape_sounion_poseidon_aegean.jpg',
    },
    lesson_2: {
      cardImage: '/units/ks2_ancient_greece/assets/pnyx_speakers_platform_athens.jpg',
      cardPosition: 'center 50%',
      heroCameo: '/units/ks2_ancient_greece/assets/pericles_helmeted_marble_bust.jpg',
      cameoAlt: 'Helmeted Marble Portrait Bust of Athenian Leader Pericles',
    },
    lesson_3: {
      cardImage: '/units/ks2_ancient_greece/assets/olympia_ancient_running_track.jpg',
      cardPosition: 'center 48%',
    },
    lesson_4: {
      cardImage: '/units/ks2_ancient_greece/assets/olympias_wooden_greek_trireme.jpg',
      heroCameo: '/units/ks2_ancient_greece/assets/spartan_warrior_leonidas_statue.jpg',
      cameoAlt: 'Marble Statue of a Helmeted Spartan Hoplite ("Leonidas")',
    },
    lesson_5: {
      cardImage: '/units/ks2_ancient_greece/assets/death_of_socrates_david_painting.jpg',
      heroCameo: '/units/ks2_ancient_greece/assets/hippocrates_inscribed_bust.jpg',
      cameoAlt: 'Inscribed Bronze Bust of Physician Hippocrates of Kos',
    },
    lesson_6: {
      cardImage: '/units/ks2_ancient_greece/assets/alexander_mosaic_bucephalus.jpg',
      heroCameo: '/units/ks2_ancient_greece/assets/alexander_heracles_silver_coin.jpg',
      cameoAlt: 'Silver Coin of Alexander the Great Wearing Heracles’s Lion Skin',
    },
  },

  ks2_early_islamic_baghdad: {
    lesson_1: {
      cardImage: '/images/upgraded/ks2-world/baghdad_l1_banner_samarra_malwiya_minaret.jpg',
      heroCameo: '/units/ks2_early_islamic_baghdad/assets/harun_al_rashid_gold_dinar.jpg',
      cameoAlt: 'Abbasid Gold Dinar Coin Minted in Baghdad',
    },
    lesson_2: {
      cardImage: '/images/upgraded/ks2-world/baghdad_l2_banner_mustansiriya_madrasah.jpg',
      cardPosition: 'center 35%',
    },
    lesson_3: {
      cardImage: '/units/ks2_early_islamic_baghdad/assets/al_zahrawi_surgical_tools_page.jpg',
      cardPosition: 'center 48%',
      heroCameo: '/units/ks2_early_islamic_baghdad/assets/al_khwarizmi_algebra_manuscript.jpg',
      cameoAlt: 'Arabic Manuscript Page from Al-Khwarizmi’s Kitab al-Jabr (Algebra)',
    },
    lesson_4: {
      cardImage: '/units/ks2_early_islamic_baghdad/assets/wasiti_camel_caravan_silk_road.jpg',
      heroCameo: '/units/ks2_early_islamic_baghdad/assets/abbasid_silver_dirham_coin.jpg',
      cameoAlt: 'Abbasid Silver Dirham Trade Coin Found Across Silk & Viking Routes',
    },
    lesson_5: {
      cardImage: '/units/ks2_early_islamic_baghdad/assets/islamic_geometric_star_tilework.jpg',
      heroCameo: '/units/ks2_early_islamic_baghdad/assets/gilded_enameled_mosque_lamp_met.jpg',
      cameoAlt: 'Gilded and Enamelled Islamic Glass Mosque Lamp',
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
      heroCameo: '/units/ks2_maya_civilisation/assets/king_pakal_jade_funerary_mask.jpg',
      cameoAlt: 'Green Jade Mosaic Funerary Mask of King K’inich Janaab’ Pakal',
    },
    lesson_3: {
      cardImage: '/units/ks2_maya_civilisation/assets/el_caracol_observatory_chichen_itza.jpg',
      heroCameo: '/units/ks2_maya_civilisation/assets/dresden_codex_bark_paper_numbers.jpg',
      cameoAlt: 'Painted Fig-Bark Page from the Maya Dresden Codex',
    },
    lesson_4: {
      cardImage: '/units/ks2_maya_civilisation/assets/copan_ballcourt_macaw_marker.jpg',
      heroCameo: '/units/ks2_maya_civilisation/assets/carved_maya_cacao_drinking_vase.jpg',
      cameoAlt: 'Classic Maya Cylinder Vase Used for Frothy Cacao Drinks',
    },
    lesson_5: {
      cardImage: '/units/ks2_maya_civilisation/assets/kukulkan_feathered_serpent_head.jpg',
      heroCameo: '/units/ks2_maya_civilisation/assets/palenque_terracotta_god_censer.jpg',
      cameoAlt: 'Tall Terracotta God-Effigy Incense Burner from Palenque',
    },
    lesson_6: {
      cardImage: '/units/ks2_maya_civilisation/assets/tulum_cliffside_coastal_maya_temple.jpg',
    },
  },

  ks2_crime_and_punishment: {
    lesson_1: {
      cardImage: '/units/ks2_crime_and_punishment/assets/roman_forum_basilica_law_court.jpg',
      heroCameo: '/units/ks2_crime_and_punishment/assets/bath_roman_lead_curse_tablet.jpg',
      cameoAlt: 'Folded Roman Lead Curse Tablet from Aquae Sulis (Bath)',
    },
    lesson_2: {
      cardImage: '/units/ks2_crime_and_punishment/assets/west_stow_anglo_saxon_village.jpg',
      heroCameo: '/units/ks2_crime_and_punishment/assets/ki_alfred_the_great.jpg',
      cameoAlt: 'Bronze Statue of King Alfred the Great at Winchester',
    },
    lesson_3: {
      cardImage: '/units/ks2_crime_and_punishment/assets/durham_cathedral_sanctuary_knocker.jpg',
      heroCameo: '/units/ks2_crime_and_punishment/assets/magna_carta_1215_british_library.jpg',
      cameoAlt: 'Original 1215 Sheepskin Exemplar of Magna Carta (British Library)',
    },
    lesson_4: {
      cardImage: '/units/ks2_crime_and_punishment/assets/banner_l4_tower_of_london_thames.jpg',
      heroCameo: '/units/ks2_crime_and_punishment/assets/guy_fawkes_lantern_ashmolean.jpg',
      cameoAlt: 'Guy Fawkes’s 1605 Sheet-Iron Dark Lantern (Ashmolean Museum)',
    },
    lesson_5: {
      cardImage: '/units/ks2_crime_and_punishment/assets/eighteenth_century_mail_stagecoach.jpg',
      heroCameo: '/units/ks2_crime_and_punishment/assets/ki_elizabeth_fry.jpg',
      cameoAlt: 'Quaker Prison Reformer Elizabeth Fry (1780–1845)',
    },
    lesson_6: {
      cardImage: '/units/ks2_crime_and_punishment/assets/banner_l6_new_scotland_yard_victorian.jpg',
      heroCameo: '/units/ks2_crime_and_punishment/assets/ki_robert_peel.jpg',
      cameoAlt: 'Home Secretary Sir Robert Peel, Founder of the 1829 Metropolitan Police',
    },
  },

  ks2_kingdom_of_benin: {
    lesson_1: {
      cardImage: "/units/ks2_kingdom_of_benin/assets/banner_l1_rainforest_nigeria_canopy.jpg",
      heroCameo: "/units/ks2_kingdom_of_benin/assets/ki_oba_ewuare_the_great.jpg",
      cameoAlt: "Oba Ewuare the Great (r. c. AD 1440–1473) — Warrior-Rebuilder of Golden Benin City, Nine Fortified Gates and Royal Craft Guilds",
    },
    lesson_2: {
      cardImage: "/units/ks2_kingdom_of_benin/assets/banner_l2_dapper_benin_city_panorama.jpg",
      heroCameo: "/units/ks2_kingdom_of_benin/assets/ki_queen_mother_idia.jpg",
      cameoAlt: "Queen Mother (Iyoba) Idia (c. AD 1500–1550) — Wise Political Strategist, Military Supporter and First Crowned Queen Mother of Benin",
    },
    lesson_3: {
      cardImage: "/units/ks2_kingdom_of_benin/assets/beeswax_honeycomb_lost_wax.jpg",
      heroCameo: "/units/ks2_kingdom_of_benin/assets/ki_oba_esigie.jpg",
      cameoAlt: "Oba Esigie (r. c. AD 1504–1550) — Diplomat-King Who Expanded Portuguese Trade, Lisbon Embassies and Lost-Wax Art",
    },
    lesson_4: {
      cardImage: "/units/ks2_kingdom_of_benin/assets/banner_l4_benin_leopard_pair_display.jpg",
      heroCameo: "/units/ks2_kingdom_of_benin/assets/ki_igun_brass_casters_guild.jpg",
      cameoAlt: "The Royal Brass-Casters’ Guild of Igun Street (Igun Eronmwon) — Hereditary Master Sculptors of Benin’s Lost-Wax Brass Plaques, Heads and Leopards",
    },
    lesson_5: {
      cardImage: "/units/ks2_kingdom_of_benin/assets/banner_l5_portuguese_caravel_ships_maritime.jpg",
      heroCameo: "/units/ks2_kingdom_of_benin/assets/ki_oba_ovonramwen.jpg",
      cameoAlt: "Oba Ovonramwen Nogbaisi (r. AD 1888–1914) — Defender of Benin’s Sovereignty During the February 1897 British Invasion",
    },
    lesson_6: {
      cardImage: "/units/ks2_kingdom_of_benin/assets/british_punitive_expedition_1897_troops.jpg",
      heroCameo: "/units/ks2_kingdom_of_benin/assets/ki_oba_ewuare_ii_edo_heritage.jpg",
      cameoAlt: "Oba Ewuare II and Living Edo Restitution Champions (2016–Present) — Fortieth Oba of Benin Leading Living Edo Culture and Welcoming Returned Bronzes",
    },
  },

  ks2_victorian_britain: {
    lesson_1: {
      cardImage: "/units/ks2_victorian_britain/assets/queen_victoria_coronation_1838_hayter.jpg",
      heroCameo: "/units/ks2_victorian_britain/assets/ki_queen_victoria.jpg",
      cameoAlt: "Queen Victoria (1819–1901) — Constitutional Monarch Whose Reign Saw Steam, Reform and Modern Britain Emerge",
    },
    lesson_2: {
      cardImage: "/units/ks2_victorian_britain/assets/industrial_mill_chimneys_lancashire.jpg",
      heroCameo: "/units/ks2_victorian_britain/assets/ki_isambard_kingdom_brunel.jpg",
      cameoAlt: "Isambard Kingdom Brunel (1806–1859) — Master Victorian Engineer of Railways, Bridges, Tunnels and Iron Ocean Steamships",
    },
    lesson_3: {
      cardImage: "/units/ks2_victorian_britain/assets/southwell_workhouse_brick_wings.jpg",
      heroCameo: "/units/ks2_victorian_britain/assets/ki_lord_shaftesbury.jpg",
      cameoAlt: "Anthony Ashley-Cooper, 7th Earl of Shaftesbury (1801–1885) — Parliamentary Champion of Child Miners, Mill Workers, Chimney Sweeps and Ragged Schools",
    },
    lesson_4: {
      cardImage: "/units/ks2_victorian_britain/assets/london_board_school_building_1870s.jpg",
      heroCameo: "/units/ks2_victorian_britain/assets/ki_thomas_barnardo.jpg",
      cameoAlt: "Dr Thomas John Barnardo (1845–1905) — Founder of Free East End Ragged Schools and Homes for Destitute Children",
    },
    lesson_5: {
      cardImage: "/units/ks2_victorian_britain/assets/opening_great_exhibition_1851_selous.jpg",
      heroCameo: "/units/ks2_victorian_britain/assets/ki_mary_seacole.jpg",
      cameoAlt: "Mary Seacole (1805–1881) — Jamaican-Scottish Nurse, Herbal Healer and Founder of the Crimean British Hotel",
    },
    lesson_6: {
      cardImage: "/units/ks2_victorian_britain/assets/birmingham_back_to_backs_courtyard.jpg",
      heroCameo: "/units/ks2_victorian_britain/assets/ki_ada_lovelace.jpg",
      cameoAlt: "Ada Lovelace (1815–1852) — Victorian Mathematician Who Published the World’s First Computer Algorithm (1843)",
    },
  },

  ks2_local_history_detective: {
    lesson_1: {
      cardImage: "/units/ks2_local_history_detective/assets/banner_l1_ordnance_survey_landscape.jpg",
      heroCameo: "/units/ks2_local_history_detective/assets/ki_william_conqueror_domesday.jpg",
      cameoAlt: "King William I and the 1086 Domesday Commissioners — Creators of the 1086 Domesday Book Recording Over 13,000 English Towns and Villages",
    },
    lesson_2: {
      cardImage: "/units/ks2_local_history_detective/assets/l2_p1_tudor_timber_jetty_house.jpg",
      heroCameo: "/units/ks2_local_history_detective/assets/ki_william_roy_ordnance_survey.jpg",
      cameoAlt: "Major-General William Roy (1726–1790) — Scottish Military Surveyor Whose Precision Triangulation Founded Britain’s Ordnance Survey",
    },
    lesson_3: {
      cardImage: "/units/ks2_local_history_detective/assets/banner_l3_parish_church_schoolhouse.jpg",
      heroCameo: "/units/ks2_local_history_detective/assets/ki_william_farr_victorian_census.jpg",
      cameoAlt: "Dr William Farr (1807–1883) — Victorian Census Pioneer Who Helped Shape Britain’s Every-Ten-Year Household Schedules",
    },
    lesson_4: {
      cardImage: "/units/ks2_local_history_detective/assets/l4_p1_historic_market_cross_hall.jpg",
      heroCameo: "/units/ks2_local_history_detective/assets/ki_octavia_hill_national_trust.jpg",
      cameoAlt: "Octavia Hill (1838–1912) — Victorian Housing Reformer and Co-Founder of the National Trust Saving Heritage and Green Spaces",
    },
    lesson_5: {
      cardImage: "/units/ks2_local_history_detective/assets/l5_p1_poppy_wreaths_cenotaph_remembrance.jpg",
      heroCameo: "/units/ks2_local_history_detective/assets/ki_fabian_ware_cwgc.jpg",
      cameoAlt: "Major-General Sir Fabian Ware (1869–1949) — Founder of the Commonwealth War Graves Commission Ensuring Equal Honour for Every Fallen Service Person",
    },
    lesson_6: {
      cardImage: "/units/ks2_local_history_detective/assets/l6_p1_british_pre_decimal_coins_shilling.jpg",
      heroCameo: "/units/ks2_local_history_detective/assets/ki_local_archivist_oral_historian.jpg",
      cameoAlt: "Community Archivists and Oral Historians (1947–Present) — Guardians of Local Maps, School Logbooks, Listed Building Records and Living Spoken Memories",
    },
  },

  // =========================================================================
  // KS3 Secondary Units — Iconic Focal Overrides Where Needed
  // =========================================================================
  water_and_sanitation: {
    lesson_1: {
      cardImage: "/images/ks3_was/was_l1_card_roman_aqueduct_segovia.jpg",
      heroCameo: "/images/ks3_was/was_l1_cameo_emperor_claudius_bust.jpg",
      cameoAlt: "Roman marble portrait bust of Emperor Claudius (reigned AD 41–54, Antikensammlung Berlin Sk 1965.10), whose AD 43 invasion brought walled towns, stone aqueducts, and public bathhouses to Roman Britain",
    },
    lesson_2: {
      cardImage: "/images/upgraded/ks3-early/was_l2_banner_medieval_plague_victims.jpg",
      cardPosition: "center 45%",
      heroCameo: "/images/ks3_was/was_l2_cameo_king_edward_iii_npg.jpg",
      cameoAlt: "Portrait of King Edward III of England (reigned 1327–1377, National Portrait Gallery NPG 4980), who issued the 1349 Royal Sanitary Writ ordering the Mayor of London to clear human waste and filth from the streets during the Black Death",
    },
    lesson_3: {
      cardImage: "/images/ks3_was/was_l3_card_great_plague_street_1665.jpg",
      heroCameo: "/images/ks3_was/was_l3_cameo_queen_elizabeth_i_phoenix_npg.jpg",
      cameoAlt: "Nicholas Hilliard, Queen Elizabeth I — The Phoenix Portrait (c. 1575, National Portrait Gallery NPG 190), godmother to Sir John Harington who had his 1596 flushing water closet installed at Richmond Palace",
    },
    lesson_4: {
      cardImage: "/images/ks3_was/was_l4_card_crossness_pumping_station.jpg",
      heroCameo: "/images/ks3_was/was_l4_cameo_michael_faraday_portrait.jpg",
      cameoAlt: "Professor Michael Faraday FRS (1791–1867, photographed by Maull & Polyblank, Wellcome Collection M0017169), who dropped white cards into the sewage-choked River Thames in July 1855 and warned The Times three years before the Great Stink",
    },
    lesson_5: {
      cardImage: "/images/ks3_was/was_l5_card_board_of_health_cholera_1832.jpg",
      heroCameo: "/images/ks3_was/was_l5_cameo_robert_koch_portrait.jpg",
      cameoAlt: "German bacteriologist Dr Robert Koch (1843–1910), who isolated the comma-shaped cholera bacterium (Vibrio cholerae) under the microscope in 1884, proving Dr John Snow and Louis Pasteur right",
    },
    lesson_6: {
      cardImage: "/images/upgraded/ks3-early/was_l6_banner_thames_embankment_1869.jpg",
      cardPosition: "center 48%",
      heroCameo: "/images/ks3_was/was_l6_cameo_benjamin_disraeli_millais_npg.jpg",
      cameoAlt: "Prime Minister Benjamin Disraeli, 1st Earl of Beaconsfield (painted by Sir John Everett Millais, 1881, National Portrait Gallery NPG 3241), whose government passed the landmark compulsory Public Health Act of 1875",
    },
  },

  medieval_england: {
    lesson_1: {
      cardImage: "/images/ks3_med7/med7_l1_card_bayeux_norman_fleet_scene38.jpg",
      heroCameo: "/images/ks3_med7/med7_l1_cameo_harold_coronation_bayeux.jpg",
      cameoAlt: "Bayeux Tapestry Scene 30 (Hic Residet Harold Rex Anglorum, c. 1070s): Newly crowned King Harold II Godwinson enthroned with royal crown, orb, and sceptre beside Archbishop Stigand",
    },
    lesson_2: {
      cardImage: "/images/ks3_med7/med7_l2_card_cliffords_tower_york_motte.jpg",
      heroCameo: "/images/ks3_med7/med7_l2_cameo_william_conqueror_bayeux.jpg",
      cameoAlt: "Bayeux Tapestry Scene 44 (c. 1070s): Duke William the Conqueror seated with raised sword of authority flanked by his half-brothers Bishop Odo of Bayeux and Count Robert of Mortain",
    },
    lesson_3: {
      cardImage: "/images/ks3_med7/med7_l3_card_canterbury_cathedral_towers.jpg",
      heroCameo: "/images/ks3_med7/med7_l3_cameo_thomas_becket_stained_glass.jpg",
      cameoAlt: "Medieval stained-glass portrait roundel of Archbishop Thomas Becket wearing mitre and archiepiscopal pallium inside Canterbury Cathedral (13th century)",
    },
    lesson_4: {
      cardImage: "/images/ks3_med7/med7_l4_card_runnymede_magna_carta_monument.jpg",
      heroCameo: "/images/ks3_med7/med7_l4_cameo_king_john_portrait.jpg",
      cameoAlt: "Crowned portrait engraving of King John of England (r. 1199–1216), whose military defeat in France, crushing feudal taxes, and clash with the barons led to the sealing of Magna Carta at Runnymede in June 1215",
    },
    lesson_5: {
      cardImage: "/images/ks3_med7/med7_l5_b1_tournai_black_death_coffins_1349.jpg",
      cardPosition: "center 38%",
      heroCameo: "/images/ks3_med7/med7_l5_cameo_king_richard_ii_westminster_portrait.jpg",
      cameoAlt: "Contemporary Westminster Abbey panel portrait of young King Richard II (r. 1377–1399) enthroned in ermine robes holding the royal orb and sceptre (c. 1390s)",
    },
  },

  monarchy_religion_power: {
    lesson_1: {
      cardImage: "/images/ks3_mrp/mrp_l1_card_field_of_cloth_of_gold_1520.jpg",
      heroCameo: "/images/ks3_mrp/mrp_l1_cameo_henry_viii_thyssen_holbein.jpg",
      cameoAlt: "King Henry VIII (1491–1547), painted on oak panel by Hans Holbein the Younger (c. 1537, Museo Nacional Thyssen-Bornemisza, Madrid), who severed England from papal authority through the 1534 Act of Supremacy",
    },
    lesson_2: {
      cardImage: "/images/eee/kt1/banner_l2_coronation_procession_1559.jpg",
      cardPosition: "center 68%",
      heroCameo: "/images/ks3_mrp/mrp_l2_cameo_elizabeth_darnley_npg2082.jpg",
      cameoAlt: "Queen Elizabeth I (1533–1603), The Darnley Portrait (c. 1575, National Portrait Gallery NPG 2082), architect of the 1559 Protestant 'Middle Way' Religious Settlement",
    },
    lesson_3: {
      cardImage: "/images/ks3_mrp/mrp_l3_card_armada_gravelines_broadsides_1588.jpg",
      heroCameo: "/images/eee/kt2/charles_howard_nottingham_admiral.jpg",
      cameoAlt: "Charles Howard, 1st Earl of Nottingham and 2nd Baron Howard of Effingham (1536–1624), Lord High Admiral of England who commanded Queen Elizabeth I's fleet aboard the Ark Royal against the 1588 Spanish Armada",
    },
    lesson_4: {
      cardImage: "/images/ks3_mrp/mrp_l4_card_cromwell_at_dunbar_gow.jpg",
      heroCameo: "/images/ks3_fbe/fbe_l3_cameo_oliver_cromwell_cooper.jpg",
      cameoAlt: "Oliver Cromwell (1599–1658) in steel armour (after Samuel Cooper, 1656, National Portrait Gallery NPG 3065), New Model Army cavalry commander at Naseby and Lord Protector of the Commonwealth",
    },
    lesson_5: {
      cardImage: "/images/ks3_mrp/mrp_l5_card_charles_i_house_of_commons_copley.jpg",
      heroCameo: "/images/ks3_mrp/mrp_l5_cameo_john_locke_kneller_1697.jpg",
      cameoAlt: "John Locke (1632–1704), English constitutional philosopher whose Two Treatises of Government (1689) defended parliamentary consent and the Glorious Revolution (painted by Sir Godfrey Kneller, 1697, State Hermitage Museum)",
    },
  },

  great_war: {
    lesson_1: {
      cardImage: "/images/great_war/gw1_l1_b1_bismarck_napoleon_iii_sedan_1870.jpg",
      heroCameo: "/images/great_war/gw1_l1_cameo_bismarck_lenbach.jpg",
      cameoAlt: "Prince Otto von Bismarck (1815–1898), Minister-President of Prussia and first Chancellor of the German Empire, wearing Halberstadt Cuirassier uniform (Franz von Lenbach, 1890)",
    },
    lesson_2: {
      cardImage: "/units/great_war/assets/sms_panther_agadir_1911.jpg",
      heroCameo: "/images/great_war/gw1_l2_cameo_kaiser_wilhelm_ii.jpg",
      cameoAlt: "Kaiser Wilhelm II (1859–1941), German Emperor who dismissed Bismarck in 1890 to pursue aggressive overseas Weltpolitik and \"a place in the sun\" (1902 portrait)",
    },
    lesson_3: {
      cardImage: "/images/hms_dreadnought_1906.jpg",
      heroCameo: "/images/great_war/gw1_l3_cameo_jackie_fisher.jpg",
      cameoAlt: "Admiral of the Fleet Sir John \"Jackie\" Fisher (1841–1920), First Sea Lord of the Royal Navy who championed HMS Dreadnought in 1906",
    },
    lesson_4: {
      cardImage: "/images/upgraded/ks3-empire-gw/gw1_l4_banner_congress_of_berlin_1878_werner.jpg",
      cardPosition: "center 45%",
      heroCameo: "/units/great_war/assets/alfred_von_schlieffen.jpg",
      cameoAlt: "Field Marshal Count Alfred von Schlieffen (1833–1913), Chief of the Imperial German General Staff (1891–1906) who devised the 1905 plan to knock out France via Belgium",
    },
    lesson_5: {
      cardImage: "/images/upgraded/ks3-empire-gw/gw1_l5_banner_sarajevo_arrest_28_june_1914.jpg",
      cardPosition: "center 30%",
      heroCameo: "/images/great_war/gw1_l5_cameo_archduke_franz_ferdinand.jpg",
      cameoAlt: "Archduke Franz Ferdinand of Austria-Este (1863–1914), Heir Presumptive to the Austro-Hungarian throne whose assassination in Sarajevo ignited the July Crisis",
    },
    lesson_6: {
      cardImage: "/images/great_war/gw1_l6_b4_chain_of_friendship_1914.jpg",
      heroCameo: "/images/great_war/gw1_l6_cameo_tsar_nicholas_ii.jpg",
      cameoAlt: "Tsar Nicholas II of Russia (1868–1918), painted by Valentin Serov (1900, Tretyakov Gallery), whose 30 July 1914 general mobilisation order to defend Serbia triggered German war declarations",
    },
  },

  great_war_part2: {
    lesson_1_enlistment: {
      cardImage: "/images/upgraded/ks3-empire-gw/gw2_l1_banner_lincolnshire_recruits_1914_q53285.jpg",
      cardPosition: "center 45%",
      heroCameo: "/images/great_war_part2/gw2_l1_cameo_lord_kitchener_portrait.jpg",
      cameoAlt: "Field Marshal Horatio Herbert Kitchener, 1st Earl Kitchener (1850–1916), Secretary of State for War who foresaw a multi-year conflict and launched the August 1914 appeal for New Army volunteers",
    },
    lesson_2_trenches_haig: {
      cardImage: "/images/upgraded/ks3-empire-gw/gw2_l2_banner_somme_advance_ginchy_1916_q1302.jpg",
      cardPosition: "center 52%",
      heroCameo: "/images/great_war_part2/gw2_l2_cameo_douglas_haig_portrait.jpg",
      cameoAlt: "Field Marshal Sir Douglas Haig (1861–1928), Commander-in-Chief of the British Expeditionary Force on the Western Front from December 1915 to 1918 (Library of Congress Bain Collection)",
    },
    lesson_3_empire_troops: {
      cardImage: "/images/great_war_part2/gw2_l3_b1_indian_mg_crew_flanders_1914.jpg",
      heroCameo: "/images/great_war_part2/gw2_l3_cameo_maharaja_pratap_singh_1914.jpg",
      cameoAlt: "Lieutenant-General Maharaja Sir Pratap Singh of Idar (1845–1922), veteran seventy-year-old Rajput commander who served alongside the Indian Expeditionary Force in France and Flanders in 1914–1915",
    },
    lesson_4_home_front_dora: {
      cardImage: "/images/great_war_part2/gw2_l4_b3_forbes_the_munition_girls_1918.jpg",
      heroCameo: "/images/great_war_part2/gw2_l4_cameo_david_lloyd_george_portrait.jpg",
      cameoAlt: "David Lloyd George (1863–1945), appointed Britain’s first Minister of Munitions during the May 1915 Shell Crisis before serving as wartime Coalition Prime Minister from December 1916",
    },
    lesson_5_versailles: {
      cardImage: "/images/great_war_part2/gw2_l5_b0_compiegne_armistice_carriage_1918.jpg",
      heroCameo: "/images/great_war_part2/gw2_l5_cameo_georges_clemenceau_portrait.jpg",
      cameoAlt: "French Prime Minister Georges Clemenceau (“The Tiger”, 1841–1929), President of the 1919 Paris Peace Conference who demanded French border security and heavy German reparations (Agence Rol, BnF Gallica)",
    },
  },

  interwar_ww2: {
    l1_collapse_of_democracy: {
      cardImage: "/images/interwar_ww2/l01_banner_march_on_rome_1922.jpg",
      cardPosition: "center 35%",
      heroCameo: "/images/interwar_ww2/ki_mussolini.jpg",
      cameoAlt: "Benito Mussolini (1883–1945), founder of Italian Fascism who seized power after the October 1922 March on Rome and ended multi-party democracy in Italy",
    },
    l2_appeasement_road_to_war: {
      cardImage: "/images/interwar_ww2/l02_banner_anschluss_vienna_1938.jpg",
      cardPosition: "center 35%",
      heroCameo: "/images/interwar_ww2/ki_chamberlain.jpg",
      cameoAlt: "Neville Chamberlain (1869–1940), British Prime Minister who signed the September 1938 Munich Agreement seeking peace while accelerating Radar and Spitfire production",
    },
    l3_1940_survival_and_blitz: {
      cardImage: "/images/interwar_ww2/l03_b3_spitfire_raf.jpg",
      cardPosition: "center 40%",
      heroCameo: "/images/interwar_ww2/ki_churchill.jpg",
      cameoAlt: "Winston Churchill (1874–1965), Prime Minister from May 1940 whose leadership forged an All-Party Coalition during Dunkirk, the Battle of Britain, and the Blitz",
    },
    l4_global_turning_points: {
      cardImage: "/images/interwar_ww2/l04_b4_dday_normandy_1944.jpg",
      cardPosition: "center 40%",
      heroCameo: "/images/interwar_ww2/ki_alan_turing.jpg",
      cameoAlt: "Alan Turing (1912–1954), Bletchley Park mathematician whose Bombe machines broke German Enigma ciphers and helped Allied convoys survive the 1943 Atlantic crisis",
    },
    l5_empire_commonwealth_victory: {
      cardImage: "/images/interwar_ww2/l05_banner_indian_army_burma_1944.jpg",
      cardPosition: "center 35%",
      heroCameo: "/images/interwar_ww2/ki_haile_selassie.jpg",
      cameoAlt: "Emperor Haile Selassie I of Ethiopia (1892–1975), whose country was liberated in 1941 alongside East African, West African, and Indian Allied troops",
    },
    l6_pacific_atomic_aftermath: {
      cardImage: "/images/interwar_ww2/l06_b5_yalta_big_three_1945.jpg",
      cardPosition: "center 30%",
      heroCameo: "/images/interwar_ww2/ki_noor_inayat_khan.jpg",
      cameoAlt: "Noor Inayat Khan GC (1914–1944), SOE radio operator and descendant of Tipu Sultan who served clandestinely in occupied Paris until her execution at Dachau",
    },
  },

  medieval_world_connected: {
    l1_baghdad_cairo_cordoba: {
      cardImage: "/images/medieval_world_connected/l01_b1_hariri_baghdad_library.jpg",
      cardPosition: "center 35%",
      heroCameo: "/images/medieval_world_connected/l01_b4_astrolabe_met.jpg",
      cameoAlt: "Brass Islamic planispheric astrolabe used across Baghdad, Cairo, and Al-Andalus to measure stars, time, and mathematical latitude (Met, CC0)",
    },
    l2_silk_roads_indian_ocean: {
      cardImage: "/images/medieval_world_connected/l02_b3_hulagu_baghdad_1258.jpg",
      cardPosition: "center 35%",
      heroCameo: "/images/medieval_world_connected/l02_src_c_mongol_paiza_met.jpg",
      cameoAlt: "Yuan dynasty iron-and-silver safe-conduct pass (paiza) inscribed in Phakpa script protecting travellers across the Pax Mongolica (Met 1993.256, CC0)",
    },
    l3_first_crusade_1095_1099: {
      cardImage: "/images/medieval_world_connected/l03_b4_crusaders_embarking.jpg",
      cardPosition: "center 40%",
      heroCameo: "/images/medieval_world_connected/l03_src_b_alexios_komnenos.jpg",
      cameoAlt: "Twelfth-century Vatican manuscript miniature of Byzantine Emperor Alexios I Komnenos, whose 1095 appeal triggered unforeseen consequences (Vat.gr.666, PD)",
    },
    l4_crusader_states_coexistence: {
      cardImage: "/images/medieval_world_connected/l04_b1_melisende_psalter_bl.jpg",
      cardPosition: "center 40%",
      heroCameo: "/images/medieval_world_connected/l04_src_e_shajar_al_durr_dinar.jpg",
      cameoAlt: "Gold dinar minted in Cairo in 1250 for Sultan Shajar al-Durr (‘Queen of the Muslims’), whose Mamluk forces defeated Louis IX and ended Outremer (PD)",
    },
    l5_mansa_musa_mali_timbuktu: {
      cardImage: "/images/medieval_world_connected/l05_b4_djinguereber_mosque.jpg",
      cardPosition: "center 40%",
      heroCameo: "/images/medieval_world_connected/l05_cameo_timbuktu_astronomy_math.jpg",
      cameoAlt: "Double-folio Timbuktu astronomy and mathematics manuscript written in Maghrebi Arabic script with red-and-black zodiac wheels and lunar calculation charts (Public Domain)",
    },
    l6_connected_worlds_before_1500: {
      cardImage: "/images/medieval_world_connected/l06_b3_benin_oba_head_met.jpg",
      cardPosition: "center 30%",
      heroCameo: "/images/medieval_world_connected/l06_src_b_kilwa_coins.jpg",
      cameoAlt: "Medieval Swahili Coast coins of the Kilwa Sultanate linking Great Zimbabwe gold to Red Sea, Indian, and Chinese trade routes (CC BY-SA 4.0)",
    },
  },

  age_of_revolutions: {
    l1_fall_of_old_regime: {
      cardImage: "/images/age_of_revolutions/l01_b1_awakening_third_estate_1789.jpg",
      cardPosition: "center 35%",
      heroCameo: "/images/age_of_revolutions/l01_b5_womens_march_versailles_1789.jpg",
      cameoAlt: "Parisian market women armed with pikes dragging artillery along the road to Versailles on 5 October 1789 (BnF / Wikimedia, Public Domain)",
    },
    l2_liberty_equality_or_terror: {
      cardImage: "/images/age_of_revolutions/l02_b4_death_of_marat_1793.jpg",
      cardPosition: "center 35%",
      heroCameo: "/images/age_of_revolutions/ki_olympe_de_gouges.jpg",
      cameoAlt: "Olympe de Gouges (1748–1793), French playwright and author of the 1791 Declaration of the Rights of Woman",
    },
    l3_napoleon_bonaparte: {
      cardImage: "/images/age_of_revolutions/l03_b1_coronation_napoleon_david.jpg",
      cardPosition: "center 35%",
      heroCameo: "/images/age_of_revolutions/l03_b3_goya_third_of_may_1808.jpg",
      cameoAlt: "Francisco de Goya, The Third of May 1808 in Madrid (1814, Museo del Prado, Public Domain)",
    },
    l4_revolution_abroad_reform_home: {
      cardImage: "/images/age_of_revolutions/l04_b1_delacroix_liberty_1830.jpg",
      cardPosition: "center 30%",
      heroCameo: "/images/age_of_revolutions/ki_mary_wollstonecraft.jpg",
      cameoAlt: "Mary Wollstonecraft (1759–1797), British philosopher and author of A Vindication of the Rights of Woman (1792)",
    },
    l5_petitions_to_deeds_not_words: {
      cardImage: "/images/age_of_revolutions/l05_banner_womens_sunday_1908.jpg",
      cardPosition: "center 35%",
      heroCameo: "/images/age_of_revolutions/ki_sophia_duleep_singh.jpg",
      cameoAlt: "Princess Sophia Duleep Singh (1876–1948), Indian suffragette and Women’s Tax Resistance League campaigner",
    },
    l6_militancy_martyrdom_backlash: {
      cardImage: "/images/age_of_revolutions/l06_b3_cat_and_mouse_poster_1914.jpg",
      cardPosition: "center 35%",
      heroCameo: "/images/age_of_revolutions/l06_b4_davison_funeral_1913.jpg",
      cameoAlt: "Six thousand women marching through London in the funeral procession of Emily Wilding Davison, 14 June 1913 (Library of Congress, Public Domain)",
    },
    l7_war_1918_and_equal_vote: {
      cardImage: "/images/age_of_revolutions/l07_b1_canary_girls_1917.jpg",
      cardPosition: "center 35%",
      heroCameo: "/images/age_of_revolutions/ki_sylvia_pankhurst.jpg",
      cameoAlt: "Sylvia Pankhurst (1882–1960), East London working-class suffrage organiser and campaigner for full adult equality",
    },
  },

  first_british_empire: {
    lesson_1: {
      cardImage: "/images/ks3_fbe/fbe_l1_card_clive_mir_jafar_plassey_hayman.jpg",
      heroCameo: "/images/ks3_fbe/fbe_l1_cameo_emperor_jahangir_bichitr.jpg",
      cameoAlt: "Mughal Emperor Jahangir (r. 1605–1627) enthroned atop an allegorical hourglass before a golden solar halo while King James I of England waits among tributary rulers below (painted by imperial artist Bichitr, c. 1615–1618, Freer Gallery of Art)",
    },
    lesson_2: {
      cardImage: "/images/ks3_fbe/fbe_l2_card_turner_slave_ship_1840.jpg",
      heroCameo: "/images/ks3_fbe/fbe_l2_cameo_granville_sharp_portrait.jpg",
      cameoAlt: "Profile portrait engraving of British abolitionist campaigner Granville Sharp (1735–1813), who fought chattel slavery in the English courts and exposed the 1781 Zong slave-ship massacre alongside Olaudah Equiano",
    },
    lesson_3: {
      cardImage: "/images/upgraded/ks3-early/fbe_l3_banner_roaring_river_jamaica_1778.jpg",
      cardPosition: "center 55%",
      heroCameo: "/images/ks3_fbe/fbe_l3_cameo_oliver_cromwell_cooper.jpg",
      cameoAlt: "Lord Protector Oliver Cromwell (1599–1658) in steel armour (after Samuel Cooper, 1656, National Portrait Gallery), whose 1655 Western Design expedition seized Jamaica from Spain and sparked Maroon mountain resistance",
    },
    lesson_4: {
      cardImage: "/images/upgraded/ks3-early/fbe_l4_banner_revere_boston_landing_1768.jpg",
      cardPosition: "center 45%",
      heroCameo: "/images/king_george_iii.jpg",
      cameoAlt: "Coronation portrait of King George III (r. 1760–1820) in gold-embroidered robes and ermine mantle (Allan Ramsay, 1762), whose ministers sought to tax the Thirteen Colonies after the Seven Years’ War",
    },
    lesson_5: {
      cardImage: "/images/ks3_fbe/fbe_l5_card_treaty_of_paris_commissioners_west_1783.jpg",
      heroCameo: "/images/ks3_fbe/fbe_l5_cameo_george_washington_stuart.jpg",
      cameoAlt: "General George Washington (1732–1799), Commander-in-Chief of the Continental Army who besieged British forces at Yorktown in 1781 and became first President of the United States (Gilbert Stuart, 1796)",
    },
    lesson_6: {
      cardImage: "/images/ks3_fbe/fbe_l6_card_saint_domingue_1802.jpg",
      heroCameo: "/images/ks3_fbe/fbe_ki_toussaint_louverture_portrait.jpg",
      cameoAlt: "Bust-length portrait engraving of General Toussaint Louverture (c. 1743–1803) in plumed revolutionary bicorne, supreme commander of Saint-Domingue whose victories defeated Spanish, British, and French armies",
    },
    lesson_7: {
      cardImage: "/images/ks3_fbe/fbe_l7_banner_antislavery_convention_haydon.jpg",
      cardPosition: "center 35%",
      heroCameo: "/images/ks3_fbe/fbe_l7_s2_thomas_fowell_buxton_portrait.jpg",
      cameoAlt: "Engraved oval portrait of Thomas Fowell Buxton MP (1786–1845), who steered the 1833 Slavery Abolition Act through the House of Commons following Sam Sharpe's Jamaican Baptist War and 1.3 million British petition signatures",
    },
  },

  industrialisation_and_empire: {
    lesson_1: {
      cardImage: "/images/upgraded/ks3-empire-gw/ind_l1_banner_iron_bridge_coalbrookdale.jpg",
      cardPosition: "center 55%",
      heroCameo: "/images/ks3_ind/ind_l1_cameo_matthew_boulton_beechey.jpg",
      cameoAlt: "Matthew Boulton FRS (1728–1809), Birmingham industrialist and Soho Manufactory partner of James Watt who commercialised rotary steam power across Britain (engraved by William Sharp after Sir William Beechey, 1801, Wellcome Collection V0006455)",
    },
    lesson_2: {
      cardImage: "/images/ks3_ind/ind_l2_card_dinner_hour_wigan_1874.jpg",
      heroCameo: "/images/ks3_ind/ind_l2_cameo_sir_richard_arkwright.jpg",
      cameoAlt: "Sir Richard Arkwright (1732–1792), pioneer of the regimented mechanised cotton-mill factory system at Cromford, painted by Joseph Wright of Derby (c. 1790)",
    },
    lesson_3: {
      cardImage: "/images/ks3_ind/ind_l3_card_abbey_mills_pumping_station.jpg",
      heroCameo: "/images/ks3_ind/ind_l3_cameo_john_snow_1856.jpg",
      cameoAlt: "Dr John Snow (1813–1858), London physician whose 1854 Soho Broad Street water-pump investigation proved that cholera spread through sewage-contaminated water rather than foul-smelling miasma (1856 portrait, Wellcome Collection M0009238)",
    },
    lesson_4: {
      cardImage: "/images/upgraded/ks3-empire-gw/ind_l4_banner_peterloo_st_peters_field_1819.jpg",
      heroCameo: "/images/ks3_ind/ind_l4_cameo_henry_hunt_cup_1819.jpg",
      cameoAlt: "1819 Staffordshire lustreware portrait cup of radical speaker Henry \"Orator\" Hunt (1773–1835) inscribed \"HUNT AND LIBERTY\", made to commemorate his arrest on the hustings at the Peterloo Massacre (British Museum)",
    },
    lesson_5: {
      cardImage: "/images/upgraded/ks3-empire-gw/ind_l5_banner_reformed_house_of_commons_1833.jpg",
      heroCameo: "/images/ks3_ind/ind_l5_cameo_feargus_oconnor_1847.jpg",
      cameoAlt: "Feargus O’Connor MP (1796–1855), charismatic Chartist orator, founder of the Northern Star newspaper, and organiser of the April 1848 Kennington Common mass rally",
    },
  },

  australia: {
    lesson_1: {
      cardImage: "/images/ks3_aus/aus_l1_card_endeavour_bark_new_holland.jpg",
      heroCameo: "/images/ks3_aus/aus_l1_cameo_sir_joseph_banks_portrait.jpg",
      cameoAlt: "Sir Joseph Banks (1743–1820), Royal Society naturalist aboard HMS Endeavour at Botany Bay in 1770 who later urged Parliament to establish a convict colony in New South Wales (engraved by Niccolò Schiavonetti after Thomas Phillips RA, 1812)",
    },
    lesson_2: {
      cardImage: "/images/ks3_aus/aus_l2_card_founding_australia_sydney_cove_1788.jpg",
      heroCameo: "/images/ks3_aus/aus_l2_cameo_arthur_phillip_wheatley_1786.jpg",
      cameoAlt: "Captain Arthur Phillip RN (1738–1814), commander of the 1787–1788 First Fleet and first Governor of New South Wales, holding a 1787 plan of the colony (oil portrait by Francis Wheatley, 1786, State Library of New South Wales ML 124)",
    },
    lesson_3: {
      cardImage: "/images/ks3_aus/aus_l3_card_taking_bennelong_colbee_1789.jpg",
      heroCameo: "/images/ks3_aus/aus_l3_cameo_governor_philip_gidley_king.jpg",
      cameoAlt: "Governor Philip Gidley King RN (1758–1808), third Governor of New South Wales who issued the May 1801 government proclamation outlawing Bidjigal resistance leader Pemulwuy during the Hawkesbury Frontier War (State Library of New South Wales)",
    },
    lesson_4: {
      cardImage: "/images/ks3_aus/aus_l4_card_ouse_river_tasmania_glover_1838.jpg",
      heroCameo: "/images/ks3_aus/aus_l4_cameo_woureddy_duterrau_1834.jpg",
      cameoAlt: "Woureddy (d. 1842), senior Nuennonne (Palawa) warrior, storyteller, and husband of Truganini who survived Tasmania's Black War before forced exile to Wybalenna on Flinders Island (oil portrait by Benjamin Duterrau, 1834, British Museum Oc2006,Ptg.22)",
    },
    lesson_5: {
      cardImage: "/images/ks3_aus/aus_l5_card_forest_creek_diggings_gill_1852.jpg",
      heroCameo: "/images/ks3_aus/aus_l5_cameo_peter_lalor_portrait.jpg",
      cameoAlt: "Peter Lalor (1827–1889), Irish-born Ballarat miner elected leader of the 1854 Eureka Stockade rebellion who lost his left arm in the fighting before winning election to the Victorian Parliament in 1855 (portrait after Ludwig Becker, 1856)",
    },
  },

  second_british_empire: {
    lesson_1: {
      cardImage: "/images/ks3_sbe/sbe_l1_card_hms_victory_portsmouth.jpg",
      heroCameo: "/images/ks3_sbe/sbe_l1_cameo_horatio_nelson_abbott.jpg",
      cameoAlt: "Vice-Admiral Horatio, Lord Nelson (1758–1805), painted by Lemuel Francis Abbott (1797, National Portrait Gallery NPG 394), whose 1805 victory at Cape Trafalgar secured a century of Royal Navy ocean mastery",
    },
    lesson_2: {
      cardImage: "/images/east_india_house.jpg",
      heroCameo: "/images/ks3_sbe/sbe_l2_cameo_robert_clive_dance.jpg",
      cameoAlt: "Robert Clive, 1st Baron Clive (1725–1774), painted by Nathaniel Dance (National Portrait Gallery NPG 39), who secured the 1765 Bengal Diwani giving the East India Company sovereign tax-collecting power",
    },
    lesson_3: {
      cardImage: "/images/ks3_sbe/sbe_l3_card_cashmere_gate_delhi_1858.jpg",
      heroCameo: "/images/ks3_sbe/sbe_l3_cameo_rani_lakshmibai_equestrian.jpg",
      cameoAlt: "Contemporary Indian equestrian gouache painting of Rani Lakshmibai of Jhansi (1828–1858) armed on a rearing white charger (c. 1860), celebrated commander of the 1857–1858 Indian Rebellion",
    },
    lesson_4: {
      cardImage: "/images/ks3_sbe/sbe_l4_card_battle_of_isandlwana_fripp.jpg",
      heroCameo: "/images/ks3_sbe/sbe_l4_cameo_cecil_rhodes_portrait.jpg",
      cameoAlt: "Cecil John Rhodes (1853–1902), De Beers diamond financier, founder of the Chartered British South Africa Company, and Prime Minister of the Cape Colony who championed 'Cape to Cairo' imperial expansion",
    },
    lesson_5: {
      cardImage: "/images/upgraded/ks3-empire-gw/sbe_l5_banner_suez_canal_opening_1869.jpg",
      cardPosition: "center 55%",
      heroCameo: "/images/ks3_sbe/sbe_l5_cameo_lord_curzon_viceroy.jpg",
      cameoAlt: "George Nathaniel Curzon, 1st Marquess Curzon of Kedleston (1859–1925), Viceroy of India from 1899 to 1905 in ceremonial Star of India robes, chief defender of Britain’s imperial 'civilising' mission (Library of Congress)",
    },
    lesson_6: {
      cardImage: "/images/aqa_migration_empires/l13_b3_suez_crisis_cairo_nasser_1956.jpg",
      cardPosition: "center 25%",
      heroCameo: "/images/aqa_migration_empires/l13_b5_kwame_nkrumah_ghana.jpg",
      cameoAlt: "Kwame Nkrumah (1909–1972), leader of Ghana’s independence movement who became Prime Minister of the first sub-Saharan African colony to win freedom from British rule in March 1957",
    },
  },

  the_shoah: {
    lesson_1: {
      cardImage: "/images/upgraded/ks3-modern/shoah_l1_block1_tarbut_school_poland_1933.jpg",
      heroCameo: "/images/the_shoah/shoah_l1_cameo_albert_einstein_1921.jpg",
      cameoAlt: "German-Jewish physicist and 1921 Nobel Prize laureate Professor Albert Einstein (1879–1955) lecturing at a chalkboard in 1921 (photographed by Ferdinand Schmutzer), exemplifying Jewish scientific and cultural contributions in Central Europe before 1933",
    },
    lesson_2: {
      cardImage: "/images/the_shoah/shoah_l2_b0_sa_boycott_shop_window_1933.jpg",
      heroCameo: "/images/the_shoah/shoah_l2_cameo_leo_baeck_bust.jpg",
      cameoAlt: "Bronze portrait bust of Rabbi Dr Leo Baeck (1873–1956), scholar and President of the Reichsvertretung der Deutschen Juden who led and defended Germany’s persecuted Jewish community from 1933 until his deportation to Theresienstadt",
    },
    lesson_3: {
      cardImage: "/images/the_shoah/shoah_l3_b3_krochmalna_street_warsaw_ghetto.jpg",
      heroCameo: "/images/the_shoah/shoah_l3_cameo_janusz_korczak.jpg",
      cameoAlt: "Polish-Jewish paediatrician, children’s author, and Warsaw Ghetto orphanage director Dr Janusz Korczak (Henryk Goldszmit, 1878–1942), who refused offers of personal escape in August 1942 so he would not abandon his 192 Jewish orphans on the deportation train to Treblinka",
    },
    lesson_4: {
      cardImage: "/images/upgraded/ks3-modern/shoah_l4_banner_barbarossa_eastern_front_1941.jpg",
      cardPosition: "center 45%",
      heroCameo: "/images/the_shoah/shoah_l4_cameo_benjamin_ferencz_nuremberg.jpg",
      cameoAlt: "Twenty-seven-year-old US Chief Prosecutor Benjamin B. Ferencz (1920–2023) at the Nuremberg Einsatzgruppen Trial (1947–1948), where captured SS daily tally reports convicted mobile killing squad commanders of murdering over one million civilians",
    },
    lesson_5: {
      cardImage: "/images/the_shoah/shoah_l5_b3_warsaw_ghetto_uprising_burning_1943.jpg",
      heroCameo: "/images/the_shoah/shoah_l5_cameo_marek_edelman.jpg",
      cameoAlt: "Marek Edelman (1919–2009), co-founder and surviving deputy commander of the Jewish Combat Organisation (ŻOB) during the April–May 1943 Warsaw Ghetto Uprising after commander Mordechai Anielewicz fell at Miła 18",
    },
    lesson_6: {
      cardImage: "/images/the_shoah/shoah_l6_b4_auschwitz_birkenau_aerial_1944_nara.jpg",
      heroCameo: "/images/the_shoah/shoah_l6_cameo_raoul_wallenberg.jpg",
      cameoAlt: "Swedish diplomat Raoul Wallenberg (1912–c. 1947) at his desk in 1944, who issued thousands of protective Swedish Schutz-Pass documents and established safe houses in Budapest to rescue tens of thousands of Hungarian Jews",
    },
    lesson_7: {
      cardImage: "/images/upgraded/ks3-modern/shoah_l7_banner_nuremberg_courtroom_600.jpg",
      cardPosition: "center 45%",
      heroCameo: "/images/the_shoah/shoah_l7_cameo_robert_jackson_nuremberg.jpg",
      cameoAlt: "United States Supreme Court Justice and Chief Prosecutor Robert H. Jackson (1892–1954) addressing the International Military Tribunal from the podium in Courtroom 600 at Nuremberg (November 1945)",
    },
  },

  cold_war: {
    lesson_1: {
      cardImage: "/images/gcse_cold_war/tehran_conference_1943.jpg",
      heroCameo: "/images/ks3_cold_war/cw_l1_cameo_stalin_portrait_1942.jpg",
      cameoAlt: "Soviet Premier Joseph Stalin (1878–1953) seated at his Kremlin desk in tunic and riding boots (c. 1942, U.S. Office of War Information / Library of Congress)",
    },
    lesson_2: {
      cardImage: "/images/gcse_cold_war/kt1/cw_l1_banner_cecilienhof_potsdam.jpg",
      heroCameo: "/images/ks3_cold_war/cw_l2_cameo_truman_portrait_1945.jpg",
      cameoAlt: "U.S. President Harry S. Truman (1884–1972), who succeeded Franklin D. Roosevelt in April 1945 and confronted Joseph Stalin at the July 1945 Potsdam Conference",
    },
    lesson_3: {
      cardImage: "/images/ks3_cold_war/cw_l3_b4_eisenhower_shape_nato_nara.jpg",
      heroCameo: "/images/gcse_cold_war/kt1/cw_l2_iconic_truman_churchill_fulton_1946.jpg",
      cameoAlt: "Winston Churchill flashing his V-for-Victory sign beside President Harry S. Truman aboard the special train to Fulton, Missouri before delivering the \"Iron Curtain\" speech (March 1946, NARA)",
    },
    lesson_4: {
      cardImage: "/images/gcse_cold_war/kt2/cw_l6_banner_us_navy_quarantine_1962.jpg",
      heroCameo: "/images/ks3_cold_war/cw_l4_cameo_jfk_white_house_portrait_1963.jpg",
      cameoAlt: "U.S. President John F. Kennedy (1917–1963), whose naval quarantine and secret back-channel diplomacy steered the October 1962 Cuban Missile Crisis away from nuclear war (Cecil Stoughton, White House)",
    },
    lesson_5: {
      cardImage: "/images/usa/kt3/usa_l11_b3_ranch_hand_c123_agent_orange_run.jpg",
      heroCameo: "/units/usa/assets/sources/portraits/ho_chi_minh.jpg",
      cameoAlt: "Vietnamese revolutionary and North Vietnamese President Ho Chi Minh (1890–1969), who led communist independence struggles against French colonial rule and American containment",
    },
    lesson_6: {
      cardImage: "/images/gcse_cold_war/kt3/cw_l12_banner_brandenburg_gate_wall_1989.jpg",
      heroCameo: "/images/ks3_cold_war/cw_l6_s4_gorbachev_white_house_1987.jpg",
      cameoAlt: "Soviet General Secretary Mikhail Gorbachev (1931–2022), whose Glasnost, Perestroika, and refusal to use Red Army tanks in 1989 peacefully ended the Cold War (White House Photo Office)",
    },
    lesson_7: {
      cardImage: "/images/gcse_cold_war/kt3/cw_l9_b2_apollo_soyuz_docked_1975.jpg",
      heroCameo: "/images/ks3_cold_war/cw_l7_cameo_yuri_gagarin_1961.jpg",
      cameoAlt: "Soviet Air Force cosmonaut Major Yuri Gagarin (1934–1968), who became the first human in space aboard Vostok 1 on 12 April 1961 at the height of the superpower Space Race",
    },
  },

  post_war_britain: {
    lesson_1: {
      cardImage: "/images/post_war_britain/canary_girls_chilwell_1917.jpg",
      heroCameo: "/images/post_war_britain/pwb_l1_cameo_emmeline_pankhurst_1913.jpg",
      cameoAlt: "Emmeline Pankhurst (1858–1928), founder of the Women’s Social and Political Union (WSPU), photographed in November 1913 during her 'Freedom or Death' speaking tour (Library of Congress)",
    },
    lesson_2: {
      cardImage: "/images/bevan_first_day_nhs_1948.jpg",
      heroCameo: "/images/post_war_britain/pwb_l2_cameo_aneurin_bevan_1952_nlw.jpg",
      cameoAlt: "Aneurin 'Nye' Bevan (1897–1960), Minister of Health from 1945 to 1951 and founder of the National Health Service, addressing a rally at a microphone in 1952 (Geoff Charles Collection, National Library of Wales)",
    },
    lesson_3: {
      cardImage: "/images/empire_windrush_1948.jpg",
      heroCameo: "/images/upgraded/ks3-modern/pwb_l3_block4_claudia_jones_1948.jpg",
      cameoAlt: "Claudia Jones (1915–1964), Trinidadian-born journalist and civil rights pioneer who founded the West Indian Gazette in Brixton (1958) and launched London’s first Caribbean Carnival in January 1959 (Library of Congress)",
    },
    lesson_4: {
      cardImage: "/images/bristol_bus_boycott_mural.jpg",
      heroCameo: "/images/post_war_britain/harold_wilson_1967.jpg",
      cameoAlt: "Prime Minister Harold Wilson (1916–1995), who publicly backed the 1963 Bristol Bus Boycott as Opposition Leader before enacting Britain’s first Race Relations Acts in 1965 and 1968 (Nationaal Archief)",
    },
    lesson_5: {
      cardImage: "/images/post_war_britain/aldermaston_cnd_demo.jpg",
      heroCameo: "/images/post_war_britain/pwb_l5_cameo_bertrand_russell_1950.jpg",
      cameoAlt: "Philosopher and Nobel laureate Bertrand Russell (1872–1970), co-author of the 1955 Russell–Einstein Manifesto and founding president of the Campaign for Nuclear Disarmament in 1958 (Rijksmuseum)",
    },
    lesson_6: {
      cardImage: "/images/aqa_power_people/l15_b3_jayaben_desai_grunwick.jpg",
      heroCameo: "/images/aqa_power_people/l14_b4_betty_boothroyd.jpg",
      cameoAlt: "Betty Boothroyd (1929–2023), who made history in 1992 as the first female Speaker of the House of Commons after more than 700 years of men holding the chair (UK Parliament / CC BY 3.0)",
    },
  },

  us_civil_rights: {
    l1_jim_crow_brown_till: {
      cardImage: "/images/usa/kt1/usa_l01_b1_colored_water_cooler_oklahoma_1939.jpg",
      heroCameo: "/units/usa/assets/sources/portraits/thurgood_marshall.jpg",
      cameoAlt: "Thurgood Marshall (1908–1993), NAACP Chief Counsel who won Brown v. Board of Education in 1954",
    },
    l2_montgomery_little_rock: {
      cardImage: "/units/usa/assets/sources/rosa-parks-bus-1956.jpg",
      heroCameo: "/units/usa/assets/sources/portraits/rosa_parks.jpg",
      cameoAlt: "Rosa Parks (1913–2005), Montgomery NAACP branch secretary whose December 1955 stand launched the 381-day bus boycott",
    },
    l3_sit_ins_freedom_rides: {
      cardImage: "/images/usa/kt2/usa_l2_1_s0_durham_woolworth_sitin_1960.jpg",
      heroCameo: "/images/usa/kt2/usa_l2_1_b1_ella_baker_sncc.jpg",
      cameoAlt: "Ella Baker (1903–1986), veteran organiser who mentored students in founding SNCC in April 1960",
    },
    l4_birmingham_march_washington: {
      cardImage: "/units/usa/assets/sources/birmingham-protests-dogs-1963.jpg",
      heroCameo: "/units/usa/assets/sources/portraits/mlk.jpg",
      cameoAlt: "Dr Martin Luther King Jr. (1929–1968), champion of non-violent direct action at Birmingham and the March on Washington",
    },
    l5_selma_voting_rights: {
      cardImage: "/images/usa/kt2/usa_l2_2_s3_bloody_sunday_troopers_doj_1965.jpg",
      heroCameo: "/images/usa/kt2/usa_l2_1_cameo_john_lewis_1964.jpg",
      cameoAlt: "John Lewis (1940–2020), SNCC chairman who led voting-rights marchers across Selma’s Edmund Pettus Bridge on Bloody Sunday",
    },
    l6_malcolm_x_black_power: {
      cardImage: "/images/usa/kt2/usa_l2_4_b1_chicago_west_side_housing_nara.jpg",
      heroCameo: "/units/usa/assets/sources/portraits/malcolm_x.jpg",
      cameoAlt: "Malcolm X (1925–1965), leading voice for Black pride, self-defence, and human rights",
    },
    l7_global_protest_bristol_mexico: {
      cardImage: "/images/post_war_britain/pwb_l4_b1_bristol_omnibus_bus_1257.jpg",
      heroCameo: "/images/upgraded/ks3-modern/pwb_l3_block4_claudia_jones_1948.jpg",
      cameoAlt: "Claudia Jones (1915–1964), founder of London’s West Indian Gazette and the 1959 Caribbean Carnival",
    },
  },

  // =========================================================================
  // GCSE: Medicine, USA, Weimar & Nazi Germany, Cold War, Middle East
  // =========================================================================
  edexcel_medicine: {
    lesson_1_1: {
      cardImage: "/images/med_banner_kt1_1_supernatural_belief.jpg",
      cardPosition: "center 32%",
      heroCameo: "/images/edexcel_medicine/kt12/med_l1_1_cameo_roger_bacon_wellcome.jpg",
      cameoAlt: "Franciscan friar and Oxford scholar Roger Bacon (c.1219–c.1292), imprisoned after urging direct experimental observation over blind obedience to ancient authority (Wellcome Collection M0004257)",
    },
    lesson_1_2: {
      cardImage: "/images/edexcel_medicine/kt12/med_l1_2_banner_galen_illuminated_wellcome.jpg",
      cardPosition: "center 28%",
      heroCameo: "/images/edexcel_medicine/kt12/med_l1_2_cameo_avicenna_wellcome.jpg",
      cameoAlt: "Persian polymath Avicenna (Ibn Sina, 980–1037), author of The Canon of Medicine, whose systematic synthesis of Hippocratic and Galenic humoralism anchored medieval European university curricula (Wellcome Collection M0000768)",
    },
    lesson_1_3: {
      cardImage: "/images/med_banner_kt1_3_bloodletting.jpg",
      cardPosition: "center 25%",
      heroCameo: "/images/edexcel_medicine/kt12/med_l1_3_cameo_dioscorides_mandrake_wellcome.jpg",
      cameoAlt: "Greek physician-botanist Pedanius Dioscorides compiling De Materia Medica while an assistant holds a mandrake root (Oil painting by Ernest Board, Wellcome Collection L0068371)",
    },
    lesson_1_4: {
      cardImage: "/images/upgraded/gcse-med-eee/med_l1_4_hotel_dieu_paris_nuns.jpg",
      heroCameo: "/images/edexcel_medicine/kt12/med_l1_4_cameo_ellesmere_physician.jpg",
      cameoAlt: "Geoffrey Chaucer’s university-trained \"Doctour of Phisik\" in scarlet robes holding up a glass uroscopy matula flask on horseback (Ellesmere Chaucer Manuscript, c.1400–1410, Huntington Library EL 26 C 9, f. 133r)",
    },
    lesson_1_5: {
      cardImage: "/images/upgraded/gcse-med-eee/med_banner_kt1_5_florence_plague_1348.jpg",
      cardPosition: "center 45%",
      heroCameo: "/images/edexcel_medicine/kt12/med_l1_5_cameo_king_edward_iii_npg.jpg",
      cameoAlt: "King Edward III of England (r. 1327–1377), who issued the April 1349 London street-cleansing writ against corrupt miasma and the 1349 Ordinance of Labourers (National Portrait Gallery NPG 4980)",
    },
    lesson_2_1: {
      cardImage: "/images/renaissance_printing_house_stradanus.jpg",
      heroCameo: "/images/edexcel_medicine/kt12/med_l2_1_cameo_robert_boyle_shannon.jpg",
      cameoAlt: "Experimental chemist Robert Boyle (1627–1691), founding Fellow of the Royal Society of London chartered in 1662 under the empirical motto Nullius in verba (Shannon Portrait by Johann Kerseboom, 1689)",
    },
    lesson_2_2: {
      cardImage: "/images/med_banner_kt2_2_apothecary_hall.jpg",
      cardPosition: "center 40%",
      heroCameo: "/images/edexcel_medicine/kt12/med_l2_2_cameo_john_locke_kneller.jpg",
      cameoAlt: "Physician and empiricist philosopher John Locke (1632–1704), close clinical collaborator who accompanied Dr Thomas Sydenham on London bedside rounds during smallpox and fever epidemics (Portrait by Sir Godfrey Kneller, NPG 3912)",
    },
    lesson_2_3: {
      cardImage: "/images/upgraded/gcse-med-eee/med_banner_kt2_3_vesalius_dissection.jpg",
      cardPosition: "center 35%",
      heroCameo: "/images/edexcel_medicine/kt12/med_l2_3_cameo_emperor_charles_v_titian.jpg",
      cameoAlt: "Holy Roman Emperor Charles V (1500–1558), to whom Andreas Vesalius dedicated De Humani Corporis Fabrica in 1543 before serving as his Imperial Physician from 1544 (Portrait by Titian, Museo di Capodimonte)",
    },
    lesson_2_4: {
      cardImage: "/images/harvey_demonstrating_heart.jpg",
      heroCameo: "/images/edexcel_medicine/kt12/med_l2_4_cameo_girolamo_fabricius_wellcome.jpg",
      cameoAlt: "Professor Girolamo Fabricius of Acquapendente (1533–1619), Paduan anatomist who taught William Harvey and published the discovery of one-way venous valves in 1603 (Wellcome Collection V0001828)",
    },
    lesson_2_5: {
      cardImage: "/images/edexcel_medicine/kt12/med_l2_5_banner_plague_street_1665_wellcome_v0010608.jpg",
      cardPosition: "center 52%",
      heroCameo: "/images/edexcel_medicine/kt12/med_l2_5_cameo_samuel_pepys_hayls_1666.jpg",
      cameoAlt: "Naval administrator and eyewitness diarist Samuel Pepys (1633–1703), whose 1665 diary vividly recorded red-crossed houses, deserted streets, and soaring weekly plague mortality in London (Oil portrait by John Hayls, 1666, NPG 211)",
    },
    lesson_3_1: {
      cardImage: "/images/pasteur_actual_flask.jpg",
      heroCameo: "/images/edexcel_medicine/kt3/med_kt3_l1_cameo_louis_pasteur.jpg",
      cameoAlt: "Studio portrait photograph of French chemist and microbiologist Louis Pasteur (1822–1895) by Paul Nadar, whose 1861 Germ Theory overturned spontaneous generation",
    },
    lesson_3_2: {
      cardImage: "/images/jenner_vaccinating_phipps.jpg",
      heroCameo: "/images/edexcel_medicine/kt3/med_kt3_l2_cameo_edward_jenner.jpg",
      cameoAlt: "Portrait of Dr Edward Jenner FRS (1749–1823) after James Northcote (1803, Wellcome Collection M0009130), seated beside an open plate of a cow and his treatise on vaccine inoculation",
    },
    lesson_3_3: {
      cardImage: "/images/edexcel_medicine/kt3/med_kt3_l3_b1_scutari_ward_simpson.jpg",
      heroCameo: "/images/edexcel_medicine/kt3/med_kt3_l3_cameo_florence_nightingale.jpg",
      cameoAlt: "Three-quarter-length studio portrait photograph of Florence Nightingale (1820–1910) in lace cap and dark dress taken by Henry Hering in London c. 1858 after her return from the Crimean War",
    },
    lesson_3_4: {
      cardImage: "/images/lister_carbolic_spray_apparatus.jpg",
      heroCameo: "/images/edexcel_medicine/kt3/med_kt3_l4_cameo_joseph_lister.jpg",
      cameoAlt: "Engraved portrait of pioneering antiseptic surgeon Joseph Lister, 1st Baron Lister (1827–1912), who introduced carbolic acid wound antisepsis in 1865 after reading Pasteur’s Germ Theory",
    },
    lesson_3_5: {
      cardImage: "/images/edexcel_medicine/kt3/med_kt3_l5_b3_bazalgette_old_ford_sewers.jpg",
      heroCameo: "/images/edexcel_medicine/kt3/med_kt3_l5_cameo_john_snow_1856.jpg",
      cameoAlt: "Seated studio portrait photograph of Soho physician and epidemiologist Dr John Snow (1813–1858) taken in 1856, two years after he traced the Broad Street cholera outbreak to contaminated pump water",
    },
    lesson_4_1: {
      cardImage: "/images/edexcel_medicine/kt4/med_kt4_1_banner_dna_sequencing_nci.jpg",
      cardPosition: "center 30%",
      heroCameo: "/images/edexcel_medicine/kt4/med_kt4_1_cameo_francis_crick_wellcome.jpg",
      cameoAlt: "Molecular biologist Francis Crick (1916–2004) lecturing at a podium at the University of Cambridge, where he and James Watson deduced the double-helix structure of DNA in 1953 using Rosalind Franklin’s X-ray diffraction data (Wellcome Collection L0042633)",
    },
    lesson_4_2: {
      cardImage: "/images/med_banner_kt4_2_ct_diagnostic_suite.jpg",
      cardPosition: "center 45%",
      heroCameo: "/images/edexcel_medicine/kt4/med_kt4_2_cameo_wilhelm_roentgen.jpg",
      cameoAlt: "Studio portrait of German physicist Wilhelm Conrad Röntgen (1845–1923), whose November 1895 discovery of X-rays launched non-invasive internal medical diagnosis (Erwin Hanfstaengl, Frankfurt)",
    },
    lesson_4_3: {
      cardImage: "/images/bevan_first_day_nhs_1948.jpg",
      heroCameo: "/images/edexcel_medicine/kt4/med_kt4_3_cameo_william_beveridge_1943_iwm.jpg",
      cameoAlt: "Economist Sir William Beveridge (1879–1963) in his study at University College, Oxford in 1943 in front of David Low’s cartoon celebrating the November 1942 Beveridge Report (Imperial War Museums D 17134)",
    },
    lesson_4_4: {
      cardImage: "/images/med_banner_kt4_4_penicillin_mass_prod.jpg",
      cardPosition: "center 35%",
      heroCameo: "/images/edexcel_medicine/kt4/med_kt4_4_cameo_howard_florey_1960.jpg",
      cameoAlt: "Australian pathologist Professor Sir Howard Florey (1898–1968), who led the Oxford team with Ernst Chain and Norman Heatley that purified penicillin and secured US wartime mass production (National Library of Australia)",
    },
    lesson_4_5: {
      cardImage: "/images/edexcel_medicine/kt4/med_kt4_5_cameo_sir_richard_doll_nlm.jpg",
      heroCameo: "/images/edexcel_medicine/kt4/med_kt4_5_cameo_sir_richard_doll_nlm.jpg",
      cameoAlt: "British epidemiologist Sir Richard Doll (1912–2005, centre) with his wife Dr Joan Faulkner and daughter at Green College, Oxford; with Austin Bradford Hill in 1950, Doll proved the link between cigarette smoking and lung cancer (National Cancer Institute / NIH ID 8174)",
    },
    lesson_5_1: {
      cardImage: "/images/med_stage_trench_stretcher_bottleneck.jpg",
      heroCameo: "/images/edexcel_medicine/kt5/med_kt5_l51_cameo_ypres_cloth_hall.jpg",
      cameoAlt: "Shell-shattered Gothic belfry and arcade of the medieval Cloth Hall at Ypres (c. 1915, Canadian Expeditionary Force Archive), focal landmark of the Ypres Salient",
    },
    lesson_5_2: {
      cardImage: "/images/divisional_baths_delousing.jpg",
      heroCameo: "/images/edexcel_medicine/kt5/med_kt5_l52_cameo_noel_chavasse_q67309.jpg",
      cameoAlt: "Captain Noel Godfrey Chavasse VC and Bar, MC (1884–1917), Royal Army Medical Corps Medical Officer to the 1/10th King’s (Liverpool Scottish), the only man awarded two Victoria Crosses in the First World War (IWM Q 67309)",
    },
    lesson_5_3: {
      cardImage: "/images/edexcel_medicine/kt5/med_kt5_l53_b4_55th_div_gas_casualties_q11586.jpg",
      heroCameo: "/images/edexcel_medicine/kt5/med_kt5_l53_cameo_edward_harrison_1916.jpg",
      cameoAlt: "Lieutenant-Colonel Edward Frank Harrison (1869–1918), RAMC chemist who led the development of the life-saving British Small Box Respirator in 1916",
    },
    lesson_5_4: {
      cardImage: "/images/source_b_ambulance_somme_1916.jpg",
      heroCameo: "/images/edexcel_medicine/kt5/med_kt5_l54_cameo_fany_drivers_1917.jpg",
      cameoAlt: "Volunteer women ambulance drivers of the First Aid Nursing Yeomanry (FANY) in winter fur coats beside their motor ambulance convoy in northern France (January 1917, IWM)",
    },
    lesson_5_5: {
      cardImage: "/images/thomas_splint_authentic.jpg",
      heroCameo: "/images/edexcel_medicine/kt5/med_kt5_l55_cameo_hugh_owen_thomas_l0018018.jpg",
      cameoAlt: "Liverpool orthopaedic pioneer Hugh Owen Thomas (1834–1891), inventor of the traction splint introduced to the Western Front by his nephew Sir Robert Jones in December 1915 (Wellcome Collection)",
    },
    lesson_5_6: {
      cardImage: "/images/med_stage_cushing_neurosurgery.jpg",
      heroCameo: "/images/edexcel_medicine/kt5/med_kt5_l56_cameo_harold_gillies_v0011539.jpg",
      cameoAlt: "Major Sir Harold Delf Gillies (1882–1960) in surgical gown, cap, and rubber gloves, pioneer of the tubed pedicle skin graft at The Queen’s Hospital, Sidcup (Wellcome Collection)",
    },
  },

  usa: {
    lesson_1_1: {
      cardImage: "/images/usa/kt1/usa_l01_b1_colored_water_cooler_oklahoma_1939.jpg",
      heroCameo: "/images/usa/kt1/usa_l01_cameo_a_philip_randolph_1942.jpg",
      cameoAlt: "A. Philip Randolph (1889–1979), trade unionist and civil rights strategist whose pressure helped secure Executive Order 9981 desegregating the U.S. Armed Forces (photographed by Gordon Parks, 1942, Library of Congress)",
    },
    lesson_1_2: {
      cardImage: "/images/usa/kt1/usa_l02_101st_airborne_little_rock_1957.jpg",
      heroCameo: "/images/usa/kt1/usa_l02_cameo_linda_brown_loc.jpg",
      cameoAlt: "Linda Brown (later Linda Brown Smith), whose exclusion from Topeka’s Sumner Elementary School anchored the landmark Brown v. Board of Education class-action lawsuit (Library of Congress)",
    },
    lesson_1_3: {
      cardImage: "/images/upgraded/gcse-p3/usa_l03_b2_montgomery_bus_2857_exterior.jpg",
      cardPosition: "center 45%",
      heroCameo: "/images/usa/kt1/usa_l03_cameo_rosa_parks_1956_loc.jpg",
      cameoAlt: "Rosa Parks (1913–2005), Montgomery NAACP branch secretary whose refusal to surrender her bus seat on 1 December 1955 sparked the 381-day Montgomery Bus Boycott (November 1956, Library of Congress)",
    },
    lesson_1_4: {
      cardImage: "/images/usa/kt1/usa_l04_b4_eisenhower_signing_1957_civil_rights_act.jpg",
      heroCameo: "/images/usa/kt1/usa_l04_cameo_strom_thurmond_1961_loc.jpg",
      cameoAlt: "Senator Strom Thurmond of South Carolina, co-drafter of the 1956 Southern Manifesto who staged a 24-hour-18-minute Senate filibuster against the Civil Rights Act of 1957 (Library of Congress)",
    },
    lesson_2_1: {
      cardImage: "/images/usa/kt2/usa_l2_1_s0_durham_woolworth_sitin_1960.jpg",
      cardPosition: "center 25%",
      heroCameo: "/images/usa/kt2/usa_l2_1_cameo_john_lewis_1964.jpg",
      cameoAlt: "SNCC Chairman and original May 1961 Freedom Rider John Lewis speaking at a press conference (16 April 1964, Library of Congress)",
    },
    lesson_2_2: {
      cardImage: "/images/usa/kt2/usa_l2_2_cameo_lbj_mlk_capitol_1965.jpg",
      heroCameo: "/images/usa/kt2/usa_l2_2_cameo_lbj_mlk_capitol_1965.jpg",
      cameoAlt: "President Lyndon B. Johnson shaking hands with Dr Martin Luther King Jr. alongside Rev. Ralph Abernathy, Coretta Scott King, and Rosa Parks at the U.S. Capitol after signing the Voting Rights Act (6 August 1965)",
    },
    lesson_2_3: {
      cardImage: "/images/usa/kt2/usa_l2_3_cameo_bobby_seale_panthers.jpg",
      heroCameo: "/images/usa/kt2/usa_l2_3_cameo_bobby_seale_panthers.jpg",
      cameoAlt: "Bobby Seale, co-founder and Chairman of the Black Panther Party for Self-Defense, photographed in California",
    },
    lesson_2_4: {
      cardImage: "/images/upgraded/gcse-p3/usa_l08_banner_washington_riots_troops_apr1968.jpg",
      cardPosition: "center 38%",
      heroCameo: "/images/usa/kt2/usa_l2_4_cameo_mlk_1968_portrait.jpg",
      cameoAlt: "Dr Martin Luther King Jr. speaking with right hand raised during his northern open-housing and economic justice campaigns (Library of Congress)",
    },
    lesson_3_1: {
      cardImage: "/images/upgraded/gcse-p3/usa_l09_banner_ngo_dinh_diem_us_congress_1957.jpg",
      cardPosition: "center 40%",
      heroCameo: "/images/usa/kt3/usa_l09_cameo_ngo_dinh_diem_1957.jpg",
      cameoAlt: "South Vietnamese President Ngo Dinh Diem (1901–1963) during his official arrival in Washington, D.C. (8 May 1957, U.S. Air Force / NARA ARC 542189)",
    },
    lesson_3_2: {
      cardImage: "/images/upgraded/gcse-p3/usa_l10_banner_uss_maddox_herrick_aug1964.jpg",
      cardPosition: "center 28%",
      heroCameo: "/images/usa/kt3/usa_l10_cameo_lbj_tonkin_midnight_address_1964.jpg",
      cameoAlt: "President Lyndon B. Johnson at the White House podium delivering his televised late-night address to the nation on the Gulf of Tonkin incident (4 August 1964, LBJ Presidential Library)",
    },
    lesson_3_3: {
      cardImage: "/images/upgraded/gcse-p3/usa_l11_banner_uh1d_helicopters_air_assault_1966.jpg",
      cardPosition: "center 50%",
      heroCameo: "/images/usa/kt3/usa_l11_cameo_westmoreland_1st_cav_vietnam.jpg",
      cameoAlt: "General William C. Westmoreland, Commander of U.S. Military Assistance Command, Vietnam (MACV), standing atop a jeep to address troopers of the 1st Cavalry Division (Airmobile) at LZ Hammond (6 December 1966)",
    },
    lesson_3_4: {
      cardImage: "/images/upgraded/gcse-p3/usa_l12_banner_nixon_cambodia_incursion_map_1970.jpg",
      cardPosition: "center 35%",
      heroCameo: "/images/usa/kt3/usa_l12_cameo_richard_nixon_portrait_1969.jpg",
      cameoAlt: "Official White House close-up portrait of President Richard M. Nixon (1969, White House Photo Office / National Archives)",
    },
    lesson_4_1: {
      cardImage: "/images/upgraded/gcse-p3/usa_l13_banner_antiwar_protest_washington_loc.jpg",
      cardPosition: "center 40%",
      heroCameo: "/images/usa/kt4/usa_kt4_l13_cameo_muhammad_ali_1967.jpg",
      cameoAlt: "World heavyweight boxing champion Muhammad Ali in 1967, the year he refused Selective Service induction into the U.S. Army on religious and moral grounds",
    },
    lesson_4_2: {
      cardImage: "/images/upgraded/gcse-p3/usa_l14_banner_nixon_rally_silent_majority_1972.jpg",
      cardPosition: "center 35%",
      heroCameo: "/images/usa/kt4/usa_kt4_l14_cameo_richard_nixon_1971.jpg",
      cameoAlt: "Official White House portrait of President Richard M. Nixon (July 1971), architect of Vietnamization and the \"Silent Majority\" electoral coalition",
    },
    lesson_4_3: {
      cardImage: "/images/upgraded/gcse-p3/usa_l15_banner_frequent_wind_uh1_overboard_1975.jpg",
      cardPosition: "center 45%",
      heroCameo: "/images/usa/kt4/usa_kt4_l15_cameo_henry_kissinger_1973.jpg",
      cameoAlt: "Official portrait of Dr Henry A. Kissinger (1973), National Security Advisor and Secretary of State who negotiated the January 1973 Paris Peace Accords with Le Duc Tho",
    },
    lesson_4_4: {
      cardImage: "/images/upgraded/gcse-p3/usa_l16_banner_1st_cavalry_patrol_vietnam_1966.jpg",
      cardPosition: "center 42%",
      heroCameo: "/images/usa/kt4/usa_kt4_l16_cameo_creighton_abrams.jpg",
      cameoAlt: "General Creighton W. Abrams (Commander, U.S. Military Assistance Command, Vietnam, 1968–1972), who oversaw the drawdown of U.S. ground forces and ARVN handover",
    },
  },

  weimar_nazi_germany: {
    lesson_1_1: {
      cardImage: "/images/weimar_assembly_1919.jpg",
      heroCameo: "/images/weimar_nazi_germany/kt1/wng_l01_cameo_friedrich_ebert.jpg",
      cameoAlt: "Reich President Friedrich Ebert (1871–1925), Social Democratic leader and first democratically elected President of the Weimar Republic",
    },
    lesson_1_2: {
      cardImage: "/images/upgraded/gcse-p3/weimar_l02_b4_hyperinflation_berlin_bread_1923.jpg",
      heroCameo: "/images/weimar_nazi_germany/kt1/wng_l02_cameo_walther_rathenau.jpg",
      cameoAlt: "Weimar Foreign Minister Walther Rathenau (1867–1922), assassinated in Berlin by far-right Organisation Consul gunmen in June 1922",
    },
    lesson_1_3: {
      cardImage: "/images/weimar_nazi_germany/kt1/wng_l03_b3_stresemann_geneva_league_1926.jpg",
      heroCameo: "/images/weimar_nazi_germany/kt1/wng_l03_cameo_gustav_stresemann.jpg",
      cameoAlt: "Chancellor and Foreign Minister Gustav Stresemann (1878–1929), Nobel Peace Prize laureate who stabilised Weimar currency and foreign relations",
    },
    lesson_1_4: {
      cardImage: "/images/weimar_nazi_germany/kt1/wng_l04_b2_bauhaus_dessau_gropius.jpg",
      heroCameo: "/images/weimar_nazi_germany/kt1/wng_l04_cameo_walter_gropius_1919.jpg",
      cameoAlt: "Architect Walter Gropius (1883–1969), founder of the modernist Bauhaus school of functionalist art and architecture in Weimar and Dessau",
    },
    lesson_2_1: {
      cardImage: "/images/upgraded/gcse-p3/weimar_l05_banner_munich_1919_uprising.jpg",
      cardPosition: "center 50%",
      heroCameo: "/images/weimar_nazi_germany/kt2/wng_l2_1_cameo_hitler_early_1923.jpg",
      cameoAlt: "Early Munich studio portrait of Adolf Hitler in civilian suit and collar pin as Chairman of the NSDAP (c. 1921–1923)",
    },
    lesson_2_2: {
      cardImage: "/images/upgraded/gcse-p3/weimar_l06_banner_munich_nsdap_march_nov1923.jpg",
      cardPosition: "center 48%",
      heroCameo: "/images/weimar_nazi_germany/kt2/wng_l2_2_cameo_erich_ludendorff.jpg",
      cameoAlt: "General Erich Ludendorff wearing the Pour le Mérite, First World War commander and co-leader of the November 1923 Munich Putsch",
    },
    lesson_2_3: {
      cardImage: "/images/upgraded/gcse-p3/weimar_l07_banner_potsdam_hitler_rally_1932.jpg",
      cardPosition: "center 25%",
      heroCameo: "/images/weimar_nazi_germany/kt2/wng_l2_3_cameo_heinrich_bruning_1931.jpg",
      cameoAlt: "Centre Party Chancellor Heinrich Brüning (\"The Hunger Chancellor\", 1930–1932) reading press dispatches in 1931",
    },
    lesson_2_4: {
      cardImage: "/images/upgraded/gcse-p3/weimar_l08_banner_papen_schleicher_cabinet_1932.jpg",
      cardPosition: "center 30%",
      heroCameo: "/images/weimar_nazi_germany/kt2/wng_l2_4_cameo_paul_von_hindenburg.jpg",
      cameoAlt: "Reich President Paul von Hindenburg, photographed in civilian statesman’s attire during his Weimar presidency (1927)",
    },
    lesson_3_1: {
      cardImage: "/images/weimar_nazi_germany/kt3/wng_l9_iconic_potsdam_hitler_hindenburg_1933.jpg",
      heroCameo: "/images/weimar_nazi_germany/kt3/wng_l9_iconic_potsdam_hitler_hindenburg_1933.jpg",
      cameoAlt: "Chancellor Adolf Hitler bowing respectfully to Reich President Field Marshal Paul von Hindenburg on the Day of Potsdam (21 March 1933, Bundesarchiv Bild 183-S38324)",
    },
    lesson_3_2: {
      cardImage: "/images/weimar_nazi_germany/kt3/wng_l10_b1_gestapo_hq_berlin_1933.jpg",
      cardPosition: "center 45%",
      heroCameo: "/images/weimar_nazi_germany/kt3/wng_l10_iconic_himmler_heydrich_1938.jpg",
      cameoAlt: "Reichsführer-SS Heinrich Himmler (left) alongside SD and Gestapo Chief Reinhard Heydrich (right) in SS greatcoats (March 1938)",
    },
    lesson_3_3: {
      cardImage: "/images/weimar_nazi_germany/kt3/wng_l11_banner_nuremberg_rally_1934.jpg",
      cardPosition: "center 45%",
      heroCameo: "/images/weimar_nazi_germany/kt3/wng_l11_cameo_book_burning_opernplatz_1933.jpg",
      cameoAlt: "SA stormtroopers and nationalist university students marching past towering pyres of banned books on Berlin’s Opernplatz (10 May 1933)",
    },
    lesson_3_4: {
      cardImage: "/images/upgraded/gcse-p3/weimar_l12_banner_august_landmesser_1936.jpg",
      cardPosition: "center 48%",
      heroCameo: "/images/weimar_nazi_germany/kt3/wng_l12_cameo_confessing_church_red_card_1934.jpg",
      cameoAlt: "Confessing Church (Bekennende Kirche) Berlin-Dahlem membership declaration card signed by Pastor Martin Niemöller (19 July 1934)",
    },
    lesson_4_1: {
      cardImage: "/images/upgraded/gcse-p3/weimar_l13_banner_ns_frauenschaft_assembly.jpg",
      cardPosition: "center 42%",
      heroCameo: "/images/weimar_nazi_germany/kt4/wng_kt4_l13_cameo_mutter_und_kind_1934.jpg",
      cameoAlt: "1934 NSV welfare poster by Werner Beucke ('Deutschland muß stärker werden — Spendet für Mutter und Kind') depicting an Aryan mother and young boy waving a swastika pennant",
    },
    lesson_4_2: {
      cardImage: "/images/upgraded/gcse-p3/weimar_l14_banner_hitler_youth_nuremberg_1935.jpg",
      cardPosition: "center 32%",
      heroCameo: "/images/weimar_nazi_germany/kt4/wng_kt4_l14_cameo_baldur_von_schirach_1937.jpg",
      cameoAlt: "Reich Youth Leader Baldur von Schirach seated beside Count Yoshinori Futara reviewing a Hitlerjugend rally in Bremen (1937)",
    },
    lesson_4_3: {
      cardImage: "/images/upgraded/gcse-p3/weimar_l15_banner_kdf_ship_passengers_1934.jpg",
      cardPosition: "center 52%",
      heroCameo: "/images/weimar_nazi_germany/kt4/wng_kt4_l15_cameo_robert_ley_1930s.jpg",
      cameoAlt: "Dr Robert Ley, Reichsorganisationsleiter and head of the German Labour Front (Deutsche Arbeitsfront, DAF), in party uniform (1930s)",
    },
    lesson_4_4: {
      cardImage: "/images/upgraded/gcse-p3/weimar_l16_banner_aachen_synagogue_kristallnacht_1938.jpg",
      cardPosition: "center 50%",
      heroCameo: "/images/weimar_nazi_germany/kt4/wng_kt4_l16_cameo_kindertransport_harwich_1938.jpg",
      cameoAlt: "Jewish refugee children from Germany arriving at Harwich docks in England aboard the first Kindertransport rescue ship (December 1938)",
    },
  },

  maos_china: {
    lesson_1: {
      cardImage: "/images/maos_china/l01_b1_yanan_mao_1945.jpg",
      heroCameo: "/images/maos_china/ki_chiang_kai_shek.jpg",
      cameoAlt: "Chiang Kai-shek (1887–1975), leader of the Nationalist Guomindang defeated in 1949",
    },
    lesson_2: {
      cardImage: "/images/maos_china/l02_b1_mao_zhu_de_beiping_1949.jpg",
      heroCameo: "/images/maos_china/ki_soong_ching_ling.jpg",
      cameoAlt: "Soong Ching-ling (1893–1981), Vice-Chairwoman of the Central People’s Government whose united-front presence lent prestige in 1949–54",
    },
    lesson_3: {
      cardImage: "/images/maos_china/l03_b1_shanghai_pla_decree_1949.jpg",
      heroCameo: "/images/maos_china/ki_mao_zedong.jpg",
      cameoAlt: "Mao Zedong (1893–1976), CCP Chairman who directed the 1951–52 suppression and Three Antis / Five Antis campaigns",
    },
    lesson_4: {
      cardImage: "/images/maos_china/l04_banner_mao_speaking_1957.jpg",
      heroCameo: "/images/maos_china/ki_ding_ling.jpg",
      cameoAlt: "Ding Ling (1904–1986), acclaimed feminist novelist silenced and purged during the 1957 Anti-Rightist Campaign",
    },
    lesson_5: {
      cardImage: "/images/maos_china/l05_banner_land_reform_law_1950.jpg",
      heroCameo: "/images/maos_china/ki_liu_shaoqi.jpg",
      cameoAlt: "Liu Shaoqi (1898–1969), senior CCP organiser who steered the 1950 Agrarian Reform Law and later rural policy",
    },
    lesson_6: {
      cardImage: "/images/maos_china/l06_b1_sino_soviet_mao_stalin.jpg",
      heroCameo: "/images/maos_china/ki_zhou_enlai.jpg",
      cameoAlt: "Zhou Enlai (1898–1976), Premier of the People’s Republic guiding China’s First Five-Year Plan and Soviet diplomacy",
    },
    lesson_7: {
      cardImage: "/images/maos_china/l07_banner_commune_canteen_1958.jpg",
      heroCameo: "/images/maos_china/ki_peng_dehuai.jpg",
      cameoAlt: "Marshal Peng Dehuai (1898–1974), Defence Minister purged at Lushan in 1959 after criticising the Great Leap Forward",
    },
    lesson_8: {
      cardImage: "/images/maos_china/l08_b1_zhou_enlai_lanzhou_1959.jpg",
      heroCameo: "/images/maos_china/ki_deng_xiaoping.jpg",
      cameoAlt: "Deng Xiaoping (1904–1997), CCP General Secretary who partnered with Liu Shaoqi in 1962–65 to revive grain output and industry",
    },
    lesson_9: {
      cardImage: "/images/maos_china/l09_banner_mao_yangtze_swim_1966.jpg",
      heroCameo: "/images/maos_china/ki_wu_han.jpg",
      cameoAlt: "Wu Han (1909–1969), Beijing vice-mayor and playwright whose drama Hai Rui Dismissed from Office sparked the Cultural Revolution",
    },
    lesson_10: {
      cardImage: "/images/maos_china/l10_b2_song_binbin_1966.jpg",
      heroCameo: "/images/maos_china/ki_jiang_qing.jpg",
      cameoAlt: "Jiang Qing (1914–1991), Mao’s wife and leader of the Cultural Revolution radical faction backing Red Guard purges",
    },
    lesson_11: {
      cardImage: "/images/maos_china/l11_b1_liu_shaoqi_denunciation.jpg",
      heroCameo: "/images/maos_china/ki_lin_biao.jpg",
      cameoAlt: "Marshal Lin Biao (1907–1971), PLA commander named Mao’s successor in 1969 before dying in a 1971 plane crash",
    },
    lesson_12: {
      cardImage: "/images/maos_china/l12_b1_beijing_rev_committee_1967.jpg",
      heroCameo: "/images/maos_china/ki_deng_xiaoping.jpg",
      cameoAlt: "Deng Xiaoping (1904–1997), recalled to office in 1973–75 before the post-Mao succession struggle",
    },
    lesson_13: {
      cardImage: "/images/maos_china/l13_b1_sunshine_mao_poster.jpg",
      heroCameo: "/images/maos_china/ki_lin_zhao.jpg",
      cameoAlt: "Lin Zhao (1932–1968), Peking University student poet executed in 1968 for opposing censorship and Maoist tyranny",
    },
    lesson_14: {
      cardImage: "/images/maos_china/l14_b1_bound_feet_shoes.jpg",
      heroCameo: "/images/maos_china/ki_hao_jianxiu.jpg",
      cameoAlt: "Hao Jianxiu (1935–present), Qingdao cotton-mill weaver celebrated as a national model female worker",
    },
    lesson_15: {
      cardImage: "/images/maos_china/l15_banner_barefoot_doctor.jpg",
      heroCameo: "/images/maos_china/ki_zhou_enlai.jpg",
      cameoAlt: "Zhou Enlai (1898–1976), overseeing state public-health mobilisation and Barefoot Doctors expansion",
    },
    lesson_16: {
      cardImage: "/images/maos_china/l16_banner_red_detachment_ballet.jpg",
      heroCameo: "/images/maos_china/ki_jiang_qing.jpg",
      cameoAlt: "Jiang Qing (1914–1991), controller of China’s eight Cultural Revolution Model Operas and artistic orthodoxy",
    },
  },

  russia_soviet_union: {
    lesson_1_1: {
      cardImage: "/images/russia_soviet_union/l01_b1_tsarist_ww1_front.jpg",
      heroCameo: "/images/russia_soviet_union/ki_nicholas_ii.jpg",
      cameoAlt: "Tsar Nicholas II (1868–1918), last Emperor of Russia whose assumption of front-line military command linked Romanov autocracy to defeat",
    },
    lesson_1_2: {
      cardImage: "/images/russia_soviet_union/l01_b2_womens_day_petrograd.jpg",
      heroCameo: "/images/russia_soviet_union/ki_rasputin.jpg",
      cameoAlt: "Grigory Rasputin (1869–1916), royal confidant whose scandal tarnished Tsarism on the eve of the February 1917 Revolution",
    },
    lesson_1_3: {
      cardImage: "/images/russia_soviet_union/l02_b1_provisional_govt_cabinet.jpg",
      heroCameo: "/images/russia_soviet_union/ki_kerensky.jpg",
      cameoAlt: "Alexander Kerensky (1881–1970), War Minister and Prime Minister of the 1917 Provisional Government",
    },
    lesson_1_4: {
      cardImage: "/images/russia_soviet_union/l03_b1_lenin_finland_station.jpg",
      heroCameo: "/images/russia_soviet_union/ki_lenin.jpg",
      cameoAlt: "Vladimir Lenin (1870–1924), Bolshevik leader whose April Theses drove the October 1917 seizure of power",
    },
    lesson_2_1: {
      cardImage: "/images/russia_soviet_union/l05_b1_constituent_assembly_jan1918.jpg",
      heroCameo: "/images/russia_soviet_union/ki_dzerzhinsky.jpg",
      cameoAlt: "Felix Dzerzhinsky (1877–1926), founder of the Bolshevik Cheka political police from December 1917",
    },
    lesson_2_2: {
      cardImage: "/images/russia_soviet_union/cover_kt2_bolsheviks_1917_24.jpg",
      heroCameo: "/images/russia_soviet_union/ki_trotsky.jpg",
      cameoAlt: "Leon Trotsky (1879–1940), War Commissar who forged the five-million-strong victorious Red Army during 1918–20",
    },
    lesson_2_3: {
      cardImage: "/images/russia_soviet_union/l07_b3_kronstadt_ice_attack.jpg",
      heroCameo: "/images/russia_soviet_union/ki_kornilov.jpg",
      cameoAlt: "General Lavr Kornilov (1870–1918), conservative commander whose 1917 march armed Petrograd Red Guards and foreshadowed White resistance",
    },
    lesson_2_4: {
      cardImage: "/images/russia_soviet_union/l08_b2_goelro_electrification.jpg",
      heroCameo: "/images/russia_soviet_union/ki_kollontai.jpg",
      cameoAlt: "Aleksandra Kollontai (1872–1952), Bolshevik Women’s Department (Zhenotdel) leader championing early family and literacy equality",
    },
    lesson_3_1: {
      cardImage: "/images/russia_soviet_union/l09_b1_lenin_funeral_1924.jpg",
      heroCameo: "/images/russia_soviet_union/ki_bukharin.jpg",
      cameoAlt: "Nikolai Bukharin (1888–1938), NEP defender outmanoeuvred by Stalin in 1928–29 and executed in 1938",
    },
    lesson_3_2: {
      cardImage: "/images/russia_soviet_union/l10_b1_kirov_funeral_1934.jpg",
      heroCameo: "/images/russia_soviet_union/ki_yezhov.jpg",
      cameoAlt: "Nikolai Yezhov (1895–1940), NKVD chief during the 1936–38 Great Terror before being purged and erased himself",
    },
    lesson_3_3: {
      cardImage: "/images/russia_soviet_union/l11_b2_worker_kolkhoz_woman_1937.jpg",
      heroCameo: "/images/russia_soviet_union/ki_kirov.jpg",
      cameoAlt: "Sergei Kirov (1886–1934), popular Leningrad Communist leader whose murder opened the Great Purges",
    },
    lesson_3_4: {
      cardImage: "/images/russia_soviet_union/l12_b1_soviet_schoolroom_1930s.jpg",
      heroCameo: "/images/russia_soviet_union/ki_stalin.jpg",
      cameoAlt: "Joseph Stalin (1878–1953), General Secretary and totalitarian dictator of the USSR by 1929",
    },
    lesson_4_1: {
      cardImage: "/images/russia_soviet_union/l13_b1_kolkhoz_tractors_1930s.jpg",
      heroCameo: "/images/russia_soviet_union/l13_b2_dekulakisation_1930.jpg",
      cameoAlt: "Expropriated Ukrainian peasant family beside household bundles during 1930 dekulakisation",
    },
    lesson_4_2: {
      cardImage: "/images/russia_soviet_union/l14_b2_dnieproges_hydro_dam.jpg",
      heroCameo: "/images/russia_soviet_union/ki_stakhanov.jpg",
      cameoAlt: "Alexei Stakhanov (1906–1977), Donbas coal miner behind the 1935 Five-Year Plan Stakhanovite Movement",
    },
    lesson_4_3: {
      cardImage: "/images/russia_soviet_union/l15_b1_urban_barracks_magnitogorsk.jpg",
      heroCameo: "/images/russia_soviet_union/l15_b2_moscow_metro_station_1935.jpg",
      cameoAlt: "Moscow’s ornate Kievskaya Metro station opened in the 1930s alongside cramped communal living",
    },
    lesson_4_4: {
      cardImage: "/images/russia_soviet_union/l16_b1_soviet_women_factory_1930s.jpg",
      heroCameo: "/images/russia_soviet_union/l16_b3_soviet_ethnic_deportation_1937.jpg",
      cameoAlt: "Aulie-Ata rail hub in Kazakhstan where deported borderland minorities were resettled in 1937–41",
    },
  },

  cme_new: {
    lesson_0: {
      cardImage: "/images/upgraded/gcse-cw-cme/cme_l0_cairo_conference_1921.jpg",
      heroCameo: "/images/upgraded/gcse-cw-cme/cme_l0_cairo_conference_1921.jpg",
      cameoAlt: "Winston Churchill, Gertrude Bell, and T. E. Lawrence mounted on camels before the Great Sphinx during the March 1921 Cairo Conference",
    },
    lesson_1: {
      cardImage: "/images/upgraded/gcse-cw-cme/cme_l1_british_soldiers_jerusalem_bus_1947.jpg",
      cardPosition: "center 35%",
      heroCameo: "/images/cme_new/kt1/cme_l1_iconic_ernest_bevin.jpg",
      cameoAlt: "British Foreign Secretary Ernest Bevin (1945–51), who enforced Mandate refugee quotas before handing the Palestine question to the United Nations",
    },
    lesson_2: {
      cardImage: "/images/cme_bengurion_declaration_1948.jpg",
      heroCameo: "/images/cme_new/kt1/cme_l2_cameo_chaim_weizmann_1949.jpg",
      cameoAlt: "Dr Chaim Weizmann, veteran Zionist statesman and first President of the State of Israel (1949)",
    },
    lesson_3: {
      cardImage: "/images/cme_new/kt1/cme_l3_iconic_nasser_cairo_1956.jpg",
      heroCameo: "/images/cme_new/kt1/cme_l3_iconic_nasser_cairo_1956.jpg",
      cameoAlt: "Egyptian President Gamal Abdel Nasser cheered by vast crowds in Cairo after nationalising the Suez Canal Company (1 August 1956)",
    },
    lesson_4: {
      cardImage: "/images/upgraded/gcse-cw-cme/cme_l4_national_water_carrier_pipeline_1964.jpg",
      cardPosition: "center 45%",
      heroCameo: "/images/cme_new/kt2/cme_l4_cameo_eshkol_rabin_1964_67.jpg",
      cameoAlt: "Israeli Prime Minister and Defence Minister Levi Eshkol conferring with IDF Chief of Staff Yitzhak Rabin (October 1966)",
    },
    lesson_5: {
      cardImage: "/units/cme_new/assets/nasser_1958.jpg",
      heroCameo: "/images/cme_new/kt2/cme_l5_cameo_moshe_dayan_june_1967.jpg",
      cameoAlt: "Israeli Defence Minister Moshe Dayan buckling his combat helmet beside Central Command chief Major General Uzi Narkis during the Six-Day War (8 June 1967)",
    },
    lesson_6: {
      cardImage: "/images/cme_new/kt2/cme_l6_banner_east_jerusalem_temple_mount.jpg",
      cardPosition: "center 45%",
      heroCameo: "/images/upgraded/gcse-cw-cme/cme_l6_rabin_mount_scopus_june_1967.jpg",
      cameoAlt: "IDF Chief of Staff Yitzhak Rabin delivering his landmark address at the Hebrew University amphitheatre on Mount Scopus, Jerusalem (June 1967)",
    },
    lesson_7: {
      cardImage: "/images/cme_munich_1972_memorial_plaque.jpg",
      heroCameo: "/images/cme_new/kt2/cme_l7_cameo_king_hussein_amman.jpg",
      cameoAlt: "King Hussein bin Talal of Jordan in military uniform addressing international journalists at a palace press conference in Amman",
    },
    lesson_8: {
      cardImage: "/images/upgraded/gcse-cw-cme/cme_l8_yom_kippur_suez_pontoon_bridge_1973.jpg",
      cardPosition: "center 50%",
      heroCameo: "/images/cme_new/kt2/cme_l8_cameo_anwar_sadat_october_1973.jpg",
      cameoAlt: "Egyptian President Anwar Sadat in field uniform holding his marshal’s baton during the October 1973 Yom Kippur War",
    },
    lesson_9: {
      cardImage: "/units/cme_new/assets/camp_david_accords.png",
      heroCameo: "/images/cme_new/kt3/cme_l9_cameo_carter_sadat_begin_camp_david_1978.jpg",
      cameoAlt: "Israeli Prime Minister Menachem Begin, US President Jimmy Carter, and Egyptian President Anwar Sadat standing together outside Aspen Lodge at Camp David (7 September 1978)",
    },
    lesson_10: {
      cardImage: "/images/cme_new/kt3/cme_l10_iconic_el_buss_mother_1982.jpg",
      heroCameo: "/images/cme_new/kt3/cme_l10_iconic_el_buss_mother_1982.jpg",
      cameoAlt: "A Palestinian mother holding her toddler beside her young son amid the flattened ruins of homes in El Buss refugee camp, Tyre, Lebanon, after the June 1982 Israeli invasion (George Nehmeh / UNRWA Archive, CC BY-SA 4.0)",
    },
    lesson_11: {
      cardImage: "/images/cme_plate_jabalia_intifada_roadblock_1988.jpg",
      heroCameo: "/images/cme_arafat_strasbourg_1988.jpg",
      cameoAlt: "PLO Chairman Yasser Arafat during his autumn–winter 1988 diplomatic campaign culminating in his December 1988 UN address in Geneva renouncing terrorism and accepting UN Resolution 242",
    },
    lesson_12: {
      cardImage: "/images/cme_oslo_handshake_1993.jpg",
      heroCameo: "/images/cme_new/kt3/cme_l11_cameo_oslo_ii_leaders_white_house_1995.jpg",
      cameoAlt: "Prime Minister Yitzhak Rabin, President Hosni Mubarak, King Hussein of Jordan, President Bill Clinton, and PLO Chairman Yasser Arafat inside the White House ahead of signing the Oslo II Interim Agreement (28 September 1995)",
    },
  },

  gcse_cold_war: {
    lesson_1: {
      cardImage: '/images/cold_war/yalta_conference_1945.jpg',
      heroCameo: '/images/cold_war/yalta_conference_1945.jpg',
      cameoAlt: "Winston Churchill, Franklin D. Roosevelt, and Joseph Stalin seated at Livadia Palace during the Yalta Conference, February 1945",
    },
    lesson_2: {
      cardImage: '/images/gcse_cold_war/kt1/cw_l2_iconic_truman_churchill_fulton_1946.jpg',
      heroCameo: '/images/gcse_cold_war/kt1/cw_l2_iconic_truman_churchill_fulton_1946.jpg',
      cameoAlt: "Winston Churchill flashing his V-for-Victory sign beside President Harry S. Truman aboard the special train to Fulton, Missouri, March 1946",
    },
    lesson_3: {
      cardImage: '/images/upgraded/gcse-cw-cme/cw_l3_berlin_airlift_tempelhof_runway_1948.jpg',
      cardPosition: 'center 30%',
      heroCameo: '/images/cold_war/candy_bomber_gail_halvorsen_1948.jpg',
      cameoAlt: "USAF Lieutenant Gail Halvorsen ('The Candy Bomber') rigging miniature handkerchief parachutes for West Berlin children, 1948",
    },
    lesson_4: {
      cardImage: '/images/upgraded/gcse-cw-cme/cw_l4_budapest_kossuth_square_1956.jpg',
      cardPosition: 'center 35%',
      heroCameo: '/images/gcse_cold_war/imre_nagy_portrait.jpg',
      cameoAlt: "Imre Nagy, Reformist Prime Minister of Hungary during the October–November 1956 Hungarian Uprising",
    },
    lesson_5: {
      cardImage: '/images/upgraded/gcse-cw-cme/cw_l5_kennedy_khrushchev_vienna_1961.jpg',
      heroCameo: '/images/upgraded/gcse-cw-cme/cw_l5_kennedy_khrushchev_vienna_1961.jpg',
      cameoAlt: "US President John F. Kennedy and Soviet Premier Nikita Khrushchev seated face-to-face during the Vienna Summit (June 1961)",
    },
    lesson_6: {
      cardImage: '/images/upgraded/gcse-cw-cme/cw_l6_excomm_cabinet_room_oct_1962.jpg',
      heroCameo: '/images/upgraded/gcse-cw-cme/cw_l6_excomm_cabinet_room_oct_1962.jpg',
      cameoAlt: "President John F. Kennedy meeting with ExComm advisers in the White House Cabinet Room during the Cuban Missile Crisis (October 1962)",
    },
    lesson_7: {
      cardImage: '/images/gcse_cold_war/kt2/cw_l7_srcd_prague_spring_rip_may_1968.jpg',
      cardPosition: 'center 40%',
      heroCameo: '/images/gcse_cold_war/alexander_dubcek_portrait.png',
      cameoAlt: "Alexander Dubček, First Secretary of the Communist Party of Czechoslovakia and architect of the 1968 Prague Spring",
    },
    lesson_8: {
      cardImage: '/images/upgraded/gcse-cw-cme/cw_l8_prague_warsaw_pact_invasion_aug_1968.jpg',
      heroCameo: '/images/upgraded/gcse-cw-cme/cw_l8_prague_warsaw_pact_invasion_aug_1968.jpg',
      cameoAlt: "Soviet soldier manning a heavy machine gun atop an armoured scout car in Prague during Operation Danube (August 1968)",
    },
    lesson_9: {
      cardImage: '/images/gcse_cold_war/nixon_brezhnev_salt1_1972.jpg',
      heroCameo: '/images/gcse_cold_war/nixon_brezhnev_salt1_1972.jpg',
      cameoAlt: "US President Richard Nixon and Soviet leader Leonid Brezhnev signing the SALT 1 agreements in the Grand Kremlin Palace, Moscow (26 May 1972)",
    },
    lesson_10: {
      cardImage: '/images/upgraded/gcse-cw-cme/cw_l10_reagan_afghan_delegation_1983.jpg',
      heroCameo: '/images/upgraded/gcse-cw-cme/cw_l10_reagan_afghan_delegation_1983.jpg',
      cameoAlt: "President Ronald Reagan meeting Afghan Mujahideen resistance representatives in the White House Oval Office (February 1983)",
    },
    lesson_11: {
      cardImage: '/images/upgraded/gcse-cw-cme/cw_l11_reagan_gorbachev_reykjavik_1986.jpg',
      heroCameo: '/images/upgraded/gcse-cw-cme/cw_l11_reagan_gorbachev_reykjavik_1986.jpg',
      cameoAlt: "Mikhail Gorbachev and Ronald Reagan in one-to-one talks inside Höfði House at the Reykjavik Summit (October 1986)",
    },
    lesson_12: {
      cardImage: '/images/upgraded/gcse-cw-cme/cw_l12_berlin_wall_mauerfall_nov_1989.jpg',
      heroCameo: '/images/upgraded/gcse-cw-cme/cw_l12_berlin_wall_mauerfall_nov_1989.jpg',
      cameoAlt: "Jubilant Berliners helping one another climb atop the graffiti-covered Berlin Wall following the opening of the East German border (10 November 1989)",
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
      heroCameo: "/images/ocr_ancient/q09_persia_achaemenid_gold_rhyton.jpg",
      cameoAlt: "Fluted Achaemenid gold royal rhyton terminating in a snarling winged-lion protome (5th century BC)",
    },
    lesson_1_2: {
      banner: "/images/ocr_ancient/q09_persia_babylon_processional_lion.jpg",
      bannerAlt: "Glazed blue-and-gold brick striding lion of Ishtar from Nebuchadnezzar’s Processional Way in Babylon",
      cardImage: "/images/ocr_ancient/q09_persia_babylon_processional_lion.jpg",
      heroCameo: "/images/ocr_ancient/q09_persia_nabonidus_sin_stele_bm.jpg",
      cameoAlt: "Basalt Harran relief stele of King Nabonidus praying before the crescent moon of Sin, winged solar disc, and star of Ishtar (British Museum)",
    },
    lesson_1_3: {
      banner: "/images/ocr_ancient/q09_persia_pasargadae_citadel_plain.jpg",
      bannerAlt: "Stone ashlar terrace walls of the Tall-e Takht citadel platform rising above the plain of Pasargadae in Fars",
      cardImage: "/images/ocr_ancient/q09_persia_pasargadae_citadel_plain.jpg",
      heroCameo: "/images/ocr_ancient/persia_scythian_gold_warriors.jpg",
      cameoAlt: "Fourth-century BC Scythian royal gold comb from the Solokha kurgan depicting steppe warriors in scale armour with gorytos bow-cases",
    },
    lesson_2_1: {
      banner: "/images/ocr_ancient/q09_persia_sinai_desert_pass.jpg",
      bannerAlt: "Arid sandstone mountains and desert wadis of the Sinai Peninsula crossed by Cambyses II’s invasion army in 525 BC",
      cardImage: "/images/ocr_ancient/q09_persia_sinai_desert_pass.jpg",
      heroCameo: "/images/ocr_ancient/q09_persia_samos_silver_coin.jpg",
      cameoAlt: "Archaic silver tetradrachm of Samos stamped on its obverse with a facing lion scalp",
    },
    lesson_2_2: {
      banner: "/images/ocr_ancient/persia_susa_lion_frieze_louvre.jpg",
      bannerAlt: "Moulded cream-and-grey siliceous brick relief of a striding roaring lion from Darius I’s palace at Susa (Louvre)",
      cardImage: "/images/ocr_ancient/persia_susa_lion_frieze_louvre.jpg",
      heroCameo: "/images/ocr_ancient/q09_persia_apis_bull_bronze_met.jpg",
      cameoAlt: "Late Period Egyptian pale-glazed statuette of the sacred Apis Bull crowned with a solar disc and uraeus cobra between its horns (Metropolitan Museum of Art)",
    },
    lesson_2_3: {
      banner: "/images/ocr_ancient/q09_persia_mount_bisitun_cliff_panorama.jpg",
      bannerAlt: "Sheer limestone cliff face of Mount Behistun soaring into storm clouds above the Zagros Royal Road in western Iran",
      cardImage: "/images/ocr_ancient/q09_persia_mount_bisitun_cliff_panorama.jpg",
      heroCameo: "/images/ocr_ancient/persia_gold_daric_coin.jpg",
      cameoAlt: "Achaemenid gold Daric coin depicting the crowned Great King kneeling in the royal archer pose with bow and spear",
    },
    lesson_3_1: {
      banner: "/images/ocr_ancient/q09_persia_persepolis_grand_terrace_panorama.jpg",
      bannerAlt: "Panoramic view across the carved limestone gift-bearer reliefs of the eastern Apadana staircase at Persepolis",
      cardImage: "/images/ocr_ancient/q09_persia_persepolis_grand_terrace_panorama.jpg",
      heroCameo: "/images/ocr_ancient/q09_persia_persepolis_fortification_tablet.jpg",
      cameoAlt: "Baked clay Persepolis Fortification administrative tablet impressed with wedge-shaped Elamite cuneiform ration accounts",
    },
    lesson_3_2: {
      banner: "/images/ocr_ancient/persia_persepolis_hundred_columns.jpg",
      bannerAlt: "Towering stone doorways and column bases of the Throne Hall (Hall of a Hundred Columns) at Persepolis",
      cardImage: "/images/ocr_ancient/persia_persepolis_hundred_columns.jpg",
      heroCameo: "/images/ocr_ancient/q09_persia_darius_audience_relief.jpg",
      cameoAlt: "Carved limestone Treasury relief from Persepolis showing Darius I enthroned holding the royal sceptre and lotus before a bowing official, with Crown Prince Xerxes standing directly behind him",
    },
    lesson_3_3: {
      banner: "/images/ocr_ancient/q09_persia_didyma_apollo_ionia.jpg",
      bannerAlt: "Monumental marble columns of the Oracle Temple of Apollo at Didyma near Miletus on the Ionian coast",
      cardImage: "/images/ocr_ancient/q09_persia_didyma_apollo_ionia.jpg",
      heroCameo: "/images/ocr_ancient/q09_persia_miltiades_helmet_olympia.jpg",
      cameoAlt: "Authentic bronze Corinthian helmet of the Athenian general Miltiades inscribed as a votive offering to Zeus at Olympia",
    },
    lesson_4_1: {
      banner: "/images/ocr_ancient/q09_persia_bay_of_marathon_plain.jpg",
      bannerAlt: "Curving shoreline and coastal plain of the Bay of Marathon framed by Pentelic hills in Attica",
      cardImage: "/images/ocr_ancient/q09_persia_bay_of_marathon_plain.jpg",
      heroCameo: "/images/ocr_ancient/q09_persia_naqsh_e_rustam_tombs.jpg",
      cameoAlt: "Rock-cut cruciform royal cliff tomb of Darius I and his Achaemenid successors carved high into Naqsh-e Rustam",
    },
    lesson_4_2: {
      banner: "/images/ocr_ancient/q09_persia_thermopylae_pass_kallidromon.jpg",
      bannerAlt: "Steep wooded cliffs of Mount Kallidromon towering directly above the ancient coastal pass of Thermopylae",
      cardImage: "/images/ocr_ancient/q09_persia_thermopylae_pass_kallidromon.jpg",
      heroCameo: "/images/ocr_ancient/persia_xerxes_relief_persepolis.jpg",
      cameoAlt: "Carved limestone doorway relief at Persepolis showing King Xerxes I striding beneath the royal parasol held by two attendants",
    },
    lesson_4_3: {
      banner: "/images/ocr_ancient/persia_athens_acropolis_rock.jpg",
      bannerAlt: "Steep limestone citadel of the Athenian Acropolis rising above the city where Xerxes’ forces torched the archaic temples in 480 BC",
      cardImage: "/images/ocr_ancient/persia_athens_acropolis_rock.jpg",
      heroCameo: "/images/ocr_ancient/q09_persia_delphi_pythia_kylix.jpg",
      cameoAlt: "Attic red-figure kylix tondo (c. 440 BC) showing the veiled Pythia priestess seated on Apollo’s tripod at Delphi with laurel branch and phiale",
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
      heroCameo: "/images/ocr_ancient/q09_alex_olympias_gold_medallion.jpg",
      cameoAlt: "Third-century AD gold Aboukir medallion obverse depicting Queen Olympias veiled in profile (Walters Art Museum 59.2)",
    },
    lesson_1_2: {
      banner: "/images/ocr_alexander/cinema/c02_vergina_tomb_ii_facade.jpg",
      bannerAlt: "Painted Doric marble facade and royal hunt frieze of Royal Tomb II at Vergina (ancient Aegae) in Macedonia",
      cardImage: "/images/ocr_alexander/cinema/c02_vergina_tomb_ii_facade.jpg",
      heroCameo: "/images/ocr_ancient/q09_alex_philip_ii_gold_stater.jpg",
      cameoAlt: "Macedonian gold stater of Philip II showing laureate Apollo on the obverse and a victorious two-horse biga chariot inscribed PHILIPPOU on the reverse",
    },
    lesson_1_3: {
      banner: "/images/ocr_ancient/q09_alex_dion_zeus_sanctuary_olympus.jpg",
      bannerAlt: "Sacred Macedonian sanctuary ruins at Dion beneath the forested foothills of Mount Olympus",
      cardImage: "/images/ocr_ancient/q09_alex_dion_zeus_sanctuary_olympus.jpg",
      heroCameo: "/units/ks2_ancient_greece/assets/alexander_heracles_silver_coin.jpg",
      cameoAlt: "Silver tetradrachm of Alexander the Great wearing the knotted Nemean lion-scalp headdress of his mythical ancestor Heracles",
    },
    lesson_2_1: {
      banner: "/images/ocr_ancient/q09_alex_priene_temple_athena.jpg",
      bannerAlt: "Five re-erected Ionic marble columns of the Temple of Athena Polias dedicated by Alexander the Great at Priene in Asia Minor",
      cardImage: "/images/ocr_ancient/q09_alex_priene_temple_athena.jpg",
      heroCameo: "/images/ocr_ancient/q09_alex_priene_inscription_bm.jpg",
      cameoAlt: "Carved marble anta block from Priene inscribed in Greek: “King Alexander dedicated the Temple to Athena Polias” (British Museum)",
    },
    lesson_2_2: {
      banner: "/images/ocr_ancient/q09_alex_tyre_island_causeway_ruins.jpg",
      bannerAlt: "Colonnaded Roman road, stone arch and hippodrome at Al-Bass on ancient Tyre’s silted-over 332 BC siege causeway",
      cardImage: "/images/ocr_ancient/q09_alex_tyre_island_causeway_ruins.jpg",
      heroCameo: "/images/ocr_ancient/q09_alex_equestrian_bronze_mann.jpg",
      cameoAlt: "First-century BC bronze equestrian statuette from Herculaneum showing Alexander bareheaded in Macedonian cuirass rearing on Bucephalus (Naples MANN)",
    },
    lesson_2_3: {
      banner: "/images/ocr_ancient/q09_alex_susa_palace_ruins_shush.jpg",
      bannerAlt: "Excavated stone column bases and royal palace terrace of Achaemenid Susa captured after Gaugamela in 331 BC",
      cardImage: "/images/ocr_ancient/q09_alex_susa_palace_ruins_shush.jpg",
      heroCameo: "/images/ocr_ancient/q09_alex_pergamon_marble_head.jpg",
      cameoAlt: "Hellenistic marble portrait head of Alexander the Great from Pergamon with parted anastole hair and upward gaze (Istanbul Archaeological Museums)",
    },
    lesson_3_1: {
      banner: "/images/ocr_ancient/q09_alex_herat_citadel_aria.jpg",
      bannerAlt: "Massive mud-brick and fired-brick bastions of the Citadel of Herat (Alexandria in Aria) in western Afghanistan",
      cardImage: "/images/ocr_ancient/q09_alex_herat_citadel_aria.jpg",
      heroCameo: "/images/ocr_ancient/q09_alex_oxus_gold_armlet_bm.jpg",
      cameoAlt: "Solid gold Achaemenid winged-griffin armlet from the Oxus Treasure found near the Amu Darya frontier (British Museum)",
    },
    lesson_3_2: {
      banner: "/images/ocr_ancient/alex_ai_khanoum_bactria.jpg",
      bannerAlt: "Carved Hellenistic limestone relief of a heroic youth wearing a draped Greek cloak from Ai-Khanoum in Bactria",
      cardImage: "/images/ocr_ancient/persia_darius_cylinder_seal_bm.jpg",
      cardPosition: "center 35%",
      heroCameo: "/images/ocr_ancient/q09_alex_acropolis_portrait_head.jpg",
      cameoAlt: "Marble portrait bust detail of the youthful Alexander Rondanini displaying the heroic anastole mane (Glyptothek Munich)",
    },
    lesson_3_3: {
      banner: "/images/ocr_ancient/alex_afrasiab_samarkand.jpg",
      bannerAlt: "Blue-ground Sogdian wall painting from Afrasiab (ancient Maracanda, Samarkand) showing bearded Central Asian envoys riding camels",
      cardImage: "/images/ocr_ancient/alex_macedonian_phalanx.jpg",
      cardPosition: "center 30%",
      heroCameo: "/images/ocr_ancient/q09_alex_bactria_helmeted_coin.jpg",
      cameoAlt: "Silver tetradrachm of Greco-Bactrian King Eucratides I wearing a crested Macedonian cavalry helmet",
    },
    lesson_4_1: {
      banner: "/images/ocr_ancient/q09_alex_taxila_sirkap_indus.jpg",
      bannerAlt: "Stone stupa base and excavated street grid of Taxila in the Punjab plain entered by Alexander in 326 BC",
      cardImage: "/images/ocr_ancient/q09_alex_taxila_sirkap_indus.jpg",
      heroCameo: "/images/ocr_ancient/q09_alex_war_elephant_figurine_louvre.jpg",
      cameoAlt: "Hellenistic terracotta figurine from Myrina of an armoured war elephant trampling a fallen warrior bearing a Celtic oval shield (Louvre)",
    },
    lesson_4_2: {
      banner: "/images/ocr_ancient/q09_alex_ecbatana_stone_lion_hamadan.jpg",
      bannerAlt: "Weather-worn monumental stone lion sculpture at Ecbatana (modern Hamadan) associated with Alexander’s memorial to Hephaestion",
      cardImage: "/images/ocr_ancient/q09_alex_ecbatana_stone_lion_hamadan.jpg",
      heroCameo: "/images/ocr_ancient/q09_alex_hephaestion_portrait_head.jpg",
      cameoAlt: "Double marble portrait at the Getty Villa showing Alexander the Great (left) beside a fourth-century BC head widely identified as his companion and chiliarch Hephaestion (right)",
    },
    lesson_4_3: {
      banner: "/images/ocr_ancient/q09_alex_babylon_palace_ruins_iraq.jpg",
      bannerAlt: "Monumental brick walls and palm-lined ruins of royal Babylon where Alexander died in June 323 BC",
      cardImage: "/images/ocr_ancient/q09_alex_babylon_palace_ruins_iraq.jpg",
      heroCameo: "/images/ocr_alexander/cinema/c08_persepolis_royal_audience_relief.jpg",
      cameoAlt: "Persepolis Treasury audience relief showing the enthroned Great King before two incense burners and a bearded Median courtier raising his right hand to his lips in proskynesis",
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
      heroCameo: "/images/ocr_ancient/q09_rome_ostia_romulus_altar.jpg",
      cameoAlt: "Carved marble Altar of Mars and Venus from Ostia depicting the Capitoline she-wolf suckling Romulus and Remus beside Father Tiber and Palatine shepherds",
    },
    lesson_1_2: {
      banner: "/images/ocr_ancient/q09_rome_capitoline_forum_overlook.jpg",
      bannerAlt: "View over the Temple of Saturn and western Forum Romanum from the slopes of the Capitoline Asylum",
      cardImage: "/images/ocr_ancient/q09_rome_capitoline_forum_overlook.jpg",
      heroCameo: "/images/ocr_ancient/q09_rome_hersilia_sabine_women_david.jpg",
      cameoAlt: "Detail of Jacques-Louis David’s 1799 painting The Intervention of the Sabine Women showing Romulus poised behind his circular bronze shield emblazoned with the Capitoline she-wolf and ROMA (Louvre)",
    },
    lesson_1_3: {
      banner: "/images/ocr_ancient/q09_rome_ostia_antica_tiber_port.jpg",
      bannerAlt: "Brick horrea and riverine ruins of Ostia near the mouth of the Tiber attributed by Roman tradition to King Ancus Marcius",
      cardImage: "/images/ocr_ancient/q09_rome_ostia_antica_tiber_port.jpg",
      heroCameo: "/images/ocr_ancient/q09_rome_numa_ancus_denarius.jpg",
      cameoAlt: "Roman Republican silver denarius of C. Marcius Censorinus (88 BC) pairing the jugate diademed portraits of Kings Numa Pompilius and Ancus Marcius",
    },
    lesson_2_1: {
      banner: "/images/ocr_ancient/q09_rome_circus_maximus_palatine.jpg",
      bannerAlt: "Long racing valley of the Circus Maximus laid out beneath the Palatine Hill during the Tarquin monarchy",
      cardImage: "/images/ocr_ancient/q09_rome_circus_maximus_palatine.jpg",
      heroCameo: "/images/ocr_ancient/q09_rome_tarquinia_banquet_fresco.jpg",
      cameoAlt: "Archaic Etruscan Tomb of the Leopards fresco at Tarquinia (c. 480 BC) showing aristocratic couples reclining on banquet couches under twin leopards with attendants serving wine",
    },
    lesson_2_2: {
      banner: "/images/ocr_ancient/q09_rome_sant_omobono_archaic_temples.jpg",
      bannerAlt: "Excavated tufa podiums of the archaic twin temples of Fortuna and Mater Matuta at Sant’Omobono linked to King Servius Tullius",
      cardImage: "/images/ocr_ancient/q09_rome_sant_omobono_archaic_temples.jpg",
      heroCameo: "/images/ocr_foundations_of_rome/cinema/c05_census_altar_louvre.jpg",
      cameoAlt: "Marble relief frieze from the Altar of Domitius Ahenobarbus (late 2nd century BC, Louvre) showing the Roman census declaration desk on the left and soldiers with a purification sacrifice on the right",
    },
    lesson_2_3: {
      banner: "/images/ocr_ancient/q09_rome_apollo_of_veii_terracotta.jpg",
      bannerAlt: "Archaic painted terracotta temple statue of the striding Apollo of Veii (c. 510 BC, Villa Giulia, Rome)",
      cardImage: "/images/ocr_ancient/q09_rome_apollo_of_veii_terracotta.jpg",
      heroCameo: "/images/ocr_ancient/q09_rome_etruscan_bucchero_vessel_met.jpg",
      cameoAlt: "Glossy black-fired Etruscan bucchero two-handled drinking cup (kantharos) with decorative rim knobs (Metropolitan Museum of Art)",
    },
    lesson_3_1: {
      banner: "/images/ocr_ancient/q09_rome_lapis_niger_cippus.jpg",
      bannerAlt: "Archaic tufa cippus of the Lapis Niger in the Comitium inscribed in sixth-century BC boustrophedon Latin mentioning a rex",
      cardImage: "/images/ocr_ancient/rome_rostra_forum.jpg",
      cardPosition: "center 40%",
      heroCameo: "/images/ocr_foundations_of_rome/cinema/c07_brutus_lictors_denarius.jpg",
      cameoAlt: "Silver denarius of Marcus Junius Brutus (54 BC) pairing Libertas on the obverse with Rome’s first consul L. Junius Brutus walking with lictors above BRVTVS on the reverse",
    },
    lesson_3_2: {
      banner: "/images/ocr_ancient/q09_rome_tiber_aventine_sublicius.jpg",
      bannerAlt: "River Tiber flowing past the Aventine embankment near the traditional crossing of the wooden Pons Sublicius defended against Lars Porsenna",
      cardImage: "/images/ocr_ancient/q09_rome_tiber_aventine_sublicius.jpg",
      heroCameo: "/images/ocr_ancient/q09_rome_lake_regillus_dioscuri_denarius.jpg",
      cameoAlt: "Roman Republican silver denarius depicting the twin horsemen Castor and Pollux watering their steeds at the Fountain of Juturna after Lake Regillus",
    },
    lesson_3_3: {
      banner: "/images/ocr_ancient/q09_rome_anio_valley_monte_sacro.jpg",
      bannerAlt: "Tufa bridge and wooded banks of the River Anio at Monte Sacro where Rome’s indebted plebeians staged the First Secession of 494 BC",
      cardImage: "/images/ocr_ancient/q09_rome_anio_valley_monte_sacro.jpg",
      heroCameo: "/images/ocr_ancient/q09_rome_aes_grave_bronze_coin.jpg",
      cameoAlt: "Heavy cast Roman Republican bronze aes grave libral coin bearing the double-headed god Janus and a warship prow",
    },
    lesson_4_1: {
      banner: "/images/ocr_ancient/q09_rome_aventine_plebeian_hill.jpg",
      bannerAlt: "Stone pine trees crowning the Aventine Hill, sacred stronghold of the plebeian assembly and Temple of Ceres",
      cardImage: "/images/ocr_ancient/q09_rome_aventine_plebeian_hill.jpg",
      heroCameo: "/images/ocr_ancient/q09_rome_italic_negau_bronze_helmet.jpg",
      cameoAlt: "Archaic Italic bronze domed helmet with ribbed finial knob and embossed triple-circle cheekpiece",
    },
    lesson_4_2: {
      banner: "/images/ocr_ancient/q09_rome_comitium_assembly_precinct.jpg",
      bannerAlt: "Curia Julia Senate House, Comitium assembly precinct, and Arch of Septimius Severus in the northwest Roman Forum",
      cardImage: "/images/ocr_ancient/q09_rome_comitium_assembly_precinct.jpg",
      heroCameo: "/images/ocr_ancient/q09_rome_bronze_law_tablet_naples.jpg",
      cameoAlt: "Line facsimile of the inscribed bronze legal tablet Tabula Bantina, written in Oscan using Latin capitals",
    },
    lesson_4_3: {
      banner: "/images/ocr_ancient/q09_rome_tabularium_laws_forum.jpg",
      bannerAlt: "Arched tufa gallery of the Tabularium state archive towering over the Forum Romanum at the foot of the Capitol",
      cardImage: "/images/ocr_ancient/q09_rome_tabularium_laws_forum.jpg",
      heroCameo: "/images/ocr_ancient/q09_rome_provocatio_denarius.jpg",
      cameoAlt: "Silver denarius of Publius Porcius Laeca (110 BC) inscribed PROVOCO, showing a Roman citizen appealing against a magistrate’s lictor",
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
      heroCameo: "/images/ocr_ancient/q09_cleo_arsinoe_gold_octodrachm.jpg",
      cameoAlt: "Ptolemaic gold mnaieion (octodrachm) showing deified Queen Arsinoe II veiled and diademed with lotus sceptre",
    },
    lesson_1_2: {
      banner: "/images/ocr_ancient/q09_cleo_nile_floodplain_aswan.jpg",
      bannerAlt: "Fertile green palm banks and deep blue waters of the River Nile near Aswan in Upper Egypt",
      cardImage: "/images/ocr_ancient/q09_cleo_nile_floodplain_aswan.jpg",
      heroCameo: "/images/ocr_ancient/cleo_ptolemy_xii_coin.jpg",
      cameoAlt: "Silver tetradrachm of King Ptolemy XII Auletes wearing the royal Hellenistic diadem",
    },
    lesson_1_3: {
      banner: "/images/ocr_ancient/q09_cleo_ptolemaic_queen_isis_statue.jpg",
      bannerAlt: "Carved dolomitic limestone Egyptian statue of a Ptolemaic queen wearing corkscrew locks, knotted Isis-mantle and cornucopia (Metropolitan Museum of Art 89.2.660)",
      cardImage: "/images/ocr_ancient/cleo_pharos_coin.jpg",
      cardPosition: "center 45%",
      heroCameo: "/images/ocr_ancient/q09_cleo_herculaneum_portrait_mann.jpg",
      cameoAlt: "Preserved first-century AD Roman fresco medallion from Herculaneum depicting a red-haired royal woman wearing the white Hellenistic diadem and pearl hairpin (Naples MANN)",
    },
    lesson_2_1: {
      banner: "/images/ocr_ancient/q09_cleo_alexandria_royal_harbour.jpg",
      bannerAlt: "Fortified headland of Qaitbay marking the ancient Pharos lighthouse island at the entrance to Alexandria’s Great Harbour",
      cardImage: "/images/ocr_ancient/q09_cleo_alexandria_royal_harbour.jpg",
      heroCameo: "/images/ocr_ancient/q09_cleo_pompey_great_glyptotek.jpg",
      cameoAlt: "First-century AD marble portrait head of Roman general Gnaeus Pompeius Magnus (Pompey the Great) with lifted forelock (Ny Carlsberg Glyptotek)",
    },
    lesson_2_2: {
      banner: "/images/ocr_ancient/cleo_venus_genetrix.jpg",
      bannerAlt: "Panoramic view over Rome’s Imperial Fora looking across Trajan’s Forum and Augustus’s Forum toward the site of Julius Caesar’s Forum Julium and Temple of Venus Genetrix",
      cardImage: "/images/ocr_ancient/cleo_venus_genetrix.jpg",
      heroCameo: "/images/ocr_ancient/q09_cleo_green_caesar_berlin.jpg",
      cameoAlt: "Carved Egyptian green greywacke portrait bust of Julius Caesar (“Green Caesar”, Antikensammlung Berlin)",
    },
    lesson_2_3: {
      banner: "/images/ocr_ancient/q09_cleo_torre_argentina_pompey_curia.jpg",
      bannerAlt: "Excavated tufa podium at Largo di Torre Argentina in Rome marking the Curia of Pompey where Julius Caesar was assassinated on the Ides of March 44 BC",
      cardImage: "/images/ocr_ancient/q09_cleo_torre_argentina_pompey_curia.jpg",
      heroCameo: "/images/ocr_ancient/q09_cleo_caesar_dict_perpetuo_denarius.jpg",
      cameoAlt: "Silver denarius of 44 BC showing wreathed Julius Caesar inscribed CAESAR DICT PERPETVO (Dictator in Perpetuity)",
    },
    lesson_3_1: {
      banner: "/images/ocr_ancient/q09_cleo_tarsus_cydnus_river.jpg",
      bannerAlt: "Ancient paved Roman colonnaded street at Tarsus in Cilicia where Cleopatra arrived up the nearby River Cydnus to meet Mark Antony in 41 BC",
      cardImage: "/images/ocr_ancient/q09_cleo_tarsus_cydnus_river.jpg",
      heroCameo: "/images/ocr_ancient/q09_cleo_antony_dionysus_cistophorus.jpg",
      cameoAlt: "Silver cistophoric tetradrachm minted at Ephesus (39 BC) showing Mark Antony in Dionysus’s ivy wreath on the obverse and Octavia above the mystic cista flanked by coiled snakes on the reverse",
    },
    lesson_3_2: {
      banner: "/images/ocr_ancient/q09_cleo_porticus_octaviae_rome.jpg",
      bannerAlt: "Corinthian marble pediment of the Porticus Octaviae in Rome named for Octavian’s sister Octavia Minor",
      cardImage: "/images/ocr_ancient/q09_cleo_porticus_octaviae_rome.jpg",
      heroCameo: "/images/ocr_ancient/q09_cleo_octavia_minor_bust.jpg",
      cameoAlt: "Early Imperial marble portrait bust of Octavia Minor wearing the austere Roman nodus hairstyle",
    },
    lesson_3_3: {
      banner: "/images/ocr_ancient/q09_cleo_mausoleum_of_augustus_rome.jpg",
      bannerAlt: "Concentric Roman brick drum of the Mausoleum of Augustus begun by Octavian on the Campus Martius in 28 BC",
      cardImage: "/images/ocr_ancient/q09_cleo_mausoleum_of_augustus_rome.jpg",
      heroCameo: "/images/ocr_ancient/q09_cleo_royal_papyrus_ginesthoi.jpg",
      cameoAlt: "Ptolemaic Greek papyrus fragment of Homer’s Odyssey (c. 285–250 BC, Metropolitan Museum of Art) illustrating Alexandrian Greek scribal culture",
    },
    lesson_4_1: {
      banner: "/images/ocr_ancient/q09_cleo_ambracian_gulf_actium.jpg",
      bannerAlt: "Blue waters of the strait at the mouth of the Ambracian Gulf off Preveza where the fleets clashed at Actium on 2 September 31 BC",
      cardImage: "/images/ocr_ancient/q09_cleo_ambracian_gulf_actium.jpg",
      heroCameo: "/images/ocr_ancient/q09_cleo_antony_legionary_denarius.jpg",
      cameoAlt: "Silver legionary denarius minted by Mark Antony (32–31 BC) showing a banked war galley on the obverse and legionary aquila between standards on the reverse",
    },
    lesson_4_2: {
      banner: "/images/ocr_ancient/q09_cleo_nicopolis_actium_monument.jpg",
      bannerAlt: "Ashlar stone podium of Octavian’s Actium Victory Monument overlooking Nicopolis in Epirus with socket holes where captured warship rams were mounted",
      cardImage: "/images/ocr_ancient/q09_cleo_nicopolis_actium_monument.jpg",
      heroCameo: "/images/ocr_ancient/q09_cleo_octavian_actium_denarius.jpg",
      cameoAlt: "Silver denarius reverse of Octavian celebrating victory after Actium with Octavian driving a four-horse triumphal chariot above an arch inscribed IMP CAESAR (29–27 BC, Met Museum)",
    },
    lesson_4_3: {
      banner: "/images/ocr_ancient/q09_cleo_augustus_egypt_obelisk_rome.jpg",
      bannerAlt: "Skyward red granite shaft and pyramidion of the Flaminio Obelisk carved for Seti I and Ramesses II and erected by Augustus in Rome’s Circus Maximus in 10 BC",
      cardImage: "/images/ocr_ancient/q09_cleo_augustus_egypt_obelisk_rome.jpg",
      heroCameo: "/images/ocr_ancient/cleo_augustus_prima_porta.jpg",
      cameoAlt: "First-century AD marble Augustus of Prima Porta statue wearing the reliefs-carved imperial cuirass with Cupid astride a dolphin (Vatican Museums)",
    },
  },
  // =========================================================================
  // Queue #09: aqa_germany
  // =========================================================================
  aqa_germany: {
    lesson_1: {
      cardImage: "/images/aqa_germany/l01_banner_imperial_reichstag_1900.jpg",
      heroCameo: "/images/aqa_germany/ki_alfred_von_tirpitz.jpg",
      cameoAlt: "Grand Admiral Alfred von Tirpitz in Imperial German Navy dress uniform, architect of the 1898 and 1900 Navy Laws",
    },
    lesson_2: {
      cardImage: "/images/aqa_germany/l02_banner_berlin_revolution_1918.jpg",
      heroCameo: "/images/aqa_germany/ki_friedrich_ebert.jpg",
      cameoAlt: "Social Democratic leader Friedrich Ebert, first President of the Weimar Republic (1919–25)",
    },
    lesson_3: {
      cardImage: "/images/aqa_germany/l03_banner_ruhr_occupation_dortmund_1923.jpg",
      heroCameo: "/images/aqa_germany/ki_rosa_luxemburg.jpg",
      cameoAlt: "Portrait photograph of revolutionary socialist theorist Rosa Luxemburg, co-founder of the Spartacist League murdered in Berlin in January 1919",
    },
    lesson_4: {
      cardImage: "/images/aqa_germany/l04_banner_locarno_treaties_1925.jpg",
      heroCameo: "/images/aqa_germany/ki_marlene_dietrich.jpg",
      cameoAlt: "Weimar Berlin stage and cinema star Marlene Dietrich in menswear top hat and tailcoat (c. 1930)",
    },
    lesson_5: {
      cardImage: "/images/aqa_germany/l05_banner_berlin_bank_run_1931.jpg",
      heroCameo: "/images/aqa_germany/ki_heinrich_bruning.jpg",
      cameoAlt: "Centre Party Chancellor Heinrich Brüning (1930–32), known as the “Hunger Chancellor” for ruling by Article 48 austerity decrees during the Depression",
    },
    lesson_6: {
      cardImage: "/images/aqa_germany/l06_banner_potsdam_hitler_rally_1932.jpg",
      heroCameo: "/images/aqa_germany/ki_paul_von_hindenburg.jpg",
      cameoAlt: "Reich President Field Marshal Paul von Hindenburg, who reluctantly appointed Adolf Hitler Chancellor on 30 January 1933",
    },
    lesson_7: {
      cardImage: "/images/aqa_germany/l07_banner_brandenburg_gate_30jan1933.jpg",
      heroCameo: "/images/aqa_germany/q09_otto_wels_spd.jpg",
      cameoAlt: "SPD Chairman Otto Wels, who defied Hitler face-to-face at the Kroll Opera House on 23 March 1933 to vote against the Enabling Act",
    },
    lesson_8: {
      cardImage: "/images/aqa_germany/l08_banner_reichstag_fire_chamber_1933.jpg",
      heroCameo: "/images/aqa_germany/ki_joseph_goebbels.jpg",
      cameoAlt: "Reich Minister of Public Enlightenment and Propaganda Joseph Goebbels",
    },
    lesson_9: {
      cardImage: "/images/aqa_germany/l09_banner_kdf_ship_passengers_1934.jpg",
      heroCameo: "/images/aqa_germany/ki_hjalmar_schacht.jpg",
      cameoAlt: "Reichsbank President and Economics Minister Hjalmar Schacht, creator of Mefo bills and the New Plan (1933–37)",
    },
    lesson_10: {
      cardImage: "/images/aqa_germany/l10_banner_hitler_youth_nuremberg_1935.jpg",
      heroCameo: "/images/aqa_germany/ki_martin_niemoller.jpg",
      cameoAlt: "Confessing Church pastor Martin Niemöller, former U-boat commander imprisoned in Sachsenhausen and Dachau for opposing Nazi control of Protestant churches",
    },
    lesson_11: {
      cardImage: "/images/aqa_germany/l11_banner_aachen_synagogue_1938.jpg",
      heroCameo: "/images/aqa_germany/ki_victor_klemperer.jpg",
      cameoAlt: "Dresden philologist Professor Victor Klemperer, whose secret diaries chronicled daily anti-Jewish persecution under the Nazi dictatorship",
    },
    lesson_12: {
      cardImage: "/images/aqa_germany/l12_banner_august_landmesser_1936.jpg",
      heroCameo: "/images/aqa_germany/ki_sophie_scholl.jpg",
      cameoAlt: "Munich university student Sophie Scholl (1921–43) of the anti-Nazi White Rose resistance group",
    },
  },
  // =========================================================================
  // aqa_america_opportunity
  // =========================================================================
  aqa_america_opportunity: {
    lesson_1: {
      cardImage: "/images/aqa_america_opportunity/l01_banner_ford_assembly_line.jpg",
      heroCameo: "/images/aqa_america_opportunity/ki_henry_ford.jpg",
      cameoAlt: "Industrialist Henry Ford, whose moving assembly line turned the Model T into America's mass-produced consumer symbol",
    },
    lesson_2: {
      cardImage: "/images/aqa_america_opportunity/l02_b1_jazz_singer_cinema_1927.jpg",
      cardPosition: "center 35%",
      heroCameo: "/images/aqa_america_opportunity/ki_bessie_smith.jpg",
      cameoAlt: "Blues singer Bessie Smith, celebrated as the Empress of the Blues during the 1920s Jazz Age",
    },
    lesson_3: {
      cardImage: "/images/aqa_america_opportunity/l03_banner_pouring_liquor_prohibition.jpg",
      heroCameo: "/images/aqa_america_opportunity/ki_al_capone.jpg",
      cameoAlt: "Chicago bootlegger and Outfit boss Al Capone, whose criminal syndicate profited from Prohibition",
    },
    lesson_4: {
      cardImage: "/images/aqa_america_opportunity/l04_banner_ellis_island_immigrants.jpg",
      heroCameo: "/images/aqa_america_opportunity/ki_sacco_vanzetti.jpg",
      cameoAlt: "Italian-born anarchists Nicola Sacco and Bartolomeo Vanzetti, executed in 1927 after a deeply disputed Red Scare trial",
    },
    lesson_5: {
      cardImage: "/images/aqa_america_opportunity/l05_b2_bank_run_depression.jpg",
      cardPosition: "center 42%",
      heroCameo: "/images/aqa_america_opportunity/ki_herbert_hoover.jpg",
      cameoAlt: "US President Herbert Hoover (1929–33), whose belief in rugged individualism struggled against the Great Depression",
    },
    lesson_6: {
      cardImage: "/images/aqa_america_opportunity/l06_b2_ccc_workers.jpg",
      cardPosition: "center 30%",
      heroCameo: "/images/aqa_america_opportunity/ki_franklin_roosevelt.jpg",
      cameoAlt: "US President Franklin D. Roosevelt, architect of the Hundred Days and New Deal Alphabet Agencies",
    },
    lesson_7: {
      cardImage: "/images/aqa_america_opportunity/l07_b5_supreme_court_1937.jpg",
      cardPosition: "center 55%",
      heroCameo: "/images/aqa_america_opportunity/ki_huey_long.jpg",
      cameoAlt: "Louisiana Senator Huey Long, populist Share Our Wealth critic who argued the New Deal did not go far enough",
    },
    lesson_8: {
      cardImage: "/images/aqa_america_opportunity/l08_b3_willow_run_bombers.jpg",
      cardPosition: "center 25%",
      heroCameo: "/images/aqa_america_opportunity/ki_a_philip_randolph.jpg",
      cameoAlt: "Union leader A. Philip Randolph, whose 1941 threatened march on Washington secured Executive Order 8802",
    },
    lesson_9: {
      cardImage: "/images/aqa_america_opportunity/l09_banner_levittown_1950s.jpg",
      heroCameo: "/images/aqa_america_opportunity/ki_joseph_mccarthy.jpg",
      cameoAlt: "Wisconsin Senator Joseph McCarthy, whose anti-Communist investigations fuelled the 1950s Second Red Scare",
    },
    lesson_10: {
      cardImage: "/images/aqa_america_opportunity/l10_banner_march_washington_1963.jpg",
      heroCameo: "/images/aqa_america_opportunity/ki_rosa_parks.jpg",
      cameoAlt: "Civil rights activist Rosa Parks, whose December 1955 arrest sparked the Montgomery Bus Boycott",
    },
    lesson_11: {
      cardImage: "/images/aqa_america_opportunity/l11_banner_mexico_olympics_1968.jpg",
      heroCameo: "/images/aqa_america_opportunity/ki_malcolm_x.jpg",
      cameoAlt: "Black nationalist leader Malcolm X, who championed Black pride, self-reliance, and human rights",
    },
    lesson_12: {
      cardImage: "/images/aqa_america_opportunity/l12_banner_womens_strike_1970.jpg",
      heroCameo: "/images/aqa_america_opportunity/ki_betty_friedan.jpg",
      cameoAlt: "Author and feminist Betty Friedan, co-founder of NOW and author of The Feminine Mystique (1963)",
    },
  },
  // =========================================================================
  // aqa_conflict_ww1 (AQA 8145/1B/A)
  // =========================================================================
  aqa_conflict_ww1: {
    lesson_1: {
      cardImage: "/images/aqa_conflict_ww1/l01_b3_nine_sovereigns_1910.jpg",
      cardPosition: "center 30%",
      heroCameo: "/images/aqa_conflict_ww1/ki_kaiser_wilhelm_ii.jpg",
      cameoAlt: "Kaiser Wilhelm II — Emperor of Germany (1888–1918)",
    },
    lesson_2: {
      cardImage: "/images/aqa_conflict_ww1/l02_banner_dreadnought_squadron_1910.jpg",
      heroCameo: "/images/aqa_conflict_ww1/ki_jackie_fisher.jpg",
      cameoAlt: "Admiral Sir John \"Jackie\" Fisher — British First Sea Lord (1904–1910 & 1914–1915)",
    },
    lesson_3: {
      cardImage: "/images/aqa_conflict_ww1/l03_banner_algeciras_1906.jpg",
      heroCameo: "/images/aqa_conflict_ww1/ki_alfred_von_tirpitz.jpg",
      cameoAlt: "Grand Admiral Alfred von Tirpitz — Secretary of the German Imperial Navy (1897–1916)",
    },
    lesson_4: {
      cardImage: "/images/aqa_conflict_ww1/l04_banner_sarajevo_arrest_1914.jpg",
      heroCameo: "/images/aqa_conflict_ww1/ki_gavrilo_princip.jpg",
      cameoAlt: "Gavrilo Princip — Bosnian Serb Nationalist & Black Hand Assassin",
    },
    lesson_5: {
      cardImage: "/images/aqa_conflict_ww1/l05_banner_battle_marne_1914.jpg",
      heroCameo: "/images/aqa_conflict_ww1/ki_khudadad_khan.jpg",
      cameoAlt: "Sepoy Khudadad Khan VC — Machine-Gunner, 129th Baluchis (Indian Expeditionary Force)",
    },
    lesson_6: {
      cardImage: "/images/aqa_conflict_ww1/l06_b5_tank_western_front_1916.jpg",
      cardPosition: "center 42%",
      heroCameo: "/images/aqa_conflict_ww1/ki_elsie_inglis.jpg",
      cameoAlt: "Dr Elsie Inglis — Scottish Surgeon & Founder of the Scottish Women’s Hospitals",
    },
    lesson_7: {
      cardImage: "/images/aqa_conflict_ww1/l07_banner_somme_ginchy_1916.jpg",
      heroCameo: "/images/aqa_conflict_ww1/ki_walter_tull.jpg",
      cameoAlt: "Second Lieutenant Walter Tull — Footballer & First Black Infantry Officer in the Regular British Army",
    },
    lesson_8: {
      cardImage: "/images/aqa_conflict_ww1/l08_banner_anzac_cove_1915.jpg",
      heroCameo: "/images/aqa_conflict_ww1/ki_flora_sandes.jpg",
      cameoAlt: "Sergeant Major Flora Sandes — British Volunteer Soldier in the Serbian Army",
    },
    lesson_9: {
      cardImage: "/images/aqa_conflict_ww1/l09_banner_us_doughboys_france_1918.jpg",
      heroCameo: "/images/aqa_conflict_ww1/ki_woodrow_wilson.jpg",
      cameoAlt: "President Woodrow Wilson — President of the United States (1913–1921)",
    },
    lesson_10: {
      cardImage: "/images/aqa_conflict_ww1/l10_banner_german_stormtroopers_1918.jpg",
      cardFit: "contain",
      cardPosition: "center 20%",
      heroCameo: "/images/aqa_conflict_ww1/ki_douglas_haig.jpg",
      cameoAlt: "Field Marshal Sir Douglas Haig — Commander-in-Chief, British Expeditionary Force (1915–1918)",
    },
    lesson_11: {
      cardImage: "/images/aqa_conflict_ww1/l11_banner_battle_of_amiens_1918.jpg",
      heroCameo: "/images/aqa_conflict_ww1/ki_david_lloyd_george.jpg",
      cameoAlt: "David Lloyd George — British Prime Minister (1916–1922)",
    },
    lesson_12: {
      cardImage: "/images/aqa_conflict_ww1/l12_banner_kiel_mutiny_1918.jpg",
      heroCameo: "/images/aqa_conflict_ww1/ki_rosa_luxemburg.jpg",
      cameoAlt: "Rosa Luxemburg — German Socialist Anti-War Dissenter & Spartacist Co-Founder",
    },
  },
  // =========================================================================
  // aqa_conflict_asia (AQA 8145/1B/D)
  // =========================================================================
  aqa_conflict_asia: {
    lesson_1: {
      cardImage: "/images/aqa_conflict_asia/l01_banner_korea_38th_parallel_1950.jpg",
      cardPosition: "center 30%",
      heroCameo: "/images/aqa_conflict_asia/ki_harry_truman.jpg",
      cameoAlt: "President Harry S. Truman — President of the United States (1945–1953)",
    },
    lesson_2: {
      cardImage: "/images/aqa_conflict_asia/l02_banner_inchon_landing_1950.jpg",
      heroCameo: "/images/aqa_conflict_asia/ki_douglas_macarthur.jpg",
      cameoAlt: "General Douglas MacArthur — Commander-in-Chief, UN Command in Korea (1950–1951)",
    },
    lesson_3: {
      cardImage: "/images/aqa_conflict_asia/l03_banner_chosin_reservoir_1950.jpg",
      heroCameo: "/images/aqa_conflict_asia/ki_peng_dehuai.jpg",
      cameoAlt: "Marshal Peng Dehuai — Commander, Chinese People’s Volunteer Army (1950–1953)",
    },
    lesson_4: {
      cardImage: "/images/aqa_conflict_asia/l04_banner_panmunjom_armistice_1953.jpg",
      heroCameo: "/images/aqa_conflict_asia/ki_mao_zedong.jpg",
      cameoAlt: "Mao Zedong — Chairman of the Chinese Communist Party (1949–1976)",
    },
    lesson_5: {
      cardImage: "/images/aqa_conflict_asia/l05_banner_geneva_conference_1954.jpg",
      heroCameo: "/images/aqa_conflict_asia/ki_ho_chi_minh.jpg",
      cameoAlt: "Ho Chi Minh — President of North Vietnam (1945–1969)",
    },
    lesson_6: {
      cardImage: "/images/aqa_conflict_asia/l06_banner_uss_maddox_1964.jpg",
      heroCameo: "/images/aqa_conflict_asia/ki_ngo_dinh_diem.jpg",
      cameoAlt: "President Ngo Dinh Diem — President of South Vietnam (1955–1963)",
    },
    lesson_7: {
      cardImage: "/images/aqa_conflict_asia/l07_banner_search_and_destroy_1966.jpg",
      heroCameo: "/images/aqa_conflict_asia/ki_vo_nguyen_giap.jpg",
      cameoAlt: "General Vo Nguyen Giap — Commander of Viet Minh and North Vietnamese Forces",
    },
    lesson_8: {
      cardImage: "/images/aqa_conflict_asia/l08_banner_tet_hue_marines_1968.jpg",
      heroCameo: "/images/aqa_conflict_asia/ki_hugh_thompson.jpg",
      cameoAlt: "Warrant Officer Hugh Thompson Jr — US Army Observation Helicopter Pilot at My Lai (1968)",
    },
    lesson_9: {
      cardImage: "/images/aqa_conflict_asia/l09_banner_cambodia_incursion_1970.jpg",
      heroCameo: "/images/aqa_conflict_asia/ki_richard_nixon.jpg",
      cameoAlt: "President Richard Nixon — President of the United States (1969–1974)",
    },
    lesson_10: {
      cardImage: "/images/aqa_conflict_asia/l10_banner_pentagon_protest_1967.jpg",
      heroCameo: "/images/aqa_conflict_asia/ki_muhammad_ali.jpg",
      cameoAlt: "Muhammad Ali — World Heavyweight Champion and Anti-War Conscientious Objector",
    },
    lesson_11: {
      cardImage: "/images/aqa_conflict_asia/l11_banner_frequent_wind_1975.jpg",
      heroCameo: "/images/aqa_conflict_asia/ki_le_duc_tho.jpg",
      cameoAlt: "Lê Đức Thọ — North Vietnamese Chief Negotiator at the Paris Peace Talks",
    },
    lesson_12: {
      cardImage: "/images/aqa_conflict_asia/l12_banner_vietnam_veterans_memorial.jpg",
      heroCameo: "/images/aqa_conflict_asia/ki_william_westmoreland.jpg",
      cameoAlt: "General William Westmoreland — Commander of US Military Assistance Command, Vietnam (1964–1968)",
    },
  },
  // =========================================================================
  // Queue #09: aqa_conflict_interwar
  // =========================================================================
  aqa_conflict_interwar: {
    lesson_1: {
      cardImage: "/images/aqa_conflict_interwar/l01_banner_big_four_paris_1919.jpg",
      heroCameo: "/images/aqa_conflict_interwar/ki_woodrow_wilson.jpg",
      cameoAlt: "US President Woodrow Wilson, author of the Fourteen Points at the 1919 Paris Peace Conference",
    },
    lesson_2: {
      cardImage: "/images/aqa_conflict_interwar/l02_banner_versailles_crowd_1919.jpg",
      heroCameo: "/images/aqa_conflict_interwar/q09_brockdorff_rantzau_1919.jpg",
      cameoAlt: "German Foreign Minister Count Ulrich von Brockdorff-Rantzau, leader of the German delegation presented with the Treaty of Versailles in May 1919",
    },
    lesson_3: {
      cardImage: "/images/aqa_conflict_interwar/l03_banner_paris_treaties_1919.jpg",
      heroCameo: "/images/aqa_conflict_interwar/q09_philipp_scheidemann_1919.jpg",
      cameoAlt: "Weimar Chancellor Philipp Scheidemann, who resigned in June 1919 declaring “May the hand wither that signs this treaty!”",
    },
    lesson_4: {
      cardImage: "/images/aqa_conflict_interwar/l04_banner_paris_conference_table_1919.jpg",
      heroCameo: "/images/aqa_conflict_interwar/q09_ferdinand_foch_1919.jpg",
      cameoAlt: "Allied Supreme Commander Marshal Ferdinand Foch, who warned in 1919: “This is not peace. It is an armistice for twenty years.”",
    },
    lesson_5: {
      cardImage: "/images/aqa_conflict_interwar/l05_banner_league_assembly_geneva_1920.jpg",
      heroCameo: "/images/aqa_conflict_interwar/ki_fridtjof_nansen.jpg",
      cameoAlt: "Norwegian explorer and League of Nations High Commissioner for Refugees Fridtjof Nansen, creator of the stateless Nansen Passport",
    },
    lesson_6: {
      cardImage: "/images/aqa_conflict_interwar/l05_b3_peace_palace_hague.jpg",
      cardPosition: "center 35%",
      heroCameo: "/images/aqa_conflict_interwar/ki_rachel_crowdy.jpg",
      cameoAlt: "Dame Rachel Crowdy, head of the League of Nations Opium Traffic and Social Questions Section (1919–31)",
    },
    lesson_7: {
      cardImage: "/images/aqa_conflict_interwar/l07_banner_locarno_1925.jpg",
      heroCameo: "/images/aqa_conflict_interwar/ki_aristide_briand.jpg",
      cameoAlt: "French Foreign Minister Aristide Briand, co-architect of the 1925 Locarno Treaties and 1928 Kellogg–Briand Pact",
    },
    lesson_8: {
      cardImage: "/images/aqa_conflict_interwar/l08_banner_japanese_troops_mukden_1931.jpg",
      heroCameo: "/images/aqa_conflict_interwar/ki_haile_selassie.jpg",
      cameoAlt: "Emperor Haile Selassie I of Ethiopia, who warned the League Assembly in Geneva in June 1936: “It is us today. It will be you tomorrow.”",
    },
    lesson_9: {
      cardImage: "/images/aqa_conflict_interwar/l09_b3_saar_plebiscite_1935.jpg",
      cardPosition: "center 40%",
      heroCameo: "/images/aqa_conflict_interwar/q09_saar_plebiscite_stamp_1935.jpg",
      cameoAlt: "Official January 1935 Saar Plebiscite postage stamp overprinted VOLKSABSTIMMUNG 1935 for the League-supervised return vote",
    },
    lesson_10: {
      cardImage: "/images/aqa_conflict_interwar/l10_banner_anschluss_vienna_1938.jpg",
      heroCameo: "/images/aqa_conflict_interwar/ki_benito_mussolini.jpg",
      cameoAlt: "Italian Fascist dictator Benito Mussolini, whose 1936–37 Rome–Berlin Axis alliance removed Italian opposition to Hitler’s March 1938 Anschluss with Austria",
    },
    lesson_11: {
      cardImage: "/images/aqa_conflict_interwar/l11_banner_munich_conference_1938.jpg",
      heroCameo: "/images/aqa_conflict_interwar/ki_edvard_benes.jpg",
      cameoAlt: "Czechoslovak President Edvard Beneš, excluded from the September 1938 Munich Conference as Britain and France ceded the Sudetenland",
    },
    lesson_12: {
      cardImage: "/images/aqa_conflict_interwar/l12_b3_invasion_of_poland_1939.jpg",
      cardPosition: "center 45%",
      heroCameo: "/images/aqa_conflict_interwar/q09_vyacheslav_molotov_1939.jpg",
      cameoAlt: "Soviet Foreign Commissar Vyacheslav Molotov, co-signatory of the 23 August 1939 Nazi–Soviet Pact in Moscow",
    },
  },
  // =========================================================================
  // aqa_cold_war (AQA Paper 1B: 1945–1972)
  // =========================================================================
  aqa_cold_war: {
    lesson_1: {
      cardImage: "/images/aqa_cold_war/unit_cover_cold_war_potsdam_1945.jpg",
      heroCameo: "/images/aqa_cold_war/ki_harry_truman.jpg",
      cameoAlt: "US President Harry S. Truman, whose firmer Potsdam stance and August 1945 atomic bombings transformed superpower trust",
    },
    lesson_2: {
      cardImage: "/images/aqa_cold_war/l02_banner_churchill_truman_fulton_1946.jpg",
      heroCameo: "/images/aqa_cold_war/ki_josip_broz_tito.jpg",
      cameoAlt: "Yugoslav communist leader Josip Broz Tito, who broke openly with Stalin in 1948 outside Red Army control",
    },
    lesson_3: {
      cardImage: "/images/aqa_cold_war/l03_banner_truman_congress_1947.jpg",
      cardPosition: "center 25%",
      heroCameo: "/images/aqa_cold_war/l03_b3_marshall_plan_aid_1948.jpg",
      cameoAlt: "German factory displaying the Hier hilft der Marshallplan sign showing American recovery aid in action, 1948",
    },
    lesson_4: {
      cardImage: "/images/aqa_cold_war/l04_b2_c54_skymaster_unloading_1948.jpg",
      cardPosition: "center 45%",
      heroCameo: "/images/aqa_cold_war/ki_joseph_stalin.jpg",
      cameoAlt: "Soviet leader Joseph Stalin, whose 1948–49 Berlin Blockade was defeated by Western airlift supply lines",
    },
    lesson_5: {
      cardImage: "/images/aqa_cold_war/l05_b2_sino_soviet_mao_stalin.jpg",
      cardPosition: "center 25%",
      heroCameo: "/images/aqa_cold_war/ki_mao_zedong.jpg",
      cameoAlt: "Chinese Communist leader Mao Zedong, whose 1949 victory and 1950 Sino-Soviet Treaty expanded Cold War rivalry across Asia",
    },
    lesson_6: {
      cardImage: "/images/aqa_cold_war/l06_banner_dien_bien_phu_1954.jpg",
      heroCameo: "/images/aqa_cold_war/ki_ho_chi_minh.jpg",
      cameoAlt: "Vietnamese independence leader Ho Chi Minh, whose Viet Minh victory at Dien Bien Phu ended French Indochina",
    },
    lesson_7: {
      cardImage: "/images/aqa_cold_war/l07_b1_castle_bravo_1954.jpg",
      cardPosition: "center 45%",
      heroCameo: "/images/aqa_cold_war/ki_yuri_gagarin.jpg",
      cameoAlt: "Soviet cosmonaut Yuri Gagarin, the first human in space aboard Vostok 1 on 12 April 1961",
    },
    lesson_8: {
      cardImage: "/images/aqa_cold_war/l08_b2_stalin_boots_budapest_1956.jpg",
      heroCameo: "/images/aqa_cold_war/ki_imre_nagy.jpg",
      cameoAlt: "Reformist Hungarian Prime Minister Imre Nagy, executed after Soviet tanks crushed Budapest in November 1956",
    },
    lesson_9: {
      cardImage: "/images/aqa_cold_war/l09_banner_brandenburg_wall_1961.jpg",
      heroCameo: "/images/aqa_cold_war/ki_john_f_kennedy.jpg",
      cameoAlt: "US President John F. Kennedy, who met Khrushchev at Vienna and backed West Berlin after the Wall went up in August 1961",
    },
    lesson_10: {
      cardImage: "/images/aqa_cold_war/l10_banner_excomm_1962.jpg",
      heroCameo: "/images/aqa_cold_war/ki_vasili_arkhipov.jpg",
      cameoAlt: "Soviet submarine officer Vasili Arkhipov, whose lone veto on B-59 prevented a nuclear torpedo launch in October 1962",
    },
    lesson_11: {
      cardImage: "/images/aqa_cold_war/l11_banner_prague_invasion_1968.jpg",
      heroCameo: "/images/aqa_cold_war/ki_alexander_dubcek.jpg",
      cameoAlt: "Czechoslovak reformer Alexander Dubček, architect of 1968’s Prague Spring crushed by the Warsaw Pact invasion",
    },
    lesson_12: {
      cardImage: "/images/aqa_cold_war/l12_banner_nixon_brezhnev_salt1_1972.jpg",
      heroCameo: "/images/aqa_cold_war/l12_b2_andrei_sakharov.jpg",
      cameoAlt: "Soviet physicist and human-rights dissident Andrei Sakharov, co-founder of the 1970 Moscow Human Rights Committee",
    },
  },
  // =========================================================================
  // Queue #09: migrants_britain
  // =========================================================================
  migrants_britain: {
    lesson_1: {
      cardImage: "/images/migrants_britain/l01_banner_gokstad_viking_ship.jpg",
      heroCameo: "/images/migrants_britain/q09_alfred_jewel_gold_crystal.jpg",
      cameoAlt: "Late ninth-century gold, rock-crystal, and cloisonné enamel Alfred Jewel inscribed AELFRED MEC HEHT GEWYRCAN (“Alfred ordered me to be made”, Ashmolean Museum)",
    },
    lesson_2: {
      cardImage: "/images/migrants_britain/l02_banner_jews_house_lincoln.jpg",
      heroCameo: "/images/migrants_britain/q09_bodleian_hebrew_bronze_bowl.jpg",
      cameoAlt: "Twin-arched Norman stone facade of Moyse’s Hall in Bury St Edmunds (c. 1180), associated with twelfth-century Anglo-Jewish merchant settlement",
    },
    lesson_3: {
      cardImage: "/images/migrants_britain/l03_b1_steep_hill_lincoln_stone.jpg",
      cardPosition: "center 42%",
      heroCameo: "/images/migrants_britain/q09_edward_i_great_seal.jpg",
      cameoAlt: "Wax impression of the Great Seal of King Edward I enthroned with orb and dove-tipped sceptre, under whose royal authority the 1290 Edict of Expulsion was issued",
    },
    lesson_4: {
      cardImage: "/images/migrants_britain/l04_banner_york_city_walls_monk_bar.jpg",
      heroCameo: "/images/migrants_britain/q09_eric_bloodaxe_jorvik_penny.jpg",
      cameoAlt: "Silver sword-penny minted in Scandinavian Jorvik (York) bearing the name ERIC REX for Viking King Eric Bloodaxe (c. 952–54)",
    },
    lesson_5: {
      cardImage: "/images/migrants_britain/l05_banner_visscher_london_bridge_1616.jpg",
      heroCameo: "/images/migrants_britain/q09_wenceslaus_hollar_portrait.jpg",
      cameoAlt: "Self-portrait etching of Bohemian-born Protestant migrant engraver Wenceslaus Hollar (1647) holding a copperplate view of Prague and St Paul’s",
    },
    lesson_6: {
      cardImage: "/images/migrants_britain/l06_banner_hollar_royal_exchange.jpg",
      heroCameo: "/images/migrants_britain/q09_moroccan_ambassador_1600.jpg",
      cameoAlt: "1600 Whitehall oil portrait of Abd el-Ouahed ben Messaoud, Moroccan Ambassador to the court of Queen Elizabeth I",
    },
    lesson_7: {
      cardImage: "/images/migrants_britain/l07_b1_old_dutch_house_sandwich.jpg",
      cardPosition: "center 45%",
      heroCameo: "/images/migrants_britain/q09_canterbury_walloon_undercroft.jpg",
      cameoAlt: "Norman vaulted Western Crypt undercroft of Canterbury Cathedral granted by Elizabeth I in 1575 to Walloon and Huguenot silk weavers",
    },
    lesson_8: {
      cardImage: "/images/migrants_britain/l08_banner_christ_church_fournier_st.jpg",
      heroCameo: "/images/migrants_britain/q09_huguenot_silver_paul_de_lamerie.jpg",
      cameoAlt: "Rococo chased silver kettle and stand hallmarked in London (1736–37) by Dutch-born Huguenot master silversmith Paul de Lamerie",
    },
    lesson_9: {
      cardImage: "/images/migrants_britain/l09_banner_canning_dock_liverpool.jpg",
      heroCameo: "/images/migrants_britain/ki_olaudah_equiano_1789.jpg",
      cameoAlt: "1789 engraved frontispiece portrait of abolitionist writer Olaudah Equiano holding a Bible open to Acts 4:12",
    },
    lesson_10: {
      cardImage: "/images/migrants_britain/l10_banner_st_peters_italian_church_clerkenwell.jpg",
      heroCameo: "/images/migrants_britain/ki_mary_seacole_challen.jpg",
      cameoAlt: "Albert Charles Challen’s 1869 oil portrait of Jamaican-Scottish nurse and businesswoman Mary Seacole wearing her Crimean medals (National Portrait Gallery)",
    },
    lesson_11: {
      cardImage: "/images/migrants_britain/l11_banner_liverpool_dockside_mersey.jpg",
      heroCameo: "/images/migrants_britain/q09_irish_emigrants_liverpool_iln.jpg",
      cameoAlt: "Nineteenth-century Illustrated London News wood-engraving of Irish families with bundled possessions crowded onto a steamship quayside",
    },
    lesson_12: {
      cardImage: "/images/migrants_britain/l12_banner_petticoat_lane_market_archival.jpg",
      heroCameo: "/images/migrants_britain/ki_israel_zangwill_1905.jpg",
      cameoAlt: "1905 studio portrait of Anglo-Jewish novelist and playwright Israel Zangwill, chronicler of Spitalfields in Children of the Ghetto",
    },
    lesson_13: {
      cardImage: "/images/migrants_britain/l13_banner_303_polish_squadron_raf_1940.jpg",
      heroCameo: "/images/migrants_britain/unit_cover_hmt_empire_windrush.jpg",
      cameoAlt: "Archival broadside photograph of the twin-funnelled troopship HMT Empire Windrush that docked at Tilbury in June 1948",
    },
    lesson_14: {
      cardImage: "/images/migrants_britain/l14_banner_bevan_nhs_launch_july_1948.jpg",
      heroCameo: "/images/migrants_britain/q09_shapurji_saklatvala_mp.jpg",
      cameoAlt: "Studio portrait of Bombay-born Shapurji Saklatvala, elected MP for Battersea North in 1922 and 1924",
    },
    lesson_15: {
      cardImage: "/images/migrants_britain/l15_banner_bristol_lodekka_1961_bus.jpg",
      heroCameo: "/images/migrants_britain/q09_paul_stephenson_bristol.jpg",
      cameoAlt: "Great Western Railway Intercity Express locomotive 800 036 named in honour of 1963 Bristol Bus Boycott organiser Dr Paul Stephenson OBE",
    },
    lesson_16: {
      cardImage: "/images/migrants_britain/l16_banner_belgrave_road_diwali_leicester.jpg",
      heroCameo: "/images/migrants_britain/q09_leicester_sari_textiles.jpg",
      cameoAlt: "Illuminated Om symbols and Diwali light arches along Belgrave Road (“the Golden Mile”) in Leicester, transformed by Ugandan Asian families after 1972",
    },
    lesson_17: {
      cardImage: "/images/migrants_britain/l17_banner_portobello_road_market_notting_hill.jpg",
      heroCameo: "/images/migrants_britain/q09_british_colonial_passport.jpg",
      cameoAlt: "Hardbound dark-blue Old-Style British Passport embossed in gold with the Royal Coat of Arms under which Citizens of the UK and Colonies travelled to post-war Britain",
    },
    lesson_18: {
      cardImage: "/images/migrants_britain/l18_banner_all_saints_road_48_50_w11.jpg",
      heroCameo: "/images/migrants_britain/q09_trinidad_steelpan_close.jpg",
      cameoAlt: "Trinidadian steelpan tuner hammering musical note facets into a chrome oil-drum pan, emblem of Caribbean community music in Notting Hill",
    },
    lesson_19: {
      cardImage: "/images/migrants_britain/l19_banner_kensal_green_cemetery_avenue.jpg",
      heroCameo: "/images/migrants_britain/q09_kelso_cochrane_plaque_w10.jpg",
      cameoAlt: "Blue Nubian Jak memorial plaque on Golborne Road, North Kensington marking where Antiguan carpenter Kelso Cochrane (1927–59) was fatally attacked",
    },
    lesson_20: {
      cardImage: "/images/migrants_britain/l20_banner_notting_hill_carnival_1989.jpg",
      heroCameo: "/images/migrants_britain/l20_src_c_mangrove_affair_tna_summary.jpg",
      cameoAlt: "Declassified 1972 Home Office briefing sheet (The National Archives) recording the Old Bailey acquittal of the Mangrove Nine on riot charges",
    },
  },
  // =========================================================================
  // Queue #09: richard_and_john
  // =========================================================================
  richard_and_john: {
    lesson_1: {
      cardImage: "/images/richard_and_john/l01_banner_canterbury_cathedral_quire.jpg",
      heroCameo: "/images/richard_and_john/l01_src_a_richard_i_silver_penny.jpg",
      cameoAlt: "Silver Short Cross penny struck during King Richard I’s reign (Portable Antiquities Scheme FindID 613154, CC BY-SA 4.0)",
    },
    lesson_2: {
      cardImage: "/images/richard_and_john/l02_banner_winchester_cathedral_nave.jpg",
      heroCameo: "/images/richard_and_john/l02_b3_richard_i_great_seal.jpg",
      cameoAlt: "Royal Great Seal of King Richard I showing the enthroned Angevin monarch holding sword and orb",
    },
    lesson_3: {
      cardImage: "/images/richard_and_john/l03_banner_dover_castle_great_tower.jpg",
      heroCameo: "/images/richard_and_john/l03_b3_pipe_roll_exchequer.jpg",
      cameoAlt: "Notched medieval English Exchequer wooden tally stick split down the grain to audit sheriff county farms (British Museum, CC BY-SA 3.0)",
    },
    lesson_4: {
      cardImage: "/images/richard_and_john/l04_b3_jews_house_lincoln.jpg",
      cardPosition: "center 42%",
      heroCameo: "/images/richard_and_john/l04_src_b_york_shambles_medieval.jpg",
      cameoAlt: "Overhanging medieval timber-framed shops along The Shambles in York illustrating merchant guild streets and urban trade",
    },
    lesson_5: {
      cardImage: "/images/richard_and_john/l05_banner_temple_church_round_nave.jpg",
      heroCameo: "/images/richard_and_john/l05_b5_knights_templar_seals_ms.jpg",
      cameoAlt: "Medieval manuscript seals of the crusading Knights Templar displaying the emblem of two knights riding a single warhorse",
    },
    lesson_6: {
      cardImage: "/images/richard_and_john/l06_banner_acre_crusader_walls.jpg",
      heroCameo: "/images/richard_and_john/l06_b4_chertsey_tiles_richard_saladin.jpg",
      cameoAlt: "Thirteenth-century Chertsey Abbey terracotta combat tiles depicting King Richard the Lionheart jousting against Sultan Saladin",
    },
    lesson_7: {
      cardImage: "/images/richard_and_john/l07_banner_trifels_castle_palatinate.jpg",
      heroCameo: "/images/richard_and_john/l07_b5_richard_lionheart_ransom_charter.jpg",
      cameoAlt: "Stone ruins of Cistercian Rievaulx Abbey in Yorkshire, forced to surrender a full year’s wool harvest toward Richard I’s 1193–94 ransom (CC BY-SA 2.0)",
    },
    lesson_8: {
      cardImage: "/images/richard_and_john/l08_banner_chateau_gaillard_bastion.jpg",
      heroCameo: "/images/richard_and_john/l08_b2_gisors_castle_normandy.jpg",
      cameoAlt: "Stone keep and curtain walls of Gisors Castle on the Vexin frontier contested between Angevin kings and Philip II of France",
    },
    lesson_9: {
      cardImage: "/images/richard_and_john/l09_banner_canterbury_christ_church_gate.jpg",
      heroCameo: "/images/richard_and_john/l09_src_c_stephen_langton_seal.jpg",
      cameoAlt: "Gothic Chapter House and cloisters of Lincoln Cathedral, allied with Archbishop Stephen Langton during the 1208–13 Interdict crisis",
    },
    lesson_10: {
      cardImage: "/images/richard_and_john/l10_banner_battle_of_bouvines_1214.jpg",
      heroCameo: "/images/richard_and_john/l10_b5_king_john_royal_hunting.jpg",
      cameoAlt: "Fourteenth-century English illumination depicting King John riding to hounds with attendants and royal hunting dogs (British Library)",
    },
    lesson_11: {
      cardImage: "/images/richard_and_john/l11_banner_lincoln_magna_carta_cathedral.jpg",
      heroCameo: "/images/richard_and_john/l11_b2_articles_of_the_barons_1215.jpg",
      cameoAlt: "Runnymede Magna Carta Memorial overlooking the neutral Thames meadow between royal Windsor and rebel-held London (CC BY-SA 4.0)",
    },
    lesson_12: {
      cardImage: "/images/richard_and_john/l12_banner_gloucester_cathedral_nave.jpg",
      heroCameo: "/images/richard_and_john/ki_william_marshal_effigy.jpg",
      cameoAlt: "Purbeck marble effigy of regent William Marshal, 1st Earl of Pembroke, inside London’s Temple Church",
    },
  },
  // =========================================================================
  // Queue #09: henry_viii_ministers
  // =========================================================================
  henry_viii_ministers: {
    lesson_1: {
      cardImage: "/images/henry_viii_ministers/l01_src_a_coronation_henry_catherine_1509.jpg",
      cardPosition: "center 38%",
      heroCameo: "/images/henry_viii_ministers/q09_henry_vii_torrigiano_bust.jpg",
      cameoAlt: "Pietro Torrigiano’s painted and gilded terracotta portrait bust of King Henry VII (1509–11, Victoria and Albert Museum)",
    },
    lesson_2: {
      cardImage: "/images/henry_viii_ministers/l02_banner_hampton_court_tudor_gatehouse.jpg",
      heroCameo: "/images/henry_viii_ministers/q09_exchequer_tally_sticks.jpg",
      cameoAlt: "Notched medieval split wooden Exchequer tally sticks inscribed in Latin ink to record fixed taxes and debts (Winchester City Council Museums)",
    },
    lesson_3: {
      cardImage: "/images/henry_viii_ministers/l03_banner_embarkation_dover_1520.jpg",
      heroCameo: "/images/henry_viii_ministers/q09_anthony_roll_mary_rose.jpg",
      cameoAlt: "1546 Anthony Roll vellum illumination of Henry VIII’s flagship carrack the Mary Rose flying St George streamers (Pepys Library, Cambridge)",
    },
    lesson_4: {
      cardImage: "/images/henry_viii_ministers/l04_banner_castel_sant_angelo_rome.jpg",
      heroCameo: "/images/henry_viii_ministers/q09_papal_bulla_clement_vii.jpg",
      cameoAlt: "Lead papal bulla seal of Pope Clement VII bearing the facing apostolic heads of Saints Peter and Paul",
    },
    lesson_5: {
      cardImage: "/images/henry_viii_ministers/l05_banner_whitehall_westminster_hollar.jpg",
      heroCameo: "/images/henry_viii_ministers/q09_cardinal_lorenzo_campeggio.jpg",
      cameoAlt: "Renaissance portrait of Papal Legate Cardinal Lorenzo Campeggio, sent by Clement VII to preside with Wolsey over the 1529 Blackfriars legatine court",
    },
    lesson_6: {
      cardImage: "/images/henry_viii_ministers/l06_b1_anne_boleyn_gateway_hampton_court.jpg",
      cardPosition: "center 58%",
      heroCameo: "/images/henry_viii_ministers/ki_thomas_cranmer_flicke.jpg",
      cameoAlt: "Gerlach Flicke’s 1545 oil portrait of Archbishop of Canterbury Thomas Cranmer holding Saint Paul’s Epistles (National Portrait Gallery)",
    },
    lesson_7: {
      cardImage: "/images/henry_viii_ministers/l07_banner_westminster_hall_roof.jpg",
      heroCameo: "/images/henry_viii_ministers/q09_anne_boleyn_falcon_badge.jpg",
      cameoAlt: "Wenceslaus Hollar’s monochrome circular portrait etching after Hans Holbein, traditionally titled as Queen Anne Boleyn in a pearl-trimmed gabled hood",
    },
    lesson_8: {
      cardImage: "/images/henry_viii_ministers/l08_banner_hampton_court_great_hall.jpg",
      heroCameo: "/images/henry_viii_ministers/q09_catherine_howard_holbein_miniature.jpg",
      cameoAlt: "Hans Holbein the Younger’s c. 1540 circular portrait miniature widely identified as Queen Catherine Howard wearing jewels given by Henry VIII (Royal Collection)",
    },
    lesson_9: {
      cardImage: "/images/henry_viii_ministers/l09_banner_old_st_pauls_cathedral_hollar.jpg",
      heroCameo: "/images/henry_viii_ministers/ki_duke_of_norfolk_holbein.jpg",
      cameoAlt: "Hans Holbein’s 1539 portrait of conservative rival Thomas Howard, 3rd Duke of Norfolk holding the gold batons of Earl Marshal and Lord Treasurer",
    },
    lesson_10: {
      cardImage: "/images/henry_viii_ministers/l10_b2_thomas_more_family_lockey_holbein.jpg",
      cardPosition: "center 32%",
      heroCameo: "/images/henry_viii_ministers/ki_sir_thomas_more_holbein_1527.jpg",
      cameoAlt: "Hans Holbein the Younger’s 1527 oil portrait of Lord Chancellor Sir Thomas More wearing the gold Tudor Rose and Lancastrian SS collar (Frick Collection)",
    },
    lesson_11: {
      cardImage: "/images/henry_viii_ministers/l11_banner_rievaulx_abbey_ruins.jpg",
      heroCameo: "/images/henry_viii_ministers/q09_medieval_reliquary_casket.jpg",
      cameoAlt: "Thirteenth-century Limoges champlevé enamel and gilt-copper reliquary chasse depicting the martyrdom of Saint Thomas Becket",
    },
    lesson_12: {
      cardImage: "/images/henry_viii_ministers/l12_banner_york_micklegate_bar_walls.jpg",
      heroCameo: "/images/henry_viii_ministers/q09_five_wounds_pilgrimage_badge.jpg",
      cameoAlt: "Corroded copper-alloy heart-shaped devotional badge of the Five Wounds of Christ stamped with circular wound roundels (Portable Antiquities Scheme)",
    },
  },
  // =========================================================================
  // Queue #09: anglo_saxon_norman
  // =========================================================================
  anglo_saxon_norman: {
    lesson_1: {
      cardImage: "/images/anglo_saxon_norman/l01_banner_west_stow_village.jpg",
      heroCameo: "/images/anglo_saxon_norman/q09_fuller_brooch_bm.jpg",
      cameoAlt: "Late ninth-century Anglo-Saxon hammered silver and black niello Fuller Brooch personifying Sight and the Five Senses (British Museum)",
    },
    lesson_2: {
      cardImage: "/images/anglo_saxon_norman/l02_banner_bayeux_harold_coronation.jpg",
      heroCameo: "/images/anglo_saxon_norman/q09_seax_of_beagnoth_bm.jpg",
      cameoAlt: "Tenth-century iron Anglo-Saxon Seax of Beagnoth inlaid in copper, brass, and silver wire with the twenty-eight-letter futhorc runic alphabet (British Museum)",
    },
    lesson_3: {
      cardImage: "/images/anglo_saxon_norman/l03_banner_bayeux_norman_fleet.jpg",
      heroCameo: "/images/anglo_saxon_norman/ki_harald_hardrada_arbo.jpg",
      cameoAlt: "Peter Nicolai Arbo’s 1870 painting of Norwegian King Harald Hardrada falling pierced in the throat at Stamford Bridge in September 1066",
    },
    lesson_4: {
      cardImage: "/images/anglo_saxon_norman/l04_banner_bayeux_scene50_charge.jpg",
      heroCameo: "/images/anglo_saxon_norman/q09_norman_nasal_helmet_vienna.jpg",
      cameoAlt: "Forged single-piece conical steel nasal helmet (“St Wenceslas type”, Kunsthistorisches Museum Vienna) typical of eleventh-century Norman heavy cavalry",
    },
    lesson_5: {
      cardImage: "/images/anglo_saxon_norman/l05_banner_bayeux_hastings_motte.jpg",
      heroCameo: "/images/anglo_saxon_norman/ki_robert_de_mortain_bayeux.jpg",
      cameoAlt: "Bayeux Tapestry detail of William’s half-brother Robert, Count of Mortain seated sword-in-hand beside Duke William and Bishop Odo at Pevensey",
    },
    lesson_6: {
      cardImage: "/images/anglo_saxon_norman/l06_banner_ely_cathedral_fens.jpg",
      heroCameo: "/images/anglo_saxon_norman/q09_lewis_chessmen_knight_bm.jpg",
      cameoAlt: "Twelfth-century carved walrus-ivory mounted knight from the Lewis Chessmen armed with conical helmet, kite shield, and spear (British Museum)",
    },
    lesson_7: {
      cardImage: "/images/anglo_saxon_norman/l07_b1_domesday_sneculfcros_yorkshire.jpg",
      heroCameo: "/images/anglo_saxon_norman/q09_richmond_castle_keep_yorkshire.jpg",
      cameoAlt: "Norman stone curtain walls and square keep of Richmond Castle above the River Swale, built after the 1069–70 Harrying of the North",
    },
    lesson_8: {
      cardImage: "/images/anglo_saxon_norman/l08_b2_crowland_abbey_waltheof.jpg",
      cardPosition: "center 35%",
      heroCameo: "/images/anglo_saxon_norman/ki_archbishop_stigand_bayeux.jpg",
      cameoAlt: "Bayeux Tapestry detail inscribed STIGANT ARCHIEPS showing pluralist Anglo-Saxon Archbishop Stigand in liturgical vestments",
    },
    lesson_9: {
      cardImage: "/images/anglo_saxon_norman/l09_banner_white_tower_thames.jpg",
      heroCameo: "/images/anglo_saxon_norman/q09_archbishop_lanfranc_ms.jpg",
      cameoAlt: "Twelfth-century Bodleian manuscript illumination (MS Bodl. 569) showing Archbishop Lanfranc enthroned with crozier receiving monks",
    },
    lesson_10: {
      cardImage: "/images/anglo_saxon_norman/l10_banner_durham_cathedral_nave.jpg",
      heroCameo: "/units/ks2_crime_and_punishment/assets/durham_cathedral_sanctuary_knocker.jpg",
      cameoAlt: "Twelfth-century Romanesque bronze lion-head Sanctuary Knocker on the north door of Norman Durham Cathedral",
    },
    lesson_11: {
      cardImage: "/images/anglo_saxon_norman/l11_banner_great_domesday_book.jpg",
      heroCameo: "/units/ks2_crime_and_punishment/assets/new_forest_royal_deer_oaks.jpg",
      cameoAlt: "Antlered fallow buck standing beneath ancient New Forest oaks protected by William I’s harsh royal Forest Laws",
    },
    lesson_12: {
      cardImage: "/images/anglo_saxon_norman/l12_banner_abbaye_aux_hommes_caen.jpg",
      heroCameo: "/images/anglo_saxon_norman/q09_william_rufus_matthew_paris.jpg",
      cameoAlt: "Matthew Paris’s c. 1250 Historia Anglorum illumination (BL Royal MS 14 C VII) of crowned King William II Rufus holding a miniature church and arrow",
    },
  },
  // =========================================================================
  // Queue #09: american_west
  // =========================================================================
  american_west: {
    lesson_1: {
      cardImage: "/images/american_west/l01_banner_lakota_camp.jpg",
      heroCameo: "/images/american_west/portrait_sitting_bull.jpg",
      cameoAlt: "D. F. Barry’s 1885 Bismarck studio cabinet photograph of Hunkpapa Lakota holy man and war leader Sitting Bull (Tatanka Iyotake) holding a ceremonial pipe",
    },
    lesson_2: {
      cardImage: "/images/american_west/l02_banner_american_progress.jpg",
      heroCameo: "/images/american_west/portrait_brigham_young.jpg",
      cameoAlt: "Archival Salt Lake City cabinet portrait of Mormon leader Brigham Young, organiser of the 1846–47 Great Salt Lake migration",
    },
    lesson_3: {
      cardImage: "/images/american_west/l03_banner_mining_camp.jpg",
      heroCameo: "/images/american_west/l03_p3_stagecoach_wells_fargo.jpg",
      cameoAlt: "Original red and gold Concord stagecoach No. 251 operated by Wells Fargo & Company on western mail and gold routes",
    },
    lesson_4: {
      cardImage: "/images/american_west/l04_banner_fort_laramie_miller.jpg",
      heroCameo: "/images/american_west/portrait_red_cloud.jpg",
      cameoAlt: "Mathew Brady studio glass-plate photograph of Oglala Lakota chief Red Cloud (Mahpiya Luta, seated front left) and Lakota delegates in Washington, D.C.",
    },
    lesson_5: {
      cardImage: "/images/american_west/l05_banner_sod_house_nebraska.jpg",
      heroCameo: "/images/american_west/unit_cover_promontory_1869.jpg",
      cameoAlt: "Andrew J. Russell’s 10 May 1869 photograph East and West Shaking Hands at Laying of Last Rail at Promontory Summit, Utah",
    },
    lesson_6: {
      cardImage: "/images/american_west/cinema/cinema_l06_cowboys_roundup_1887.jpg",
      cardPosition: "center 62%",
      heroCameo: "/images/american_west/portrait_nat_love.jpg",
      cameoAlt: "1907 studio portrait of formerly enslaved Texas trail cowboy Nat Love (“Deadwood Dick”) wearing saddle holsters and lariat",
    },
    lesson_7: {
      cardImage: "/images/american_west/cinema/cinema_l07_union_pacific_camp_1868.jpg",
      cardPosition: "center 40%",
      heroCameo: "/images/american_west/l07_p1_wild_bill_hickok.png",
      cameoAlt: "19th-century sepia portrait photograph of frontier scout and Abilene marshal James Butler Wild Bill Hickok with shoulder-length hair",
    },
    lesson_8: {
      cardImage: "/images/american_west/l08_banner_fort_laramie_1868.jpg",
      heroCameo: "/images/american_west/l08_p1_dakota_war_1862_camp.jpg",
      cameoAlt: "1864 carte-de-visite photograph of members of Chief Little Crow’s family held inside the Fort Snelling military internment compound in Minnesota",
    },
    lesson_9: {
      cardImage: "/images/american_west/l09_banner_oklahoma_land_rush.jpg",
      heroCameo: "/images/american_west/portrait_pap_singleton.jpg",
      cameoAlt: "Sepia studio portrait of formerly enslaved abolitionist Benjamin “Pap” Singleton, organiser of the 1879 Exoduster migration to Kansas",
    },
    lesson_10: {
      cardImage: "/images/american_west/l10_banner_tombstone_arizona.jpg",
      heroCameo: "/images/american_west/portrait_wyatt_earp.png",
      cameoAlt: "Oval 1880s studio portrait of deputy marshal Wyatt Earp around the time of the Tombstone O.K. Corral gunfight",
    },
    lesson_11: {
      cardImage: "/images/american_west/l11_banner_amos_bad_heart_bull_warriors.jpg",
      heroCameo: "/images/american_west/l11_p1_comanche_7th_cavalry_horse.jpg",
      cameoAlt: "John Grabill archival photograph of cavalry horse Comanche tended by a soldier as the 7th Cavalry equine survivor of the 1876 Battle of the Little Bighorn",
    },
    lesson_12: {
      cardImage: "/images/american_west/l12_banner_buffalo_skulls_pile.jpg",
      heroCameo: "/images/american_west/portrait_sarah_winnemucca.jpg",
      cameoAlt: "1883 Boston studio portrait of Northern Paiute educator, interpreter, and Indigenous rights advocate Sarah Winnemucca (Thocmetony)",
    },
  },
  // =========================================================================
  // Queue #09: crime_punishment
  // =========================================================================
  crime_punishment: {
    lesson_1_1: {
      cardImage: "/units/ks2_crime_and_punishment/assets/west_stow_anglo_saxon_village.jpg",
      heroCameo: "/images/crime_punishment/kt1_bayeux_william_normans.jpg",
      cameoAlt: "Eleventh-century Bayeux Tapestry embroidery showing Duke William seated beneath an arch flanked by Bishop Odo and Robert",
    },
    lesson_1_2: {
      cardImage: "/units/ks2_crime_and_punishment/assets/new_forest_royal_deer_oaks.jpg",
      cardPosition: "center 35%",
      heroCameo: "/images/crime_punishment/kt1_domesday_book_page.jpg",
      cameoAlt: "1086 Great Domesday Book parchment folio recording Devonshire landholdings in red and black Latin script",
    },
    lesson_1_3: {
      cardImage: "/images/crime_punishment/cinema/cp_westminster_hall_interior.jpg",
      cardPosition: "center 62%",
      heroCameo: "/images/crime_punishment/q09_cp_henry_ii_effigy_fontevraud.jpg",
      cameoAlt: "Polychrome thirteenth-century stone tomb effigies of King Henry II (founder of the Assize of Clarendon and royal common law courts) and Eleanor of Aquitaine at Fontevraud Abbey",
    },
    lesson_1_4: {
      cardImage: "/units/ks2_crime_and_punishment/assets/durham_cathedral_sanctuary_knocker.jpg",
      heroCameo: "/images/crime_punishment/kt1_innocent_iii_lateran_1215.jpg",
      cameoAlt: "Thirteenth-century Subiaco monastery fresco portrait of Pope Innocent III wearing the papal tiara and pallium",
    },
    lesson_2_1: {
      cardImage: "/images/crime_punishment/kt2_smithfield_burning_foxes_martyrs.jpg",
      heroCameo: "/images/crime_punishment/kt2_daemonologie_james_i.jpg",
      cameoAlt: "1603 London printed title page of King James I’s witchcraft treatise Daemonologie, in Forme of a Dialogue",
    },
    lesson_2_2: {
      cardImage: "/images/crime_punishment/kt2_bridewell_house_of_correction.jpg",
      heroCameo: "/images/crime_punishment/q09_cp_edward_vi_bridewell_charter.jpg",
      cameoAlt: "Tudor group portrait showing young King Edward VI enthroned in 1553 presenting the royal charter transforming Bridewell Palace into London’s first House of Correction for vagabonds",
    },
    lesson_2_3: {
      cardImage: "/images/crime_punishment/kt2_gunpowder_plot_execution_1606.jpg",
      heroCameo: "/images/crime_punishment/kt2_gunpowder_plot_execution_1606.jpg",
      cameoAlt: "Claes Jansz Visscher engraving of the January 1606 public execution of the Gunpowder Plotters in London",
    },
    lesson_2_4: {
      cardImage: "/images/crime_punishment/cinema/cp_discovery_of_witches_1647.jpg",
      cardPosition: "center 42%",
      heroCameo: "/units/ks2_crime_and_punishment/assets/matthew_hopkins_witches_1647_woodcut.jpg",
      cameoAlt: "1647 woodcut frontispiece showing Matthew Hopkins Witch Finder Generall standing above two seated accused women naming imp familiars",
    },
    lesson_3_1: {
      cardImage: "/units/ks2_crime_and_punishment/assets/eighteenth_century_mail_stagecoach.jpg",
      heroCameo: "/images/crime_punishment/kt3_smugglers_brandy_casks_18c.jpg",
      cameoAlt: "George Morland oil painting Smugglers on a Beach showing men rolling contraband brandy casks ashore beside a horse and cart",
    },
    lesson_3_2: {
      cardImage: "/images/crime_punishment/kt3_tolpuddle_martyrs_plaque.jpg",
      heroCameo: "/images/crime_punishment/q09_cp_tolpuddle_sycamore_tree.jpg",
      cameoAlt: "Ancient sycamore tree on the village green at Tolpuddle, Dorset beneath which George Loveless and five farm labourers met in 1834",
    },
    lesson_3_3: {
      cardImage: "/images/crime_punishment/kt3_bow_street_public_office.jpg",
      heroCameo: "/units/ks2_crime_and_punishment/assets/ki_robert_peel.jpg",
      cameoAlt: "Engraved portrait of Home Secretary Sir Robert Peel after Sir Thomas Lawrence",
    },
    lesson_3_4: {
      cardImage: "/images/crime_punishment/kt3_elizabeth_fry_reading_newgate.jpg",
      heroCameo: "/images/crime_punishment/kt3_pentonville_chapel_1862.jpg",
      cameoAlt: "1844 Joshua Jebb isometric plan of Pentonville Prison showing radiating cell wings and circular exercise yards",
    },
    lesson_4_1: {
      cardImage: "/images/crime_punishment/kt4_british_police_patrol_car_modern.jpg",
      heroCameo: "/images/crime_punishment/kt4_british_police_patrol_car_modern.jpg",
      cameoAlt: "Row of silver Metropolitan Police patrol vehicles parked in London",
    },
    lesson_4_2: {
      cardImage: "/units/ks2_crime_and_punishment/assets/dna_forensic_laboratory_pipette.jpg",
      cardPosition: "center 48%",
      heroCameo: "/images/crime_punishment/kt4_galton_fingerprints.jpg",
      cameoAlt: "1892 plate from Sir Francis Galton’s Finger Prints illustrating eight rolled fingerprint ridge patterns",
    },
    lesson_4_3: {
      cardImage: "/images/crime_punishment/kt4_ww1_conscientious_objectors_dyce_dartmoor.jpg",
      heroCameo: "/images/crime_punishment/kt4_white_feather_recruitment_ww1.jpg",
      cameoAlt: "1916 British government Military Service Act poster announcing Local Tribunal deadlines for certificates of exemption",
    },
    lesson_4_4: {
      cardImage: "/images/crime_punishment/kt5_old_bailey_courtroom_19c.jpg",
      heroCameo: "/images/crime_punishment/q09_cp_maxwell_fyfe_portrait.jpg",
      cameoAlt: "Dame Laura Knight’s 1946 charcoal-and-chalk portrait of Sir David Maxwell Fyfe (IWM ART LD 5863), Conservative Home Secretary who refused Derek Bentley a reprieve in January 1953",
    },
    lesson_5_1: {
      cardImage: "/images/crime_punishment/kt5_peabody_buildings_whitechapel.jpg",
      heroCameo: "/images/crime_punishment/kt5_booth_poverty_map_whitechapel_1889.jpg",
      cameoAlt: "1889 Charles Booth colour-coded street poverty map of Whitechapel showing black-shaded rookeries off Commercial Street",
    },
    lesson_5_2: {
      cardImage: "/images/crime_punishment/cinema/kt5_herkomer_lodging_house_1872.jpg",
      cardPosition: "center 35%",
      heroCameo: "/images/crime_punishment/kt5_dorset_street_spitalfields_1900.jpg",
      cameoAlt: "1902 archival street photograph of Dorset Street in Spitalfields published in Jack London’s The People of the Abyss",
    },
    lesson_5_3: {
      cardImage: "/images/crime_punishment/cinema/kt5_bloody_sunday_iln_1887.jpg",
      cardPosition: "center 32%",
      heroCameo: "/units/ks2_crime_and_punishment/assets/victorian_police_rattle_truncheon.jpg",
      cameoAlt: "Museum display of painted nineteenth- and early-twentieth-century British wooden police truncheons beside a metal watchman’s handbell, illustrating the unarmed beat equipment carried before brass Metropolitan whistles",
    },
    lesson_5_4: {
      cardImage: "/images/crime_punishment/kt5_illustrated_police_news_1888_whitechapel.jpg",
      cardPosition: "center 22%",
      heroCameo: "/images/crime_punishment/kt5_punch_blind_mans_buff_1888.jpg",
      cameoAlt: "John Tenniel’s 22 September 1888 Punch cartoon “Blind-Man’s Buff (As played by the Police)” mocking blindfolded Whitechapel detectives",
    },
  },

  // =========================================================================
  // AQA 8145/2B/A: Norman England, c1066–c1100
  // =========================================================================
  aqa_norman_england: {
    lesson_1: {
      cardImage: "/images/aqa_norman_england/l01_bayeux_harold_coronation.jpg",
      heroCameo: "/images/aqa_norman_england/ki_edward_confessor.jpg",
      cameoAlt: "Bayeux Tapestry Scene 1 depicting King Edward the Confessor enthroned in royal council ('Edward Rex')",
    },
    lesson_2: {
      cardImage: "/images/aqa_norman_england/l02_bayeux_william_unmasks.jpg",
      heroCameo: "/images/aqa_norman_england/ki_harold_godwinson.jpg",
      cameoAlt: "Silver PAX penny of King Harold II Godwinson minted in London in 1066",
    },
    lesson_3: {
      cardImage: "/images/aqa_norman_england/l03_cliffords_tower_york.jpg",
      heroCameo: "/images/aqa_norman_england/ki_william_conqueror.jpg",
      cameoAlt: "Bayeux Tapestry Scene 44 showing Duke William seated with drawn sword flanked by Bishop Odo and Robert of Mortain",
    },
    lesson_4: {
      cardImage: "/images/aqa_norman_england/l04_william_tomb_caen.jpg",
      cardPosition: "center 52%",
      heroCameo: "/images/aqa_norman_england/ki_bishop_odo.jpg",
      cameoAlt: "Bayeux Tapestry Scene 43 showing Bishop Odo of Bayeux blessing Duke William's banquet on English soil",
    },
    lesson_5: {
      cardImage: "/images/aqa_norman_england/l05_bayeux_dinan.jpg",
      heroCameo: "/images/aqa_norman_england/ki_robert_de_mortain.jpg",
      cameoAlt: "Bayeux Tapestry Scene 44 detail showing Count Robert of Mortain, William's half-brother and great landowner",
    },
    lesson_6: {
      cardImage: "/images/aqa_norman_england/l06_domesday_yorkshire.jpg",
      heroCameo: "/images/aqa_norman_england/l06_domesday_chest.jpg",
      cameoAlt: "Iron-bound medieval wooden Domesday Chest kept to guard royal survey records and tallies",
    },
    lesson_7: {
      cardImage: "/images/aqa_norman_england/l07_saxon_ploughmen_ms.jpg",
      heroCameo: "/images/aqa_norman_england/l07_ox_plough_ms.jpg",
      cameoAlt: "Illuminated calendar miniature of two oxen pulling a wheeled wooden plough steered by a peasant ploughman",
    },
    lesson_8: {
      cardImage: "/images/aqa_norman_england/l08_wareham_burh.jpg",
      heroCameo: "/images/aqa_norman_england/l08_lewis_chessmen.jpg",
      cameoAlt: "Walrus-ivory medieval chess pieces illustrating elite court life and North Atlantic trade links",
    },
    lesson_9: {
      cardImage: "/images/aqa_norman_england/l09_bayeux_odo_blessing.jpg",
      heroCameo: "/images/aqa_norman_england/ki_archbishop_lanfranc.jpg",
      cameoAlt: "1072 Accord of Winchester Latin parchment charter signed with crosses by King William I and Archbishop Lanfranc",
    },
    lesson_10: {
      cardImage: "/images/aqa_norman_england/l10_peterborough_cathedral_nave.jpg",
      heroCameo: null,
      cameoAlt: null,
    },
    lesson_11: {
      cardImage: "/images/aqa_norman_england/l04_rufus_stone.jpg",
      heroCameo: "/images/aqa_norman_england/ki_william_rufus.jpg",
      cameoAlt: "Thirteenth-century illuminated manuscript sheet by Matthew Paris depicting four Norman kings including William II Rufus",
    },
    lesson_12: {
      cardImage: "/images/aqa_norman_england/he_2029_castle_acre_west_front.jpg",
      heroCameo: "/images/aqa_norman_england/l12_medieval_scriptorium_monk.jpg",
      cameoAlt: "Twelfth-century illuminated manuscript showing a monastic scribe copying texts in an abbey scriptorium",
    },
    lesson_13: {
      cardImage: "/images/aqa_norman_england/he_2028_white_tower_thames.jpg",
      heroCameo: "/images/aqa_norman_england/he_2027_battle_abbey_gatehouse.jpg",
      cameoAlt: "Fortified stone gatehouse of Battle Abbey on Senlac Hill, East Sussex, beside the 1066 Hastings battlefield",
    },
  },

  // =========================================================================
  // Edexcel 1HI0/12: Warfare and British Society, c1250–present
  // =========================================================================
  warfare_british_society: {
    lesson_1: {
      cardImage: "/images/warfare_british_society/l01_b1_mounted_knight_luttrell.jpg",
      cardPosition: "center 38%",
      heroCameo: null,
      cameoAlt: null,
    },
    lesson_2: {
      cardImage: "/images/warfare_british_society/l02_b1_archery_butts_luttrell.jpg",
      cardPosition: "center 48%",
      heroCameo: null,
      cameoAlt: null,
    },
    lesson_3: {
      cardImage: "/images/warfare_british_society/l03_b1_stirling_bridge.jpg",
      cardPosition: "center 42%",
      heroCameo: null,
      cameoAlt: null,
    },
    lesson_5: {
      cardImage: "/images/warfare_british_society/l05_src_d_dragoon_soldier.jpg",
      cardPosition: "center 32%",
      heroCameo: null,
      cameoAlt: null,
    },
    lesson_8: {
      cardImage: "/images/warfare_british_society/l08_b4_naseby_field.jpg",
      cardPosition: "center 48%",
      heroCameo: null,
      cameoAlt: null,
    },
    lesson_10: {
      cardImage: "/images/warfare_british_society/l10_b3_fenton_valley_shadow_death.jpg",
      cardPosition: "center 55%",
      heroCameo: null,
      cameoAlt: null,
    },
  },
};

export function getIconicLessonVisuals(unitId, lesson) {
  if (!unitId || !lesson) return null;
  const uMap = ICONIC_LESSON_VISUALS[unitId];
  if (!uMap) return null;
  return (lesson.id && uMap[lesson.id]) || null;
}
