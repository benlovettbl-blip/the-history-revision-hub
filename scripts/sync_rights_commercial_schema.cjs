#!/usr/bin/env node
/**
 * scripts/sync_rights_commercial_schema.cjs
 *
 * Deterministic, idempotent commercial schema hardening for `scripts/master_rights_database.json`:
 *   1. Normalises canonical `rights_status` across 100% of entries (incl. 223 `callsign_archive`
 *      `rights_tier` rows and 165 KS3 `license` rows), plus canonical `asset_path`/`repository`/
 *      `source_url`/`artifact_title`/`accession_id` where missing on `callsign_archive`.
 *   2. Applies Eyes-First & Wikimedia-API-verified provenance fixes for:
 *      - 4 `STOCK_AGENCY_BLOCKED` false positives (`ki_nicholas_ii.jpg`, 1900 Ernst von Liphart PD oil painting)
 *      - 1 `PD-UKGov` press photo (`l20_src_a_holland_house_library.jpg`, 1940 UK MoI Crown Copyright Expired)
 *      - 3 Bettmann Archive stock entries replaced in-place with Frank-Henri Jullien (1882–1938) PD Geneva photo
 *      - 36 `UNRECOGNISED_LICENSE` entries (20 HistoryStep IP studio graphics/maps, 5 Wikimedia Attribution,
 *        1 EU Parliament Open Reuse, 3 Bristol Bus Boycott CC BY-SA 4.0, 1 CND Peace Sign CC BY-SA 4.0,
 *        1 Crematorium IV ruins site photo CC BY-SA 4.0, 3 retired `trip_ypres` text-only fieldwork refs)
 *      - 4 verified CC0/PD-self 3D museum objects (Met Armada Medal CC0, Andreas Praefcke PD-self x2, Fuzzypeg PD-self)
 *      - 7 cross-unit duplicate `asset_path` licence conflicts reconciled deterministically
 *   3. Populates deterministic `photo_type` ("2d_scan"|"3d_object"|"photograph"|"vector_ip"|"text_extract")
 *      and `commercial_kdp_eligible` (true|false) across 100% of entries, with post-pass cross-unit
 *      canonicalisation guaranteeing 0 `photo_type` and 0 `commercial_kdp_eligible` duplicate conflicts.
 *
 * Usage:
 *   node scripts/sync_rights_commercial_schema.cjs --dry-run
 *   node scripts/sync_rights_commercial_schema.cjs --write
 */

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const {
  classifyCommercialLicense,
  check3DMuseumTrap,
  getDynamicCopyrightCutoffs,
} = require('./audit_kdp_commercial_rights.cjs');

const ROOT = path.resolve(__dirname, '..');
const DB_PATH = path.join(ROOT, 'scripts', 'master_rights_database.json');

