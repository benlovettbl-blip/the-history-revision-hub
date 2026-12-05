/**
 * scripts/fetch_warfare_british_society_commons.cjs
 *
 * Fetches 100% commercially cleared (Public Domain, Crown Copyright expired pre-1976,
 * OGL v3.0, CC0, CC BY, CC BY-SA; zero Fair Use / NC / ND) archival photographs,
 * illuminated manuscripts, engravings, maps, and portraits from Wikimedia Commons
 * for `warfare_british_society` (Edexcel 1HI0/12), normalizes via Sharp to sRGB JPEG,
 * and saves verified metadata in `scripts/warfare_british_society_commons_manifest.json`.
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'warfare_british_society');
fs.mkdirSync(OUT_DIR, { recursive: true });

const UA = 'TheHistoryRevisionHub/2.0 (https://historyrevisionhub.co.uk; educational archival curation)';

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { 'User-Agent': UA } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return resolve(fetchJson(res.headers.location));
        }
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            reject(new Error(`JSON parse error for ${url}: ${e.message}`));
          }
        });
      })
      .on('error', reject);
  });
}

function downloadBuffer(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { 'User-Agent': UA } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return resolve(downloadBuffer(res.headers.location));
        }
        if (res.statusCode !== 200) {
          return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
        }
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => resolve(Buffer.concat(chunks)));
      })
      .on('error', reject);
  });
}

const TARGETS = [
  // Unit Cover
  {
    out: 'unit_cover_warfare_british_society.jpg',
    candidates: [
      'File:St._Paul%27s_Cathedral_and_the_smoking_ruins_of_surrounding_buildings,_29_December_1940._D1599.jpg',
      'File:StPaulsSurvives.jpg',
      'File:London_Blitz_St_Pauls_1940.jpg',
    ],
    searchFallback: 'St Pauls Cathedral 29 December 1940 Blitz smoke IWM',
  },

  // L01: Medieval Army & Weapons (c1250-c1500)
  {
    out: 'l01_banner_medieval_army.jpg',
    candidates: ['File:Battle_of_Crecy_froissart.jpg', 'File:Bataille_de_Crécy.jpg'],
    searchFallback: 'Battle of Crecy Froissart archers knights',
  },
  {
    out: 'l01_cameo_longbow_archer.jpg',
    candidates: ['File:Longbowmen_Froissart.jpg', 'File:Luttrell_Psalter_archers.jpg'],
    searchFallback: 'Luttrell Psalter archers longbow',
  },
  {
    out: 'l01_b1_mounted_knight_luttrell.jpg',
    candidates: ['File:Sir_Geoffrey_Luttrell,_Add_MS_42130,_f._202v.jpg', 'File:Geoffrey_Luttrell.jpg'],
    searchFallback: 'Geoffrey Luttrell Psalter mounted knight',
  },
  {
    out: 'l01_b3_mons_meg_cannon.jpg',
    candidates: ['File:Mons_Meg_Edinburgh_Castle.jpg', 'File:Mons_Meg_cannon.jpg'],
    searchFallback: 'Mons Meg Edinburgh Castle cannon',
  },
  {
    out: 'l01_b4_schiltron_bannockburn.jpg',
    candidates: ['File:Battle_of_Bannockburn_Holkham_Bible.jpg', 'File:Holkham_Bible_knights.jpg'],
    searchFallback: 'Holkham Bible Battle of Bannockburn knights',
  },
  {
    out: 'l01_src_a_froissart_siege_cannon.jpg',
    candidates: ['File:Siege_artillery_medieval_Froissart.jpg', 'File:Chroniques_de_Froissart_-_Bataille_de_Crecy.jpg'],
    searchFallback: 'Froissart Chronicles medieval cannon siege',
  },
  {
    out: 'l01_src_c_bodkin_arrows.jpg',
    candidates: ['File:Bodkin_arrowheads.jpg', 'File:Medieval_arrowheads.jpg'],
    searchFallback: 'medieval bodkin arrowheads iron',
  },

  // L02: Feudal Recruitment & Civilian Impact
  {
    out: 'l02_banner_medieval_siege_town.jpg',
    candidates: ['File:Siege_of_Calais_Froissart.jpg', 'File:Siege_of_Caen_Froissart.jpg'],
    searchFallback: 'Froissart medieval town siege civilians',
  },
  {
    out: 'l02_cameo_homage_feudal.jpg',
    candidates: ['File:Feudal_homage.jpg', 'File:King_receiving_homage.jpg'],
    searchFallback: 'medieval king feudal homage vassal knight',
  },
  {
    out: 'l02_b1_archery_butts_luttrell.jpg',
    candidates: ['File:Archers_shooting_at_butts_Luttrell_Psalter.jpg'],
    searchFallback: 'archers shooting butts Luttrell Psalter',
  },
  {
    out: 'l02_b3_chevauchee_plunder.jpg',
    candidates: ['File:Sack_of_Limoges_Froissart.jpg', 'File:Chevauchee_Froissart.jpg'],
    searchFallback: 'Froissart soldiers burning town plunder medieval',
  },
  {
    out: 'l02_src_a_caernarfon_walls.jpg',
    candidates: ['File:Caernarfon_Castle_aerial.jpg', 'File:Caernarfon_Castle_1900.jpg'],
    searchFallback: 'Caernarfon Castle medieval walls Wales',
  },
  {
    out: 'l02_src_d_medieval_levy_muster.jpg',
    candidates: ['File:Foot_soldiers_14th_century.jpg', 'File:Maciejowski_Bible_battle.jpg'],
    searchFallback: 'Morgan Bible soldiers medieval infantry',
  },

  // L03: Battle of Falkirk (1298)
  {
    out: 'l03_banner_falkirk_campaign.jpg',
    candidates: ['File:Battle_of_Falkirk_1298.jpg', 'File:Edward_I_army_Scotland.jpg'],
    searchFallback: 'Battle of Falkirk 1298 illumination',
  },
  {
    out: 'l03_cameo_edward_i.jpg',
    candidates: ['File:Edward_I_of_England.jpg', 'File:Edward_I_Westminster_Abbey.jpg'],
    searchFallback: 'King Edward I of England manuscript portrait',
  },
  {
    out: 'l03_b1_stirling_bridge.jpg',
    candidates: ['File:Old_Stirling_Bridge.jpg', 'File:Stirling_Bridge_River_Forth.jpg'],
    searchFallback: 'Stirling Old Bridge Scotland River Forth',
  },
  {
    out: 'l03_b3_edward_campaign_roll.jpg',
    candidates: ['File:Edward_I_of_England_chronicle.jpg', 'File:King_Edward_I.jpg'],
    searchFallback: 'Edward I chronicle medieval manuscript',
  },
  {
    out: 'l03_src_b_wallace_statue.jpg',
    candidates: ['File:William_Wallace_statue_Aberdeen.jpg', 'File:William_Wallace_National_Monument.jpg'],
    searchFallback: 'William Wallace monument statue Scotland',
  },
  {
    out: 'l03_src_d_longbow_yew_stave.jpg',
    candidates: ['File:English_longbow_replica.jpg', 'File:Mary_Rose_longbow.jpg'],
    searchFallback: 'English yew longbow Mary Rose',
  },

  // L04: Battle of Agincourt (1415)
  {
    out: 'l04_banner_agincourt_battle.jpg',
    candidates: ['File:Battle_of_Agincourt_Vigiles_du_roi_Charles_VII.jpg', 'File:St._Albans_Chronicle_Agincourt.jpg'],
    searchFallback: 'Battle of Agincourt Vigiles Charles VII illumination',
  },
  {
    out: 'l04_cameo_henry_v.jpg',
    candidates: ['File:King_Henry_V_from_NPG.jpg', 'File:Henry_V_of_England.jpg'],
    searchFallback: 'King Henry V National Portrait Gallery',
  },
  {
    out: 'l04_b1_harfleur_embarkation.jpg',
    candidates: ['File:Siege_of_Harfleur_1415.jpg', 'File:Henry_V_crossing_Channel.jpg'],
    searchFallback: 'medieval fleet English Channel Froissart ships',
  },
  {
    out: 'l04_b3_french_gendarme_armour.jpg',
    candidates: ['File:Gothic_plate_armour_15th_century.jpg', 'File:Bascinet_helmet_15th_century.jpg'],
    searchFallback: '15th century plate armour knight museum',
  },
  {
    out: 'l04_src_a_agincourt_archers.jpg',
    candidates: ['File:Battle_of_Agincourt_1415.jpg', 'File:Agincourt_St_Albans.jpg'],
    searchFallback: 'Battle of Agincourt 1415 manuscript St Albans',
  },
  {
    out: 'l04_src_c_longbow_stakes.jpg',
    candidates: ['File:Agincourt_field_mud.jpg', 'File:Azincourt_battlefield.jpg'],
    searchFallback: 'Azincourt battlefield France trees plain',
  },

  // L05: Early Modern Weaponry & Standing Army (c1500-c1700)
  {
    out: 'l05_banner_de_gheyn_musketeer.jpg',
    candidates: ['File:Jacob_de_Gheyn_-_Wapenhandelinghe_-_musket.jpg', 'File:De_Gheyn_musket_loading.jpg'],
    searchFallback: 'Jacob de Gheyn Wapenhandelinghe musket',
  },
  {
    out: 'l05_cameo_matchlock_musket.jpg',
    candidates: ['File:Matchlock_musket.jpg', 'File:Seventeenth_century_matchlock.jpg'],
    searchFallback: '17th century matchlock musket wooden stock',
  },
  {
    out: 'l05_b1_pike_and_shot.jpg',
    candidates: ['File:Jacob_de_Gheyn_-_Wapenhandelinghe_-_pike.jpg', 'File:Battle_of_Marston_Moor_engraving.jpg'],
    searchFallback: 'Jacob de Gheyn Wapenhandelinghe pikeman',
  },
  {
    out: 'l05_b3_flintlock_pistol.jpg',
    candidates: ['File:Flintlock_pistol_17th_century.jpg', 'File:Wheellock_pistol.jpg'],
    searchFallback: '17th century flintlock cavalry pistol museum',
  },
  {
    out: 'l05_src_a_17c_artillery.jpg',
    candidates: ['File:Seventeenth_century_cannon_engraving.jpg', 'File:Culverin_cannon.jpg'],
    searchFallback: '17th century cannon artillery woodcut',
  },
  {
    out: 'l05_src_d_dragoon_soldier.jpg',
    candidates: ['File:Cromwell_Ironsides_trooper.jpg', 'File:17th_century_dragoon.jpg'],
    searchFallback: '17th century dragoon cavalry soldier engraving',
  },

  // L06: Recruitment, Training & New Model Army
  {
    out: 'l06_banner_new_model_army.jpg',
    candidates: ['File:English_Civil_War_soldiers.jpg', 'File:New_Model_Army_Battle.jpg'],
    searchFallback: 'English Civil War musketeers pikemen engraving',
  },
  {
    out: 'l06_cameo_thomas_fairfax.jpg',
    candidates: ['File:Thomas_Fairfax,_3rd_Lord_Fairfax_of_Cameron.jpg', 'File:Sir_Thomas_Fairfax.jpg'],
    searchFallback: 'Thomas Fairfax portrait 17th century',
  },
  {
    out: 'l06_b1_trained_bands_london.jpg',
    candidates: ['File:London_Trained_Bands_banner.jpg', 'File:English_Civil_War_standard.jpg'],
    searchFallback: 'English Civil War London banner pamphlet woodcut',
  },
  {
    out: 'l06_b3_lobster_helmet_ironside.jpg',
    candidates: ['File:Lobster-tailed_pot_helmet.jpg', 'File:English_Civil_War_helmet_armour.jpg'],
    searchFallback: 'lobster tailed pot helmet English Civil War',
  },
  {
    out: 'l06_src_a_putney_debates_pamphlet.jpg',
    candidates: ['File:Agreement_of_the_People_1647.jpg', 'File:Putney_Church.jpg'],
    searchFallback: 'Agreement of the People 1647 title page',
  },
  {
    out: 'l06_src_c_soldiers_pocket_bible.jpg',
    candidates: ['File:Souldiers_Pocket_Bible_1643.jpg'],
    searchFallback: 'Souldiers Pocket Bible 1643 Cromwell',
  },

  // L07: Civilian Impact (c1500-c1700)
  {
    out: 'l07_banner_colchester_siege.jpg',
    candidates: ['File:Siege_of_Colchester_1648_map.jpg', 'File:Siege_of_Colchester_1648.jpg'],
    searchFallback: 'Siege of Colchester 1648 engraving',
  },
  {
    out: 'l07_cameo_basing_house.jpg',
    candidates: ['File:Siege_of_Basing_House_1645.jpg', 'File:Basing_House_Wenceslaus_Hollar.jpg'],
    searchFallback: 'Basing House Hollar siege 1645',
  },
  {
    out: 'l07_b1_london_fortifications_1643.jpg',
    candidates: ['File:Lines_of_Communication_London_1643.jpg', 'File:London_fortifications_1643.jpg'],
    searchFallback: 'London Civil War fortifications 1643 map',
  },
  {
    out: 'l07_b3_17c_plunder_broadside.jpg',
    candidates: ['File:Prince_Rupert_dog_Boy_pamphlet.jpg', 'File:English_Civil_War_woodcut_1643.jpg'],
    searchFallback: 'English Civil War woodcut pamphlet 1642 1643',
  },
  {
    out: 'l07_src_a_hollar_london_1647.jpg',
    candidates: ['File:Wenceslas_Hollar_-_Long_View_of_London.jpg', 'File:Hollar_London_Panorama.jpg'],
    searchFallback: 'Wenceslaus Hollar London 1647 view',
  },
  {
    out: 'l07_src_d_english_civil_war_tax.jpg',
    candidates: ['File:Mercurius_Aulicus_1643.jpg', 'File:Charles_I_proclamation_1642.jpg'],
    searchFallback: 'English Civil War 1643 broadside proclamation',
  },

  // L08: Battle of Naseby (1645)
  {
    out: 'l08_banner_naseby_sprigge.jpg',
    candidates: ['File:Battle_of_Naseby_1645_Sprigge.jpg', 'File:Naseby_Sprigge_1647.jpg'],
    searchFallback: 'Battle of Naseby Sprigge 1647',
  },
  {
    out: 'l08_cameo_oliver_cromwell.jpg',
    candidates: ['File:Oliver_Cromwell_by_Samuel_Cooper.jpg', 'File:Oliver_Cromwell_portrait.jpg'],
    searchFallback: 'Oliver Cromwell Samuel Cooper portrait',
  },
  {
    out: 'l08_b1_prince_rupert.jpg',
    candidates: ['File:Prince_Rupert_of_the_Rhine_by_Sir_Peter_Lely.jpg', 'File:Prince_Rupert_portrait.jpg'],
    searchFallback: 'Prince Rupert of the Rhine Peter Lely portrait',
  },
  {
    out: 'l08_b4_naseby_field.jpg',
    candidates: ['File:Naseby_Battlefield_Northamptonshire.jpg', 'File:Naseby_obelisk.jpg'],
    searchFallback: 'Naseby battlefield Northamptonshire view',
  },
  {
    out: 'l08_src_a_kings_cabinet_opened.jpg',
    candidates: ['File:The_Kings_Cabinet_Opened_1645.jpg'],
    searchFallback: 'Kings Cabinet Opened 1645 title page',
  },
  {
    out: 'l08_src_c_charles_i_vandyck.jpg',
    candidates: ['File:Charles_I_of_England_van_Dyck.jpg', 'File:King_Charles_I_by_Antoon_van_Dyck.jpg'],
    searchFallback: 'Charles I Van Dyck triple portrait',
  },

  // L09: Industrialisation, Rifled Weapons & Cavalry Decline (c1700-c1900)
  {
    out: 'l09_banner_woolwich_arsenal.jpg',
    candidates: ['File:Royal_Arsenal_Woolwich_foundry.jpg', 'File:Woolwich_Arsenal_cannons_1860.jpg'],
    searchFallback: 'Royal Arsenal Woolwich Armstrong gun shop',
  },
  {
    out: 'l09_cameo_enfield_rifle.jpg',
    candidates: ['File:Pattern_1853_Enfield_musket.jpg', 'File:Minié_ball_diagram.jpg'],
    searchFallback: 'Pattern 1853 Enfield rifle musket',
  },
  {
    out: 'l09_b1_armstrong_gun.jpg',
    candidates: ['File:RBL_12_pounder_8_cwt_Armstrong_gun.jpg', 'File:Armstrong_breech-loading_gun.jpg'],
    searchFallback: 'Armstrong breech loading gun 19th century',
  },
  {
    out: 'l09_b4_balaclava_railway_1855.jpg',
    candidates: ['File:Grand_Crimean_Central_Railway_1855.jpg', 'File:Balaklava_railway_Fenton_1855.jpg'],
    searchFallback: 'Balaclava railway Fenton 1855 Crimea',
  },
  {
    out: 'l09_src_a_maxim_machine_gun.jpg',
    candidates: ['File:Hiram_Maxim_with_machine_gun.jpg', 'File:Vickers_Maxim_gun_1895.jpg'],
    searchFallback: 'Hiram Maxim machine gun 1890s',
  },
  {
    out: 'l09_src_d_enfield_factory_1860.jpg',
    candidates: ['File:Royal_Small_Arms_Factory_Enfield.jpg', 'File:Enfield_arms_factory_19th_century.jpg'],
    searchFallback: 'Royal Small Arms Factory Enfield interior',
  },

  // L10: Cardwell's Reforms, Civilians & War Reporting
  {
    out: 'l10_banner_fenton_van_1855.jpg',
    candidates: ['File:Roger_Fenton_photographic_van_1855.jpg'],
    searchFallback: 'Roger Fenton photographic van 1855 Crimea',
  },
  {
    out: 'l10_cameo_wh_russell.jpg',
    candidates: ['File:William_Howard_Russell_Fenton_1855.jpg', 'File:William_Howard_Russell.jpg'],
    searchFallback: 'William Howard Russell Crimean War photograph',
  },
  {
    out: 'l10_b1_edward_cardwell.jpg',
    candidates: ['File:Edward_Cardwell,_1st_Viscount_Cardwell.jpg', 'File:Edward_Cardwell_portrait.jpg'],
    searchFallback: 'Edward Cardwell 1st Viscount Cardwell portrait',
  },
  {
    out: 'l10_b3_fenton_valley_shadow_death.jpg',
    candidates: ['File:Roger_Fenton_-_The_Valley_of_the_Shadow_of_Death.jpg', 'File:Valley_of_the_Shadow_of_Death_Fenton.jpg'],
    searchFallback: 'Roger Fenton Valley of the Shadow of Death',
  },
  {
    out: 'l10_src_a_boer_war_khaki.jpg',
    candidates: ['File:British_infantry_Boer_War_1900.jpg', 'File:Second_Boer_War_British_soldiers_trench.jpg'],
    searchFallback: 'Second Boer War British soldiers khaki trench 1900',
  },
  {
    out: 'l10_src_c_iln_crimean_war.jpg',
    candidates: ['File:Crimean_War_Illustrated_London_News.jpg', 'File:Scutari_hospital_ward_1855.jpg'],
    searchFallback: 'Scutari hospital Crimean War lithograph Simpson',
  },

  // L11: Battle of Waterloo (1815)
  {
    out: 'l11_banner_waterloo_sadler.jpg',
    candidates: ['File:Battle_of_Waterloo_1815.PNG', 'File:William_Sadler_-_Battle_of_Waterloo.jpg'],
    searchFallback: 'William Sadler Battle of Waterloo 1815',
  },
  {
    out: 'l11_cameo_wellington.jpg',
    candidates: ['File:Arthur_Wellesley,_1st_Duke_of_Wellington_by_Sir_Thomas_Lawrence.jpg', 'File:Duke_of_Wellington_Lawrence.jpg'],
    searchFallback: 'Duke of Wellington Thomas Lawrence portrait',
  },
  {
    out: 'l11_b1_hougoumont_1815.jpg',
    candidates: ['File:Château_d%27Hougoumont_Waterloo_1815.jpg', 'File:Hougoumont_gate_1815.jpg'],
    searchFallback: 'Hougoumont Waterloo painting battle 1815',
  },
  {
    out: 'l11_b3_scots_greys_waterloo.jpg',
    candidates: ['File:Scotland_Forever!.jpg', 'File:Scotland_Forever_Elizabeth_Butler.jpg'],
    searchFallback: 'Scotland Forever Elizabeth Butler Waterloo',
  },
  {
    out: 'l11_src_a_infantry_square_waterloo.jpg',
    candidates: ['File:The_28th_Regiment_at_Quatre_Bras_by_Elizabeth_Thompson.jpg', 'File:Waterloo_British_square.jpg'],
    searchFallback: '28th Regiment Quatre Bras Elizabeth Butler square',
  },
  {
    out: 'l11_src_c_napoleon_1815.jpg',
    candidates: ['File:Napoleon_I_at_Waterloo_Steuben.jpg', 'File:Jacques-Louis_David_-_The_Emperor_Napoleon_in_His_Study_at_the_Tuileries.jpg'],
    searchFallback: 'Napoleon Bonaparte Waterloo painting',
  },

  // L12: Battle of Balaclava (1854)
  {
    out: 'l12_banner_light_brigade.jpg',
    candidates: ['File:Charge_of_the_Light_Brigade_by_Richard_Caton_Woodville.jpg', 'File:William_Simpson_-_Charge_of_the_Light_Cavalry_Brigade.jpg'],
    searchFallback: 'Charge of the Light Brigade Woodville Simpson',
  },
  {
    out: 'l12_cameo_lord_raglan.jpg',
    candidates: ['File:Lord_Raglan_by_Roger_Fenton.jpg', 'File:FitzRoy_Somerset_Lord_Raglan_1855.jpg'],
    searchFallback: 'Lord Raglan Roger Fenton 1855',
  },
  {
    out: 'l12_b1_thin_red_line.jpg',
    candidates: ['File:The_Thin_Red_Line_1881_Robert_Gibb.jpg', 'File:Thin_Red_Line_Gibb.jpg'],
    searchFallback: 'Thin Red Line Robert Gibb 1881 Balaclava',
  },
  {
    out: 'l12_b3_balaclava_harbour_fenton.jpg',
    candidates: ['File:Balaklava_Harbour_1855_Fenton.jpg', 'File:Harbour_of_Balaklava_Fenton_1855.jpg'],
    searchFallback: 'Balaclava harbour Roger Fenton 1855',
  },
  {
    out: 'l12_src_a_balaclava_valley_simpson.jpg',
    candidates: ['File:Balaklava_plain_Crimea_1855.jpg', 'File:Valley_of_Balaclava_1855.jpg'],
    searchFallback: 'Balaclava battlefield 1855 Crimea Fenton',
  },
  {
    out: 'l12_src_c_lord_cardigan.jpg',
    candidates: ['File:James_Brudenell,_7th_Earl_of_Cardigan.jpg', 'File:Earl_of_Cardigan_Fenton.jpg'],
    searchFallback: 'Earl of Cardigan Roger Fenton 1855',
  },

  // L13: Modern Weapons, Logistics, High-Tech & 21st-C Guerrilla Warfare
  {
    out: 'l13_banner_mark_iv_tank.jpg',
    candidates: ['File:British_Mark_IV_Tadpole_tank.jpg', 'File:Tank_crossing_trench_1917_IWM_Q_6278.jpg'],
    searchFallback: 'British Mark IV tank trench 1917 IWM',
  },
  {
    out: 'l13_cameo_chain_home_radar.jpg',
    candidates: ['File:Chain_Home_radar_Poling_CH.jpg', 'File:Chain_Home_station_towers.jpg'],
    searchFallback: 'Chain Home radar towers Britain 1940 IWM',
  },
  {
    out: 'l13_b1_vickers_gas_masks_1916.jpg',
    candidates: ['File:Vickers_machine_gun_crew_wearing_gas_masks_1916.jpg', 'File:British_Vickers_machine_gun_crew_Western_Front.jpg'],
    searchFallback: 'Vickers machine gun crew gas masks Somme 1916 IWM',
  },
  {
    out: 'l13_b3_bomb_disposal_london.jpg',
    candidates: ['File:Royal_Engineers_bomb_disposal_London_1940.jpg', 'File:Bomb_disposal_Unexploded_bomb_London_WW2.jpg'],
    searchFallback: 'Royal Engineers unexploded bomb London 1940 IWM',
  },
  {
    out: 'l13_b4_reaper_drone_uav.jpg',
    candidates: ['File:MQ-9_Reaper_RAF_Waddington.jpg', 'File:MQ-9_Reaper_in_flight.jpg'],
    searchFallback: 'MQ-9 Reaper unmanned aerial vehicle USAF',
  },
  {
    out: 'l13_src_a_nuclear_test.jpg',
    candidates: ['File:Operation_Crossroads_Baker_edit.jpg', 'File:Trinity_shot_color.jpg'],
    searchFallback: 'Operation Crossroads Baker nuclear test 1946',
  },
  {
    out: 'l13_src_d_ww2_motor_logistics.jpg',
    candidates: ['File:Normandy_invasion_trucks_1944.jpg', 'File:British_RASC_supply_convoy_WW2.jpg'],
    searchFallback: 'British army supply trucks convoy WW2 IWM',
  },

  // L14: Conscription, Women, Conscientious Objectors & Nuclear Fear
  {
    out: 'l14_banner_conscription_1916.jpg',
    candidates: ['File:World_War_I_British_recruits_1914.jpg', 'File:British_Army_recruits_1916.jpg'],
    searchFallback: 'British Army recruits WWI Whitehall queue 1914 1916',
  },
  {
    out: 'l14_cameo_women_ats_gun.jpg',
    candidates: ['File:ATS_women_anti-aircraft_spotter_1941.jpg', 'File:Women_of_Britain_Say_-_Go!.jpg'],
    searchFallback: 'Auxiliary Territorial Service anti-aircraft predictor WWII IWM',
  },
  {
    out: 'l14_b1_kitchener_poster.jpg',
    candidates: ['File:Lord_Kitchener_Wants_You_1914.jpg', 'File:Alfred_Leete_-_Britons_Wants_You.jpg'],
    searchFallback: 'Britons Wants You Kitchener 1914 poster',
  },
  {
    out: 'l14_b3_munitions_women_woolwich.jpg',
    candidates: ['File:Female_munitions_workers_WWI_Woolwich.jpg', 'File:Woolwich_Arsenal_shells_women_WWI.jpg'],
    searchFallback: 'women munitions factory shells WWI IWM',
  },
  {
    out: 'l14_b4_cnd_nuclear_fear.jpg',
    candidates: ['File:Aldermaston_march_1958.jpg', 'File:CND_rally_Trafalgar_Square_1958.jpg'],
    searchFallback: 'Aldermaston nuclear disarmament march 1950s',
  },
  {
    out: 'l14_src_a_conscientious_objector.jpg',
    candidates: ['File:Non-Combatant_Corps_WWI.jpg', 'File:Dartmoor_conscientious_objectors_1917.jpg'],
    searchFallback: 'conscientious objectors Dartmoor Princetown WWI',
  },
  {
    out: 'l14_src_c_censorship_home_front.jpg',
    candidates: ['File:Careless_Talk_Costs_Lives_Fougasse.jpg', 'File:Ministry_of_Information_censorship.jpg'],
    searchFallback: 'Fougasse Careless Talk Costs Lives poster WWII',
  },

  // L15: Western Front & Battle of the Somme (1916)
  {
    out: 'l15_banner_somme_sunken_lane.jpg',
    candidates: ['File:Lancashire_Fusiliers_Beaumont_Hamel_1_July_1916.jpg', 'File:The_Battle_of_the_Somme_July_-_November_1916_Q744.jpg'],
    searchFallback: 'Lancashire Fusiliers Beaumont Hamel 1 July 1916 Q744',
  },
  {
    out: 'l15_cameo_douglas_haig.jpg',
    candidates: ['File:Douglas_Haig,_1st_Earl_Haig.jpg', 'File:Sir_Douglas_Haig_1916.jpg'],
    searchFallback: 'Field Marshal Douglas Haig portrait WWI IWM',
  },
  {
    out: 'l15_b1_hawthorn_ridge_mine.jpg',
    candidates: ['File:Hawthorn_Ridge_mine_explosion_1_July_1916.jpg'],
    searchFallback: 'Hawthorn Ridge mine explosion 1 July 1916 IWM',
  },
  {
    out: 'l15_b3_somme_artillery.jpg',
    candidates: ['File:British_9.2_inch_howitzers_Somme_1916.jpg', 'File:18_pounder_Somme_1916.jpg'],
    searchFallback: 'British howitzer artillery Battle of the Somme 1916 IWM',
  },
  {
    out: 'l15_src_a_somme_trench_mud.jpg',
    candidates: ['File:Stretcher_bearers_Passchendaele_1917.jpg', 'File:Somme_trench_1916.jpg'],
    searchFallback: 'British troops mud trench Somme 1916 IWM',
  },
  {
    out: 'l15_src_d_flers_tank_1916.jpg',
    candidates: ['File:Mark_I_male_tank_Somme_1916.jpg'],
    searchFallback: 'Mark I tank Flers-Courcelette 1916 IWM',
  },

  // L16: Iraq War (2003)
  {
    out: 'l16_banner_iraq_war_2003.jpg',
    candidates: ['File:British_Challenger_2_Iraq_2003.jpg', 'File:Warrior_IFV_Basra_2003.jpg'],
    searchFallback: 'Challenger 2 British tank Basra Iraq 2003',
  },
  {
    out: 'l16_cameo_f117_stealth.jpg',
    candidates: ['File:F-117_Nighthawk_Front.jpg', 'File:USS_Abraham_Lincoln_Tomahawk_2003.jpg'],
    searchFallback: 'F-117 Nighthawk stealth USAF',
  },
  {
    out: 'l16_b1_baghdad_2003_strikes.jpg',
    candidates: ['File:Baghdad_airstrikes_2003.jpg', 'File:Shock_and_Awe_Baghdad_2003.jpg'],
    searchFallback: 'Baghdad Iraq 2003 air strikes',
  },
  {
    out: 'l16_b3_iraq_urban_patrol.jpg',
    candidates: ['File:British_patrol_Basra_2003.jpg', 'File:US_Marines_Baghdad_2003.jpg'],
    searchFallback: 'Coalition soldiers Baghdad urban street patrol 2003',
  },
  {
    out: 'l16_src_a_london_antiwar_2003.jpg',
    candidates: ['File:Anti-war_demonstration_London_2003.jpg', 'File:Iraq_war_protest_London_2003.jpg'],
    searchFallback: 'London protest Iraq War 15 February 2003',
  },
  {
    out: 'l16_src_c_eod_bomb_robot.jpg',
    candidates: ['File:EOD_robot_Iraq.jpg', 'File:Talon_EOD_robot_US.jpg'],
    searchFallback: 'EOD bomb disposal robot Iraq',
  },

  // L17: Target London & 1939 Preparations
  {
    out: 'l17_banner_london_evacuation_1939.jpg',
    candidates: ['File:Evacuation_of_children_1939_IWM_HU_36219.jpg', 'File:Evacuees_1939_London.jpg'],
    searchFallback: 'British child evacuees gas mask labels 1939 IWM',
  },
  {
    out: 'l17_cameo_anderson_shelter.jpg',
    candidates: ['File:Anderson_shelter_garden_London.jpg', 'File:Assembly_of_Anderson_shelter_1939.jpg'],
    searchFallback: 'Anderson shelter garden 1939 1940 IWM',
  },
  {
    out: 'l17_b1_thames_docks_aerial.jpg',
    candidates: ['File:Isle_of_Dogs_Thames_1940_aerial.jpg', 'File:London_Surrey_Commercial_Docks_1940.jpg'],
    searchFallback: 'London Docklands East End aerial River Thames 1940',
  },
  {
    out: 'l17_b3_barrage_balloons_london.jpg',
    candidates: ['File:Barrage_balloons_over_London_1940.jpg', 'File:Tower_Bridge_barrage_balloon.jpg'],
    searchFallback: 'barrage balloons London 1940 IWM',
  },
  {
    out: 'l17_src_a_gas_masks_1939.jpg',
    candidates: ['File:Civilian_gas_masks_London_1939.jpg', 'File:Schoolchildren_gas_masks_1939.jpg'],
    searchFallback: 'children fitting gas masks London 1939 IWM',
  },
  {
    out: 'l17_src_d_evacuation_poster_1939.jpg',
    candidates: ['File:Leave_this_to_us_Sonny_poster_1940.jpg', 'File:Evacuation_poster_WWII_Britain.jpg'],
    searchFallback: 'Dont do it Mother evacuation poster WWII Britain',
  },

  // L18: Nature of Attacks: Black Saturday, Incendiaries & Deptford V2
  {
    out: 'l18_banner_black_saturday_docks.jpg',
    candidates: ['File:Bundesarchiv_Bild_101I-341-0462-15,_Heinkel_He_111_über_London.jpg', 'File:Heinkel_He_111_over_London_7_September_1940.jpg'],
    searchFallback: 'Heinkel He 111 Surrey Commercial Docks 7 September 1940',
  },
  {
    out: 'l18_cameo_incendiary_fire_blitz.jpg',
    candidates: ['File:London_Blitz_firemen_1940.jpg', 'File:AFS_firefighters_London_Blitz.jpg'],
    searchFallback: 'Auxiliary Fire Service London Blitz fire hoses 1940 IWM',
  },
  {
    out: 'l18_b1_east_end_docks_ruins.jpg',
    candidates: ['File:East_End_London_Blitz_damage_1940.jpg', 'File:London_docks_bomb_damage_1940.jpg'],
    searchFallback: 'East End London Blitz bomb damage 1940 IWM',
  },
  {
    out: 'l18_b3_v1_flying_bomb.jpg',
    candidates: ['File:V-1_flying_bomb_London_1944.jpg', 'File:V1_over_Central_London_1944.jpg'],
    searchFallback: 'V-1 flying bomb over London 1944 IWM',
  },
  {
    out: 'l18_src_a_v2_rocket_damage.jpg',
    candidates: ['File:V-2_rocket_damage_London_1944.jpg', 'File:Deptford_V2_damage_1944.jpg'],
    searchFallback: 'V2 rocket bomb damage London 1944 1945 IWM',
  },
  {
    out: 'l18_src_d_arp_wardens_night.jpg',
    candidates: ['File:ARP_warden_London_Blitz.jpg', 'File:London_Blitz_rescue_1940.jpg'],
    searchFallback: 'ARP warden steel helmet London Blitz IWM',
  },

  // L19: Blitz Shelters & Disasters (Underground, 'Mickey's Shelter', South Hallsville, Bethnal Green)
  {
    out: 'l19_banner_tube_shelter_1940.jpg',
    candidates: ['File:Aldwych_tube_station_shelter_1940.jpg', 'File:Elephant_and_Castle_tube_shelter_1940.jpg'],
    searchFallback: 'London Underground station platform shelter 1940 IWM',
  },
  {
    out: 'l19_cameo_henry_moore_shelter.jpg',
    candidates: ['File:Tube_Shelter_Perspective_Henry_Moore_1941.jpg', 'File:Tilbury_shelter_Stepney_1940.jpg'],
    searchFallback: 'London Tube shelterers sleeping bunks 1940 IWM',
  },
  {
    out: 'l19_b1_stepney_basement_shelter.jpg',
    candidates: ['File:East_End_air_raid_shelter_Stepney.jpg', 'File:Bunk_beds_London_shelter_1940.jpg'],
    searchFallback: 'East End deep shelter bunks Stepney London 1940 IWM',
  },
  {
    out: 'l19_b3_school_blitz_ruins.jpg',
    candidates: ['File:London_school_bombed_Blitz_1940.jpg', 'File:Rescue_workers_East_London_1940.jpg'],
    searchFallback: 'Civil Defence heavy rescue squad East London 1940 IWM',
  },
  {
    out: 'l19_src_a_bethnal_green_station.jpg',
    candidates: ['File:Bethnal_Green_tube_station_memorial.jpg', 'File:Bethnal_Green_Underground_station.jpg'],
    searchFallback: 'Bethnal Green Underground station stairs entrance London',
  },
  {
    out: 'l19_src_d_wvs_tea_shelter.jpg',
    candidates: ['File:WVS_mobile_canteen_London_Blitz.jpg', 'File:Tube_shelter_refreshments_1940.jpg'],
    searchFallback: 'WVS tea canteen shelter London Blitz IWM',
  },

  // L20: Civilian Disruption, Leisure & Morale
  {
    out: 'l20_banner_balham_bus_crater.jpg',
    candidates: ['File:Balham_bus_in_bomb_crater_1940.jpg', 'File:Double_decker_bus_bomb_crater_London_1940.jpg'],
    searchFallback: 'Balham High Road bus bomb crater October 1940 IWM',
  },
  {
    out: 'l20_cameo_windmill_theatre_dance.jpg',
    candidates: ['File:National_Gallery_concert_Myra_Hess_1940.jpg', 'File:Wartime_London_theatre_1940.jpg'],
    searchFallback: 'Myra Hess National Gallery wartime concert 1940 IWM',
  },
  {
    out: 'l20_b1_commuters_blitz_rubble.jpg',
    candidates: ['File:London_commuters_walk_to_work_Blitz_1940.jpg', 'File:Tram_wreckage_London_Blitz.jpg'],
    searchFallback: 'London workers walking bomb damage street 1940 IWM',
  },
  {
    out: 'l20_b3_dancehall_blitz_london.jpg',
    candidates: ['File:Wartime_dance_hall_London_1940.jpg', 'File:Empire_Leicester_Square_1940.jpg'],
    searchFallback: 'London wartime dancehall entertainment 1940 IWM',
  },
  {
    out: 'l20_src_a_holland_house_library.jpg',
    candidates: ['File:Holland_House_Library_1940.jpg', 'File:Men_reading_books_Holland_House_Blitz.jpg'],
    searchFallback: 'Holland House Library London 1940 readers IWM',
  },
  {
    out: 'l20_src_d_shop_business_as_usual.jpg',
    candidates: ['File:Business_as_usual_London_shop_1940.jpg', 'File:Bombed_London_shop_sign_1940.jpg'],
    searchFallback: 'London shop window bombed Business as Usual 1940 IWM',
  },

  // L21: London's Response: Royal Family, Cabinet War Rooms & 'Dig for Victory'
  {
    out: 'l21_banner_royal_family_east_end.jpg',
    candidates: ['File:King_George_VI_and_Queen_Elizabeth_visiting_East_End_1940.jpg', 'File:King_George_VI_Buckingham_Palace_bomb_1940.jpg'],
    searchFallback: 'King George VI Queen Elizabeth bombed East End 1940 IWM',
  },
  {
    out: 'l21_cameo_cabinet_war_rooms.jpg',
    candidates: ['File:Cabinet_War_Rooms_Map_Room.jpg', 'File:Churchill_War_Rooms_Map_Room.jpg'],
    searchFallback: 'Cabinet War Rooms Map Room London',
  },
  {
    out: 'l21_b1_churchill_v_sign.jpg',
    candidates: ['File:Winston_Churchill_1943.jpg', 'File:Churchill_V_sign_1943.jpg'],
    searchFallback: 'Winston Churchill V sign 1941 1943 Whitehall IWM',
  },
  {
    out: 'l21_b3_tower_moat_allotments.jpg',
    candidates: ['File:Tower_of_London_moat_Dig_for_Victory_1940.jpg', 'File:Dig_for_Victory_allotment_London_1942.jpg'],
    searchFallback: 'Tower of London moat vegetable allotments Dig for Victory 1940 IWM',
  },
  {
    out: 'l21_src_a_dig_for_victory_poster.jpg',
    candidates: ['File:Dig_for_Victory_poster_WWII.jpg', 'File:INF_3-98_Dig_for_Victory.jpg'],
    searchFallback: 'Dig for Victory spade poster WWII IWM',
  },
  {
    out: 'l21_src_d_victoria_park_london.jpg',
    candidates: ['File:Victoria_Park_London_allotments_WW2.jpg', 'File:Hyde_Park_allotments_WWII.jpg'],
    searchFallback: 'London park vegetable allotments WWII Women Land Army IWM',
  },

  // L22: Blitz Purpose, Propaganda, Censorship & Source Enquiries
  {
    out: 'l22_banner_staged_milkman_1940.jpg',
    candidates: ['File:Milkman_in_London_Blitz_1940.jpg', 'File:Fred_Morley_milkman_London_1940.jpg'],
    searchFallback: 'London milkman rubble 9 October 1940',
  },
  {
    out: 'l22_cameo_moi_blitz_poster.jpg',
    candidates: ['File:Keep_Calm_and_Carry_On_Poster.svg', 'File:Freedom_Is_In_Peril_WW2_poster.jpg'],
    searchFallback: 'Ministry of Information wartime poster Britain WWII',
  },
  {
    out: 'l22_b1_bbc_newsreel_camera.jpg',
    candidates: ['File:British_Movietone_cameraman_WW2.jpg', 'File:BBC_wartime_broadcast_London.jpg'],
    searchFallback: 'Ministry of Information cameraman film London WWII IWM',
  },
  {
    out: 'l22_b3_lcc_bomb_damage_map.jpg',
    candidates: ['File:London_County_Council_bomb_damage_map_1945.jpg', 'File:London_Blitz_bomb_census_map.jpg'],
    searchFallback: 'London bomb damage map LCC 1940 1945',
  },
  {
    out: 'l22_src_a_censorship_newspaper_london.jpg',
    candidates: ['File:London_Evening_News_Blitz_1940.jpg', 'File:Daily_Mirror_WW2_newspaper.jpg'],
    searchFallback: 'British wartime newspaper 1940 London Blitz front page',
  },
  {
    out: 'l22_src_d_mass_observation_archive.jpg',
    candidates: ['File:Londoners_reading_newspaper_1940_Blitz.jpg', 'File:Ministry_of_Information_London_1941.jpg'],
    searchFallback: 'Londoners wartime newspaper shelter 1940 IWM',
  },

  // Key Individual Portraits (distinct audited assets)
  {
    out: 'ki_edward_i.jpg',
    candidates: ['File:Edward_I_of_England.jpg', 'File:Edward_I_chronicle.jpg'],
    searchFallback: 'Edward I King of England manuscript',
  },
  {
    out: 'ki_william_wallace.jpg',
    candidates: ['File:William_Wallace_statue_Stirling.jpg', 'File:William_Wallace_portrait.jpg'],
    searchFallback: 'William Wallace Scotland monument',
  },
  {
    out: 'ki_henry_v.jpg',
    candidates: ['File:King_Henry_V_from_NPG.jpg'],
    searchFallback: 'Henry V England portrait NPG',
  },
  {
    out: 'ki_oliver_cromwell.jpg',
    candidates: ['File:Oliver_Cromwell_by_Samuel_Cooper.jpg'],
    searchFallback: 'Oliver Cromwell portrait Cooper',
  },
  {
    out: 'ki_duke_of_wellington.jpg',
    candidates: ['File:Arthur_Wellesley,_1st_Duke_of_Wellington_by_Sir_Thomas_Lawrence.jpg'],
    searchFallback: 'Duke of Wellington Goya Lawrence portrait',
  },
  {
    out: 'ki_lord_raglan.jpg',
    candidates: ['File:Lord_Raglan_by_Roger_Fenton.jpg'],
    searchFallback: 'FitzRoy Somerset Lord Raglan Fenton',
  },
  {
    out: 'ki_edward_cardwell.jpg',
    candidates: ['File:Edward_Cardwell,_1st_Viscount_Cardwell.jpg'],
    searchFallback: 'Edward Cardwell portrait Vanity Fair',
  },
  {
    out: 'ki_roger_fenton.jpg',
    candidates: ['File:Roger_Fenton_in_zouave_costume_1855.jpg', 'File:Roger_Fenton_portrait.jpg'],
    searchFallback: 'Roger Fenton photographer Crimea 1855',
  },
  {
    out: 'ki_wh_russell.jpg',
    candidates: ['File:William_Howard_Russell_Fenton_1855.jpg'],
    searchFallback: 'William Howard Russell Times reporter 1855',
  },
  {
    out: 'ki_douglas_haig.jpg',
    candidates: ['File:Douglas_Haig,_1st_Earl_Haig.jpg'],
    searchFallback: 'Douglas Haig Field Marshal 1918',
  },
  {
    out: 'ki_winston_churchill.jpg',
    candidates: ['File:Sir_Winston_Churchill_-_19086236948.jpg', 'File:Winston_Churchill_1941_portrait.jpg'],
    searchFallback: 'Winston Churchill Yousuf Karsh 1941 portrait',
  },
  {
    out: 'ki_king_george_vi.jpg',
    candidates: ['File:King_George_VI_1940s.jpg', 'File:George_VI_of_the_United_Kingdom.jpg'],
    searchFallback: 'King George VI WWII uniform portrait',
  },
  {
    out: 'ki_ellen_wilkinson.jpg',
    candidates: ['File:Ellen_Wilkinson_MP.jpg', 'File:Ellen_Wilkinson_1930s.jpg'],
    searchFallback: 'Ellen Wilkinson Labour MP',
  },
  {
    out: 'ki_lily_butler_civilian.jpg',
    candidates: ['File:London_Blitz_woman_ARP_warden.jpg', 'File:British_woman_civil_defence_1940.jpg'],
    searchFallback: 'British woman ARP warden London Blitz WWII',
  },
];

async function queryFileInfo(title) {
  const apiUrl =
    'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata|mime|size&iiurlwidth=1200&titles=' +
    encodeURIComponent(title);
  const res = await fetchJson(apiUrl);
  const pages = res.query && res.query.pages ? Object.values(res.query.pages) : [];
  for (const p of pages) {
    if (p.missing || !p.imageinfo || !p.imageinfo[0]) continue;
    const ii = p.imageinfo[0];
    const meta = ii.extmetadata || {};
    const licShort = (meta.LicenseShortName && meta.LicenseShortName.value) || '';
    const licUrl = (meta.LicenseUrl && meta.LicenseUrl.value) || '';
    const isOk =
      /(public domain|cc0|cc-by|cc by|pd-|no restrictions|ogl|crown)/i.test(licShort + ' ' + licUrl) &&
      !/(nc|nd|non-commercial|noderivs|fair use|copyrighted)/i.test(licShort + ' ' + licUrl);
    if (!isOk) continue;
    if (!/^image\/(jpeg|png|tiff|webp|svg)/i.test(ii.mime || '')) continue;
    return {
      title: p.title,
      url: ii.thumburl || ii.url,
      pageUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, '_'))}`,
      license: licShort || 'Public Domain',
      artist: ((meta.Artist && meta.Artist.value) || 'Archival record').replace(/<[^>]+>/g, '').trim().slice(0, 120),
      date: ((meta.DateTimeOriginal && meta.DateTimeOriginal.value) || '').replace(/<[^>]+>/g, '').trim().slice(0, 60),
      desc: ((meta.ImageDescription && meta.ImageDescription.value) || '').replace(/<[^>]+>/g, '').trim().slice(0, 240),
    };
  }
  return null;
}

async function searchCommons(query) {
  const apiUrl =
    'https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=10&srsearch=' +
    encodeURIComponent(query);
  const res = await fetchJson(apiUrl);
  const hits = (res.query && res.query.search) || [];
  for (const h of hits) {
    const info = await queryFileInfo(h.title);
    if (info) return info;
  }
  return null;
}

async function main() {
  const manifestPath = path.join(ROOT, 'scripts', 'warfare_british_society_commons_manifest.json');
  const results = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};
  let okCount = 0;
  let failCount = 0;

  for (const t of TARGETS) {
    const outPath = path.join(OUT_DIR, t.out);
    if (fs.existsSync(outPath) && results[t.out]) {
      okCount++;
      continue;
    }
    let info = null;
    for (const c of t.candidates) {
      try {
        info = await queryFileInfo(c);
        if (info) break;
      } catch (_) {}
    }
    if (!info && t.searchFallback) {
      try {
        info = await searchCommons(t.searchFallback);
      } catch (_) {}
    }
    if (!info) {
      console.error(`❌ Missing Wikimedia file for ${t.out}`);
      failCount++;
      continue;
    }
    try {
      const buf = await downloadBuffer(info.url);
      await sharp(buf)
        .rotate()
        .resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true })
        .toColorspace('srgb')
        .jpeg({ quality: 84, mozjpeg: true })
        .toFile(outPath);
      const meta = await sharp(outPath).metadata();
      results[t.out] = {
        ...info,
        width: meta.width,
        height: meta.height,
        size: fs.statSync(outPath).size,
      };
      okCount++;
      console.log(`✅ ${t.out} (${meta.width}x${meta.height}, ${info.license}) <- ${info.title}`);
    } catch (e) {
      console.error(`❌ Error ${t.out}: ${e.message}`);
      failCount++;
    }
  }

  fs.writeFileSync(manifestPath, JSON.stringify(results, null, 2) + '\n', 'utf8');
  console.log(`\n📊 Commons Fetch Complete: ${okCount} ready, ${failCount} missing.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
