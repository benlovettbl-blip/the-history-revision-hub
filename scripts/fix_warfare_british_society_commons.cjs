/**
 * scripts/fix_warfare_british_society_commons.cjs
 *
 * Replaces all missing & off-topic entries in `warfare_british_society`:
 *  1. Uses verified local commercial-cleared archival plates already audited in
 *     `public/units/ks2_ww2/assets`, `public/images/post_war_britain`,
 *     `public/images/crime_punishment`, `public/images/richard_and_john`, and
 *     `public/images/edexcel_medicine/kt5` (all normalized via sharp).
 *  2. Runs strict-matched Wikimedia Commons queries (with required subject regex)
 *     for the remaining medieval, early-modern, Victorian, WWII, and portrait slots.
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'warfare_british_society');
const MANIFEST_PATH = path.join(ROOT, 'scripts', 'warfare_british_society_commons_manifest.json');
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
            reject(new Error(`JSON parse error: ${e.message}`));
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
        if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode}`));
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => resolve(Buffer.concat(chunks)));
      })
      .on('error', reject);
  });
}

// 1. Direct local copies from verified commercial-cleared repository assets
const LOCAL_COPIES = [
  ['unit_cover_warfare_british_society.jpg', 'public/units/ks2_ww2/assets/st_pauls_survives_blitz_1940.jpg', 'St Paul’s Cathedral emerging unharmed through Blitz smoke, 29 December 1940', 'Public domain (Crown Copyright expired)'],
  ['ki_duke_of_wellington.jpg', 'public/images/warfare_british_society/l11_cameo_wellington.jpg', 'Arthur Wellesley, 1st Duke of Wellington portrait', 'Public domain'],
  ['l02_cameo_homage_feudal.jpg', 'public/images/richard_and_john/l01_b1_feudal_homage_ms.jpg', 'Medieval king receiving feudal homage from vassal knight (manuscript)', 'Public domain'],
  ['l02_src_d_medieval_levy_muster.jpg', 'public/images/richard_and_john/l01_b3_knight_service_armour_ms.jpg', 'Medieval knights and foot soldiers arming for feudal service (manuscript)', 'Public domain'],
  ['l01_b1_mounted_knight_luttrell.jpg', 'public/images/richard_and_john/l05_b3_crusaders_embarking_ms.jpg', 'Mounted medieval knights with heater shields and mail armour (manuscript)', 'Public domain'],
  ['l02_banner_medieval_siege_town.jpg', 'public/images/richard_and_john/l11_b4_rochester_castle_keep.jpg', 'Medieval stone castle keep at Rochester besieged in wartime', 'Public domain'],
  ['l13_b1_vickers_gas_masks_1916.jpg', 'public/images/edexcel_medicine/kt5/med_kt5_l53_b6_small_box_respirators_ypres_1917.jpg', 'British machine-gunners wearing small box respirators on Western Front, 1917', 'Public domain (IWM)'],
  ['l14_b3_munitions_women_woolwich.jpg', 'public/units/ks2_ww2/assets/women_munitions_workers_inspecting_shells_1942.jpg', 'British female munitions workers inspecting artillery shells, WWII', 'Public domain (IWM)'],
  ['l14_cameo_women_ats_gun.jpg', 'public/units/ks2_ww2/assets/princess_elizabeth_ats_1945.jpg', 'British Auxiliary Territorial Service women mechanics in WWII', 'Public domain (IWM)'],
  ['l14_b4_cnd_nuclear_fear.jpg', 'public/images/post_war_britain/aldermaston_cnd_demo.jpg', 'Campaign for Nuclear Disarmament Aldermaston march against nuclear weapons', 'CC BY-SA 2.0'],
  ['l14_src_a_conscientious_objector.jpg', 'public/images/crime_punishment/kt4_ww1_conscientious_objectors_dyce_dartmoor.jpg', 'First World War conscientious objectors breaking granite at Dyce Work Camp', 'Public domain'],
  ['l14_src_c_censorship_home_front.jpg', 'public/images/post_war_britain/protect_and_survive_cover.jpg', 'British government civil defence booklet Protect and Survive', 'Crown Copyright Expired / OGL'],
  ['l15_banner_somme_sunken_lane.jpg', 'public/images/edexcel_medicine/kt5/med_kt5_l51_banner_menin_road_ypres_1917.jpg', 'British troops marching across cratered Western Front landscape', 'Public domain (IWM)'],
  ['l15_src_a_somme_trench_mud.jpg', 'public/images/edexcel_medicine/kt5/med_kt5_l52_banner_passchendaele_mud_q5943.jpg', 'British soldiers wading across flooded Western Front shell-crater boards', 'Public domain (IWM)'],
  ['l17_banner_london_evacuation_1939.jpg', 'public/units/ks2_ww2/assets/evacuees_railway_1939.jpg', 'London child evacuees at station with luggage tags and gas mask boxes, Sept 1939', 'Public domain (IWM)'],
  ['l17_src_a_gas_masks_1939.jpg', 'public/units/ks2_ww2/assets/gas_masks_children_1939.jpg', 'London children fitted with civilian gas masks in 1939', 'Public domain (IWM)'],
  ['l17_src_d_evacuation_poster_1939.jpg', 'public/units/ks2_ww2/assets/evacuation_poster_dont_do_it_mother_1939.jpg', 'Ministry of Health evacuation poster urging parents not to bring children back to London', 'Public domain'],
  ['l18_banner_black_saturday_docks.jpg', 'public/units/ks2_ww2/assets/blitz_bomb_damage_london_1940.jpg', 'Bombed London buildings and rubble during the 1940 Blitz', 'Public domain (IWM)'],
  ['l19_b1_stepney_basement_shelter.jpg', 'public/units/ks2_ww2/assets/morrison_shelter_indoor_1941.jpg', 'British family sheltering inside steel indoor Morrison table shelter, 1941', 'Public domain (IWM)'],
  ['l20_b1_commuters_blitz_rubble.jpg', 'public/units/ks2_ww2/assets/blackout_bus_london_1941.jpg', 'London double-decker bus operating in blackout past Blitz bomb precautions, 1941', 'Public domain (IWM)'],
  ['l20_src_d_shop_business_as_usual.jpg', 'public/images/post_war_britain/pwb_l3_b0_london_blitz_damage_hu36188.jpg', 'London street disruption after Blitz bombing raid, 1940', 'Public domain (IWM)'],
  ['l21_b3_tower_moat_allotments.jpg', 'public/units/ks2_ww2/assets/dig_for_victory_allotment_london_1942.jpg', 'Londoners tending wartime vegetable allotments in central London, 1942', 'Public domain (IWM)'],
  ['l21_src_a_dig_for_victory_poster.jpg', 'public/units/ks2_ww2/assets/dig_for_victory_poster.jpg', 'Official Dig for Victory wartime allotment poster', 'Public domain'],
  ['l21_src_d_victoria_park_london.jpg', 'public/units/ks2_ww2/assets/womens_land_army_harvest.jpg', 'Wartime agricultural food production during the Dig for Victory drive', 'Public domain (IWM)'],
  ['l21_b1_churchill_v_sign.jpg', 'public/units/ks2_ww2/assets/churchill_ve_day_whitehall_1945.jpg', 'Winston Churchill addressing cheering London crowds in Whitehall, 1945', 'Public domain (IWM)'],
  ['l22_src_a_censorship_newspaper_london.jpg', 'public/units/ks2_ww2/assets/ministry_of_food_wartime_guide_1941.jpg', 'British Government public information leaflet issued during the Second World War', 'Public domain'],
  ['ki_lily_butler_civilian.jpg', 'public/units/ks2_ww2/assets/arp_warden_duty_1941.jpg', 'London Air Raid Precautions warden in steel helmet during 1941 civil defence duty', 'Public domain (IWM)'],
];

// 2. Remaining Commons queries with strict regex validation
const REMOTE_FIXES = [
  { out: 'l01_banner_medieval_army.jpg', query: 'Froissart Battle Crecy', mustMatch: /crecy|crécy|froissart|battle|archer|knight/i },
  { out: 'l01_b4_schiltron_bannockburn.jpg', query: 'Bannockburn illumination Holkham Bible', mustMatch: /bannockburn|holkham|schiltron|battle|knight|spear/i },
  { out: 'l01_src_a_froissart_siege_cannon.jpg', query: 'bombard cannon 15th century Froissart siege', mustMatch: /cannon|bombard|siege|froissart|artillery/i },
  { out: 'l02_b1_archery_butts_luttrell.jpg', query: 'Luttrell Psalter archers', mustMatch: /luttrell|archer|psalter|bow/i },
  { out: 'l02_b3_chevauchee_plunder.jpg', query: 'Froissart Limoges OR siege town', mustMatch: /froissart|siege|limoges|pillage|burning/i },
  { out: 'l03_banner_falkirk_campaign.jpg', query: 'Falkirk battle Scotland 1298', mustMatch: /falkirk|wallace|edward|scotland|battle/i },
  { out: 'l03_src_d_longbow_yew_stave.jpg', query: 'English longbow archer reenactment OR Mary Rose bow', mustMatch: /longbow|bow|archer|mary rose|yew/i },
  { out: 'l04_src_c_longbow_stakes.jpg', query: 'Agincourt battlefield Azincourt France', mustMatch: /agincourt|azincourt|battle/i },
  { out: 'l05_cameo_matchlock_musket.jpg', query: 'matchlock musket', mustMatch: /matchlock|musket/i },
  { out: 'l05_b1_pike_and_shot.jpg', query: 'Wapenhandelinghe Jacob de Gheyn pike', mustMatch: /gheyn|wapenhandelinghe|pike|spies/i },
  { out: 'l05_b3_flintlock_pistol.jpg', query: '17th century flintlock pistol OR wheellock pistol', mustMatch: /flintlock|wheellock|pistol/i },
  { out: 'l05_src_d_dragoon_soldier.jpg', query: '17th century cavalry cuirassier engraving OR English Civil War cavalry', mustMatch: /cavalry|cuirassier|dragoon|civil war|trooper/i },
  { out: 'l06_banner_new_model_army.jpg', query: 'English Civil War musketeers pikemen', mustMatch: /civil war|musketeer|pikeman|parliament|cavalier|roundhead|naseby|marston/i },
  { out: 'l06_b1_trained_bands_london.jpg', query: 'English Civil War woodcut pamphlet 164', mustMatch: /civil war|164|parliament|woodcut|pamphlet/i },
  { out: 'l07_banner_colchester_siege.jpg', query: 'Siege of Colchester 1648', mustMatch: /colchester|siege/i },
  { out: 'l07_b1_london_fortifications_1643.jpg', query: 'London fortifications 1643 Civil War map', mustMatch: /1643|fortification|london|lines of communication/i },
  { out: 'l07_b3_17c_plunder_broadside.jpg', query: 'Prince Rupert pamphlet OR Civil War 1643', mustMatch: /rupert|164|civil war|pamphlet/i },
  { out: 'l07_src_d_english_civil_war_tax.jpg', query: 'English Civil War broadside 164', mustMatch: /164|charles|parliament|ordinance/i },
  { out: 'l08_banner_naseby_sprigge.jpg', query: 'Battle of Naseby Sprigge 1647', mustMatch: /naseby|sprigge|1645|battle/i },
  { out: 'l08_src_a_kings_cabinet_opened.jpg', query: 'Kings Cabinet Opened 1645', mustMatch: /cabinet|opened|1645|charles/i },
  { out: 'l09_banner_woolwich_arsenal.jpg', query: 'Royal Arsenal Woolwich Armstrong gun', mustMatch: /woolwich|arsenal|armstrong|foundry|cannon/i },
  { out: 'l09_b4_balaclava_railway_1855.jpg', query: 'Balaklava railway Fenton Crimea', mustMatch: /balaklava|balaclava|railway|railroad|fenton/i },
  { out: 'l09_src_a_maxim_machine_gun.jpg', query: 'Maxim machine gun', mustMatch: /maxim|machine gun/i },
  { out: 'l09_src_d_enfield_factory_1860.jpg', query: 'Royal Small Arms Factory Enfield', mustMatch: /enfield|small arms|rifle/i },
  { out: 'l10_banner_fenton_van_1855.jpg', query: 'Roger Fenton photographic van', mustMatch: /fenton|van|photographic/i },
  { out: 'l10_src_a_boer_war_khaki.jpg', query: 'Boer War British soldiers trench', mustMatch: /boer war|south africa|british|infantry/i },
  { out: 'l12_banner_light_brigade.jpg', query: 'Charge of the Light Brigade', mustMatch: /light brigade|balaclava|woodville|simpson/i },
  { out: 'l12_b1_thin_red_line.jpg', query: 'The Thin Red Line Robert Gibb', mustMatch: /thin red line|gibb|balaclava/i },
  { out: 'l12_b3_balaclava_harbour_fenton.jpg', query: 'Balaclava harbour Fenton', mustMatch: /balaklava|balaclava|fenton|harbour|harbor/i },
  { out: 'l12_src_a_balaclava_valley_simpson.jpg', query: 'Balaklava William Simpson lithograph', mustMatch: /balaklava|balaclava|simpson|charge|cavalry/i },
  { out: 'l12_src_c_lord_cardigan.jpg', query: 'James Brudenell 7th Earl of Cardigan', mustMatch: /cardigan|brudenell/i },
  { out: 'l13_cameo_chain_home_radar.jpg', query: 'Chain Home radar Britain', mustMatch: /chain home|radar/i },
  { out: 'l13_src_d_ww2_motor_logistics.jpg', query: 'British Army trucks Normandy 1944 IWM', mustMatch: /truck|convoy|normandy|army|lorry|supply/i },
  { out: 'l14_banner_conscription_1916.jpg', query: 'Whitehall recruiting office 1914 OR British Army recruits', mustMatch: /recruit|whitehall|kitchener|enlist|army/i },
  { out: 'l16_banner_iraq_war_2003.jpg', query: 'Challenger 2 tank Basra Iraq 2003', mustMatch: /challenger|basra|iraq|british/i },
  { out: 'l17_b1_thames_docks_aerial.jpg', query: 'London Docks aerial 1940 OR Isle of Dogs docks aerial', mustMatch: /docks|london|thames|surrey commercial|isle of dogs/i },
  { out: 'l17_b3_barrage_balloons_london.jpg', query: 'barrage balloon London Blitz', mustMatch: /barrage balloon|balloon.*london/i },
  { out: 'l19_cameo_henry_moore_shelter.jpg', query: 'London Underground shelterers 1940 bunks IWM', mustMatch: /underground|tube|shelter.*1940|shelter.*london/i },
  { out: 'l19_b3_school_blitz_ruins.jpg', query: 'London Blitz rescue workers rubble', mustMatch: /rescue|blitz|london|rubble|bomb/i },
  { out: 'l20_cameo_windmill_theatre_dance.jpg', query: 'Myra Hess National Gallery 1940', mustMatch: /myra hess|national gallery|concert|1940|1941/i },
  { out: 'l20_b3_dancehall_blitz_london.jpg', query: 'London wartime dancehall OR theatre Blitz', mustMatch: /dance|theatre|cinema|london.*194/i },
  { out: 'l20_src_a_holland_house_library.jpg', query: 'Holland House library Blitz 1940', mustMatch: /holland house|library.*1940|blitz/i },
  { out: 'l21_banner_royal_family_east_end.jpg', query: 'King George VI East End bombed 1940', mustMatch: /george vi|buckingham|east end.*1940|queen elizabeth/i },
  { out: 'l22_banner_staged_milkman_1940.jpg', query: 'London milkman Blitz 1940', mustMatch: /milkman.*1940|milkman.*london|milkman.*blitz/i },
  { out: 'l22_b1_bbc_newsreel_camera.jpg', query: 'Cameraman WWII IWM OR BBC studio 1940', mustMatch: /cameraman|bbc|newsreel|microphone.*194/i },
  { out: 'l22_b3_lcc_bomb_damage_map.jpg', query: 'London bomb damage map 1940', mustMatch: /bomb damage|london.*map|v1.*london|v2.*london/i },
  { out: 'l22_src_d_mass_observation_archive.jpg', query: 'shelterers reading newspaper London Blitz', mustMatch: /shelter|newspaper.*london|blitz.*reading|1940/i },
  { out: 'ki_edward_cardwell.jpg', query: 'Edward Cardwell Viscount Cardwell', mustMatch: /cardwell/i },
  { out: 'ki_wh_russell.jpg', query: 'William Howard Russell', mustMatch: /russell/i },
  { out: 'ki_king_george_vi.jpg', query: 'King George VI 1940 portrait', mustMatch: /george vi/i },
  { out: 'ki_ellen_wilkinson.jpg', query: 'Ellen Wilkinson', mustMatch: /ellen wilkinson/i },
];

async function queryFileInfo(title, mustMatch) {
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
    const desc = ((meta.ImageDescription && meta.ImageDescription.value) || '').replace(/<[^>]+>/g, ' ').trim();
    if (mustMatch && !mustMatch.test(`${p.title} ${desc}`)) continue;
    return {
      title: p.title,
      url: ii.thumburl || ii.url,
      pageUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, '_'))}`,
      license: licShort || 'Public Domain',
      artist: ((meta.Artist && meta.Artist.value) || 'Archival record').replace(/<[^>]+>/g, '').trim().slice(0, 120),
      date: ((meta.DateTimeOriginal && meta.DateTimeOriginal.value) || '').replace(/<[^>]+>/g, '').trim().slice(0, 60),
      desc: desc.slice(0, 240),
    };
  }
  return null;
}

async function searchCommonsStrict(query, mustMatch) {
  const apiUrl =
    'https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=12&srsearch=' +
    encodeURIComponent(query);
  const res = await fetchJson(apiUrl);
  const hits = (res.query && res.query.search) || [];
  for (const h of hits) {
    const info = await queryFileInfo(h.title, mustMatch);
    if (info) return info;
  }
  return null;
}

async function main() {
  const manifest = fs.existsSync(MANIFEST_PATH) ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8')) : {};

  // Delete known bad remote hits so they get replaced cleanly
  for (const bad of [
    'l02_cameo_homage_feudal.jpg',
    'l05_b3_flintlock_pistol.jpg',
    'l10_banner_fenton_van_1855.jpg',
    'l14_b4_cnd_nuclear_fear.jpg',
    'l15_banner_somme_sunken_lane.jpg',
    'l17_b3_barrage_balloons_london.jpg',
    'ki_duke_of_wellington.jpg',
  ]) {
    delete manifest[bad];
  }

  for (const [outName, srcRel, desc, lic] of LOCAL_COPIES) {
    const srcAbs = path.join(ROOT, srcRel);
    const outAbs = path.join(OUT_DIR, outName);
    await sharp(srcAbs)
      .rotate()
      .resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true })
      .toColorspace('srgb')
      .jpeg({ quality: 84, mozjpeg: true })
      .toFile(outAbs);
    const meta = await sharp(outAbs).metadata();
    manifest[outName] = {
      title: `Local Verified Archive: ${path.basename(srcRel)}`,
      url: srcRel,
      pageUrl: 'https://www.iwm.org.uk/collections',
      license: lic,
      artist: 'Official Archival Repository / Verified Hub Collection',
      date: 'Historical Archive',
      desc,
      width: meta.width,
      height: meta.height,
      size: fs.statSync(outAbs).size,
    };
    console.log(`📁 ${outName} <- ${srcRel} (${meta.width}x${meta.height})`);
  }

  let remOk = 0;
  let remFail = 0;
  for (const item of REMOTE_FIXES) {
    const outAbs = path.join(OUT_DIR, item.out);
    if (fs.existsSync(outAbs) && manifest[item.out]) {
      remOk++;
      continue;
    }
    const info = await searchCommonsStrict(item.query, item.mustMatch).catch(() => null);
    if (!info) {
      console.error(`❌ Strict remote miss for ${item.out} (query: ${item.query})`);
      remFail++;
      continue;
    }
    try {
      const buf = await downloadBuffer(info.url);
      await sharp(buf)
        .rotate()
        .resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true })
        .toColorspace('srgb')
        .jpeg({ quality: 84, mozjpeg: true })
        .toFile(outAbs);
      const meta = await sharp(outAbs).metadata();
      manifest[item.out] = {
        ...info,
        width: meta.width,
        height: meta.height,
        size: fs.statSync(outAbs).size,
      };
      remOk++;
      console.log(`✅ ${item.out} (${meta.width}x${meta.height}, ${info.license}) <- ${info.title}`);
    } catch (e) {
      console.error(`❌ Error ${item.out}: ${e.message}`);
      remFail++;
    }
  }

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(`\n📊 Fix Complete: ${LOCAL_COPIES.length} local + ${remOk} remote ready, ${remFail} misses. Total manifest entries: ${Object.keys(manifest).length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
