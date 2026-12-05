/**
 * scripts/fetch_aqa_america_opportunity_commons.cjs
 *
 * Fetches 100% commercially cleared (Public Domain, CC0, CC BY, CC BY-SA;
 * zero Fair Use / NC / ND) archival photographs, political cartoons, and primary
 * artifacts from Wikimedia Commons / Library of Congress / NARA / FSA-OWI for
 * `aqa_america_opportunity` (AQA 8145/1A/D: America, 1920–1973), normalizes
 * via Sharp to sRGB JPEG, and records Commons API metadata in
 * `scripts/aqa_america_opportunity_commons_manifest.json`.
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'aqa_america_opportunity');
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
  // Unit Cover (wide iconic US Depression/New Deal or Civil Rights LOC/NARA landscape)
  {
    out: 'unit_cover_america_opportunity.jpg',
    candidates: [
      'File:1963_march_on_washington.jpg',
      'File:March_on_Washington_edit.jpg',
      'File:IHaveADream_crowd.jpg',
    ],
    searchFallback: 'March on Washington 1963 Lincoln Memorial crowd',
  },

  // L1: 1920s Economic Boom & Inequality
  {
    out: 'l01_banner_ford_assembly_line.jpg',
    candidates: [
      'File:Ford_assembly_line_-_1913.jpg',
      'File:A-line1913.jpg',
      'File:Ford_Model_T_assembly_line.jpg',
    ],
    searchFallback: 'Ford Model T assembly line Highland Park',
  },
  {
    out: 'l01_cameo_model_t_advert.jpg',
    candidates: [
      'File:1925_Ford_Model_T_advertisement.jpg',
      'File:Ford_Model_T_1924_ad.jpg',
      'File:Model_T_Ford_advertisement_1921.jpg',
    ],
    searchFallback: 'Ford Model T advertisement 1920s',
  },
  {
    out: 'l01_b1_ford_factory_cars.jpg',
    candidates: [
      'File:Ford_Rouge_Plant_1920s.jpg',
      'File:Highland_Park_Ford_Plant.jpg',
      'File:Ford_motor_company_assembly.jpg',
    ],
    searchFallback: 'Ford Motor Company plant Detroit 1920s',
  },
  {
    out: 'l01_b3_wall_street_1920s.jpg',
    candidates: [
      'File:New_York_Stock_Exchange_1920s.jpg',
      'File:Wall_Street_New_York_1920.jpg',
      'File:NYSE_floor_1920s.jpg',
    ],
    searchFallback: 'Wall Street New York 1920 LOC',
  },
  {
    out: 'l01_src_a_appliance_advert.jpg',
    candidates: [
      'File:Hoover_vacuum_ad_1920s.jpg',
      'File:Ladies_Home_Journal_1920s_ad.jpg',
      'File:Sears_catalog_1920s.jpg',
    ],
    searchFallback: 'electric refrigerator OR vacuum advertisement 1920s',
  },
  {
    out: 'l01_src_c_coal_miners_1920s.jpg',
    candidates: [
      'File:Coal_miners_West_Virginia_1920s.jpg',
      'File:Breaker_boys_coal_mine.jpg',
      'File:Child_coal_miners_Lewis_Hine.jpg',
    ],
    searchFallback: 'coal miners Lewis Hine West Virginia OR Pennsylvania',
  },
  {
    out: 'l01_src_d_textile_mill_workers.jpg',
    candidates: [
      'File:Textile_mill_workers_Lewis_Hine.jpg',
      'File:Lancaster_cotton_mill_1910s.jpg',
      'File:Southern_cotton_mill_workers.jpg',
    ],
    searchFallback: 'cotton mill workers Lewis Hine',
  },
  {
    out: 'l01_ex_midwest_farm_1920s.jpg',
    candidates: [
      'File:Farmer_plowing_1920s.jpg',
      'File:Wheat_harvest_Kansas_1920s.jpg',
      'File:Tractor_farming_1920s_USDA.jpg',
    ],
    searchFallback: 'tractor farm wheat harvest 1920s USDA',
  },

  // L2: Roaring Twenties Culture & Women
  {
    out: 'l02_banner_jazz_band_1920s.jpg',
    candidates: [
      'File:King_Oliver_Creole_Jazz_Band_1923.jpg',
      'File:King_Olivers_Creole_Jazz_Band.jpg',
      'File:Duke_Ellington_Washingtonians_1920s.jpg',
    ],
    searchFallback: 'King Oliver Creole Jazz Band 1923',
  },
  {
    out: 'l02_cameo_radio_listeners_1920s.jpg',
    candidates: [
      'File:1920s_radio_listeners.jpg',
      'File:Woman_listening_to_radio_1920s.jpg',
      'File:Family_listening_to_radio_1922.jpg',
    ],
    searchFallback: 'listening to radio 1922 OR 1924 LOC',
  },
  {
    out: 'l02_b1_jazz_singer_cinema_1927.jpg',
    candidates: [
      'File:The_Jazz_Singer_1927_poster.jpg',
      'File:Jazz_Singer_lobby_card.jpg',
      'File:Times_Square_theaters_1920s.jpg',
    ],
    searchFallback: 'The Jazz Singer 1927 poster',
  },
  {
    out: 'l02_b2_babe_ruth_baseball.jpg',
    candidates: [
      'File:Babe_Ruth_Yankee_Stadium_1923.jpg',
      'File:Babe_Ruth_1920.jpg',
      'File:Yankee_Stadium_1923.jpg',
    ],
    searchFallback: 'Babe Ruth baseball 1920s LOC',
  },
  {
    out: 'l02_b4_flappers_1920s.jpg',
    candidates: [
      'File:Flappers_1920s.jpg',
      'File:Charleston_dance_1920s.jpg',
      'File:Clara_Bow_1927.jpg',
    ],
    searchFallback: 'flapper 1920s LOC',
  },
  {
    out: 'l02_src_b_silent_movie_theatre.jpg',
    candidates: [
      'File:Roxy_Theatre_New_York_1927.jpg',
      'File:Movie_theater_1920s.jpg',
      'File:Charlie_Chaplin_The_Kid.jpg',
    ],
    searchFallback: 'movie theater marquee 1920s LOC',
  },
  {
    out: 'l02_src_c_women_typists_1920s.jpg',
    candidates: [
      'File:Women_typists_office_1920s.jpg',
      'File:Telephone_operators_1920s.jpg',
      'File:Secretaries_typing_office_1920s.jpg',
    ],
    searchFallback: 'women typists OR telephone switchboard 1920s LOC',
  },
  {
    out: 'l02_src_e_rural_farm_woman.jpg',
    candidates: [
      'File:Farm_woman_kitchen_1920s.jpg',
      'File:Appalachian_farm_family.jpg',
      'File:Rural_homemaker_1920s_USDA.jpg',
    ],
    searchFallback: 'rural farm woman kitchen USDA 1920s OR 1930s',
  },

  // L3: Prohibition & Organised Crime
  {
    out: 'l03_banner_pouring_liquor_prohibition.jpg',
    candidates: [
      'File:Prohibition_disposal(9).jpg',
      'File:Orange_County_sheriff_deputies_destroying_moonshine.jpg',
      'File:Pouring_liquor_prohibition.jpg',
    ],
    searchFallback: 'prohibition pouring liquor sewer OR barrels',
  },
  {
    out: 'l03_cameo_moonshine_still_seized.jpg',
    candidates: [
      'File:Moonshine_still_prohibition.jpg',
      'File:Confiscated_still_1920s.jpg',
      'File:Revenue_agents_moonshine_still.jpg',
    ],
    searchFallback: 'prohibition still seized agents LOC',
  },
  {
    out: 'l03_b1_dry_agents_barrels.jpg',
    candidates: [
      'File:Federal_agents_smashing_barrels.jpg',
      'File:Prohibition_agents_destroying_barrels_of_alcohol.jpg',
      'File:Izzy_and_Moe_prohibition.jpg',
    ],
    searchFallback: 'prohibition agents smashing barrels',
  },
  {
    out: 'l03_b2_speakeasy_or_rumrunner.jpg',
    candidates: [
      'File:Prohibition_rum_runner_car.jpg',
      'File:Coast_Guard_rum_runner.jpg',
      'File:Speakeasy_1920s.jpg',
    ],
    searchFallback: 'rum runner bootlegger car OR boat 1920s',
  },
  {
    out: 'l03_b4_st_valentines_day_1929.jpg',
    candidates: [
      'File:St._Valentine%27s_Day_Massacre_1929.jpg',
      'File:Al_Capone_in_1930.jpg',
      'File:Chicago_police_prohibition_1929.jpg',
    ],
    searchFallback: 'Saint Valentine Day Massacre 1929 OR Chicago gangsters',
  },
  {
    out: 'l03_src_a_temperance_cartoon.jpg',
    candidates: [
      'File:Anti-Saloon_League_poster.jpg',
      'File:Lips_that_touch_liquor.jpg',
      'File:Temperance_cartoon_1919.jpg',
    ],
    searchFallback: 'Anti-Saloon League OR prohibition cartoon 1919',
  },
  {
    out: 'l03_src_e_repeal_prohibition_1933.jpg',
    candidates: [
      'File:Repeal_of_Prohibition_1933.jpg',
      'File:Beer_parade_1933.jpg',
      'File:End_of_Prohibition_1933.jpg',
    ],
    searchFallback: 'end of prohibition 1933 beer',
  },

  // L4: Divided Society — Immigration, Red Scare, Sacco & Vanzetti, Jim Crow & KKK
  {
    out: 'l04_banner_ellis_island_immigrants.jpg',
    candidates: [
      'File:Ellis_Island_immigrants_1920s.jpg',
      'File:Immigrants_Ellis_Island.jpg',
      'File:Mulberry_Street_NYC_c1900_LOC.jpg',
    ],
    searchFallback: 'Ellis Island immigrants inspection LOC',
  },
  {
    out: 'l04_cameo_great_migration_family.jpg',
    candidates: [
      'File:Great_Migration_family_Chicago.jpg',
      'File:African_American_family_migrating_north.jpg',
      'File:Harlem_street_1920s.jpg',
    ],
    searchFallback: 'Great Migration Chicago OR Harlem 1920s LOC',
  },
  {
    out: 'l04_b1_red_scare_cartoon_1919.jpg',
    candidates: [
      'File:Put_them_out_and_keep_them_out_cartoon_1919.jpg',
      'File:Come_Unto_Me_Ye_Oppressed_European_Anarchist.jpg',
      'File:Red_Scare_cartoon_1919.jpg',
    ],
    searchFallback: 'European Anarchist 1919 cartoon OR Red Scare 1919',
  },
  {
    out: 'l04_b2_sacco_vanzetti_protest.jpg',
    candidates: [
      'File:Sacco_and_Vanzetti_demonstration_1927.jpg',
      'File:Sacco_Vanzetti_protest_London_1927.jpg',
      'File:Sacco_and_Vanzetti_in_handcuffs.jpg',
    ],
    searchFallback: 'Sacco Vanzetti protest OR crowd 1927',
  },
  {
    out: 'l04_b4_kkk_march_washington_1925.jpg',
    candidates: [
      'File:Ku_Klux_Klan_parade_in_Washington_D.C._1925.jpg',
      'File:KKK_march_Washington_1925.jpg',
      'File:Ku_Klux_Klan_Washington_1926.jpg',
    ],
    searchFallback: 'Ku Klux Klan parade Washington 1925 OR 1926',
  },
  {
    out: 'l04_src_a_immigration_quota_cartoon.jpg',
    candidates: [
      'File:Uncle_Sam_immigration_funnel_cartoon_1921.jpg',
      'File:The_only_way_to_handle_it_1921.jpg',
      'File:Quota_immigration_cartoon_1921.jpg',
    ],
    searchFallback: 'immigration funnel 1921 cartoon',
  },
  {
    out: 'l04_src_d_jim_crow_sign.jpg',
    candidates: [
      'File:Colored_waiting_room_sign_Rome_GA_1943.jpg',
      'File:Rex_Theater_for_Colored_People_1937.jpg',
      'File:Colored_drinking_fountain_1939.jpg',
    ],
    searchFallback: 'Colored waiting room OR Rex Theater FSA LOC',
  },
  {
    out: 'l04_src_e_naacp_harlem_1920s.jpg',
    candidates: [
      'File:Silent_Parade_1917.jpg',
      'File:NAACP_flag_A_man_was_lynched_yesterday.jpg',
      'File:369th_Infantry_Harlem_Hellfighters_1919.jpg',
    ],
    searchFallback: 'Silent Parade 1917 OR NAACP anti-lynching',
  },

  // L5: Wall Street Crash & Great Depression
  {
    out: 'l05_banner_wall_street_crash_1929.jpg',
    candidates: [
      'File:Crowd_outside_nyse.jpg',
      'File:Wall_Street_Crash_1929_crowd.jpg',
      'File:Black_Tuesday_Wall_Street_1929.jpg',
    ],
    searchFallback: 'Crowd outside NYSE Wall Street 1929',
  },
  {
    out: 'l05_cameo_jobless_apple_seller.jpg',
    candidates: [
      'File:Unemployed_men_in_bread_line_1930s.jpg',
      'File:Apple_seller_Great_Depression.jpg',
      'File:Jobless_man_selling_apples_1931.jpg',
    ],
    searchFallback: 'Great Depression unemployed man sign OR apples',
  },
  {
    out: 'l05_b2_bank_run_depression.jpg',
    candidates: [
      'File:American_Union_Bank_run.jpg',
      'File:Bank_run_1930s.jpg',
      'File:Closed_bank_Great_Depression.jpg',
    ],
    searchFallback: 'American Union Bank run 1931',
  },
  {
    out: 'l05_b3_hooverville_1933.jpg',
    candidates: [
      'File:Hooverville_Seattle_1933.jpg',
      'File:Central_Park_Hooverville.jpg',
      'File:Hooverville_shantytown_1930s.jpg',
    ],
    searchFallback: 'Hooverville shantytown 1930s',
  },
  {
    out: 'l05_b4_bonus_army_1932.jpg',
    candidates: [
      'File:Bonus_Army_shacks_burning_1932.jpg',
      'File:Bonus_Expeditionary_Force_1932.jpg',
      'File:Bonus_Army_marchers_1932.jpg',
    ],
    searchFallback: 'Bonus Army 1932 Washington',
  },
  {
    out: 'l05_src_b_breadline_1931.jpg',
    candidates: [
      'File:Breadline_at_McCauley_Water_Street_Mission.jpg',
      'File:Al_Capone_soup_kitchen_1931.jpg',
      'File:Soup_kitchen_Chicago_1931.jpg',
    ],
    searchFallback: 'breadline Great Depression soup kitchen',
  },
  {
    out: 'l05_src_c_dust_bowl_1935.jpg',
    candidates: [
      'File:Dust-storm-Texas-1935.jpg',
      'File:Farmer_and_sons_walking_in_dust_storm.jpg',
      'File:Buried_machinery_South_Dakota_1936.jpg',
    ],
    searchFallback: 'Dust Bowl storm 1935 OR 1936 FSA',
  },
  {
    out: 'l05_ex_fdr_campaign_1932.jpg',
    candidates: [
      'File:Franklin_D._Roosevelt_1932_campaign.jpg',
      'File:FDR_campaigning_1932.jpg',
      'File:Roosevelt_1932_election_poster.jpg',
    ],
    searchFallback: 'Franklin D Roosevelt campaign 1932',
  },

  // L6: FDR & the New Deal
  {
    out: 'l06_banner_fdr_inauguration_1933.jpg',
    candidates: [
      'File:Franklin_D_Roosevelt_first_inauguration_1933.jpg',
      'File:FDR_inauguration_1933.jpg',
      'File:FDR_Inauguration_1933.jpg',
    ],
    searchFallback: 'Roosevelt inauguration 1933',
  },
  {
    out: 'l06_cameo_nra_blue_eagle.jpg',
    candidates: [
      'File:NRA_Blue_Eagle_poster.jpg',
      'File:Blue_Eagle_NRA_1933.jpg',
      'File:National_Recovery_Administration_poster.jpg',
    ],
    searchFallback: 'NRA We Do Our Part Blue Eagle',
  },
  {
    out: 'l06_b1_fdr_fireside_chat.jpg',
    candidates: [
      'File:FDR_in_1933.jpg',
      'File:FDR-March-1933.jpg',
      'File:Franklin_D._Roosevelt_delivering_a_Fireside_Chat.jpg',
    ],
    searchFallback: 'Franklin Roosevelt Fireside Chat radio microphone',
  },
  {
    out: 'l06_b2_ccc_workers.jpg',
    candidates: [
      'File:Civilian_Conservation_Corps_workers.jpg',
      'File:CCC_workers_planting_trees.jpg',
      'File:CCC_camp_1930s.jpg',
    ],
    searchFallback: 'Civilian Conservation Corps workers 1930s',
  },
  {
    out: 'l06_src_a_tva_norris_dam.jpg',
    candidates: [
      'File:Norris_Dam_construction_1935.jpg',
      'File:Norris_Dam_TVA.jpg',
      'File:TVA_dam_construction.jpg',
    ],
    searchFallback: 'Norris Dam TVA construction',
  },
  {
    out: 'l06_src_c_wpa_poster.jpg',
    candidates: [
      'File:Work_Pays_America_WPA_poster.jpg',
      'File:WPA_poster_work_pays_America.jpg',
      'File:WPA_Federal_Art_Project_poster.jpg',
    ],
    searchFallback: 'Work Pays America WPA poster LOC',
  },
  {
    out: 'l06_src_e_social_security_poster.jpg',
    candidates: [
      'File:Social_Security_poster_1935.jpg',
      'File:FDR_signing_Social_Security_Act_1935.jpg',
      'File:Social_Security_Act_signing_1935.jpg',
    ],
    searchFallback: 'Roosevelt signing Social Security Act 1935',
  },

  // L7: Effectiveness & Opposition to the New Deal
  {
    out: 'l07_banner_migrant_mother_1936.jpg',
    candidates: [
      'File:Lange-MigrantMother02.jpg',
      'File:Migrant_Mother_Dorothea_Lange.jpg',
      'File:Destitute_pea_pickers_California_1936.jpg',
    ],
    searchFallback: 'Migrant Mother Dorothea Lange Nipomo 1936',
  },
  {
    out: 'l07_cameo_flint_sit_down_strike.jpg',
    candidates: [
      'File:Flint_Sit-Down_Strike_1937.jpg',
      'File:1937_Flint_sit_down_strike.jpg',
      'File:GM_sit_down_strike_1937.jpg',
    ],
    searchFallback: 'Flint sit down strike 1937',
  },
  {
    out: 'l07_b1_nya_black_youths.jpg',
    candidates: [
      'File:Mary_McLeod_Bethune_and_Eleanor_Roosevelt.jpg',
      'File:NYA_training_African_American.jpg',
      'File:Bethune_Black_Cabinet.jpg',
    ],
    searchFallback: 'National Youth Administration African American FSA LOC',
  },
  {
    out: 'l07_b3_indigenous_new_deal.jpg',
    candidates: [
      'File:John_Collier_with_Blackfeet_chiefs.jpg',
      'File:Navajo_CCC_workers_1930s.jpg',
      'File:Indian_Reorganization_Act_1934.jpg',
    ],
    searchFallback: 'John Collier Blackfeet OR Native American New Deal',
  },
  {
    out: 'l07_b5_supreme_court_1937.jpg',
    candidates: [
      'File:US_Supreme_Court_building_1937.jpg',
      'File:Hughes_Supreme_Court_1937.jpg',
      'File:Supreme_Court_Building_Washington_1935.jpg',
    ],
    searchFallback: 'Supreme Court Hughes 1935 OR 1937 LOC',
  },
  {
    out: 'l07_src_b_sharecroppers_1936.jpg',
    candidates: [
      'File:Sharecropper_family_Alabama_1936.jpg',
      'File:Missouri_sharecroppers_evicted_1939.jpg',
      'File:Tenant_farmers_Arkansas_1936.jpg',
    ],
    searchFallback: 'sharecroppers Arkansas OR Missouri FSA 1936 OR 1939',
  },
  {
    out: 'l07_src_d_huey_long_speaking.jpg',
    candidates: [
      'File:Huey_Long_speaking.jpg',
      'File:Huey_P._Long_1935.jpg',
      'File:Huey_Long_microphone.jpg',
    ],
    searchFallback: 'Huey Long speaking OR radio',
  },

  // L8: 1930s Popular Culture & Impact of WWII
  {
    out: 'l08_banner_rosie_riveter_1942.jpg',
    candidates: [
      'File:We_Can_Do_It!_NARA_535413.jpg',
      'File:Rosie_the_Riveter_Vought.jpg',
      'File:Woman_aircraft_worker_Lockheed_1942.jpg',
    ],
    searchFallback: 'woman aircraft worker riveter Lockheed OR Douglas 1942 OWI',
  },
  {
    out: 'l08_cameo_wpa_theatre_poster.jpg',
    candidates: [
      'File:Federal_Theatre_Project_poster.jpg',
      'File:WPA_Federal_Theatre_Macbeth.jpg',
      'File:Movie_theater_1930s_FSA.jpg',
    ],
    searchFallback: 'Federal Theatre Project poster LOC',
  },
  {
    out: 'l08_b1_1930s_swing_or_cinema.jpg',
    candidates: [
      'File:Benny_Goodman_1930s.jpg',
      'File:Movie_theater_front_1938_FSA.jpg',
      'File:Duke_Ellington_orchestra_1943.jpg',
    ],
    searchFallback: 'movie theater 1938 OR 1939 FSA LOC',
  },
  {
    out: 'l08_b3_willow_run_bombers.jpg',
    candidates: [
      'File:B-24_Liberator_assembly_line_Willow_Run.jpg',
      'File:Consolidated_Aircraft_B-24_assembly.jpg',
      'File:Douglas_Aircraft_assembly_1942.jpg',
    ],
    searchFallback: 'bomber assembly line 1942 OR 1943 OWI LOC',
  },
  {
    out: 'l08_b4_tuskegee_airmen.jpg',
    candidates: [
      'File:Tuskegee_Airmen_Ramitelli_1945.jpg',
      'File:332nd_Fighter_Group_pilots_1945.jpg',
      'File:Tuskegee_airmen_briefing_1945.jpg',
    ],
    searchFallback: 'Tuskegee Airmen 1945 NARA',
  },
  {
    out: 'l08_src_c_lend_lease_cargo.jpg',
    candidates: [
      'File:Lend-Lease_tanks_ship_1942.jpg',
      'File:M3_Lee_tanks_railroad_1942.jpg',
      'File:US_tank_factory_Chrysler_1942.jpg',
    ],
    searchFallback: 'tank factory Detroit 1942 OWI LOC',
  },
  {
    out: 'l08_src_e_black_woman_welder_1943.jpg',
    candidates: [
      'File:African_American_woman_welder_1943.jpg',
      'File:Woman_welder_shipyard_Richmond_1943.jpg',
      'File:Black_woman_war_worker_1943.jpg',
    ],
    searchFallback: 'African American woman shipyard OR aircraft worker 1943 OWI',
  },

  // L9: Post-War Affluence, Suburbs & McCarthyism
  {
    out: 'l09_banner_levittown_1950s.jpg',
    candidates: [
      'File:Levittown_PA.jpg',
      'File:Levittown_New_York_aerial.jpg',
      'File:Suburban_housing_1950s_USA.jpg',
    ],
    searchFallback: 'Levittown aerial houses 1950s',
  },
  {
    out: 'l09_cameo_1950s_television_family.jpg',
    candidates: [
      'File:Family_watching_television_1958.jpg',
      'File:1950s_family_watching_TV.jpg',
      'File:1950s_kitchen_appliances.jpg',
    ],
    searchFallback: 'family watching television 1950s',
  },
  {
    out: 'l09_b1_1950s_supermarket.jpg',
    candidates: [
      'File:1950s_supermarket_USA.jpg',
      'File:Supermarket_aisle_1950s.jpg',
      'File:Shopping_center_1950s_USA.jpg',
    ],
    searchFallback: 'supermarket 1950s USA LOC',
  },
  {
    out: 'l09_b3_1950s_teenagers.jpg',
    candidates: [
      'File:Teenagers_jukebox_1950s.jpg',
      'File:Drive-in_restaurant_1950s.jpg',
      'File:1950s_teenagers_rock_and_roll.jpg',
    ],
    searchFallback: 'teenagers 1950s diner OR jukebox OR high school',
  },
  {
    out: 'l09_b4_mccarthy_hearings_1954.jpg',
    candidates: [
      'File:Army-McCarthy_Hearings_1954.jpg',
      'File:Joseph_McCarthy_and_Roy_Cohn.jpg',
      'File:McCarthy_pointing_map_1954.jpg',
    ],
    searchFallback: 'Army McCarthy hearings 1954',
  },
  {
    out: 'l09_src_b_huac_hearings.jpg',
    candidates: [
      'File:HUAC_hearing_1947.jpg',
      'File:Hollywood_Ten_protest_1947.jpg',
      'File:House_Un-American_Activities_Committee_1948.jpg',
    ],
    searchFallback: 'House Un-American Activities Committee 1947 OR 1948',
  },
  {
    out: 'l09_src_d_rosenberg_rally_1953.jpg',
    candidates: [
      'File:Rosenberg_clemency_picket_1953.jpg',
      'File:Julius_and_Ethel_Rosenberg_1951.jpg',
      'File:Is_This_Tomorrow_comic_1947.jpg',
    ],
    searchFallback: 'Julius Ethel Rosenberg 1951 OR 1953',
  },

  // L10: Civil Rights Movement 1954–1965
  {
    out: 'l10_banner_march_washington_1963.jpg',
    candidates: [
      'File:Civil_Rights_March_on_Washington,_D.C._(Leaders_marching)_1963.jpg',
      'File:March_on_Washington_August_28_1963.jpg',
      'File:Civil_Rights_March_on_Washington_1963.jpg',
    ],
    searchFallback: 'Civil Rights March on Washington August 28 1963 NARA',
  },
  {
    out: 'l10_cameo_rosa_parks_bus_1956.jpg',
    candidates: [
      'File:Rosa_Parks_bus.jpg',
      'File:Rosa_Parks_Montgomery_bus_1956.jpg',
      'File:Rosa_Parks_USIA.jpg',
    ],
    searchFallback: 'Rosa Parks bus 1956',
  },
  {
    out: 'l10_b1_brown_v_board_1954.jpg',
    candidates: [
      'File:Nettie_Hunt_and_daughter_Nikie_1954.jpg',
      'File:Brown_v_Board_Supreme_Court_steps_1954.jpg',
      'File:Segregated_school_1950s.jpg',
    ],
    searchFallback: 'Nettie Hunt Supreme Court steps 1954',
  },
  {
    out: 'l10_b3_sit_in_or_freedom_bus.jpg',
    candidates: [
      'File:Freedom_Riders_bus_burning_Anniston_1961.jpg',
      'File:Greensboro_sit-in_1960.jpg',
      'File:Freedom_Riders_1961.jpg',
    ],
    searchFallback: 'Freedom Riders burned bus Anniston 1961',
  },
  {
    out: 'l10_src_a_little_rock_1957.jpg',
    candidates: [
      'File:101st_Airborne_at_Little_Rock_Central_High.jpg',
      'File:Little_Rock_integration_1957.jpg',
      'File:US_Army_escorts_Little_Rock_students_1957.jpg',
    ],
    searchFallback: '101st Airborne Little Rock 1957',
  },
  {
    out: 'l10_src_c_selma_march_1965.jpg',
    candidates: [
      'File:Selma_to_Montgomery_March_1965.jpg',
      'File:Bloody_Sunday_Selma_1965.jpg',
      'File:Selma_march_Edmund_Pettus_Bridge_1965.jpg',
    ],
    searchFallback: 'Selma to Montgomery march 1965 NARA OR LOC',
  },
  {
    out: 'l10_src_e_civil_rights_act_1964.jpg',
    candidates: [
      'File:Lyndon_Johnson_signing_Civil_Rights_Act,_July_2,_1964.jpg',
      'File:LBJ_signing_Civil_Rights_Act_1964.jpg',
      'File:LBJ_and_MLK_Voting_Rights_Act_1965.jpg',
    ],
    searchFallback: 'Lyndon Johnson signing Civil Rights Act 1964',
  },

  // L11: Malcolm X, Black Power & Urban Unrest 1965–1970
  {
    out: 'l11_banner_mexico_olympics_1968.jpg',
    candidates: [
      'File:1968_Olympics_Black_Power_salute.jpg',
      'File:Tommie_Smith_John_Carlos_1968.jpg',
      'File:Watts_riots_1965.jpg',
    ],
    searchFallback: 'Watts riots 1965 OR Mexico 1968 salute',
  },
  {
    out: 'l11_cameo_malcolm_x_1964.jpg',
    candidates: [
      'File:Malcolm_X_NYWTS_2.jpg',
      'File:Malcolm_X_NYWTS_4.jpg',
      'File:Malcolm_X_1964.jpg',
    ],
    searchFallback: 'Malcolm X NYWTS LOC',
  },
  {
    out: 'l11_b1_malcolm_x_mlk_1964.jpg',
    candidates: [
      'File:Martin_Luther_King_and_Malcolm_X_1964.jpg',
      'File:MLK_and_Malcolm_X_March_1964.jpg',
      'File:Malcolm_X_speaking_1963.jpg',
    ],
    searchFallback: 'Malcolm X Martin Luther King 1964 LOC',
  },
  {
    out: 'l11_b3_watts_unrest_1965.jpg',
    candidates: [
      'File:Watts_riots_1965_building.jpg',
      'File:Watts_riots_August_1965.jpg',
      'File:1967_Detroit_riot.jpg',
    ],
    searchFallback: 'Watts riots 1965 Los Angeles',
  },
  {
    out: 'l11_b4_black_panthers_rally.jpg',
    candidates: [
      'File:Black_Panther_Party_rally_1969.jpg',
      'File:Stokely_Carmichael_1966.jpg',
      'File:Black_Panther_rally_Oakland.jpg',
    ],
    searchFallback: 'Stokely Carmichael 1966 OR Black Panther rally',
  },
  {
    out: 'l11_src_c_detroit_1967.jpg',
    candidates: [
      'File:Detroit_1967_riots_National_Guard.jpg',
      'File:1967_Detroit_riot_National_Guard.jpg',
      'File:Detroit_1967_riot.jpg',
    ],
    searchFallback: 'Detroit 1967 riot NARA',
  },
  {
    out: 'l11_src_d_poor_peoples_campaign_1968.jpg',
    candidates: [
      'File:Resurrection_City_1968.jpg',
      'File:Poor_Peoples_Campaign_1968.jpg',
      'File:Kerner_Commission_1968.jpg',
    ],
    searchFallback: 'Poor People Campaign 1968 Resurrection City LOC',
  },

  // L12: New Frontier, Great Society & Feminism 1960–1973
  {
    out: 'l12_banner_womens_strike_1970.jpg',
    candidates: [
      'File:Womens_Strike_for_Equality_1970.jpg',
      'File:Women%27s_Liberation_march_Washington_1970.jpg',
      'File:Womens_liberation_march_1970.jpg',
    ],
    searchFallback: 'Women Liberation march 1970 NYC OR Washington LOC',
  },
  {
    out: 'l12_cameo_lbj_medicare_1965.jpg',
    candidates: [
      'File:Lyndon_Johnson_signing_Medicare_1965.jpg',
      'File:LBJ_signing_Medicare_with_Truman_1965.jpg',
      'File:LBJ_Head_Start_1965.jpg',
    ],
    searchFallback: 'Lyndon Johnson signing Medicare 1965',
  },
  {
    out: 'l12_b1_lbj_war_on_poverty_1964.jpg',
    candidates: [
      'File:LBJ_visiting_Tom_Fletcher_1964.jpg',
      'File:Lyndon_Johnson_Appalachia_1964.jpg',
      'File:LBJ_War_on_Poverty_Kentucky_1964.jpg',
    ],
    searchFallback: 'Lyndon Johnson Inez Kentucky 1964 poverty',
  },
  {
    out: 'l12_b2_head_start_classroom.jpg',
    candidates: [
      'File:Lady_Bird_Johnson_Head_Start.jpg',
      'File:Head_Start_program_1965.jpg',
      'File:Lyndon_Johnson_signing_Elementary_and_Secondary_Education_Act.jpg',
    ],
    searchFallback: 'Head Start 1965 OR 1966 LBJ Library',
  },
  {
    out: 'l12_b4_era_feminism_march.jpg',
    candidates: [
      'File:Equal_Rights_Amendment_march_1972.jpg',
      'File:ERA_demonstration_1970s.jpg',
      'File:Feminist_march_1970_LOC.jpg',
    ],
    searchFallback: 'Equal Rights Amendment march 1970s LOC',
  },
  {
    out: 'l12_src_a_equal_pay_act_1963.jpg',
    candidates: [
      'File:JFK_signing_Equal_Pay_Act_1963.jpg',
      'File:John_F._Kennedy_signs_Equal_Pay_Act.jpg',
      'File:Equal_Pay_Act_1963_signing.jpg',
    ],
    searchFallback: 'Kennedy Equal Pay Act 1963',
  },
  {
    out: 'l12_src_c_betty_friedan_now.jpg',
    candidates: [
      'File:Betty_Friedan_1970.jpg',
      'File:Betty_Friedan_1960.jpg',
      'File:Betty_Friedan_NYWTS.jpg',
    ],
    searchFallback: 'Betty Friedan 1960 OR 1970 LOC',
  },
  {
    out: 'l12_src_e_supreme_court_1973.jpg',
    candidates: [
      'File:Supreme_Court_of_the_United_States_1970s.jpg',
      'File:US_Supreme_Court_facade_HABS.jpg',
      'File:Supreme_Court_Washington_DC_LOC.jpg',
    ],
    searchFallback: 'United States Supreme Court HABS LOC',
  },

  // 18 Key Individual Portraits (>= 50% diverse/female/immigrant/working-class/Indigenous voices)
  {
    out: 'ki_henry_ford.jpg',
    candidates: ['File:Henry_ford_1919.jpg', 'File:Henry_Ford_1920s.jpg'],
    searchFallback: 'Henry Ford 1919 LOC',
  },
  {
    out: 'ki_bessie_smith.jpg',
    candidates: ['File:Bessie_Smith_(1936)_by_Carl_Van_Vechten.jpg', 'File:Bessie_Smith_1920s.jpg'],
    searchFallback: 'Bessie Smith Carl Van Vechten LOC',
  },
  {
    out: 'ki_al_capone.jpg',
    candidates: ['File:Al_Capone_in_1930.jpg', 'File:Al_Capone_mugshot_1931.jpg'],
    searchFallback: 'Al Capone 1930 OR mugshot',
  },
  {
    out: 'ki_sacco_vanzetti.jpg',
    candidates: ['File:Sacco_and_Vanzetti.jpg', 'File:Sacco_and_Vanzetti_in_handcuffs.jpg'],
    searchFallback: 'Sacco and Vanzetti LOC',
  },
  {
    out: 'ki_herbert_hoover.jpg',
    candidates: ['File:Herbert_Hoover_1928.jpg', 'File:Herbert_Hoover_LOC.jpg'],
    searchFallback: 'Herbert Hoover 1928 portrait LOC',
  },
  {
    out: 'ki_franklin_roosevelt.jpg',
    candidates: ['File:FDR_1944_Color_Portrait.jpg', 'File:FDR_in_1933.jpg'],
    searchFallback: 'Franklin D Roosevelt official portrait',
  },
  {
    out: 'ki_frances_perkins.jpg',
    candidates: ['File:Frances_Perkins_cph.3b23212.jpg', 'File:Frances_Perkins_LOC.jpg'],
    searchFallback: 'Frances Perkins portrait LOC',
  },
  {
    out: 'ki_mary_mcleod_bethune.jpg',
    candidates: ['File:Mary_McLeod_Bethune_by_Carl_Van_Vechten.jpg', 'File:Mary_McLeod_Bethune_1940s.jpg'],
    searchFallback: 'Mary McLeod Bethune portrait LOC',
  },
  {
    out: 'ki_huey_long.jpg',
    candidates: ['File:Huey_P._Long_portrait.jpg', 'File:Huey_Long_1935.jpg'],
    searchFallback: 'Huey Long portrait LOC',
  },
  {
    out: 'ki_dorothea_lange.jpg',
    candidates: ['File:Dorothea_Lange_Resettlement_Administration.jpg', 'File:Dorothea_Lange_1936.jpg'],
    searchFallback: 'Dorothea Lange 1936 camera',
  },
  {
    out: 'ki_zitkala_sa.jpg',
    candidates: ['File:Zitkala-Sa_by_Gertrude_Kasebier.jpg', 'File:Zitkala-Sa.jpg'],
    searchFallback: 'Zitkala-Sa Gertrude Bonnin',
  },
  {
    out: 'ki_a_philip_randolph.jpg',
    candidates: ['File:A._Philip_Randolph_NYWTS.jpg', 'File:A._Philip_Randolph_1963.jpg'],
    searchFallback: 'A. Philip Randolph LOC',
  },
  {
    out: 'ki_joseph_mccarthy.jpg',
    candidates: ['File:Joseph_McCarthy_1950s.jpg', 'File:Sen._Joseph_McCarthy.jpg'],
    searchFallback: 'Joseph McCarthy portrait US Senate',
  },
  {
    out: 'ki_rosa_parks.jpg',
    candidates: ['File:Rosaparks.jpg', 'File:Rosa_Parks_being_fingerprinted_by_Deputy_Sheriff_D.H._Lackey.jpg'],
    searchFallback: 'Rosa Parks portrait 1955 OR 1956',
  },
  {
    out: 'ki_martin_luther_king.jpg',
    candidates: ['File:Martin_Luther_King,_Jr._NYWTS.jpg', 'File:Martin_Luther_King_Jr_St_Paul_Campus_U_Minn.jpg'],
    searchFallback: 'Martin Luther King Jr NYWTS LOC',
  },
  {
    out: 'ki_fannie_lou_hamer.jpg',
    candidates: ['File:Fannie_Lou_Hamer_1964.jpg', 'File:Fannie_Lou_Hamer_NYWTS.jpg'],
    searchFallback: 'Fannie Lou Hamer 1964 LOC',
  },
  {
    out: 'ki_malcolm_x.jpg',
    candidates: ['File:Malcolm_X_NYWTS_2.jpg', 'File:Malcolm_X_NYWTS_4.jpg'],
    searchFallback: 'Malcolm X 1964 NYWTS',
  },
  {
    out: 'ki_betty_friedan.jpg',
    candidates: ['File:Betty_Friedan_1960.jpg', 'File:Betty_Friedan_NYWTS.jpg'],
    searchFallback: 'Betty Friedan 1960 NYWTS LOC',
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
      /(public domain|cc0|cc-by|cc by|pd-|no restrictions)/i.test(licShort + ' ' + licUrl) &&
      !/(nc|nd|non-commercial|noderivs|fair use|copyrighted)/i.test(licShort + ' ' + licUrl);
    if (!isOk) continue;
    if (!/^image\/(jpeg|png|tiff|webp)/i.test(ii.mime || '')) continue;
    return {
      title: p.title,
      url: ii.thumburl || ii.url,
      pageUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, '_'))}`,
      license: licShort || 'Public Domain',
      artist: ((meta.Artist && meta.Artist.value) || 'Archival record').replace(/<[^>]+>/g, '').trim(),
      date: ((meta.DateTimeOriginal && meta.DateTimeOriginal.value) || '').replace(/<[^>]+>/g, '').trim(),
      desc: ((meta.ImageDescription && meta.ImageDescription.value) || '').replace(/<[^>]+>/g, '').trim().slice(0, 220),
    };
  }
  return null;
}

async function searchCommons(query) {
  const apiUrl =
    'https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=8&srsearch=' +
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
  const manifestPath = path.join(ROOT, 'scripts', 'aqa_america_opportunity_commons_manifest.json');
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
      console.error(`❌ Could not find cleared Wikimedia file for ${t.out}`);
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
      console.error(`❌ Failed downloading/processing ${t.out}: ${e.message}`);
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
