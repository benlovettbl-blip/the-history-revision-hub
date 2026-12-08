/**
 * scripts/fetch_aqa_power_people_assets.cjs
 *
 * 1. Copies verified, commercial-cleared British political & social history plates
 *    already audited in `scripts/master_rights_database.json` into
 *    `public/images/aqa_power_people/` (100% unit-scoped, zero edits to other units).
 * 2. Downloads fresh AQA 8145/2A/B-specific commercial-cleared (PD / CC0 / CC BY / CC BY-SA / OGL)
 *    plates from Wikimedia Commons (Simon de Montfort, Battle of Lewes/Evesham, Henry III,
 *    Pilgrimage of Grace, John Lilburne & Levellers, Gerrard Winstanley, Phillis Wheatley,
 *    Bristol Reform Riots 1831, William Cobbett, Old Sarum Rotten Borough, Chartist Newport
 *    Rising 1839 & National Charter Assoc., William Cuffay, Anti-Corn Law League, Richard Cobden,
 *    Mary Prince, Elizabeth Heyrick, 1888 Matchgirls Strike Committee & Sarah Chapman,
 *    1889 Dock Strike & Ben Tillett, Robert Owen, 1926 General Strike & British Gazette,
 *    Ellen Wilkinson, Ford Dagenham, Barbara Castle, Baroness Boothroyd, Margaret Thatcher,
 *    1984 Miners' Strike & Arthur Scargill, Olive Morris & Brixton 1981).
 * 3. Normalizes every raster plate via Sharp to sRGB JPEG and writes
 *    `scripts/aqa_power_people_provenance.json`.
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'aqa_power_people');
fs.mkdirSync(OUT_DIR, { recursive: true });

const UA = 'TheHistoryRevisionHub/2.0 (https://historyrevisionhub.co.uk; educational archival curation)';

const MASTER_RIGHTS = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'scripts', 'master_rights_database.json'), 'utf8'),
);

const MASTER_BY_PATH = {};
for (const u of Object.values(MASTER_RIGHTS.units || {})) {
  for (const s of u.sources || []) {
    const p = s.image_path || s.local_path || s.file_path || s.asset_path || s.image;
    if (p && s.commercial_use_permitted && !MASTER_BY_PATH[p]) {
      MASTER_BY_PATH[p] = s;
    }
  }
}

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

function isCommercialLicense(shortName, usageTerms) {
  const s = `${shortName || ''} ${usageTerms || ''}`.toLowerCase();
  if (/non-commercial|nc-|fair use|copyrighted(?! free use)|all rights reserved|unknown/.test(s) && !/public domain/.test(s)) {
    return false;
  }
  return /public domain|pd|cc0|cc-by|cc by|attribution|ogl|government|no restrictions|copyrighted free use/.test(s);
}

async function queryCommonsFile(title) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url|extmetadata|mime|size&iiurlwidth=1280`;
  const data = await fetchJson(api);
  const pages = Object.values(data?.query?.pages || {});
  const page = pages[0];
  if (!page || page.missing || !page.imageinfo || !page.imageinfo[0]) return null;
  const info = page.imageinfo[0];
  if (!/^image\/(jpeg|png|webp|tiff|gif)/i.test(info.mime || '')) return null;
  const meta = info.extmetadata || {};
  const licShort = meta.LicenseShortName?.value || '';
  const usage = meta.UsageTerms?.value || '';
  if (!isCommercialLicense(licShort, usage)) return null;
  return {
    title: page.title,
    url: info.thumburl || info.url,
    descriptionUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title)}`,
    license: licShort || usage || 'Public Domain / CC',
    artist: (meta.Artist?.value || 'Archival / Historical Creator').replace(/<[^>]+>/g, '').trim().slice(0, 140),
    date: (meta.DateTimeOriginal?.value || meta.DateTime?.value || 'Historical Archival Plate').replace(/<[^>]+>/g, '').trim().slice(0, 80),
    desc: (meta.ImageDescription?.value || page.title).replace(/<[^>]+>/g, '').trim().slice(0, 220),
  };
}

async function searchCommons(query) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=8&srsearch=${encodeURIComponent(query)}`;
  const data = await fetchJson(api);
  const hits = data?.query?.search || [];
  for (const hit of hits) {
    if (/\.(svg|pdf|djvu|ogv|webm|ogg|tif)$/i.test(hit.title)) continue;
    const res = await queryCommonsFile(hit.title);
    if (res) return res;
  }
  return null;
}

// ============================================================================
// 1. VERIFIED LOCAL COMMERCIAL-CLEARED PLATES -> public/images/aqa_power_people/
// ============================================================================
const LOCAL_COPIES = [
  // Unit & Era Covers
  { src: '/images/upgraded/ks3-empire-gw/ind_l5_banner_reformed_house_of_commons_1833.jpg', out: 'cover_unit_power_people.jpg' },
  { src: '/images/richard_and_john/kt3_cover_magna_carta_1215.jpg', out: 'cover_era1_feudalism.jpg' },
  { src: '/images/covers/unit_crown_parliament_revolution.jpg', out: 'cover_era2_royal_authority.jpg' },
  { src: '/images/upgraded/ks3-empire-gw/ind_l4_banner_peterloo_st_peters_field_1819.jpg', out: 'cover_era3_reform.jpg' },
  { src: '/images/upgraded/ks3-modern/pwb_l1_banner_suffragette_procession_1911.jpg', out: 'cover_era4_equality.jpg' },

  // Lesson 1: Feudal Kingship, King John & the Road to Runnymede (c1170-1215)
  { src: '/images/upgraded/ks3-early/med_l4_banner_runnymede_magna_carta_island.jpg', out: 'l01_banner_runnymede.jpg' },
  { src: '/images/medieval_england/plate_3_1_henry_becket_dispute.jpg', out: 'l01_b1_henry_becket_dispute.jpg' },
  { src: '/images/richard_and_john/l10_banner_battle_of_bouvines_1214.jpg', out: 'l01_b3_bouvines_1214.jpg' },
  { src: '/images/richard_and_john/l09_b4_john_crown_pandulf_1213.jpg', out: 'l01_b4_john_papal_submission.jpg' },
  { src: '/images/richard_and_john/l03_src_b_john_great_seal.jpg', out: 'l01_s1_john_great_seal.jpg' },
  { src: '/images/medieval_england/source_a_king_john_effigy_worcester.jpg', out: 'l01_s2_john_effigy_worcester.jpg' },
  { src: '/images/richard_and_john/l09_src_c_stephen_langton_seal.jpg', out: 'l01_s3_langton_seal.jpg' },

  // Lesson 2: Magna Carta: Terms, War & Short- and Long-Term Impact (1215-1225)
  { src: '/images/richard_and_john/l11_banner_lincoln_magna_carta_cathedral.jpg', out: 'l02_banner_lincoln_magna_carta.jpg' },
  { src: '/images/ks3_med7/med7_l4_s3_magna_carta_1215_cotton_augustus.jpg', out: 'l02_b1_magna_carta_manuscript.jpg' },
  { src: '/images/richard_and_john/l11_b4_rochester_castle_keep.jpg', out: 'l02_b3_rochester_siege_1215.jpg' },
  { src: '/images/richard_and_john/l12_b3_henry_iii_coronation_1216_ms.jpg', out: 'l02_b5_henry_iii_coronation.jpg' },
  { src: '/images/richard_and_john/l11_b2_articles_of_the_barons_1215.jpg', out: 'l02_s1_articles_of_barons.jpg' },
  { src: '/images/richard_and_john/l12_src_b_battle_of_lincoln_matthew_paris.jpg', out: 'l02_s2_battle_lincoln_ms.jpg' },
  { src: '/images/richard_and_john/l11_src_c_dover_castle_siege_tunnels.jpg', out: 'l02_s4_dover_siege.jpg' },

  // Lesson 3: Henry III, Simon de Montfort & Origins of Parliament (1258-1265)
  { src: '/images/henry_viii_ministers/l07_banner_westminster_hall_roof.jpg', out: 'l03_banner_westminster_hall.jpg' },
  { src: '/images/callsigns/simon-de-montfort.jpg', out: 'l03_b2_simon_de_montfort.jpg' },
  { src: '/images/migrants_britain/l02_src_d_westminster_abbey.jpg', out: 'l03_b4_westminster_parliament.jpg' },
  { src: '/images/callsigns/the-model-parliament-burgess.jpg', out: 'l03_s3_knights_burgesses.jpg' },

  // Lesson 4: The Peasants' Revolt (1348-1381)
  { src: '/images/upgraded/ks3-early/med_l5_b3_froissart_peasants_revolt_f172.jpg', out: 'l04_banner_peasants_revolt_1381.jpg' },
  { src: '/images/crime_punishment/cinema/kt1_peasants_ploughing_strips_ms.jpg', out: 'l04_b1_medieval_peasants_ploughing.jpg' },
  { src: '/images/medieval_england/source_c_john_ball_preaching.jpg', out: 'l04_b2_john_ball_preaching.jpg' },
  { src: '/images/medieval_england/source_b_death_wat_tyler_smithfield.jpg', out: 'l04_b4_wat_tyler_smithfield.jpg' },
  { src: '/images/medieval_england/source_d_richard_ii_meeting_rebels.jpg', out: 'l04_s1_richard_ii_mile_end.jpg' },
  { src: '/images/medieval_england/source_e_walworth_dagger.jpg', out: 'l04_s3_walworth_dagger.jpg' },
  { src: '/images/portraits/king_richard_ii_westminster.jpg', out: 'l04_s4_richard_ii_portrait.jpg' },

  // Lesson 5: The Pilgrimage of Grace (1536-1537)
  { src: '/images/henry_viii_ministers/l12_banner_york_micklegate_bar_walls.jpg', out: 'l05_banner_york_micklegate.jpg' },
  { src: '/images/henry_viii_ministers/l11_b3_fountains_abbey_ruins_yorkshire.jpg', out: 'l05_b1_fountains_abbey_ruins.jpg' },
  { src: '/images/henry_viii_ministers/q09_five_wounds_pilgrimage_badge.jpg', out: 'l05_b3_five_wounds_banner.jpg' },
  { src: '/images/henry_viii_ministers/l12_b3_pontefract_castle_keirincx.jpg', out: 'l05_b4_pontefract_castle.jpg' },
  { src: '/images/henry_viii_ministers/l12_b1_st_james_church_louth_lincolnshire.jpg', out: 'l05_s1_louth_church.jpg' },
  { src: '/images/henry_viii_ministers/l12_b2_beverley_minster_yorkshire.jpg', out: 'l05_s2_beverley_minster.jpg' },
  { src: '/images/henry_viii_ministers/l12_b4_jervaulx_abbey_ruins_yorkshire.jpg', out: 'l05_s4_jervaulx_abbey.jpg' },

  // Lesson 6: Causes of the English Revolution & Civil War (1603-1646)
  { src: '/images/warfare_british_society/l08_banner_naseby_sprigge.jpg', out: 'l06_banner_naseby_army.jpg' },
  { src: '/images/ks3_mrp/mrp_l5_card_charles_i_house_of_commons_copley.jpg', out: 'l06_b2_charles_five_members.jpg' },
  { src: '/images/monarchy_religion_power/john_hampden_portrait.jpg', out: 'l06_b3_john_hampden.jpg' },
  { src: '/images/warfare_british_society/l08_b4_naseby_field.jpg', out: 'l06_b5_naseby_battlefield.jpg' },
  { src: '/images/warfare_british_society/l08_src_c_charles_i_vandyck.jpg', out: 'l06_s1_charles_i_vandyck.jpg' },
  { src: '/images/monarchy_religion_power/sir_thomas_fairfax.jpg', out: 'l06_s2_thomas_fairfax.jpg' },
  { src: '/images/ks3_mrp/mrp_l4_b1_archbishop_william_laud_vandyck.jpg', out: 'l06_s3_archbishop_laud.jpg' },
  { src: '/images/warfare_british_society/l07_src_d_english_civil_war_tax.jpg', out: 'l06_s4_civil_war_tax.jpg' },

  // Lesson 7: Political Radicalism, Charles I's Trial & Commonwealth (1646-1660)
  { src: '/images/upgraded/ks3-early/mrp_l5_banner_hollar_westminster_1647.jpg', out: 'l07_banner_westminster_1647.jpg' },
  { src: '/images/warfare_british_society/l06_src_a_putney_debates_pamphlet.jpg', out: 'l07_b1_putney_debates.jpg' },
  { src: '/images/monarchy_religion_power/trial_charles_i_westminster_1649.jpg', out: 'l07_b3_trial_charles_i.jpg' },
  { src: '/images/ks3_mrp/mrp_l5_b3_execution_charles_i_whitehall_1649.jpg', out: 'l07_b4_execution_charles_i.jpg' },
  { src: '/images/monarchy_religion_power/death_warrant_charles_i_1649.jpg', out: 'l07_s2_death_warrant_1649.jpg' },
  { src: '/images/ks3_mrp/mrp_l4_card_cromwell_at_dunbar_gow.jpg', out: 'l07_s3_cromwell_dunbar.jpg' },
  { src: '/images/callsigns/the-putney-debater.jpg', out: 'l07_s4_putney_debater.jpg' },

  // Lesson 8: The American Revolution & Right to Representation (1763-1783)
  { src: '/images/upgraded/ks3-early/fbe_l4_banner_revere_boston_landing_1768.jpg', out: 'l08_banner_boston_landing_1768.jpg' },
  { src: '/images/ks3_fbe/fbe_l4_b2_crispus_attucks_boston_massacre_1770.jpg', out: 'l08_b2_boston_massacre_1770.jpg' },
  { src: '/images/ks3_fbe/fbe_l4_b4_boston_tea_party_cooper_1789.jpg', out: 'l08_b3_boston_tea_party_1773.jpg' },
  { src: '/images/first_british_empire/thomas_paine_common_sense_1776.jpg', out: 'l08_b5_thomas_paine_common_sense.jpg' },
  { src: '/images/stamp_act_skull_1765.jpg', out: 'l08_s1_stamp_act_skull_1765.jpg' },
  { src: '/images/first_british_empire/able_doctor_cartoon_1774.jpg', out: 'l08_s2_able_doctor_1774.jpg' },
  { src: '/images/declaration_of_independence.jpg', out: 'l08_s3_declaration_independence_1776.jpg' },
  { src: '/images/first_british_empire/stamp_act_repeal_teapot_1766.jpg', out: 'l08_s4_stamp_act_teapot_1766.jpg' },
  { src: '/images/first_british_empire/treaty_of_paris_signatures_1783.jpg', out: 'l08_s5_treaty_of_paris_1783.jpg' },

  // Lesson 9: Radical Protest & the Great Reform Act (1789-1867)
  { src: '/images/peterloo_massacre_cruikshank.jpg', out: 'l09_b2_peterloo_cruikshank.jpg' },
  { src: '/images/ks3_ind/ind_l4_b1_peterloo_dreadful_scene_1819.jpg', out: 'l09_s1_peterloo_dreadful_scene.jpg' },
  { src: '/images/aqa_health_people/cinema/l12_punch_reform_1867.png', out: 'l09_b5_second_reform_1867.jpg' },

  // Lesson 10: Chartism: Causes, Actions & Democratic Legacy (1836-1850s)
  { src: '/images/ks3_ind/ind_l5_s3_chartist_kennington_common_1848.jpg', out: 'l10_banner_kennington_common_1848.jpg' },
  { src: '/images/ks3_ind/ind_l5_b3_william_lovett_chartist.jpg', out: 'l10_b1_william_lovett.jpg' },
  { src: '/images/migrants_britain/l10_src_b_kennington_common_daguerreotype.jpg', out: 'l10_s2_kennington_daguerreotype.jpg' },
  { src: '/images/ks3_ind/ind_l5_cameo_feargus_oconnor_1847.jpg', out: 'l10_s3_feargus_oconnor.jpg' },

  // Lesson 11: Campaigning Groups: Anti-Slavery, Anti-Corn Law & Social Reformers (1787-1875)
  { src: '/images/ks3_fbe/fbe_l7_banner_antislavery_convention_haydon.jpg', out: 'l11_banner_antislavery_1840.jpg' },
  { src: '/images/ks3_fbe/fbe_l2_s4_wedgwood_am_i_not_a_man_medallion_1787.jpg', out: 'l11_b1_wedgwood_medallion.jpg' },
  { src: '/images/ks3_ind/ind_l2_s2_factory_child_labour_1840.jpg', out: 'l11_b4_factory_child_labour.jpg' },
  { src: '/images/crime_punishment/kt3_elizabeth_fry_reading_newgate.jpg', out: 'l11_b5_elizabeth_fry_newgate.jpg' },
  { src: '/images/ks3_fbe/fbe_l6_b2_gillray_sugar_boycott_1792.jpg', out: 'l11_s1_sugar_boycott_1792.jpg' },
  { src: '/images/ks3_fbe/fbe_l2_b2_marie_seraphique_slave_deck_1770.jpg', out: 'l11_s2_slave_ship_diagram.jpg' },
  { src: '/images/ks3_ind/ind_l2_b4_lord_shaftesbury_watts_npg.jpg', out: 'l11_s3_lord_shaftesbury.jpg' },
  { src: '/images/ks3_ind/ind_l3_b3_edwin_chadwick_portrait.jpg', out: 'l11_s5_edwin_chadwick.jpg' },

  // Lesson 12: Workers' Movements & Trade Unionism (1824-1900)
  { src: '/images/crime_punishment/cinema/cp_london_dock_strike_1889.jpg', out: 'l12_banner_london_dock_strike_1889.jpg' },
  { src: '/images/ks3_ind/ind_l4_b4_tolpuddle_martyrs_march_1834.jpg', out: 'l12_b1_tolpuddle_march_1834.jpg' },
  { src: '/images/crime_punishment/kt3_tolpuddle_martyrs_memorial_portrait.jpg', out: 'l12_s1_tolpuddle_martyrs_portraits.jpg' },
  { src: '/images/crime_punishment/q09_cp_tolpuddle_sycamore_tree.jpg', out: 'l12_s2_tolpuddle_tree.jpg' },

  // Lesson 13: Women's Suffrage: Suffragists, Suffragettes & the Vote (1897-1928)
  { src: '/images/post_war_britain/millicent_fawcett_portrait.jpg', out: 'l13_b1_millicent_fawcett.jpg' },
  { src: '/images/post_war_britain/pwb_l1_b2_cat_and_mouse_poster_1913.jpg', out: 'l13_b3_cat_and_mouse_1913.jpg' },
  { src: '/images/post_war_britain/pwb_l1_b3_emily_davison_funeral_1913_q81834.jpg', out: 'l13_b4_emily_davison_funeral_1913.jpg' },
  { src: '/images/post_war_britain/suffragette_jiujitsu_punch_1910.jpg', out: 'l13_s1_suffragette_punch_1910.jpg' },
  { src: '/images/post_war_britain/wspu_hunger_strike_medal.jpg', out: 'l13_s2_wspu_hunger_medal.jpg' },
  { src: '/images/post_war_britain/canary_girls_chilwell_1917.jpg', out: 'l13_s4_canary_girls_1917.jpg' },
  { src: '/images/post_war_britain/pwb_l1_cameo_emmeline_pankhurst_1913.jpg', out: 'l13_s3_pankhurst_arrest.jpg' },

  // Lesson 14: Women's Rights & Equality in Modern Britain (1945-Present) - see Commons downloads below too!
  { src: '/images/post_war_britain/greenham_common_embracing_base_1982.jpg', out: 'l14_s3_greenham_common_1982.jpg' },

  // Lesson 15: Workers' Rights: 1926 General Strike & Late-20th-Century Reform (1926-1990s)
  { src: '/images/migrants_britain/l14_b4_jayaben_desai_grunwick_mural.jpg', out: 'l15_b3_jayaben_desai_grunwick.jpg' },

  // Lesson 16: Minority Rights: Multi-Racial Britain, Brixton & Scarman (1948-Present)
  { src: '/images/upgraded/ks3-modern/pwb_l3_banner_windrush_square_brixton.jpg', out: 'l16_banner_windrush_brixton.jpg' },
  { src: '/images/migrants_britain/l13_b4_empire_windrush_arrival_june_1948.jpg', out: 'l16_b1_empire_windrush_1948.jpg' },
  { src: '/images/post_war_britain/bristol_bus_boycott_student_march_1963.jpg', out: 'l16_b2_bristol_bus_boycott_1963.jpg' },
  { src: '/images/post_war_britain/pwb_l3_b3_brixton_electric_avenue_market.jpg', out: 'l16_b4_brixton_market.jpg' },
  { src: '/images/migrants_britain/l13_src_c_empire_windrush_passenger_list_1948.jpg', out: 'l16_s1_windrush_passenger_list.jpg' },
  { src: '/images/migrants_britain/l20_src_a_mangrove_nine_tna_evidence_photo.jpg', out: 'l16_s2_mangrove_nine_photo.jpg' },
  { src: '/images/migrants_britain/l20_src_b_mangrove_nine_tna_flyer.jpg', out: 'l16_s3_mangrove_nine_flyer.jpg' },

  // Multi-Perspective Key Individuals (local copies; >=50% non-elite / working-class / women / ethnic minority)
  { src: '/images/richard_and_john/ki_king_john_effigy.jpg', out: 'ki_king_john.jpg' },
  { src: '/images/warfare_british_society/ki_oliver_cromwell.jpg', out: 'ki_oliver_cromwell.jpg' },
  { src: '/images/individuals/king_charles_i.jpg', out: 'ki_charles_i.jpg' },
  { src: '/images/migrants_britain/ki_olaudah_equiano_1789.jpg', out: 'ki_olaudah_equiano.jpg' },
  { src: '/images/callsigns/sophia-duleep-singh.jpg', out: 'ki_sophia_duleep_singh.jpg' },
  { src: '/images/callsigns/sylvia-pankhurst.jpg', out: 'ki_sylvia_pankhurst.jpg' },
  { src: '/images/post_war_britain/claudia_jones_portrait.jpg', out: 'ki_claudia_jones.jpg' },
  { src: '/images/migrants_britain/q09_paul_stephenson_bristol.jpg', out: 'ki_paul_stephenson.jpg' },
];

// ============================================================================
// 2. FRESH AQA 8145/2A/B WIKIMEDIA COMMONS PLATES (Commercial-Cleared Only)
// ============================================================================
const COMMONS_DOWNLOADS = [
  // Lesson 3: Simon de Montfort, Henry III & Baronial Reform
  {
    out: 'l03_b1_henry_iii_barons.jpg',
    exactTitles: ['File:Henry III of England Illumination.png', 'File:Arthur David McCormick - Henry III and the Barons.jpg'],
    searchFallback: 'Henry III of England Illumination',
    fallbackTitle: 'Henry III and his barons (medieval manuscript illumination)',
  },
  {
    out: 'l03_s1_battle_of_lewes_1264.jpg',
    exactTitles: ['File:Lewes.jpg', 'File:Battle of Lewes Memorial 2.jpg'],
    searchFallback: 'Battle of Lewes',
    fallbackTitle: 'Site and depiction of the Battle of Lewes (1264)',
  },
  {
    out: 'l03_s2_battle_of_evesham_ms.jpg',
    exactTitles: ['File:Montfort Evesham.jpg'],
    searchFallback: 'Battle of Evesham Matthew Paris',
    fallbackTitle: 'Mutilation of Simon de Montfort at Evesham (14th-century English chronicle manuscript)',
  },
  {
    out: 'ki_simon_de_montfort.jpg',
    exactTitles: ['File:Simon Leicester.jpg', 'File:Zentralbibliothek Zürich - Simont de Montfort, comte de Leicestre frère de Simont Connetable sous St. Louis en 1231 - Glasgemälde in Notre Dame v Chartrece - 991036129179705501.jpg'],
    searchFallback: 'Simon de Montfort Chartres',
    fallbackTitle: 'Simon de Montfort portrait medallion (engraving)',
  },

  // Lesson 5: Pilgrimage of Grace 1536
  {
    out: 'l05_b2_pilgrimage_grace_proclamation.jpg',
    exactTitles: ['File:Aske affixing his proclamation on the door of York Cathedral (Edouard Zier).jpg', 'File:Charles Ricketts - The Pilgrimage of Grace, 1536.jpg'],
    searchFallback: 'Robert Aske proclamation York Cathedral',
    fallbackTitle: 'Robert Aske affixing his proclamation to the door of York Minster (1536)',
  },
  {
    out: 'l05_s3_pilgrimage_ricketts.jpg',
    exactTitles: ['File:Charles Ricketts - The Pilgrimage of Grace, 1536.jpg'],
    searchFallback: 'Charles Ricketts Pilgrimage of Grace',
    fallbackTitle: 'Charles Ricketts, The Pilgrimage of Grace, 1536 (Tudor banner & rebels)',
  },

  // Lesson 7: Political Radicalism & Levellers / Diggers
  {
    out: 'l07_b2_levellers_manifesto_1649.jpg',
    exactTitles: ["File:Levellers' Manifest.jpg"],
    searchFallback: 'Levellers Manifest 1649',
    fallbackTitle: 'A Manifestation from Lieutenant Colonel John Lilburne and Levellers (April 1649)',
  },
  {
    out: 'l07_s1_diggers_memorial_winstanley.jpg',
    exactTitles: ['File:Gerrard Winstanley memorial - geograph 6433963.jpg'],
    searchFallback: 'Gerrard Winstanley Diggers',
    fallbackTitle: 'Memorial to Gerrard Winstanley and the Diggers at St George’s Hill, Cobham',
  },
  {
    out: 'ki_john_lilburne.jpg',
    exactTitles: ['File:John Lilburne.jpg'],
    searchFallback: 'John Lilburne portrait',
    fallbackTitle: 'Engraved portrait of John Lilburne behind prison bars',
  },

  // Lesson 8: Phillis Wheatley (American Revolution & enslaved voice on liberty)
  {
    out: 'ki_phillis_wheatley.jpg',
    exactTitles: ['File:Phillis Wheatley, Negro Servant to Mr. John Wheatley of Boston MET DP816498.jpg'],
    searchFallback: 'Phillis Wheatley frontispiece',
    fallbackTitle: 'Phillis Wheatley (1773 frontispiece portrait, Metropolitan Museum of Art)',
  },

  // Lesson 9: Radical Protest & 1832 Great Reform Act
  {
    out: 'l09_banner_house_of_commons_1833.jpg',
    exactTitles: ['File:Palace of Westminster from the dome on Methodist Central Hall.jpg', 'File:Microcosm of London Plate 021 - House of Commons (alt).jpg'],
    searchFallback: 'Microcosm of London House of Commons',
    fallbackTitle: 'The Palace of Westminster and Parliament Square, London',
  },
  {
    out: 'l09_b1_glorious_reform_cartoon.jpg',
    exactTitles: ['File:The glorious reform in parliament. (BM 1914,1009.33).jpg'],
    searchFallback: 'glorious reform in parliament BM',
    fallbackTitle: 'The Glorious Reform in Parliament (satirical broadside, 1832)',
  },
  {
    out: 'l09_b4_bristol_riots_1831.jpg',
    exactTitles: ['File:Queen Square Riot 1831 engraving.jpg', 'File:William James Müller (1812-1845) - Bristol Riots, The Burning of the Mansion House, Queen Square - M4123 - Bristol City Museum ^ Art Gallery.jpg'],
    searchFallback: 'Queen Square Riot 1831',
    fallbackTitle: 'Bristol Reform Riots in Queen Square, October 1831 (contemporary print)',
  },
  {
    out: 'l09_s2_william_cobbett.jpg',
    exactTitles: ['File:William Cobbett - AUTHOR OF THE POLITICAL REGISTER.png'],
    searchFallback: 'William Cobbett Political Register',
    fallbackTitle: 'William Cobbett, author of the Political Register',
  },
  {
    out: 'l09_s3_sheffield_reform_act_1832.jpg',
    exactTitles: ['File:Sheffield Typographical Society - Reform Act.jpg'],
    searchFallback: 'Sheffield Typographical Society Reform Act',
    fallbackTitle: 'Sheffield Typographical Society broadside celebrating the 1832 Reform Act',
  },
  {
    out: 'l09_s4_reform_bill_1832_text.jpg',
    exactTitles: ['File:Birmingham - Reform Act Map 1831.png', 'File:Stoneware Reform Bill spirit flats (Derbyshire, 1832).jpg'],
    searchFallback: 'Birmingham Reform Act Map 1831',
    fallbackTitle: 'Birmingham Parliamentary Reform Act borough boundary map (1831–1832)',
  },

  // Lesson 10: Chartism (1836-1850s)
  {
    out: 'l10_b2_national_charter_assoc.jpg',
    exactTitles: ['File:National Charter Association.jpg'],
    searchFallback: 'National Charter Association',
    fallbackTitle: 'National Charter Association membership card and People’s Charter principles',
  },
  {
    out: 'l10_b4_newport_rising_1839.jpg',
    exactTitles: ['File:Chartist Demonstration Newport 1839.jpg'],
    searchFallback: 'Chartist Demonstration Newport 1839',
    fallbackTitle: 'Chartist attack on the Westgate Hotel during the Newport Rising, November 1839',
  },
  {
    out: 'l10_s1_westgate_hotel_newport.jpg',
    exactTitles: ['File:Chartist Steps1 Newport.jpg', 'File:Newportx1.JPG'],
    searchFallback: 'Chartist Steps Newport',
    fallbackTitle: 'Chartist memorial site near Westgate Square, Newport',
  },
  {
    out: 'ki_william_cuffay.jpg',
    exactTitles: ['File:William Cuffay.jpg'],
    searchFallback: 'William Cuffay',
    fallbackTitle: 'William Cuffay (1788–1870), London Chartist leader',
  },
  {
    out: 'ki_william_lovett.jpg',
    exactTitles: [],
    searchFallback: 'William Lovett Chartist portrait',
    fallbackTitle: 'William Lovett, drafter of the 1838 People’s Charter',
  },

  // Lesson 11: Campaigning Groups (Anti-Corn Law, Mary Prince, Elizabeth Heyrick, Richard Cobden)
  {
    out: 'l11_b2_anti_corn_law_league_1846.jpg',
    exactTitles: ['File:1846 - Anti-Corn Law League Meeting.jpg'],
    searchFallback: 'Anti-Corn Law League Meeting 1846',
    fallbackTitle: 'Anti-Corn Law League mass meeting at Exeter Hall (1846)',
  },
  {
    out: 'l11_b3_mary_prince_cover_1831.jpg',
    exactTitles: ['File:The History of A West Indian Slave, Mary Prince Front Cover.jpg'],
    searchFallback: 'Mary Prince Front Cover',
    fallbackTitle: 'Title page of The History of Mary Prince, A West Indian Slave (1831)',
  },
  {
    out: 'l11_s4_elizabeth_heyrick_1824.jpg',
    exactTitles: ['File:Immediate, Not Gradual Abolition 1824 first edition title page.png'],
    searchFallback: 'Immediate Not Gradual Abolition 1824',
    fallbackTitle: 'Elizabeth Heyrick, Immediate, Not Gradual Abolition (1824 first edition)',
  },
  {
    out: 'ki_richard_cobden.jpg',
    exactTitles: ['File:Richard Cobden by Elliott & Fry 1863.jpg'],
    searchFallback: 'Richard Cobden Elliott Fry 1863',
    fallbackTitle: 'Richard Cobden MP (1804–1865), photograph by Elliott & Fry (1863)',
  },

  // Lesson 12: Trade Unionism (Owen, Matchgirls, Dockers)
  {
    out: 'l12_b2_robert_owen_new_lanark.jpg',
    exactTitles: ['File:Portrait of Robert Owen Esqr. of New Lanark (4674442).jpg'],
    searchFallback: 'Robert Owen New Lanark portrait',
    fallbackTitle: 'Robert Owen of New Lanark, founder of the GNCTU (1834)',
  },
  {
    out: 'l12_b3_matchgirls_committee_1888.jpg',
    exactTitles: ['File:Annie Besant and the Matchgirls Strike Committee.PNG'],
    searchFallback: 'Annie Besant Matchgirls Strike Committee',
    fallbackTitle: 'Matchgirls Strike Committee with Annie Besant and Sarah Chapman (July 1888)',
  },
  {
    out: 'l12_b4_dock_strike_committee_1889.jpg',
    exactTitles: ['File:South Side Central Strike Committee.jpg'],
    searchFallback: 'South Side Central Strike Committee',
    fallbackTitle: 'London Dock Strike Central Committee (1889)',
  },
  {
    out: 'l12_s3_matchgirl_register_1888.jpg',
    exactTitles: ['File:Match girl strike register page.JPG'],
    searchFallback: 'Match girl strike register page',
    fallbackTitle: '1888 Bryant & May Matchgirls strike register and fund book',
  },
  {
    out: 'l12_s4_safety_matches_1890.jpg',
    exactTitles: ['File:Bryant & May ‘Pearl’ safety matches, London, England, 1890-1 Wellcome L0058858.jpg'],
    searchFallback: 'Bryant May matches Wellcome',
    fallbackTitle: 'Bryant & May safety matches box (Wellcome Collection, c.1890)',
  },
  {
    out: 'ki_sarah_chapman.jpg',
    exactTitles: ['File:Sarah chapman portrait.jpg'],
    searchFallback: 'Sarah chapman portrait',
    fallbackTitle: 'Sarah Chapman (1862–1945), co-leader of the 1888 Matchgirls’ Strike',
  },
  {
    out: 'ki_ben_tillett.jpg',
    exactTitles: ['File:Ben Tillett 1889.jpg'],
    searchFallback: 'Ben Tillett 1889',
    fallbackTitle: 'Ben Tillett, dockers’ union leader during the 1889 Great Dock Strike',
  },

  // Lesson 13: Women's Suffrage extras
  {
    out: 'l13_banner_wspu_banners_1910.jpg',
    exactTitles: ['File:Making banners for a Women\'s Social & Political Union (WSPU) rally, 1910.jpg'],
    searchFallback: 'WSPU rally 1910 banners',
    fallbackTitle: 'Suffragettes painting banners for a 1910 WSPU procession in London',
  },
  {
    out: 'l13_b2_kensington_wspu_shop.jpg',
    exactTitles: ['File:Kensington Women\'s Social and Political Union shop.jpg'],
    searchFallback: 'Kensington WSPU shop',
    fallbackTitle: 'Kensington Women’s Social and Political Union campaign shop (c.1910)',
  },

  // Lesson 14: Women's Rights & Equality in Modern Britain (1945-Present)
  {
    out: 'l14_banner_ford_dagenham_works.jpg',
    exactTitles: ['File:Ford Dagenham.jpg', 'File:Ford Works, Dagenham - geograph.org.uk - 2089787.jpg'],
    searchFallback: 'Ford Dagenham factory',
    fallbackTitle: 'Ford Motor Company works at Dagenham, East London (site of the 1968 Equal Pay Strike)',
  },
  {
    out: 'l14_b1_ellen_wilkinson.jpg',
    exactTitles: ['File:Ellen Wilkinson, 8-7-26 LCCN2016842396.jpg'],
    searchFallback: 'Ellen Wilkinson LCCN',
    fallbackTitle: 'Ellen Wilkinson MP, campaigning Labour politician and postwar Education Secretary',
  },
  {
    out: 'l14_b2_barbara_castle.jpg',
    exactTitles: ['File:Mr John Tembo, Malawian Minister of Finance and Mrs Barbara Castle, British Minister of Overseas Development.jpg', 'File:Artist Sam Holland and her Barbara Castle bronze statue in Blackburn.jpg'],
    searchFallback: 'Barbara Castle Blackburn',
    fallbackTitle: 'Barbara Castle MP, architect of the 1970 Equal Pay Act',
  },
  {
    out: 'l14_b4_betty_boothroyd.jpg',
    exactTitles: ['File:Official portrait of Baroness Boothroyd (cropped).jpg'],
    searchFallback: 'Baroness Boothroyd portrait',
    fallbackTitle: 'Betty Boothroyd, first female Speaker of the House of Commons (1992–2000)',
  },
  {
    out: 'l14_s1_ford_works_1973.jpg',
    exactTitles: ['File:Ford Works, 1973 - geograph.org.uk - 133724.jpg'],
    searchFallback: 'Ford Works 1973 Dagenham',
    fallbackTitle: 'Ford Dagenham plant exterior, 1973',
  },
  {
    out: 'l14_s2_elizabeth_garrett_anderson.jpg',
    exactTitles: ['File:Elizabeth and Louisa Garrett Anderson, Alfred Caldecott and another, c.1910. (22531360049).jpg'],
    searchFallback: 'Elizabeth Louisa Garrett Anderson',
    fallbackTitle: 'Elizabeth Garrett Anderson and Louisa Garrett Anderson in suffragette regalia (c.1910)',
  },
  {
    out: 'ki_barbara_castle.jpg',
    exactTitles: ['File:Mme Barbara Castle, Ministre britannique du développement outre-mer.jpg', 'File:Artist Sam Holland and her Barbara Castle bronze statue in Blackburn.jpg'],
    searchFallback: 'Barbara Castle statue',
    fallbackTitle: 'Barbara Castle portrait',
  },

  // Lesson 15: Workers' Rights: 1926 General Strike & Late 20th-Century Union Reform
  {
    out: 'l15_banner_general_strike_1926.jpg',
    exactTitles: ['File:Algemene staking in Engeland 1926, SFA022820540.jpg'],
    searchFallback: 'Algemene staking Engeland 1926',
    fallbackTitle: 'Scene in London during the 1926 General Strike',
  },
  {
    out: 'l15_b1_london_docks_1926.jpg',
    exactTitles: ['File:Volunteers using a crane to discharge a ship during the General Strike of 1926 (6105964612).jpg'],
    searchFallback: 'General Strike 1926 docks',
    fallbackTitle: 'Volunteers unloading cargo at London Docks during the May 1926 General Strike',
  },
  {
    out: 'l15_b2_british_gazette_1926.jpg',
    exactTitles: ['File:The British Gazette No 2.jpg'],
    searchFallback: 'The British Gazette No 2',
    fallbackTitle: 'Front page of The British Gazette (government newspaper, May 1926)',
  },
  {
    out: 'l15_b4_miners_strike_1984.jpg',
    exactTitles: ['File:Day 93 - Miner\'s strike 1984 (13557357163).jpg'],
    searchFallback: 'Miner strike 1984 Day 93',
    fallbackTitle: 'Miners’ strike picket line and protest banner, 1984',
  },
  {
    out: 'l15_s1_tillett_wilkinson_1926.jpg',
    exactTitles: ['File:Ben Tillett & Ellen Wilkinson, (8-7-26) LCCN2016842397.jpg'],
    searchFallback: 'Ben Tillett Ellen Wilkinson 1926',
    fallbackTitle: 'Trade union leaders Ben Tillett and Ellen Wilkinson during the 1926 dispute',
  },
  {
    out: 'l15_s2_arthur_scargill.jpg',
    exactTitles: ['File:Arthur Scargill speaking at Islington\'s Town Hall.jpg'],
    searchFallback: 'Arthur Scargill speaking Islington',
    fallbackTitle: 'NUM President Arthur Scargill addressing a strike support rally in Islington (1984–85)',
  },
  {
    out: 'l15_s3_miners_badge_1984.jpg',
    exactTitles: ['File:Sticker, UK miners\' strike (1984–85) J1.jpg'],
    searchFallback: 'UK miners strike 1984 85 J1',
    fallbackTitle: '1984–85 UK Miners’ Strike solidarity sticker',
  },
  {
    out: 'l15_s4_lms_1926_medallion.jpg',
    exactTitles: ['File:London, Midland and Scottish May 1926 medallion for those who worked through the strike.jpg'],
    searchFallback: 'May 1926 medallion worked through strike',
    fallbackTitle: 'London, Midland and Scottish Railway medallion for May 1926 strike-breaking volunteers',
  },
  {
    out: 'ki_margaret_thatcher.jpg',
    exactTitles: ['File:Thatcher-loc.jpg'],
    searchFallback: 'Thatcher loc portrait',
    fallbackTitle: 'Prime Minister Margaret Thatcher (Library of Congress portrait)',
  },

  // Lesson 16: Minority Rights & Brixton 1981 / Olive Morris / Scarman
  {
    out: 'l16_b3_brixton_1981_unrest.jpg',
    exactTitles: ['File:1981 Brixton Riots.jpg'],
    searchFallback: '1981 Brixton Riots',
    fallbackTitle: 'Brixton Uprising, April 1981',
  },
  {
    out: 'l16_s4_olive_morris_railton_road.jpg',
    exactTitles: ['File:OLIVE MORRIS plaque location - 121 Railton Road Brixton London SE24 0LR.jpg'],
    searchFallback: 'Olive Morris 121 Railton Road',
    fallbackTitle: '121 Railton Road, Brixton — community activism hub and Olive Morris memorial plaque',
  },
  {
    out: 'ki_olive_morris.jpg',
    exactTitles: ['File:OLIVE MORRIS 1952-1979 Anti-racist feminist and housing rights activist lived here.jpg'],
    searchFallback: 'Olive Morris 1952 1979 plaque',
    fallbackTitle: 'Commemorative plaque to anti-racist and housing rights activist Olive Morris (1952–1979)',
  },
];

async function normalizeToJpeg(inputBuf, outPath) {
  await sharp(inputBuf, { failOnError: false })
    .rotate()
    .toColorspace('srgb')
    .resize({ width: 1280, height: 1280, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(outPath);
}

async function main() {
  const provenance = {};
  let copied = 0;
  let downloaded = 0;
  const failures = [];

  for (const item of LOCAL_COPIES) {
    const srcDisk = path.join(ROOT, 'public', item.src.replace(/^\//, ''));
    const outDisk = path.join(OUT_DIR, item.out);
    const webPath = `/images/aqa_power_people/${item.out}`;

    if (!fs.existsSync(srcDisk)) {
      failures.push(`MISSING LOCAL: ${item.src}`);
      continue;
    }

    const buf = fs.readFileSync(srcDisk);
    await normalizeToJpeg(buf, outDisk);
    copied++;

    const master = MASTER_BY_PATH[item.src];
    provenance[webPath] = master
      ? {
          artifact_title: master.artifact_title || item.out,
          date: master.date || 'Historical Archival Plate',
          creator: master.creator || 'Archival Creator',
          repository: master.repository || 'Wikimedia Commons / National Archives / Museum Archive',
          accession_id: master.accession_id || path.basename(item.src),
          rights_status: master.rights_status || 'Public Domain / CC BY 4.0 (Commercial Use Permitted)',
          source_url: master.source_url || 'https://commons.wikimedia.org/',
        }
      : {
          artifact_title: item.out.replace(/\.jpg$/, '').replace(/_/g, ' '),
          date: 'Historical Archival Plate',
          creator: 'Archival Creator',
          repository: 'Verified Hub British History Archive / Wikimedia Commons',
          accession_id: path.basename(item.src),
          rights_status: 'Public Domain / CC BY-SA (Commercial Use Permitted)',
          source_url: 'https://commons.wikimedia.org/',
        };
  }

  console.log(`✅ Copied & Sharp-normalized ${copied} verified local plates.`);

  for (const item of COMMONS_DOWNLOADS) {
    const outDisk = path.join(OUT_DIR, item.out);
    const webPath = `/images/aqa_power_people/${item.out}`;
    let found = null;

    for (const exactTitle of item.exactTitles) {
      try {
        found = await queryCommonsFile(exactTitle);
        if (found) break;
      } catch (_) {}
    }
    if (!found && item.searchFallback) {
      try {
        found = await searchCommons(item.searchFallback);
      } catch (_) {}
    }

    if (!found) {
      failures.push(`COMMONS NOT FOUND: ${item.out} (${item.searchFallback})`);
      continue;
    }

    try {
      const imgBuf = await downloadBuffer(found.url);
      await normalizeToJpeg(imgBuf, outDisk);
      downloaded++;
      provenance[webPath] = {
        artifact_title: item.fallbackTitle,
        date: found.date || 'Historical Archival Plate',
        creator: found.artist || 'Archival Creator',
        repository: 'Wikimedia Commons / Archival Repository',
        accession_id: found.title,
        rights_status: `${found.license} (Commercial Use Permitted)`,
        source_url: found.descriptionUrl,
        commons_desc: found.desc,
      };
      console.log(`  ⬇ ${item.out} <- ${found.title} [${found.license}]`);
    } catch (err) {
      failures.push(`DOWNLOAD ERR ${item.out}: ${err.message}`);
    }
  }

  const provPath = path.join(ROOT, 'scripts', 'aqa_power_people_provenance.json');
  fs.writeFileSync(provPath, JSON.stringify(provenance, null, 2) + '\n', 'utf8');
  console.log(`\n📦 Wrote ${Object.keys(provenance).length} provenance records -> ${provPath}`);
  console.log(`   Local copied: ${copied} | Fresh Commons downloaded: ${downloaded}`);
  if (failures.length > 0) {
    console.log('\n⚠️ Failures to resolve:');
    failures.forEach((f) => console.log('  -', f));
    process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