function normAssetKey(p) {
  return String(p || '')
    .trim()
    .replace(/\\/g, '/')
    .replace(/^\/+/, '')
    .replace(/^public\//i, '')
    .toLowerCase();
}

// Eyes-First & Wikimedia-API verified exact-path overrides for photo_type
const EXPLICIT_PHOTO_TYPE = new Map([
  // 2D scans / paintings / engravings / prints / stamps / newspapers / flat diagrams
  ['images/russia_soviet_union/ki_nicholas_ii.jpg', '2d_scan'],
  ['images/individuals/oliver_cromwell.jpg', '2d_scan'],
  ['images/monarchy_religion_power/wives/catherine_parr.jpg', '2d_scan'],
  ['images/ks3_fbe/fbe_l3_cameo_oliver_cromwell_cooper.jpg', '2d_scan'],
  ['images/upgraded/ks3-empire-gw/sbe_l3_banner_relief_of_lucknow_1857.jpg', '2d_scan'],
  ['images/aqa_migration_empires/l10_banner_relief_of_lucknow_1857.jpg', '2d_scan'],
  ['images/warfare_british_society/l11_cameo_wellington.jpg', '2d_scan'],
  ['images/post_war_britain/cnd_symbol_design.png', '2d_scan'],
  ['images/ks3_med7/med7_l5_b4_walworth_smithfield_dagger_1381.jpg', '2d_scan'],
  ['images/ks3_med7/med7_l4_cameo_king_john_portrait.jpg', '2d_scan'],
  ['images/gw_ration_book.jpg', '2d_scan'],
  ['images/american_west/l08_sb_great_sioux_reservation_map_1868.png', '2d_scan'],
  ['images/weimar_versailles_losses_1919_map_auth.png', '2d_scan'],
  ['images/cold_war/berlin_blockade_air_corridors_map.png', '2d_scan'],
  ['images/ks2_victorian_britain/src_l1_b_penny_black_postage_stamp_1840.jpg', '2d_scan'],
  ['images/crime_punishment/kt5_penny_illustrated_inquest_sep1888.jpg', '2d_scan'],

  // Historical / documentary / architectural photographs (not 3D museum object studio shots)
  ['images/ks2_ww2/museum_02_baby_antigas_helmet_1940.jpg', 'photograph'],
  ['images/cme_new/kt1/cme_l3_s4_port_said_armour_iwm_1956.jpg', 'photograph'],
  ['images/warfare_british_society/ki_lily_butler_civilian.jpg', 'photograph'],
  ['images/aqa_elizabethan_england/l07_norwich_guildhall_tudor.jpg', 'photograph'],
  ['images/warfare_british_society/l04_src_c_longbow_stakes.jpg', 'photograph'],
  ['images/upgraded/ks3-modern/shoah_l5_src_e_crematorium_iv_ruins.jpg', 'photograph'],
  ['images/post_war_britain/pwb_l4_s3_tony_benn_portrait.jpg', 'photograph'],
  ['images/anti_jewish_boycott_1933.jpg', 'photograph'],
  ['images/gcse_cold_war/kennedy_west_berlin_1963.jpg', 'photograph'],
  ['images/warfare_british_society/l20_src_a_holland_house_library.jpg', 'photograph'],
  ['images/aqa_conflict_interwar/l08_src_b_haile_selassie_geneva_1936.jpg', 'photograph'],
  ['images/interwar_ww2/l02_src_a_haile_selassie_geneva_1936.jpg', 'photograph'],

  // Genuine 3D physical artefacts / museum objects / sculptures / coins / medals / plaques
  ['images/gw_dead_mans_penny.jpg', '3d_object'],
  ['images/medieval_england/source_e_becket_limoges_chasse.jpg', '3d_object'],
  ['images/henry_viii_ministers/q09_medieval_reliquary_casket.jpg', '3d_object'],
  ['images/roman_strigils.jpg', '3d_object'],
  ['images/monarchy_religion_power/armada_victory_medal_1588.jpg', '3d_object'],
  ['images/first_british_empire/museum_06_east_india_sugar_bowl_bm.jpg', '3d_object'],
  ['images/ks2_stone_to_iron_age/museum/museum_06_desborough_bronze_mirror.jpg', '3d_object'],
  ['images/first_british_empire/bengal_presidency_silver_rupee.jpg', '3d_object'],
  ['images/aqa_migration_empires/l09_s5_bengal_silver_rupee.jpg', '3d_object'],
  ['images/pre_1066_britain/pre1066_l4_cnut_penny.jpg', '3d_object'],
  ['images/first_british_empire/wedgwood_abolitionist_medallion_1786.jpg', '3d_object'],
  ['images/interwar_ww2/museum_01_soviet_agitprop_plate_1925.jpg', '3d_object'],
  ['images/age_of_revolutions/museum_06_votes_for_women_penny_bm.jpg', '3d_object'],
  ['images/callsigns/the-sutton-hoo-master.jpg', '3d_object'],
  ['images/first_british_empire/slave_trade_iron_shackles.jpg', '3d_object'],
  ['images/post_war_britain/wspu_hunger_strike_medal.jpg', '3d_object'],
  ['images/aqa_power_people/l13_s2_wspu_hunger_medal.jpg', '3d_object'],
  ['images/ks2_crime_and_punishment/museum/museum_04_bellarmine_witch_bottle.jpg', '3d_object'],
  ['images/ks2_romans/ki_emperor_hadrian_bust.jpg', '3d_object'],
  ['images/ks2_romans/museum/museum_04_hadrians_wall_enamelled_cup.jpg', '3d_object'],
  ['images/ks2_stone_to_iron_age/museum/museum_01_creswell_horse_rib.jpg', '3d_object'],
  ['images/ks2_stone_to_iron_age/museum/museum_04_ringlemere_gold_cup.jpg', '3d_object'],
  ['images/ks2_stone_to_iron_age/waterloo_bridge_horned_helmet.jpg', '3d_object'],
  ['images/ks2_stone_to_iron_age/snettisham_twisted_gold_torc.jpg', '3d_object'],
  ['images/becket_pilgrim_badge.jpg', '3d_object'],
  ['images/medieval_england/source_c_harold_godwinson_penny.jpg', '3d_object'],
  ['images/anglo_saxon_norman/ki_harold_godwinson_penny.jpg', '3d_object'],
  ['images/aqa_norman_england/ki_harold_godwinson.jpg', '3d_object'],
  ['images/ks3_aus/aus_l1_b2_gweagal_bark_shield_botany_bay_1770.jpg', '3d_object'],
  ['images/ks2_romans/museum/museum_03_claudius_bronze_head_suffolk.jpg', '3d_object'],
  ['images/ks2_anglo_saxons_vikings/museum/museum_01_isle_of_wight_square_brooch.jpg', '3d_object'],
  ['images/ks2_anglo_saxons_vikings/museum/museum_04_fuller_brooch_five_senses.jpg', '3d_object'],
  ['images/anglo_saxon_norman/q09_fuller_brooch_bm.jpg', '3d_object'],
  ['images/aqa_norman_england/l08_fuller_brooch.jpg', '3d_object'],
  ['images/pre_1066_britain/museum/pre1066_mus_fuller_brooch.jpg', '3d_object'],
  ['images/ks2_stone_to_iron_age/museum/museum_05_shropshire_sun_pendant.jpg', '3d_object'],
  ['images/ks2_crime_and_punishment/museum/museum_02_aethelwulf_gold_ring.jpg', '3d_object'],
  ['images/ocr_ancient/persia_cyrus_cylinder_bm.jpg', '3d_object'],
  ['images/ocr_ancient/persia_cyrus_cylinder_closeup.jpg', '3d_object'],
  ['images/ocr_ancient/persia_nabonidus_chronicle_bm.jpg', '3d_object'],
  ['images/ocr_ancient/persia_phoenician_warship_bm.jpg', '3d_object'],
  ['images/ocr_ancient/alex_babylon_diary_gaugamela.jpg', '3d_object'],
  ['images/ocr_ancient/cleo_armenia_denarius_rev.jpg', '3d_object'],
  ['images/warfare_british_society/ki_william_wallace.jpg', '3d_object'],
  ['images/warfare_british_society/l03_src_b_wallace_statue.jpg', '3d_object'],
  ['images/warfare_british_society/l04_b3_french_gendarme_armour.jpg', '3d_object'],
  ['images/pre_1066_britain/pre1066_l1_battersea_shield.jpg', '3d_object'],
  ['images/pre_1066_britain/pre1066_l1_bath_curse_tablet.jpg', '3d_object'],
  ['images/pre_1066_britain/pre1066_l5_edward_penny.jpg', '3d_object'],
  ['images/pre_1066_britain/museum/pre1066_mus_hunterston_brooch.jpg', '3d_object'],
  ['images/post_war_britain/bristol_bus_boycott_plaque.jpg', '3d_object'],
  ['images/aqa_migration_empires/l14_b3_bristol_bus_boycott_plaque.jpg', '3d_object'],
  ['images/migrants_britain/l15_b4_bristol_bus_boycott_plaque.jpg', '3d_object'],
]);

// Explicitly held commercial_kdp_eligible=false for modern 3D museum object photos lacking verified CC0/CC-BY/PD-self photographer release
const EXPLICIT_KDP_INELIGIBLE_PATHS = new Set([
  'images/gw_dead_mans_penny.jpg',
  'images/medieval_england/source_e_becket_limoges_chasse.jpg',
  'images/henry_viii_ministers/q09_medieval_reliquary_casket.jpg',
  'images/roman_strigils.jpg',
  'images/first_british_empire/bengal_presidency_silver_rupee.jpg',
  'images/aqa_migration_empires/l09_s5_bengal_silver_rupee.jpg',
  'images/pre_1066_britain/pre1066_l4_cnut_penny.jpg',
  'images/first_british_empire/wedgwood_abolitionist_medallion_1786.jpg',
  'images/age_of_revolutions/museum_06_votes_for_women_penny_bm.jpg',
  'images/callsigns/the-sutton-hoo-master.jpg',
  'images/first_british_empire/slave_trade_iron_shackles.jpg',
  'images/post_war_britain/wspu_hunger_strike_medal.jpg',
  'images/aqa_power_people/l13_s2_wspu_hunger_medal.jpg',
]);

// Strictly match HistoryStep / Hub-owned IP in rights_status (never archival repository mentions like "HistoryStep Archive / Dorset History Centre")
const VECTOR_IP_RIGHTS_RE = /historystep\s+ip|original\s+in-house|original\s+hub|original\s+platform\s+diagram|in-house\s+educational\s+diagram|d3-geo/i;
const FLAT_2D_CLASSIFY_RE = /\b(?:paintings?|oil\s+on|panel\s+painting|engravings?|etchings?|woodcuts?|lithographs?|watercolou?rs?|mezzotints?|aquatints?|fresco(?:es)?|tapestr(?:y|ies)|mosaics?|illuminat\w*|miniatures?|manuscripts?|charters?|treat(?:y|ies)|folios?|pamphlets?|broadsides?|newspapers?|front\s+page|illustrated\s+paper|posters?|cartoons?|caricatures?|maps?|atlases?|atlas|charts?|plans?|diagrams?|drawings?|sketch(?:es)?|prints?|frontispieces?|title\s+pages?|proclamations?|decrees?|ledgers?|banknotes?|stamps?|postage\s+stamp|scrolls?|codex|bayeux|murals?|billboards?|leaflets?|flyers?|sheet\s+music|postcards?|book\s+illustrations?|illustrations?|ration\s+book)\b/i;
const PHOTO_SCENE_RE = /\b(?:photographs?|photos?|daguerreotypes?|bundesarchiv|imperial\s+war\s+museum|iwm|nara|signal\s+corps|war\s+office|ministry\s+of\s+information|press\s+photo|aerial\s+view|ruins|cemetery|cathedrals?|churches?|castles?|palaces?|factor(?:y|ies)|soldiers|troops|marines|infantry|cavalry|rall(?:y|ies)|march(?:es)?|protests?|demonstrations?|tanks|aircraft|battleships?|submarines?|trench(?:es)?|bombers?|evacuees|refugees|prisoners|parades?|barricades?|conferences?|summits?|speech(?:es)?|crowds?|streets?|harbou?rs?|stations?|dockyards?|hospitals?|wards?|classrooms?|clinics?|laborator(?:y|ies)|airfields?|bunkers?|checkpoint|olympic|gold-medal|gold\s+medal\s+winner|royal\s+albert\s+hall|agora|epidaurus|theatre\s+of|amphitheatre)\b/i;
const OBJECT_3D_CLASSIFY_RE = /\b(?:statues?|sculptures?|marble\s+bust|bronze\s+bust|\bbust\b|coins?|silver\s+penn(?:y|ies)|defaced\s+penny|denarius|tetradrachm|stater|shillings?|rupees?|medallions?|hunger\s+strike\s+medal|reward\s+medal|brooch(?:es)?|finger\s+ring|gold\s+ring|pendants?|horned\s+helmet|sutton\s+hoo\s+helmet|shields?|swords?|daggers?|axes?|spears?|cuirass|plate\s+armour|vases?|amphorae?|kraters?|sugar\s+bowl|bowls?|pottery|ceramics?|terracotta|jars?|urns?|goblets?|chalices?|reliquar(?:y|ies)|caskets?|chasse|sarcophagus|mumm(?:y|ies)|steles?|obelisks?|carved\s+stone|stone\s+relief|palace\s+relief|clay\s+cuneiform|cuneiform\s+tablets?|curse\s+tablets?|cylinders?|shabtis?|amulets?|figurines?|(?:death|gold|burial|funerary|jade|ceremonial|bronze|iron|copper|plague|theatre)\s+mask|bronze\s+mirror|pilgrim\s+souvenir\s+badge|strigils?|aryballos|memorial\s+plaque|bronze\s+relief\s+plaque|brass\s+plaque|benin\s+plaque|commemorative\s+plaque|artefacts?|artifacts?|hoards?|manacles|shackles|witch\s+bottle|porcelain\s+plate|chessm[ae]n|ivory|torcs?|enamelled\s+cup|gold\s+cup|horse\s+rib)\b/i;

function extractEarliestYear(...strs) {
  for (const raw of strs) {
    const s = String(raw || '');
    if (!s) continue;
    if (/\bBC\b|\bBCE\b/i.test(s)) return -500;
    const cent = s.match(/\b(\d{1,2})(?:st|nd|rd|th)[-–\s]+(?:to\s+\d{1,2}(?:st|nd|rd|th)\s+)?centur(?:y|ies)(?:\s+AD)?\b/i);
    if (cent) {
      const c = Number(cent[1]);
      if (c >= 1 && c <= 21) return (c - 1) * 100 + 50;
    }
    const m = s.match(/\b(1[0-9]{3}|20[0-2][0-9])\b/);
    if (m) return Number(m[1]);
  }
  return null;
}

function inferPhotoType(src, normPath) {
  if (!normPath) return 'text_extract';
  if (normPath.endsWith('.svg')) return 'vector_ip';
  if (EXPLICIT_PHOTO_TYPE.has(normPath)) return EXPLICIT_PHOTO_TYPE.get(normPath);

  const rs = String(src.rights_status || '');
  const repo = String(src.repository || '');
  const creator = String(src.creator || '');
  const title = String(src.artifact_title || src.title || '');
  const combined = `${title} ${src.source_type || ''} ${rs}`;

  // Vector / Hub IP ONLY when rights_status explicitly declares Hub/original studio IP
  if (VECTOR_IP_RIGHTS_RE.test(rs)) return 'vector_ip';

  // Explicit bust/statue/sculpture/museum-3D artefacts beat generic "portrait" wording
  if (/\b(?:marble\s+bust|bronze\s+bust|stone\s+bust|statue|sculpture|chessm[ae]n|benin\s+.*plaque|brass\s+plaque|witch\s+bottle|enamelled\s+cup|gold\s+cup|twisted\s+gold\s+torc|horned\s+helmet|horse\s+rib)\b/i.test(`${title} ${normPath}`)) {
    return '3d_object';
  }

  // Flat 2D artworks / prints / manuscripts / maps / newspapers / stamps
  if (
    FLAT_2D_CLASSIFY_RE.test(title) ||
    /\bportrait\b/i.test(title) && !/\b(?:bust|statue|sculpture|photograph|photo)\b/i.test(title) && (extractEarliestYear(src.date, src.date_created, title, normPath) || 9999) < 1850 ||
    /PD-Art|oil\s+on|painting|engraving|woodcut|lithograph|manuscript/i.test(rs)
  ) {
    return '2d_scan';
  }

  const yr = extractEarliestYear(src.date, src.date_created, title, normPath);

  // Before photography existed (1839): 3D object photo, outdoor architectural site photo, or 2D scan of artwork/document
  if (yr !== null && yr < 1839) {
    if (/\b(?:ruins|cathedral|church|castle|palace|abbey|tower|wall|site|amphitheatre|theatre|agora|epidaurus|colosseum|parthenon|pyramid|temple|stonehenge|hadrian'?s\s+wall|guildhall|royal\s+albert\s+hall)\b/i.test(title) && !FLAT_2D_CLASSIFY_RE.test(title)) {
      return 'photograph';
    }
    if (OBJECT_3D_CLASSIFY_RE.test(title) && !/penny\s+black|penny\s+illustrated/i.test(title)) {
      return '3d_object';
    }
    return '2d_scan';
  }

  // Historical archival war/press photographs (IWM/NARA/Bundesarchiv/Crown Copyright)
  if (yr !== null && yr >= 1839 && /crown\s+copyright|imperial\s+war\s+museum|iwm|bundesarchiv|nara|signal\s+corps|war\s+office|ministry\s+of\s+information|official\s+photographer/i.test(`${repo} ${rs} ${creator}`)) {
    return 'photograph';
  }

  if (OBJECT_3D_CLASSIFY_RE.test(title) && !PHOTO_SCENE_RE.test(title) && !/penny\s+black|penny\s+illustrated|gold-medal/i.test(title)) {
    return '3d_object';
  }
  if (PHOTO_SCENE_RE.test(`${title} ${repo} ${rs}`)) {
    return 'photograph';
  }
  if (FLAT_2D_CLASSIFY_RE.test(combined)) {
    return '2d_scan';
  }
  return 'photograph';
}

function applyTargetedFixes(unitKey, idx, src) {
  const changes = [];
  const normPath = normAssetKey(src.asset_path || src.local_file || src.image_path || '');

  // 1. Canonicalise schema fields on callsign_archive & 4 KS3 units lacking `rights_status`
  if (!src.rights_status) {
    if (src.rights_tier) {
      src.rights_status = String(src.rights_tier).trim();
      delete src.rights_tier;
      changes.push('rights_tier->rights_status');
    } else if (src.license) {
      src.rights_status = String(src.license).trim();
      changes.push('license->rights_status');
    } else if (src.license_tier) {
      src.rights_status = String(src.license_tier).trim();
      changes.push('license_tier->rights_status');
    }
  }
  if (unitKey === 'callsign_archive') {
    if (!src.asset_path && src.local_file) {
      src.asset_path = '/' + String(src.local_file).replace(/^\/+/, '');
      changes.push('local_file->asset_path');
    }
    if (!src.repository && src.archive) {
      src.repository = src.archive;
      changes.push('archive->repository');
    }
    if (!src.source_url && src.url) {
      src.source_url = src.url;
      changes.push('url->source_url');
    }
    if (!src.artifact_title && src.title) {
      src.artifact_title = src.title;
      changes.push('title->artifact_title');
    }
    if (!src.accession_id && src.catalogue_id) {
      src.accession_id = src.catalogue_id;
      changes.push('catalogue_id->accession_id');
    }
  } else {
    if (!src.artifact_title && src.title) {
      src.artifact_title = src.title;
      changes.push('title->artifact_title');
    }
  }

  // 2. Fix 4 STOCK_AGENCY_BLOCKED false positives (Ernst von Liphart 1900 PD oil painting)
  if (normPath === 'images/russia_soviet_union/ki_nicholas_ii.jpg' && /getty\s+images/i.test(String(src.repository || ''))) {
    src.creator = 'Ernst Friedrich von Liphart (1847–1932)';
    src.date = '1900';
    src.repository = 'State Hermitage Museum / Wikimedia Commons';
    src.rights_status = 'Public Domain (Author died 1932 — PD-Art / Term Expired Worldwide)';
    changes.push('fix_stock_false_positive_nicholas_ii');
  }

  // 2b. Fix Holland House Library 1940 (verified PD-UKGov Crown Copyright released by UK MoI Press & Censorship Bureau)
  if (normPath === 'images/warfare_british_society/l20_src_a_holland_house_library.jpg' && /getty|hulton/i.test(String(src.creator || ''))) {
    src.creator = 'Harrison (Press & Censorship Bureau, UK Ministry of Information, 23 October 1940)';
    src.repository = 'UK Ministry of Information / Wikimedia Commons (File:Holland_House_library_after_an_air_raid.jpg)';
    src.rights_status = 'Public Domain — UK Crown Copyright Expired (CDPA 1988 s.163; Released Oct 1940 by UK Ministry of Information)';
    changes.push('fix_holland_house_pd_ukgov');
  }

  // 2c. Replace Bettmann Archive Haile Selassie Geneva 1936 provenance with verified Frank-Henri Jullien (1882–1938) PD glass-plate scan
  if (
    (normPath === 'images/aqa_conflict_interwar/l08_src_b_haile_selassie_geneva_1936.jpg' ||
      normPath === 'images/interwar_ww2/l02_src_a_haile_selassie_geneva_1936.jpg') &&
    /bettmann/i.test(`${src.creator || ''} ${src.repository || ''} ${src.source_url || ''}`)
  ) {
    src.artifact_title = 'Emperor Haile Selassie Addressing the Extraordinary Assembly of the League of Nations in Geneva (June 1936)';
    src.creator = 'Frank-Henri Jullien (1882–1938)';
    src.date = '30 June 1936';
    src.repository = 'Centre d’iconographie de la Bibliothèque de Genève / Wikimedia Commons';
    src.accession_id = 'vg n13x18 12173';
    src.source_url = 'https://commons.wikimedia.org/wiki/File:Vg_n13x18_12173.jpg';
    src.rights_status = 'Public Domain (Photographer Frank-Henri Jullien died 1938 — Term Expired Worldwide)';
    changes.push('replace_bettmann_haile_selassie_jullien_pd');
  }

  // 3. Fix 36 UNRECOGNISED_LICENSE entries
  const rs = String(src.rights_status || '').trim();

  if (
    /^Original In-House Studio Creation/i.test(rs) ||
    /^Original Hub Intellectual Property/i.test(rs) ||
    /^Original Platform Diagram/i.test(rs) ||
    (normPath === 'images/triangular_trade.png' && /Open Educational Resource/i.test(rs))
  ) {
    const isMap = /map|cartograph|route/i.test(`${src.artifact_title || src.title || ''} ${src.repository || ''} ${normPath}`);
    src.rights_status = isMap
      ? 'HistoryStep IP — Original Educational Cartography (Natural Earth Public Domain Coastlines; 100% Commercial Clearance)'
      : 'HistoryStep IP — Original In-House Educational Graphic (100% Commercial Clearance)';
    changes.push('normalise_historystep_ip');
  }

  if (/Free Commercial Attribution License \(Wikimedia VRTS/i.test(rs)) {
    src.rights_status = 'Creative Commons Attribution-Equivalent (Wikimedia Attribution / VRTS Confirmed — Romanian National Archives; Commercial Use Permitted)';
    changes.push('normalise_wikimedia_attribution_vrts');
  } else if (/^Attribution Only \(Commercial Use Permitted with Attribution to Dmitry Kuzmin\)$/i.test(rs)) {
    src.rights_status = 'Creative Commons Attribution-Equivalent (Wikimedia Attribution — Commercial Use Permitted with Attribution to Dmitry Kuzmin)';
    changes.push('normalise_wikimedia_attribution_kuzmin');
  } else if (/^Attribution \(Commercial Use Permitted\)$/i.test(rs) && normPath === 'images/maos_china/l15_banner_barefoot_doctor.jpg') {
    src.rights_status = 'Creative Commons Attribution-Equivalent (Wikimedia Attribution — WHO Photo by D. Henrioud; Commercial Use Permitted)';
    changes.push('normalise_wikimedia_attribution_who');
  }

  if (
    (normPath === 'images/post_war_britain/bristol_bus_boycott_plaque.jpg' ||
      normPath === 'images/aqa_migration_empires/l14_b3_bristol_bus_boycott_plaque.jpg') &&
    !/CC BY-SA/i.test(rs)
  ) {
    src.creator = 'Jack Whittaker (Photograph); Bristol Bus Station Commemorative Plaque (2014)';
    src.repository = 'Wikimedia Commons (File:BristolBusBoycottPlaque.jpg) / Bristol Bus Station';
    src.accession_id = 'File:BristolBusBoycottPlaque.jpg';
    src.source_url = 'https://commons.wikimedia.org/wiki/File:BristolBusBoycottPlaque.jpg';
    src.rights_status = 'CC BY-SA 4.0 (Creative Commons Attribution-ShareAlike 4.0 — Commercial Use Permitted; UK CDPA 1988 s.62 Public Realm Plaque)';
    changes.push('normalise_bristol_plaque_cc_by_sa');
  }

  if (normPath === 'images/post_war_britain/cnd_symbol_design.png' && !/CC BY-SA/i.test(rs)) {
    src.creator = 'Gerald Holtom (1958 design); proportional diagram by Schuminweb & JSSadin / JerryScotts';
    src.repository = 'Wikimedia Commons (File:Peace Sign - with dimensions.png)';
    src.accession_id = 'File:Peace Sign - with dimensions.png';
    src.source_url = 'https://commons.wikimedia.org/wiki/File:Peace_Sign_-_with_dimensions.png';
    src.rights_status = 'CC BY-SA 4.0 (Creative Commons Attribution-ShareAlike 4.0 — Commercial Use Permitted)';
    changes.push('normalise_cnd_diagram_cc_by_sa');
  }

  if (normPath === 'images/upgraded/ks3-modern/shoah_l5_src_e_crematorium_iv_ruins.jpg' && /^Wikimedia Commons Free License/i.test(rs)) {
    src.rights_status = 'CC BY-SA 4.0 (Wikimedia Commons Site Photograph — Commercial Use Permitted with Attribution)';
    changes.push('normalise_crematorium_iv_cc_by_sa');
  }

  if (unitKey === 'trip_ypres' && !normPath) {
    if (/VDK Open Documentation/i.test(rs)) {
      src.rights_status = 'Statutory Fair Dealing — Criticism, Review & Quotation (UK CDPA 1988 s.30(1ZA); Non-Image Fieldwork Reference — VDK Archive)';
      changes.push('normalise_trip_ypres_vdk_ref');
    } else if (/Talbot House Heritage Trust Open Historical Record/i.test(rs)) {
      src.rights_status = 'Public Domain (1915 Historical Text Citation — Non-Image Fieldwork Reference; Talbot House Archive)';
      changes.push('normalise_trip_ypres_talbot_pd');
    } else if (/Open Educational License \/ In Flanders Fields/i.test(rs)) {
      src.rights_status = 'Statutory Fair Dealing — Criticism, Review & Quotation (UK CDPA 1988 s.30(1ZA); Non-Image Fieldwork Reference — IFFM)';
      changes.push('normalise_trip_ypres_iffm_ref');
    }
  }

  // 4. Verified open-licence 3D museum objects (Met CC0 & Wikimedia PD-self photographers)
  if (normPath === 'images/monarchy_religion_power/armada_victory_medal_1588.jpg' && !/CC0/i.test(String(src.rights_status || ''))) {
    src.repository = 'Metropolitan Museum of Art, New York';
    src.accession_id = src.accession_id || 'MET 65.256 (DP-180-159)';
    src.source_url = 'https://www.metmuseum.org/art/collection/search/207038';
    src.rights_status = 'CC0 1.0 Universal Public Domain Dedication / Public Domain (Created 1588 — CDPA 1988)';
    changes.push('sync_armada_medal_met_cc0');
  }
  if (normPath === 'images/first_british_empire/museum_06_east_india_sugar_bowl_bm.jpg' && !/PD-self|Praefcke/i.test(String(src.rights_status || ''))) {
    src.creator = 'English glassworks (c. 1820–1830); Photograph: Andreas Praefcke (PD-self)';
    src.rights_status = 'Public Domain — PD-self (Released by photographer Andreas Praefcke; Wikimedia Commons)';
    changes.push('verify_sugar_bowl_praefcke_pd_self');
  }
  if (normPath === 'images/interwar_ww2/museum_01_soviet_agitprop_plate_1925.jpg' && !/PD-self|Praefcke/i.test(String(src.rights_status || ''))) {
    src.creator = 'State Porcelain Factory (1925, after S. Chekhonin); Photograph: Andreas Praefcke (PD-self)';
    src.rights_status = 'Public Domain — PD-self (Released by photographer Andreas Praefcke; Wikimedia Commons)';
    changes.push('verify_soviet_plate_praefcke_pd_self');
  }
  if (normPath === 'images/ks2_stone_to_iron_age/museum/museum_06_desborough_bronze_mirror.jpg' && !/PD-self/i.test(String(src.rights_status || ''))) {
    src.rights_status = 'Public Domain — PD-self (Released by photographer Fuzzypeg; Wikimedia Commons)';
    changes.push('verify_desborough_mirror_fuzzypeg_pd_self');
  }
  if (normPath === 'images/age_of_revolutions/museum_06_votes_for_women_penny_bm.jpg' && !/British Museum/i.test(String(src.repository || ''))) {
    src.repository = 'British Museum / Wikimedia Commons';
    changes.push('normalise_suffragette_penny_bm_repo');
  }

  // 5. Reconcile all 7 cross-unit duplicate asset_path licence conflicts deterministically
  if (normPath === 'images/anti_jewish_boycott_1933.jpg' && !/CC BY-SA/i.test(String(src.rights_status || ''))) {
    src.rights_status = 'Creative Commons Attribution-ShareAlike 3.0 Germany (CC BY-SA 3.0 DE — Bundesarchiv Bild 102-14516)';
    changes.push('reconcile_dup_boycott_1933');
  }
  if (normPath === 'images/gcse_cold_war/kennedy_west_berlin_1963.jpg' && !/CC BY-SA/i.test(String(src.rights_status || ''))) {
    src.creator = 'Walter Schmitt (Bundesarchiv B 145 Bild-F015843-0010)';
    src.repository = 'German Federal Archives (Bundesarchiv) / Wikimedia Commons';
    src.source_url = 'https://commons.wikimedia.org/wiki/File:Bundesarchiv_B_145_Bild-F015843-0010,_Berlin,_Staatsbesuch_Pr%C3%A4sident_der_USA,_Kennedy.jpg';
    src.rights_status = 'CC BY-SA 3.0 DE (Bundesarchiv B 145 Bild-F015843-0010 — Commercial Use Permitted with Attribution)';
    changes.push('reconcile_dup_kennedy_berlin_1963');
  }
  if (normPath === 'images/ks3_med7/med7_l4_cameo_king_john_portrait.jpg' && /CC BY-SA/i.test(String(src.rights_status || ''))) {
    src.creator = 'Cassell, Petter & Galpin (Cassell’s Illustrated History of England, Vol. I, p. 252, c. 1865)';
    src.repository = 'Wikimedia Commons (File:P252-King_John.jpg)';
    src.source_url = 'https://commons.wikimedia.org/wiki/File:P252-King_John.jpg';
    src.rights_status = 'Public Domain (Published in London c. 1865 — Copyright Expired Worldwide)';
    changes.push('reconcile_dup_king_john_engraving');
  }
  if (normPath === 'images/weimar_versailles_losses_1919_map_auth.png' && !/CC BY-SA/i.test(String(src.rights_status || ''))) {
    src.source_url = 'https://commons.wikimedia.org/wiki/File:German_losses_after_WWI.svg';
    src.rights_status = 'Creative Commons Attribution-ShareAlike 2.5 (CC BY-SA 2.5 — Commercial Use Permitted with Attribution)';
    changes.push('reconcile_dup_versailles_map');
  }
  if (normPath === 'images/cold_war/berlin_blockade_air_corridors_map.png' && !/CC BY-SA/i.test(String(src.rights_status || ''))) {
    src.repository = 'Wikimedia Commons';
    src.rights_status = 'Creative Commons Attribution-ShareAlike 3.0 (CC BY-SA 3.0 — Commercial Use Permitted with Attribution)';
    changes.push('reconcile_dup_berlin_corridors_map');
  }
  if (normPath === 'images/post_war_britain/pwb_l4_s3_tony_benn_portrait.jpg' && !/CC BY-SA/i.test(String(src.rights_status || ''))) {
    src.creator = 'Isujosh (Wikimedia Commons)';
    src.repository = 'Wikimedia Commons (File:Tony_Benn2.jpg)';
    src.source_url = 'https://commons.wikimedia.org/wiki/File:Tony_Benn2.jpg';
    src.rights_status = 'Creative Commons Attribution-ShareAlike 3.0 Unported (CC BY-SA 3.0)';
    changes.push('reconcile_dup_tony_benn');
  }
  if (normPath === 'images/ks2_crime_and_punishment/museum/museum_04_bellarmine_witch_bottle.jpg' && !/CC BY-SA/i.test(String(src.rights_status || ''))) {
    src.creator = 'Rhenish Potter (Photograph by Ethan Doyle White)';
    src.repository = 'Wikimedia Commons (File:Witch_Bottle_on_display_in_the_London_Guildhall.jpg)';
    src.source_url = 'https://commons.wikimedia.org/wiki/File:Witch_Bottle_on_display_in_the_London_Guildhall.jpg';
    src.rights_status = 'Creative Commons Attribution-ShareAlike 4.0 (CC BY-SA 4.0)';
    changes.push('reconcile_dup_witch_bottle');
  }

  return changes;
}

function main() {
  const write = process.argv.includes('--write');
  const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  const cutoffs = getDynamicCopyrightCutoffs();

  let total = 0;
  const changeCounts = {};
  const photoTypeCounts = {};
  let kdpTrue = 0;
  let kdpFalse = 0;
  const newlyFlagged3D = [];

  // Pass 1: apply targeted fixes and infer per-row photo_type
  const byNormPath = new Map();
  const allRows = [];
  for (const [uk, uo] of Object.entries(db.units || {})) {
    const uid = uo.unit_id || uk;
    const sources = uo.sources || [];
    for (let i = 0; i < sources.length; i++) {
      const s = sources[i];
      total++;
      const ch = applyTargetedFixes(uk, i, s);
      for (const c of ch) changeCounts[c] = (changeCounts[c] || 0) + 1;
      const normPath = normAssetKey(s.asset_path || s.local_file || s.image_path || '');
      const pt = inferPhotoType(s, normPath);
      s.photo_type = pt;
      const rowRef = { uk, uid, i, s, normPath };
      allRows.push(rowRef);
      if (normPath) {
        if (!byNormPath.has(normPath)) byNormPath.set(normPath, []);
        byNormPath.get(normPath).push(rowRef);
      }
    }
  }

  // Pass 2: cross-unit canonical photo_type convergence (specificity order: explicit > vector_ip > 3d_object > 2d_scan > photograph)
  const PT_PRIORITY = { vector_ip: 4, '3d_object': 3, '2d_scan': 2, photograph: 1, text_extract: 0 };
  let convergedPhotoTypes = 0;
  for (const [normPath, rows] of byNormPath.entries()) {
    if (rows.length <= 1) continue;
    let winner;
    if (EXPLICIT_PHOTO_TYPE.has(normPath)) {
      winner = EXPLICIT_PHOTO_TYPE.get(normPath);
    } else {
      // Pick majority vote; break ties by specificity (2d_scan/3d_object over fallback photograph)
      const tally = {};
      for (const r of rows) tally[r.s.photo_type] = (tally[r.s.photo_type] || 0) + 1;
      winner = Object.keys(tally).sort((a, b) => (tally[b] - tally[a]) || ((PT_PRIORITY[b] || 0) - (PT_PRIORITY[a] || 0)))[0];
    }
    for (const r of rows) {
      if (r.s.photo_type !== winner) {
        r.s.photo_type = winner;
        convergedPhotoTypes++;
      }
    }
  }
  if (convergedPhotoTypes > 0) changeCounts.converged_cross_unit_photo_type = convergedPhotoTypes;

  // Pass 3: compute commercial_kdp_eligible deterministically (and fail-closed across duplicate normPaths)
  for (const { uk, uid, i, s, normPath } of allRows) {
    photoTypeCounts[s.photo_type] = (photoTypeCounts[s.photo_type] || 0) + 1;
    const rs = String(s.rights_status || '').trim();
    const cls = classifyCommercialLicense(rs, {
      format: 'ebook',
      repository: s.repository || '',
      sourceUrl: s.source_url || '',
      creator: s.creator || '',
      cutoffs,
    });
    const entryView = { ...s, __unitId: uid, __unitKey: uk, __rightsStatus: rs, __rawPath: s.asset_path || '' };
    const m3d = check3DMuseumTrap(entryView, cls);

    const kdpOk =
      s.commercial_use_permitted === true &&
      cls.ok &&
      m3d.ok &&
      !EXPLICIT_KDP_INELIGIBLE_PATHS.has(normPath);
    s.commercial_kdp_eligible = kdpOk;

    if (!m3d.ok && cls.ok) {
      newlyFlagged3D.push({ uk, i, path: normPath, title: String(s.artifact_title || s.title || '').slice(0, 65), repo: s.repository, rs });
    }
  }

  // Pass 4: fail-closed cross-unit commercial_kdp_eligible convergence
  let convergedKdp = 0;
  for (const [normPath, rows] of byNormPath.entries()) {
    if (rows.length <= 1) continue;
    if (rows.some((r) => r.s.commercial_kdp_eligible === false)) {
      for (const r of rows) {
        if (r.s.commercial_kdp_eligible !== false) {
          r.s.commercial_kdp_eligible = false;
          convergedKdp++;
        }
      }
    }
  }
  if (convergedKdp > 0) changeCounts.converged_cross_unit_kdp_ineligible = convergedKdp;

  for (const { s } of allRows) {
    if (s.commercial_kdp_eligible === true) kdpTrue++;
    else kdpFalse++;
  }

  console.log(`=== RIGHTS COMMERCIAL SCHEMA SYNC (${write ? 'WRITE' : 'DRY-RUN'}) ===`);
  console.log(`Total entries processed: ${total}`);
  console.log(`commercial_kdp_eligible: true=${kdpTrue} (${((kdpTrue * 100) / total).toFixed(2)}%), false=${kdpFalse} (${((kdpFalse * 100) / total).toFixed(2)}%)`);
  console.log(`photo_type distribution:`, photoTypeCounts);
  console.log(`Targeted fixes applied:`, changeCounts);
  console.log(`\nPD-labelled 3D Museum objects held ineligible for paid KDP (${newlyFlagged3D.length}):`);
  for (const x of newlyFlagged3D) {
    console.log(`  - [${x.uk}#${x.i}] ${x.path} | ${x.title} | ${x.repo}`);
  }

  if (write) {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2) + '\n', 'utf8');
    console.log(`\n✅ Updated ${DB_PATH}`);
  }
}

main();
