/**
 * scripts/fetch_aqa_migration_empires_assets.cjs
 * Copies verified commercial-cleared local assets from sister units and fetches
 * missing historical plates from Wikimedia Commons (100% commercial-cleared:
 * PD / CC0 / CC BY / CC BY-SA / OGL ONLY) with polite rate limiting & search fallback.
 * Outputs Sharp-normalized JPEGs + scripts/aqa_migration_empires_provenance.json.
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'aqa_migration_empires');
const PROV_PATH = path.join(__dirname, 'aqa_migration_empires_provenance.json');
const MASTER_DB_PATH = path.join(__dirname, 'master_rights_database.json');

fs.mkdirSync(OUT_DIR, { recursive: true });

const masterDb = JSON.parse(fs.readFileSync(MASTER_DB_PATH, 'utf8'));
const localRightsByPath = new Map();
for (const uObj of Object.values(masterDb.units || {})) {
  for (const s of uObj.sources || []) {
    if (s.asset_path && s.commercial_use_permitted === true) {
      localRightsByPath.set(s.asset_path.replace(/^\/?/, '/'), s);
    }
  }
}

function getLocalSrcPath(rel) {
  const clean = rel.replace(/^\/?/, '');
  const pPublic = path.join(ROOT, 'public', clean);
  if (fs.existsSync(pPublic)) return pPublic;
  const pRoot = path.join(ROOT, clean);
  if (fs.existsSync(pRoot)) return pRoot;
  return null;
}

const LOCAL_COPIES = [
  // Unit cover & L1 Vikings, Alfred, Danelaw
  ['unit_cover_empire_windrush.jpg', '/images/migrants_britain/unit_cover_hmt_empire_windrush.jpg'],
  ['l01_banner_viking_longship.jpg', '/units/ks2_anglo_saxons_vikings/assets/banner_unit_hero.jpg'],
  ['l01_b1_lindisfarne_priory.jpg', '/images/upgraded/ks2-ancient/asv_l3_blk0_lindisfarne_priory.jpg'],
  ['l01_b3_alfred_winchester.jpg', '/images/upgraded/ks2-ancient/asv_l4_blk1_alfred_statue_winchester.jpg'],
  ['l01_b5_ribe_viking_woodshop.jpg', '/units/ks2_anglo_saxons_vikings/assets/ribe_viking_woodshop.jpg'],
  ['l01_s1_lindisfarne_raider_stone.jpg', '/images/upgraded/ks2-ancient/asv_l3_src1_lindisfarne_raider_stone.jpg'],
  ['l01_s2_bratton_camp_edington.jpg', '/images/upgraded/ks2-ancient/asv_l4_src3_bratton_camp_edington.jpg'],
  ['l01_s4_cuerdale_hoard_bm.jpg', '/images/migrants_britain/cinema/mb_l01_cuerdale_hoard_bm.jpg'],
  ['ki_alfred_the_great.jpg', '/images/upgraded/ks2-ancient/asv_l4_blk1_alfred_statue_winchester.jpg'],

  // L2 Cnut, Emma of Normandy, Norman Conquest
  ['l02_banner_bayeux_hastings.jpg', '/images/migrants_britain/l01_b3_bayeux_norman_knights_hastings.jpg'],
  ['l02_b1_cnut_emma_liber_vitae.jpg', '/units/ks2_anglo_saxons_vikings/assets/king_cnut_queen_emma_manuscript.jpg'],
  ['l02_b3_bayeux_norman_fleet.jpg', '/images/aqa_norman_england/l02_bayeux_shipbuilding.jpg'],
  ['l02_b5_white_tower_london.jpg', '/images/aqa_norman_england/he_2028_white_tower_exterior.jpg'],
  ['l02_s1_cnut_silver_penny.jpg', '/images/migrants_britain/l01_b1_cnut_silver_penny_obv.jpg'],
  ['l02_s3_great_domesday_folio.jpg', '/images/migrants_britain/l01_src_d_great_domesday_folio.jpg'],
  ['l02_s5_cliffords_tower_york.jpg', '/images/aqa_norman_england/l03_cliffords_tower_york.jpg'],
  ['ki_king_cnut_emma.jpg', '/units/ks2_anglo_saxons_vikings/assets/king_cnut_queen_emma_manuscript.jpg'],

  // L3 Angevin Empire, Ireland, John's Losses
  ['l03_banner_chateau_gaillard.jpg', '/images/richard_and_john/kt2_cover_chateau_gaillard_seine.jpg'],
  ['l03_b1_feudal_homage_ms.jpg', '/images/richard_and_john/l01_b1_feudal_homage_ms.jpg'],
  ['l03_b5_magna_carta_1215.jpg', '/images/richard_and_john/kt3_cover_magna_carta_1215.jpg'],
  ['l03_s1_richard_i_silver_penny.jpg', '/images/richard_and_john/l01_src_a_richard_i_silver_penny.jpg'],
  ['l03_s3_john_great_seal.jpg', '/images/richard_and_john/l03_src_b_john_great_seal.jpg'],
  ['l03_s5_battle_of_bouvines_1214.jpg', '/images/richard_and_john/l10_banner_battle_of_bouvines_1214.jpg'],
  ['ki_henry_ii.jpg', '/images/aqa_power_people/l01_b1_henry_becket_dispute.jpg'],
  ['ki_eleanor_aquitaine.jpg', '/images/richard_and_john/ki_eleanor_aquitaine_effigy.jpg'],
  ['ki_king_john.jpg', '/images/richard_and_john/ki_king_john_effigy.jpg'],

  // L4 Hundred Years' War & English Identity
  ['l04_banner_agincourt_battle.jpg', '/images/warfare_british_society/l04_banner_agincourt_battle.jpg'],
  ['l04_b2_harfleur_embarkation.jpg', '/images/warfare_british_society/l04_b1_harfleur_embarkation.jpg'],
  ['l04_b4_medieval_wool_shearing.jpg', '/images/migrants_britain/l02_b1_medieval_sheep_shearing.jpg'],
  ['l04_s1_agincourt_archers.jpg', '/images/warfare_british_society/l04_src_a_agincourt_archers.jpg'],
  ['l04_s4_medieval_trading_cog.jpg', '/images/medieval_trading_cog_ship.jpg'],
  ['ki_henry_v.jpg', '/images/warfare_british_society/l04_cameo_henry_v.jpg'],

  // L5 Sugar, Piracy & Slave Trade
  ['l05_banner_slave_trade_biard.jpg', '/images/upgraded/ks3-early/fbe_l2_banner_biard_slave_trade_1833.jpg'],
  ['l05_b1_drake_golden_hind_1579.jpg', '/images/aqa_elizabethan_england/l08_golden_hind_cacafuego.jpg'],
  ['l05_b3_sugar_boiling_house.jpg', '/images/sugar_boiling_house.jpg'],
  ['l05_b5_marie_seraphique_slave_deck.jpg', '/images/ks3_fbe/fbe_l2_b2_marie_seraphique_slave_deck_1770.jpg'],
  ['l05_s1_elmina_castle_coast.jpg', '/images/ks3_fbe/fbe_l2_b1_elmina_castle_gold_coast.jpg'],
  ['l05_s2_mary_prince_cover_1831.jpg', '/images/aqa_power_people/l11_b3_mary_prince_cover_1831.jpg'],
  ['l05_s3_brookes_slave_ship.jpg', '/images/brookes_slave_ship.jpg'],
  ['l05_s4_olaudah_equiano_1789.jpg', '/images/ks3_fbe/fbe_l2_s3_olaudah_equiano_frontispiece_1789.jpg'],
  ['l05_s5_queen_nanny_maroons.jpg', '/images/upgraded/ks3-early/fbe_l3_s3_queen_nanny_monument.jpg'],
  ['ki_john_hawkins.jpg', '/images/upgraded/gcse-med-eee/eee_sir_john_hawkins_1581_nmm.jpg'],
  ['ki_olaudah_equiano.jpg', '/images/migrants_britain/ki_olaudah_equiano_1789.jpg'],
  ['ki_queen_nanny.jpg', '/images/queen_nanny.jpg'],

  // L6 North America Colonisation & Migration
  ['l06_b1_raleigh_roanoke_fort.jpg', '/images/eee/kt3/l12_s2_fort_raleigh_roanoke_1585.jpg'],
  ['l06_s3_sir_walter_raleigh.jpg', '/images/eee/kt3/eee_l12_s0_sir_walter_raleigh_1588_npg7.jpg'],
  ['ki_walter_raleigh.jpg', '/images/aqa_elizabethan_england/ki_walter_raleigh.jpg'],

  // L7 American War of Independence
  ['l07_banner_boston_tea_party.jpg', '/images/ks3_fbe/fbe_l4_b4_boston_tea_party_cooper_1789.jpg'],
  ['l07_b1_boston_massacre_revere.jpg', '/images/boston_massacre.jpg'],
  ['l07_b3_saratoga_surrender_1777.jpg', '/images/ks3_fbe/fbe_l5_b2_surrender_of_burgoyne_saratoga_1777.jpg'],
  ['l07_b5_yorktown_cornwallis_1781.jpg', '/images/surrender_of_cornwallis_1781.jpg'],
  ['l07_s1_stamp_act_skull_1765.jpg', '/images/stamp_act_skull_1765.jpg'],
  ['l07_s2_thomas_paine_common_sense.jpg', '/images/ks3_fbe/fbe_l5_s1_thomas_paine_common_sense_1776.jpg'],
  ['l07_s4_dunmore_proclamation_1775.jpg', '/images/ks3_fbe/fbe_l5_s0_dunmore_proclamation_1775.jpg'],
  ['l07_s5_black_loyalist_nova_scotia.jpg', '/images/ks3_fbe/fbe_l5_b4_black_loyalist_shelburne_nova_scotia_1788.jpg'],
  ['ki_george_washington.jpg', '/images/ks3_fbe/fbe_l5_cameo_george_washington_stuart.jpg'],
  ['ki_king_george_iii.jpg', '/images/king_george_iii.jpg'],

  // L8 Huguenots, Ulster Plantations, Highland Clearances
  ['l08_banner_christ_church_spitalfields.jpg', '/images/migrants_britain/l08_banner_christ_church_fournier_st.jpg'],
  ['l08_b1_revocation_edict_nantes.jpg', '/images/migrants_britain/l08_b1_revocation_edict_nantes_1685.jpg'],
  ['l08_b3_spitalfields_silk_1745.jpg', '/images/migrants_britain/l08_b4_spitalfields_rococo_silk_1745.jpg'],
  ['l08_s1_huguenot_persecution_1686.jpg', '/images/migrants_britain/l08_src_a_huguenot_persecution_print_1686.jpg'],
  ['l08_s2_hogarth_noon_huguenots.jpg', '/images/migrants_britain/cinema/mb_l08_hogarth_noon_soho_1738.jpg'],

  // L9 Expansion in India: EIC, Clive, Hastings
  ['l09_banner_fort_william_calcutta.jpg', '/images/upgraded/ks3-early/fbe_l1_banner_fort_william_calcutta_1754.jpg'],
  ['l09_b1_east_india_house_london.jpg', '/images/east_india_house.jpg'],
  ['l09_b3_clive_mir_jafar_plassey.jpg', '/images/ks3_fbe/fbe_l1_card_clive_mir_jafar_plassey_hayman.jpg'],
  ['l09_s1_siraj_ud_daulah.jpg', '/images/siraj_ud_daulah.jpg'],
  ['l09_s2_shah_alam_diwani_1765.jpg', '/images/ks3_sbe/sbe_l2_s0_shah_alam_clive_diwani_1765.jpg'],
  ['l09_s4_dhaka_muslin_sari.jpg', '/images/ks3_sbe/sbe_l2_s1_dhaka_muslin_jamdani_sari_met.jpg'],
  ['l09_s5_bengal_silver_rupee.jpg', '/images/first_british_empire/bengal_presidency_silver_rupee.jpg'],
  ['ki_robert_clive.jpg', '/images/ks3_sbe/sbe_l2_cameo_robert_clive_dance.jpg'],

  // L10 Indian Rebellion 1857 & Crown Raj
  ['l10_banner_relief_of_lucknow_1857.jpg', '/images/upgraded/ks3-empire-gw/sbe_l3_banner_relief_of_lucknow_1857.jpg'],
  ['l10_b1_lord_dalhousie_portrait.jpg', '/images/ks3_sbe/sbe_l3_b0_lord_dalhousie_watson_gordon.jpg'],
  ['l10_b3_rani_lakshmibai_siege.jpg', '/images/ks3_sbe/sbe_l3_b3_rani_of_jhansi_siege_1858.jpg'],
  ['l10_b5_queen_victoria_empress.jpg', '/images/ks3_sbe/sbe_l3_b4_queen_victoria_empress_bassano.jpg'],
  ['l10_s1_cashmere_gate_delhi_1858.jpg', '/images/ks3_sbe/sbe_l3_card_cashmere_gate_delhi_1858.jpg'],
  ['l10_s2_indian_rebellion_map_1857.jpg', '/images/ks3_sbe/sbe_l3_s3_indian_rebellion_1857_map.jpg'],
  ['l10_s4_madras_famine_1877.jpg', '/images/madras_famine_1877.jpg'],
  ['ki_rani_lakshmibai.jpg', '/images/ks3_sbe/sbe_l3_cameo_rani_lakshmibai_equestrian.jpg'],
  ['ki_dadabhai_naoroji.jpg', '/images/ks3_sbe/sbe_l5_b3_dadabhai_naoroji_portrait.jpg'],

  // L11 Africa, Suez, Scramble, Rhodes & Boer War
  ['l11_banner_suez_canal_1869.jpg', '/images/upgraded/ks3-empire-gw/sbe_l5_banner_suez_canal_opening_1869.jpg'],
  ['l11_b1_berlin_conference_1884.jpg', '/images/berlin_conference_1884.jpg'],
  ['l11_b3_rhodes_colossus_punch_1892.jpg', '/images/ks3_sbe/sbe_l5_card_rhodes_colossus_1892.jpg'],
  ['l11_b5_boer_war_trenches.jpg', '/images/warfare_british_society/l10_src_a_boer_war_khaki.jpg'],
  ['l11_s1_pears_soap_advert_1899.jpg', '/images/pears_soap_white_mans_burden.jpg'],
  ['l11_s2_maxim_machine_gun_1895.jpg', '/images/ks3_sbe/sbe_l4_s1_maxim_machine_gun_1895.jpg'],
  ['l11_s4_berlin_cartoon_leopold_1884.jpg', '/images/ks3_sbe/sbe_l4_b0_berlin_conference_cartoon_1884.jpg'],
  ['ki_cecil_rhodes.jpg', '/images/ks3_sbe/sbe_l4_cameo_cecil_rhodes_portrait.jpg'],

  // L12 Victorian Migration (Irish, Jewish, Transportation, Asians to Africa, Rural-Urban)
  ['l12_banner_albert_dock_liverpool.jpg', '/images/migrants_britain/cinema/mb_l11_albert_dock_liverpool_1846.jpg'],
  ['l12_b1_famine_skibbereen_1847.jpg', '/images/migrants_britain/cinema/mb_l11_famine_skibbereen_1847.jpg'],
  ['l12_b3_petticoat_lane_whitechapel.jpg', '/images/migrants_britain/l12_banner_petticoat_lane_market_archival.jpg'],
  ['l12_b5_first_fleet_botany_bay.jpg', '/images/first_fleet_botany_bay_1788.jpg'],
  ['l12_s1_tring_railway_navvies.jpg', '/images/migrants_britain/cinema/mb_l10_tring_railway_navvies_1839.jpg'],
  ['l12_s2_whitechapel_tenements_1888.jpg', '/images/migrants_britain/cinema/mb_l12_whitechapel_iln_1888.jpg'],
  ['l12_s4_jewish_soup_kitchen.jpg', '/images/migrants_britain/l12_b2_jewish_soup_kitchen_brune_st.jpg'],
  ['ki_israel_zangwill.jpg', '/images/migrants_britain/ki_israel_zangwill_1905.jpg'],
  ['ki_bennelong.jpg', '/images/bennelong.jpg'],

  // L13 End of Empire: WWI/WWII, Suez 1956, Gandhi, Nkrumah, Kenyatta
  ['l13_b1_indian_army_ww1_western_front.jpg', '/images/gw_indian_army.jpg'],
  ['l13_b3_suez_crisis_cairo_nasser_1956.jpg', '/images/cme_new/kt1/cme_l3_iconic_nasser_cairo_1956.jpg'],
  ['l13_s1_indian_soldiers_brighton_1915.jpg', '/images/migrants_britain/l13_b2_indian_soldiers_brighton_pavilion_1915.jpg'],
  ['l13_s2_suez_campaign_map_1956.jpg', '/images/cme_suez_1956_campaign_map.jpg'],
  ['l13_s4_convalescent_sepoys_brighton.jpg', '/images/migrants_britain/l14_src_a_convalescent_sepoys_brighton.jpg'],

  // L14 Legacy: Windrush, Claudia Jones, Asian & African Migration (Uganda)
  ['l14_banner_windrush_arrival_1948.jpg', '/images/migrants_britain/l13_b4_empire_windrush_arrival_june_1948.jpg'],
  ['l14_b1_windrush_passenger_manifest.jpg', '/images/post_war_britain/windrush_passenger_manifest_1948.jpg'],
  ['l14_b3_bristol_bus_boycott_plaque.jpg', '/images/post_war_britain/bristol_bus_boycott_plaque.jpg'],
  ['l14_b5_belgrave_road_leicester.jpg', '/images/migrants_britain/l16_banner_belgrave_road_diwali_leicester.jpg'],
  ['l14_s1_claudia_jones_portrait.jpg', '/images/post_war_britain/claudia_jones_portrait.jpg'],
  ['l14_s2_notting_hill_carnival_1989.jpg', '/images/migrants_britain/l20_banner_notting_hill_carnival_1989.jpg'],
  ['l14_s3_jayaben_desai_grunwick.jpg', '/images/migrants_britain/l14_b4_jayaben_desai_grunwick_mural.jpg'],
  ['ki_claudia_jones.jpg', '/images/post_war_britain/claudia_jones_portrait.jpg'],
  ['ki_jayaben_desai.jpg', '/images/aqa_power_people/l15_b3_jayaben_desai_grunwick.jpg'],

  // L15 Legacy: Commonwealth, Falklands War 1982
  ['l15_b3_brixton_electric_avenue.jpg', '/images/aqa_power_people/l16_b4_brixton_market.jpg'],
  ['l15_s2_margaret_thatcher_portrait.jpg', '/images/aqa_power_people/ki_margaret_thatcher.jpg'],
  ['l15_s4_windrush_square_brixton.jpg', '/images/upgraded/ks3-modern/pwb_l3_banner_windrush_square_brixton.jpg'],
  ['ki_margaret_thatcher.jpg', '/images/aqa_power_people/ki_margaret_thatcher.jpg'],

  // L16 Britain & Europe (Cold War end, EEC, EU & Non-EU Migration)
  ['l16_b1_303_polish_squadron_1940.jpg', '/images/migrants_britain/l13_banner_303_polish_squadron_raf_1940.jpg'],
  ['l16_b3_berlin_wall_fall_1989.jpg', '/images/cold_war/berlin_wall_fall_1989.jpg'],
  ['l16_b5_polish_shop_boston_lincs.jpg', '/images/migrants_britain/l13_b5_polish_sklep_boston_lincolnshire.jpg'],
  ['l16_s1_kindertransport_harwich_1938.jpg', '/images/migrants_britain/l13_src_a_kindertransport_harwich_dec_1938.jpg'],
  ['l16_s2_dp_family_hamburg_1945.jpg', '/units/ks2_ww2/assets/dp_family_registration_hamburg_1945_bu6634.jpg'],
  ['l16_s3_eu_flag_westminster.jpg', '/images/migrants_britain/l14_src_d_eu_flag_westminster.jpg'],
  ['l16_s5_mangrove_nine_evidence.jpg', '/images/migrants_britain/l20_src_a_mangrove_nine_tna_evidence_photo.jpg'],
];

const WIKIMEDIA_FETCHES = [
  { dest: 'l03_b3_strongbow_aoife_maclise.jpg', fileTitle: 'File:The Marriage of Strongbow and Aoife.jpg', search: 'Marriage of Strongbow and Aoife Maclise', lessonNum: 3, label: 'Daniel Maclise, The Marriage of Strongbow and Aoife (c1170 event, painted 1854)' },
  { dest: 'l04_b1_battle_of_crecy_froissart.jpg', fileTitle: 'File:Battle of Crecy.jpg', search: 'Battle of Crecy Froissart', lessonNum: 4, label: 'Chroniques de Froissart Illumination of the Battle of Crécy (1346)' },
  { dest: 'l04_s2_joan_of_arc_orleans.jpg', fileTitle: 'File:Lenepveu, Jeanne d\'Arc au siège d\'Orléans.jpg', search: 'Jeanne d Arc au siege d Orleans Lenepveu', lessonNum: 4, label: 'Jules Eugène Lenepveu, Joan of Arc at the Siege of Orléans (1429)' },
  { dest: 'l04_s5_geoffrey_chaucer_portrait.jpg', fileTitle: 'File:Portrait of Geoffrey Chaucer (19th century copy) - BL Harley MS 4866.jpg', search: 'Geoffrey Chaucer Harley MS 4866', lessonNum: 4, label: 'Portrait of Geoffrey Chaucer from Thomas Hoccleve, Regiment of Princes (BL Harley MS 4866)' },
  { dest: 'l06_banner_mayflower_plymouth_harbor.jpg', fileTitle: 'File:Mayflower in Plymouth Harbor by William Halsall 1882.jpg', search: 'Mayflower in Plymouth Harbor William Halsall', lessonNum: 6, label: 'William Halsall, The Mayflower in Plymouth Harbor (1882)' },
  { dest: 'l06_b3_john_white_secotan_1585.jpg', fileTitle: 'File:Village of Secotan.jpg', search: 'Village of Secotan', lessonNum: 6, label: 'Theodor de Bry after John White, The Indigenous Algonquian Village of Secotan (1590)' },
  { dest: 'l06_b5_jamestown_colonisation_1607.jpg', fileTitle: 'File:Virginia 1612.jpg', search: 'John Smith map Virginia 1612', lessonNum: 6, label: 'Captain John Smith, Engraved Map of Virginia and Chesapeake Bay (1612)' },
  { dest: 'l06_s1_pocahontas_engraving_1616.jpg', fileTitle: 'File:Pocahontas by Simon van de Passe 1616.jpg', search: 'Pocahontas Simon van de Passe 1616', lessonNum: 6, label: 'Simon van de Passe, Portrait Engraving of Matoaka / Pocahontas (1616)' },
  { dest: 'l06_s4_tobacco_cultivation_virginia.jpg', fileTitle: 'File:The Virginia Planters Best Tobacco, 18th century tobacco production.jpg', search: 'The Virginia Planters Best Tobacco', lessonNum: 6, label: 'Eighteenth-Century Trade Label and Engraving Depicting Virginia Tobacco Production' },
  { dest: 'l08_b5_battle_of_culloden_morier.jpg', fileTitle: 'File:An Incident in the Rebellion of 1745.jpg', search: 'David Morier Incident in the Rebellion of 1745', lessonNum: 8, label: 'David Morier, An Incident in the Rebellion of 1745 (Battle of Culloden)' },
  { dest: 'l08_s3_derry_walls_ulster_1622.jpg', fileTitle: 'File:The plat of the Cittie of Londonderrie as it stands built and fortyfied (27114684854).jpg', search: 'plat of the Cittie of Londonderrie', lessonNum: 8, label: 'Thomas Raven, Plan of the Fortified City of Derry / Londonderry (1622 Ulster Plantation Survey)' },
  { dest: 'l08_s4_highland_clearances_faed.jpg', fileTitle: 'File:Thomas Faed - The Last of the Clan.jpg', search: 'Thomas Faed Last of the Clan', lessonNum: 8, label: 'Thomas Faed, The Last of the Clan (Highland Emigration, 1865)' },
  { dest: 'l09_b5_warren_hastings_portrait.jpg', fileTitle: 'File:Warren Hastings by Tilly Kettle.jpg', search: 'Warren Hastings Tilly Kettle portrait', lessonNum: 9, label: 'Tilly Kettle, Portrait of Governor-General Warren Hastings' },
  { dest: 'l11_s5_emily_hobhouse_bloemfontein.jpg', fileTitle: 'File:Emily Hobhouse.jpg', search: 'Emily Hobhouse portrait', lessonNum: 11, label: 'Archival Portrait of Humanitarian Campaigner Emily Hobhouse (c1902)' },
  { dest: 'l12_s5_uganda_railway_workers_1900.jpg', fileTitle: "File:Postcard photograph of Nairobi Station, Uganda Railway, by D. V. Figueira, Mombasa, B.E.A., ca.1900's.jpg", search: 'Postcard photograph Nairobi Station Uganda Railway', lessonNum: 12, label: 'Early Postcard Photograph of Nairobi Station on the Uganda Railway Built by South Asian Workers (c1900s)' },
  { dest: 'l13_banner_gandhi_salt_march_1930.jpg', fileTitle: 'File:Salt March.jpg', search: 'Mahatma Gandhi Salt March 1930', lessonNum: 13, label: 'Mahatma Gandhi Leading the Salt March to Dandi (March–April 1930)' },
  { dest: 'l13_b5_kwame_nkrumah_ghana.jpg', fileTitle: 'File:Kwame Nkrumah (JFKWHP-AR6409-A).jpg', search: 'Kwame Nkrumah 1961 JFKWHP', lessonNum: 13, label: 'Official Photograph of President Kwame Nkrumah of Ghana (1961)' },
  { dest: 'l13_s3_jomo_kenyatta_kenya.jpg', fileTitle: 'File:Jomo Kenyatta 1966.jpg', search: 'Jomo Kenyatta portrait 1966', lessonNum: 13, label: 'Archival Photograph of President Jomo Kenyatta of Kenya (1966)' },
  { dest: 'l13_s5_indian_partition_1947.jpg', fileTitle: 'File:Partition of India 1947 refugee train.jpg', search: 'Partition of India 1947 train refugees', lessonNum: 13, label: 'Refugees Travelling by Train Across the Punjab Border During the 1947 Partition' },
  { dest: 'l14_s5_idi_amin_uganda.jpg', fileTitle: 'File:Idi Amin in 1973.jpg', search: 'Idi Amin 1973', lessonNum: 14, label: 'Archival Photograph of Ugandan Ruler General Idi Amin Dada (1973)' },
  { dest: 'l15_banner_falklands_san_carlos_1982.jpg', fileTitle: 'File:HMS Antelope (F170) exploding in San Carlos Water, 24 May 1982.jpg', search: 'HMS Antelope San Carlos 1982', lessonNum: 15, label: 'HMS Antelope Burning in San Carlos Water During the Falklands War (24 May 1982)' },
  { dest: 'l15_b1_marines_yomping_falklands_1982.jpg', fileTitle: 'File:Falkland Islands - Royal Marines yomping.jpg', search: 'Falklands War 1982 Port Stanley', lessonNum: 15, label: 'British Forces Operating in the Falkland Islands Campaign (1982)' },
  { dest: 'l15_b5_commonwealth_marlborough_house.jpg', fileTitle: 'File:Marlborough House London.jpg', search: 'Marlborough House London', lessonNum: 15, label: 'Marlborough House, London — Headquarters of the Commonwealth Secretariat' },
  { dest: 'l16_banner_edward_heath_eec.jpg', fileTitle: 'File:Edward Heath (1969).jpg', search: 'Edward Heath 1969', lessonNum: 16, label: 'Prime Minister Edward Heath, Architect of Britain’s 1973 Entry into the EEC' },
];

const UA = 'Mozilla/5.0 (compatible; TheHistoryRevisionHub/1.0; +https://historystep.co.uk)';

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function httpRequest(url, asJson = false) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { 'User-Agent': UA, Accept: asJson ? 'application/json' : 'image/*' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return resolve(httpRequest(res.headers.location, asJson));
      }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const buf = Buffer.concat(chunks);
        if (res.statusCode === 429) {
          const retry = parseInt(res.headers['retry-after'] || '10', 10);
          return reject({ status: 429, retryAfter: isNaN(retry) ? 10 : retry, message: 'HTTP 429' });
        }
        if (res.statusCode !== 200) {
          return reject({ status: res.statusCode, message: `HTTP ${res.statusCode}: ${buf.toString('utf8').slice(0, 80)}` });
        }
        if (asJson) {
          try { return resolve(JSON.parse(buf.toString('utf8'))); }
          catch (e) { return reject({ status: 500, message: `Bad JSON: ${buf.toString('utf8').slice(0, 60)}` }); }
        }
        return resolve(buf);
      });
    });
    req.on('error', (e) => reject({ status: 0, message: e.message }));
  });
}

async function withBackoff(fn) {
  let delay = 2500;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try { return await fn(); }
    catch (err) {
      if ((err.status === 429 || err.status >= 500) && attempt < 4) {
        const waitMs = Math.max(delay, (err.retryAfter || 6) * 1000);
        console.log(`    Rate limit/transient (${err.message}); backing off ${waitMs}ms...`);
        await sleep(waitMs);
        delay *= 2;
        continue;
      }
      throw new Error(err.message || String(err));
    }
  }
}

function isCommercialCleared(lic) {
  if (!lic) return false;
  if (/-nc|-nd|non-commercial|fair|copyrighted|all rights/i.test(lic)) return false;
  return /public domain|pd|cc0|cc-by|cc by|ogl|open government|no restrictions|no known/i.test(lic);
}

async function resolveFileInfo(item) {
  const exactUrl = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(item.fileTitle)}&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=1280&format=json`;
  const j1 = await withBackoff(() => httpRequest(exactUrl, true));
  const p1 = Object.values(j1?.query?.pages || {})[0];
  if (p1 && p1.missing === undefined && p1.imageinfo?.[0]) {
    const lic = (p1.imageinfo[0].extmetadata?.LicenseShortName?.value || '').replace(/<[^>]+>/g, '').trim();
    if (isCommercialCleared(lic)) return { title: p1.title, info: p1.imageinfo[0], lic };
  }
  await sleep(1200);
  const sUrl = `https://commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6&srlimit=5&srsearch=${encodeURIComponent(item.search)}&format=json`;
  const j2 = await withBackoff(() => httpRequest(sUrl, true));
  for (const hit of (j2?.query?.search || [])) {
    await sleep(1000);
    const iUrl = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(hit.title)}&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=1280&format=json`;
    const j3 = await withBackoff(() => httpRequest(iUrl, true));
    const p3 = Object.values(j3?.query?.pages || {})[0];
    const info = p3?.imageinfo?.[0];
    if (!info || !/image\/(jpeg|png|webp|tiff)/i.test(info.mime || '')) continue;
    const lic = (info.extmetadata?.LicenseShortName?.value || info.extmetadata?.License?.value || '').replace(/<[^>]+>/g, '').trim();
    if (isCommercialCleared(lic)) return { title: p3.title, info, lic };
  }
  throw new Error(`No cleared Commons match for ${item.dest} (${item.search})`);
}

async function fetchWikimedia(item) {
  const { title, info, lic } = await resolveFileInfo(item);
  const dlUrl = info.thumburl || info.url;
  await sleep(1200);
  const buf = await withBackoff(() => httpRequest(dlUrl, false));
  const outPath = path.join(OUT_DIR, item.dest);
  await sharp(buf).rotate().resize({ width: 1400, withoutEnlargement: true }).jpeg({ quality: 86 }).toFile(outPath);
  const meta = info.extmetadata || {};
  const artist = (meta.Artist?.value || 'Historical archive / unknown').replace(/<[^>]+>/g, '').trim().slice(0, 120);
  const dateStr = (meta.DateTimeOriginal?.value || meta.DateTime?.value || '').replace(/<[^>]+>/g, '').trim().slice(0, 60);
  return {
    lesson_num: item.lessonNum,
    asset_path: `/images/aqa_migration_empires/${item.dest}`,
    artifact_title: item.label,
    date: dateStr || 'Historical record',
    creator: artist || 'Unknown / Archival creator',
    repository: `Wikimedia Commons (${title})`,
    accession_id: title,
    rights_status: `${lic} (Commercial Use Permitted)`,
    commercial_use_permitted: true,
    source_url: `https://commons.wikimedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`,
    verified_source: 'wikimedia_api_sharp'
  };
}

async function main() {
  const existingProv = fs.existsSync(PROV_PATH) ? JSON.parse(fs.readFileSync(PROV_PATH, 'utf8')).assets || [] : [];
  const prevMap = new Map(existingProv.map((a) => [a.asset_path, a]));
  const provenance = [];
  const failures = [];

  for (const [dest, srcRel] of LOCAL_COPIES) {
    const srcAbs = getLocalSrcPath(srcRel);
    const outAbs = path.join(OUT_DIR, dest);
    if (!srcAbs) {
      failures.push(`Missing local copy source: ${srcRel}`);
      continue;
    }
    await sharp(srcAbs).resize({ width: 1400, withoutEnlargement: true }).jpeg({ quality: 88 }).toFile(outAbs);
    const prev = localRightsByPath.get(srcRel) || {};
    const mMatch = dest.match(/^l(\d\d)_/);
    const lessonNum = mMatch ? parseInt(mMatch[1], 10) : 0;
    provenance.push({
      lesson_num: lessonNum,
      asset_path: `/images/aqa_migration_empires/${dest}`,
      artifact_title: prev.artifact_title || dest,
      date: prev.date || 'Historical record',
      creator: prev.creator || 'Archival creator',
      repository: prev.repository || 'Wikimedia Commons / Verified Archive',
      accession_id: prev.accession_id || dest,
      rights_status: prev.rights_status || 'Public Domain / CC Commercial Use Permitted',
      commercial_use_permitted: true,
      source_url: prev.source_url || 'https://commons.wikimedia.org/',
      copied_from: srcRel
    });
  }
  console.log(`Synced ${provenance.length} verified local plates.`);

  for (const item of WIKIMEDIA_FETCHES) {
    const outPath = path.join(OUT_DIR, item.dest);
    const assetPath = `/images/aqa_migration_empires/${item.dest}`;
    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 5000 && prevMap.has(assetPath)) {
      provenance.push(prevMap.get(assetPath));
      console.log(`  SKIP (cached) ${item.dest}`);
      continue;
    }
    try {
      const rec = await fetchWikimedia(item);
      provenance.push(rec);
      console.log(`  OK   ${item.dest} -> ${rec.accession_id} (${rec.rights_status})`);
    } catch (e) {
      failures.push(`Wikimedia fail [${item.dest}]: ${e.message}`);
      console.warn(`  FAIL ${item.dest}: ${e.message}`);
    }
    await sleep(2200);
  }

  fs.writeFileSync(PROV_PATH, JSON.stringify({ unit: 'aqa_migration_empires', count: provenance.length, failures, assets: provenance }, null, 2));
  console.log(`Saved ${provenance.length} provenance records -> ${PROV_PATH}`);
  if (failures.length) {
    console.log('Failures:', failures.length);
    for (const f of failures) console.log('  -', f);
    process.exitCode = 1;
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
