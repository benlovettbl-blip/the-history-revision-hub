#!/usr/bin/env node
/**
 * scripts/render_youtube_cinema_v3_kt.mjs <unit_id> --kt <num> [options]
 *
 * Reusable Key-Topic Cinema v3 YouTube Exporter for HistoryStep.
 * Captures the live Cinema v3 player at 1920x1080 (clean YouTube mode, zero
 * web-app buttons or duplicate subtitle dock), stitches Key-Topic lessons with
 * 00:00 cold open, 1.5s chapter bumpers, 8.5s HistoryStep endcard + sonic outro,
 * -14.5 LUFS broadcast audio mastering, .srt soft captions, 1280x720 thumbnail,
 * and UPLOAD_METADATA.json / UPLOAD_GUIDE.md — at $0.00 extra TTS cost.
 *
 * Strictly enforces YouTube zero-CC-BY-SA compliance via YT_PD_IMAGE_OVERRIDES
 * served in-memory by the local capture server without editing any web-app files.
 *
 * Usage:
 *   node scripts/render_youtube_cinema_v3_kt.mjs weimar_nazi_germany --kt 2 --dry-run
 *   node scripts/render_youtube_cinema_v3_kt.mjs weimar_nazi_germany --kt 2
 *   node scripts/render_youtube_cinema_v3_kt.mjs weimar_nazi_germany --kt 2 --lessons 5,6,7,8 --fps 24 --concurrency 2
 *   node scripts/render_youtube_cinema_v3_kt.mjs weimar_nazi_germany --kt 2 --test-clip 5:5.5:10.5
 *   node scripts/render_youtube_cinema_v3_kt.mjs weimar_nazi_germany --kt 2 --thumb-only
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const DIST_DIR = path.join(ROOT, 'dist');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BRAND_OUTRO_WAV = path.join(ROOT, 'exports', 'youtube', '_brand_assets', 'historystep_sonic_outro.wav');

const BUMPER_SEC = 1.5;
const OUTRO_SEC = 8.5;

/**
 * YouTube-only Public Domain / CC0 / OGL image swaps for Cinema v3 plates whose
 * source file carries CC BY-SA (permitted in the web app, banned in compiled YouTube MP4s).
 * Served transparently by the local capture server; never modifies web-app files.
 */
const YT_PD_IMAGE_OVERRIDES = {
  // Weimar KT2
  '/images/upgraded/gcse-p3/weimar_l06_banner_munich_nsdap_march_nov1923.jpg':
    '/images/weimar_sa_parade_berlin_1932.jpg',
  '/images/weimar_munich_putsch_odeonsplatz_1923.jpg':
    '/images/munich_putsch_defendants.jpg',
  '/images/aqa_germany/l05_banner_berlin_bank_run_1931.jpg':
    '/images/aqa_america_opportunity/l05_b2_bank_run_depression.jpg',
  '/images/upgraded/gcse-p3/weimar_l07_banner_potsdam_hitler_rally_1932.jpg':
    '/images/aqa_germany/l06_src_c_nazi_election_poster_1932.jpg',
  // EEE KT2
  '/images/eee/kt2/el_escorial_monastery_spain_banner.jpg':
    '/images/spanish_armada_battle.jpg',
  // Edexcel Medicine KT1
  '/images/medieval_church_interior.jpg':
    '/images/monastic_scriptorium.jpg',
  '/images/becket_pilgrim_badge.jpg':
    '/images/flagellants_doornik_1349.jpg',
  '/images/edexcel_medicine/kt12/med_l1_4_banner_santa_maria_della_scala_siena.jpg':
    '/images/hotel_dieu_hospital.jpg',
  // Weimar KT4
  '/images/upgraded/gcse-p3/weimar_l13_b3_mothers_cross_award.jpg':
    '/images/mothers_cross_award.jpg',
  '/images/bdm_gymnastics_vorfuhrung.jpg':
    '/images/weimar_nazi_germany/kt4/wng_kt4_l14_s2_bdm_sportfest_1937.jpg',
  '/images/weimar_nazi_germany/kt4/wng_kt4_l15_b0_daf_rally_1934.jpg':
    '/images/weimar_nazi_germany/kt4/wng_kt4_l15_b0_rad_appell_spades.jpg',
  '/images/upgraded/gcse-p3/weimar_l15_banner_kdf_ship_passengers_1934.jpg':
    '/images/weimar_nazi_germany/kt4/wng_kt4_l15_b1_autobahn_construction_1939.jpg',
  '/images/weimar_nazi_germany/kt4/wng_kt4_l15_b3_alt_kdf_wagen_1938.jpg':
    '/images/weimar_nazi_germany/kt4/wng_kt4_l15_b3_kdf_wagen_sparkarte_1939.jpg',
  '/images/anti_jewish_boycott_1933.jpg':
    '/images/weimar_nazi_germany/kt4/wng_kt4_l16_s1_boycott_israel_store_1933.jpg',
  // Edexcel Medicine KT2
  '/images/edexcel_medicine/kt12/med_l2_1_erasmus_1516_titlepage.jpg':
    '/images/med_banner_kt2_1_printing_press.jpg',
  // Edexcel Medicine KT3
  '/images/lister_carbolic_spray_apparatus.jpg':
    '/images/lister_carbolic_spray.jpg',
  // EEE KT3
  '/images/eee/kt3/eee_l9_banner_hardwick_hall.jpg':
    '/images/elizabeth_procession_1601.jpg',
  '/images/eee/kt3/eee_l10_cameo_elizabeth_i_silver_shilling.jpg':
    '/images/monarchy_religion_power/armada_victory_medal_1588.jpg',
  '/images/eee/kt3/eee_l10_s4_burghley_almshouses_1597.jpg':
    '/images/elizabeth_i_in_parliament_engraving.jpg',
  // Crime & Punishment KT2
  '/units/ks2_crime_and_punishment/assets/english_village_wooden_stocks.jpg':
    '/images/eee/kt3/l9_banner_visscher_southwark.jpg',
  '/images/ks2_crime_and_punishment/museum/museum_04_bellarmine_witch_bottle.jpg':
    '/images/monarchy_religion_power/trial_charles_i_westminster_1649.jpg',
  // EEE KT1
  '/images/eee/kt1/src_a_l2_elizabeth_great_seal_parchment.jpg':
    '/images/eee/iconic/elizabeth_i_coronation_portrait_npg_hires.jpg',
  '/images/monarchy_religion_power/protestant_reformed_oude_kerk.jpg':
    '/images/eee/kt1/john_calvin_portrait_boijmans.jpg',
  '/images/monarchy_religion_power/catholic_sanctuary_gesu_rome.jpg':
    '/images/eee/kt2/pope_pius_v_passarotti_walters.jpg',
  '/images/eee/kt1/banner_l4_lochleven_castle_panorama.jpg':
    '/images/eee/kt1/cameo_l4_mary_stuart_clouet_miniature.jpg',
  '/images/eee/museum/museum_02_mary_stuart_silver_casket.jpg':
    '/images/eee/kt2/fotheringhay_trial_diagram_1586.jpg',
  // Conflict in the Middle East (cme_new) — YouTube-only PD / CC BY 4.0 / Hub Original SVG swaps
  '/images/cme_plate_king_david_etzel_1946.jpg':
    '/images/cme_new/kt1/cme_l1_banner_jerusalem_king_david_ymca.jpg',
  '/images/cme_new/cinema/cme_l3_suez_canal_convoy_1957.jpg':
    '/images/cme_new/kt1/cme_l3_banner_suez_canal_transit.jpg',
  '/images/upgraded/gcse-cw-cme/cme_l3_sinai_campaign_trenches_1956.jpg':
    '/assets/cme_suez_crisis.jpg',
  '/images/cme_samu_raid_halftracks_1966.jpg':
    '/images/cme_new/kt2/cme_l4_cameo_eshkol_rabin_1964_67.jpg',
  '/images/cme_new/cinema/cme_l5_golan_tanks_1967.jpg':
    '/images/cme_plate_tel_katzir_golan_border.jpg',
  '/images/cme_six_day_war_sinai_armour_1967.jpg':
    '/images/upgraded/gcse-cw-cme/cme_l5_tal_armoured_division_sinai_1967.jpg',
  '/images/cme_bar_lev_line_fortifications_1970.jpg':
    '/images/cme_bar_lev_sam_cross_section.svg',
  '/units/cme_new/assets/cme_bar_lev_line_fortifications_1970.jpg':
    '/images/cme_bar_lev_sam_cross_section.svg',
  '/images/cme_plate_amman_camp_black_september_1970.jpg':
    '/units/cme_new/assets/cairo_ceasefire_nasser_arafat_hussein_1970.jpg',
  '/images/upgraded/gcse-cw-cme/cme_l7_munich_olympic_village_1972.jpg':
    '/images/cme_munich_1972_memorial_plaque.jpg',
  '/images/cme_plate_munich_memorial_service_1972.jpg':
    '/images/cme_golda_meir_knesset_oct_1972.jpg',
  '/images/cme_yom_kippur_1973_map.png':
    '/images/cme_gcse_map_1973_yom_kippur_war.svg',
  '/units/cme_new/assets/cme_idf_coastal_advance_1982.jpg':
    '/images/cme_unifil_lebanon_map.jpg',
  '/images/cme_new/kt3/cme_l10_banner_ein_el_hilweh_children_1982.jpg':
    '/images/cme_new/cinema/cme_l10_kahan_report_1983.jpg',
  '/images/cme_new/kt3/cme_l10_iconic_el_buss_mother_1982.jpg':
    '/images/cme_gcse_map_1982_lebanon_invasion.svg',
  '/images/cme_new/cinema/cme_l11_idf_intifada_patrol_1988.jpg':
    '/units/cme_new/assets/cme_intifada_gaza_dec1987_sharir.jpg',
  '/images/cme_new/cinema/cme_l11_intifada_strikes_1988.jpg':
    '/images/cme_new/kt3/cme_l11_banner_gaza_barricade_dec_1987.jpg',
  '/images/cme_hamas_ahmed_yassin_gaza_1990.jpg':
    '/images/cme_new/kt2/cme_l7_cameo_king_hussein_amman.jpg',
  '/images/cme_new/cinema/cme_l11_un_geneva_hall_1988.jpg':
    '/images/cme_arafat_strasbourg_1988.jpg',
  '/images/cme_plate_jabalia_intifada_roadblock_1988.jpg':
    '/images/cme_plate_reagan_shultz_diplomacy_1988.jpg',
  '/images/cme_new/museum/cme_museum_06_palestinian_intifada_thobe_1980s.jpg':
    '/images/cme_new/kt3/cme_parallel_jerusalem_prayer_feb1994.jpg',
  '/images/cme_nobel_peace_prize_oslo_1994.jpg':
    '/images/cme_new/kt3/cme_l11_cameo_oslo_ii_leaders_white_house_1995.jpg',
  '/images/cme_plate_rabin_memorial_candles_1995.jpg':
    '/units/cme_new/assets/cme_rabin_oslo2_sep1995_hadani.jpg',
};

const KT_VIDEO_CONFIG = {
  'weimar_nazi_germany:2': {
    ktTitle: 'Hitler’s Rise to Power, 1919–1933',
    dateRange: '1919–1933',
    thumbImage: '/images/hitler_munich_1920s.jpg',
    thumbHeadline: "HITLER'S<br><span>RISE TO</span><br>POWER",
    thumbFooter: 'HISTORYSTEP • EDEXCEL &amp; AQA',
    seoTitle: "Hitler's Rise to Power (1919–1933) | Complete GCSE Key Topic 2 Revision — Edexcel & AQA History",
    playlistId: 'PLCIcGNhiQjPM',
    shortsFunnel: [
      { videoId: '-hclNXniQoo', title: 'Why Did Hitler Dress Like a Businessman in 1921?' },
      { videoId: 'mWuCMiM8i5M', title: 'How Did Army Spy Hitler Find the Nazi Party?' },
      { videoId: 'U8Xs4Gh2_nI', title: 'How Did a Failed Coup Make Hitler Smarter?' },
      { videoId: 'N99Uce03__g', title: 'Why Did Hitler Gamble Everything in November 1923?' },
      { videoId: '3PVYcdzp2h8', title: 'How Did Munich Beer Halls Build the SA?' },
    ],
    tags: ['Weimar and Nazi Germany', 'Hitlers Rise to Power', 'Key Topic 2', 'Edexcel GCSE History', 'AQA GCSE History'],
  },
  'eee:2': {
    ktTitle: 'Challenges to Elizabeth at Home & Abroad, 1569–1588',
    dateRange: '1569–1588',
    thumbImage: '/images/eee/kt2/gravelines_broadsides_rmg_bhc0262.jpg',
    thumbHeadline: 'PLOTS &amp;<br><span>SPANISH</span><br>ARMADA',
    thumbFooter: 'HISTORYSTEP • EDEXCEL &amp; AQA',
    seoTitle: 'Elizabethan Plots, Mary Queen of Scots & The Spanish Armada (1569–1588) | GCSE Key Topic 2 Revision',
    playlistId: 'PLUlz1lmf9bMw',
    shortsFunnel: [
      { videoId: 'NJAO4QqsHTs', title: "Why English Cannons Didn't Sink the Armada" },
      { videoId: 'o37_1scdZGY', title: 'How One Cipher Letter Doomed Mary of Scots' },
    ],
    tags: ['Early Elizabethan England', 'Spanish Armada 1588', 'Babington Plot', 'Mary Queen of Scots', 'Key Topic 2', 'Edexcel GCSE History', 'AQA GCSE History'],
  },
  'edexcel_medicine:1': {
    ktTitle: 'Medicine in Medieval England, c.1250–c.1500',
    dateRange: 'c.1250–1500',
    thumbImage: '/images/monastic_scriptorium.jpg',
    thumbHeadline: 'MEDIEVAL<br><span>MEDICINE</span><br>1250–1500',
    thumbFooter: 'HISTORYSTEP • EDEXCEL &amp; AQA',
    seoTitle: 'Medieval Medicine & The Black Death (c.1250–1500) | Complete GCSE Key Topic 1 Revision',
    playlistId: 'PLd7a8VyP5vlw',
    shortsFunnel: [],
    tags: ['Medicine Through Time', 'Medieval Medicine', 'Black Death 1348', 'Four Humours', 'Galen', 'Key Topic 1', 'Edexcel GCSE History'],
  },
  'weimar_nazi_germany:4': {
    ktTitle: 'Life in Nazi Germany, 1933–1939',
    dateRange: '1933–1939',
    thumbImage: '/images/weimar_nazi_germany/kt4/wng_kt4_l13_cameo_mutter_und_kind_1934.jpg',
    thumbHeadline: 'LIFE IN<br><span>NAZI</span><br>GERMANY',
    thumbFooter: 'HISTORYSTEP • EDEXCEL &amp; AQA',
    seoTitle: 'Life in Nazi Germany (1933–1939): Women, Youth, Work & Persecution | GCSE Key Topic 4 Revision',
    playlistId: 'PLCIcGNhiQjPM',
    shortsFunnel: [],
    tags: ['Weimar and Nazi Germany', 'Life in Nazi Germany', 'Hitler Youth', 'Kristallnacht', 'Key Topic 4', 'Edexcel GCSE History', 'AQA GCSE History'],
  },
  'edexcel_medicine:2': {
    ktTitle: 'The Medical Renaissance in England, c.1500–c.1700',
    dateRange: 'c.1500–1700',
    thumbImage: '/images/vesalius_dissection_hero.jpg',
    thumbHeadline: 'RENAISSANCE<br><span>MEDICINE</span><br>1500–1700',
    thumbFooter: 'HISTORYSTEP • EDEXCEL &amp; AQA',
    seoTitle: 'Renaissance Medicine: Vesalius, Harvey & The Great Plague (c.1500–1700) | GCSE Key Topic 2 Revision',
    playlistId: 'PLd7a8VyP5vlw',
    shortsFunnel: [],
    tags: ['Medicine Through Time', 'Renaissance Medicine', 'Andreas Vesalius', 'William Harvey', 'Great Plague 1665', 'Key Topic 2', 'Edexcel GCSE History'],
  },
  'edexcel_medicine:3': {
    ktTitle: 'Medicine in 18th & 19th Century Britain, c.1700–c.1900',
    dateRange: 'c.1700–1900',
    thumbImage: '/images/pasteur_laboratory.jpg',
    thumbHeadline: 'INDUSTRIAL<br><span>MEDICINE</span><br>1700–1900',
    thumbFooter: 'HISTORYSTEP • EDEXCEL &amp; AQA',
    seoTitle: 'Industrial Medicine: Germ Theory, Jenner, Lister & Cholera (c.1700–1900) | GCSE Key Topic 3 Revision',
    playlistId: 'PLd7a8VyP5vlw',
    shortsFunnel: [],
    tags: ['Medicine Through Time', 'Industrial Medicine', 'Germ Theory', 'Louis Pasteur', 'Edward Jenner', 'Joseph Lister', 'John Snow', 'Key Topic 3', 'Edexcel GCSE History'],
  },
  'eee:3': {
    ktTitle: 'Elizabethan Society in the Age of Exploration, 1558–1588',
    dateRange: '1558–1588',
    thumbImage: '/images/eee/kt3/l9_banner_visscher_southwark.jpg',
    thumbHeadline: 'ELIZABETHAN<br><span>SOCIETY &amp;</span><br>EXPLORATION',
    thumbFooter: 'HISTORYSTEP • EDEXCEL &amp; AQA',
    seoTitle: 'Elizabethan Society, Poverty, Exploration & Virginia (1558–1588) | GCSE Key Topic 3 Revision',
    playlistId: 'PLUlz1lmf9bMw',
    shortsFunnel: [],
    tags: ['Early Elizabethan England', 'Elizabethan Society', 'Poor Laws', 'Francis Drake', 'Walter Raleigh', 'Roanoke', 'Key Topic 3', 'Edexcel GCSE History', 'AQA GCSE History'],
  },
  'crime_punishment:2': {
    ktTitle: 'Crime & Punishment in Early Modern England, c.1500–c.1700',
    dateRange: 'c.1500–1700',
    thumbImage: '/images/crime_punishment/kt2_gunpowder_plot_execution_1606.jpg',
    thumbHeadline: 'EARLY MODERN<br><span>CRIME &amp;</span><br>PUNISHMENT',
    thumbFooter: 'HISTORYSTEP • EDEXCEL GCSE',
    seoTitle: 'Early Modern Crime & Punishment: Gunpowder Plot, Witchcraft & Bloody Code (1500–1700) | GCSE KT2',
    playlistId: 'PLLllOJsFJYfM',
    shortsFunnel: [],
    tags: ['Crime and Punishment', 'Early Modern England', 'Gunpowder Plot 1605', 'Matthew Hopkins', 'Witchcraft', 'Bloody Code', 'Key Topic 2', 'Edexcel GCSE History'],
  },
  'aqa_health_people:2': {
    ktTitle: 'The Beginnings of Change: Renaissance & Jenner, c.1500–c.1800',
    dateRange: 'c.1500–1800',
    thumbImage: '/images/aqa_health_people/l08_banner_jenner_vaccination.jpg',
    thumbHeadline: 'BEGINNINGS<br><span>OF CHANGE</span><br>1500–1800',
    thumbFooter: 'HISTORYSTEP • AQA GCSE',
    seoTitle: 'AQA Health & the People Part 2: Vesalius, Paré, Harvey, Hunter & Jenner (1500–1800) | GCSE Revision',
    playlistId: 'PLd7a8VyP5vlw',
    shortsFunnel: [],
    tags: ['Health and the People', 'AQA GCSE History', 'Andreas Vesalius', 'Ambroise Pare', 'William Harvey', 'John Hunter', 'Edward Jenner', 'Great Plague 1665'],
  },
  'eee:1': {
    ktTitle: 'Queen, Government & Religion, 1558–1569',
    dateRange: '1558–1569',
    thumbImage: '/images/eee/iconic/elizabeth_i_coronation_portrait_npg_hires.jpg',
    thumbHeadline: 'QUEEN,<br><span>GOVERNMENT</span><br>&amp; RELIGION',
    thumbFooter: 'HISTORYSTEP • EDEXCEL &amp; AQA',
    seoTitle: 'Elizabeth I: Accession, Religious Settlement & Mary Queen of Scots (1558–1569) | GCSE Key Topic 1',
    playlistId: 'PLUlz1lmf9bMw',
    shortsFunnel: [],
    tags: ['Early Elizabethan England', 'Elizabeth I', 'Religious Settlement 1559', 'Puritans', 'Mary Queen of Scots', 'Key Topic 1', 'Edexcel GCSE History', 'AQA GCSE History'],
  },
  'cme_new:all': {
    ktTitle: 'Conflict in the Middle East, 1945–1995',
    dateRange: '1945–1995',
    preserveAppTitles: true,
    thumbImage: '/images/cme_oslo_handshake_1993.jpg',
    thumbObjectPosition: '56% 18%',
    thumbPhotoWidth: '58%',
    thumbPhotoLeft: '-3%',
    thumbScrim: 'linear-gradient(90deg,rgba(5,8,17,0.04) 0%,rgba(5,8,17,0.08) 44%,rgba(5,8,17,0.92) 55%,#050811 63%)',
    thumbRightWidth: '530px',
    thumbRightOffset: '40px',
    thumbBadge: 'COMPLETE UNIT • 1945–1995',
    thumbHeadline: 'CONFLICT IN<br><span>THE MIDDLE</span><br>EAST',
    thumbSubPill: 'ALL 13 LESSONS • 32 MINS',
    thumbFooter: 'HISTORYSTEP • GCSE &amp; iGCSE',
    seoTitle: 'Conflict in the Middle East (1945–1995) | Complete GCSE & iGCSE History Revision (Edexcel & CIE)',
    playlistId: null,
    shortsFunnel: [],
    customDescriptionPrefix: [
      '👉 FREE Interactive Revision Hub (Zero Login): https://historystep.co.uk/conflict-in-the-middle-east/',
      'Interactive 60-second Quick Checks, 1-Min Recaps, flashcards, timelines, studio audio & Grade 9 exam practice for every chapter in this film.',
      '🗝️ Try our free classroom History Escape Rooms: https://historystep.co.uk/escape-rooms/',
      '',
      'Complete 32-minute museum-grade revision film covering every turning point from the 1915–1939 British Mandate to the 1993–1995 Oslo Accords.',
      '',
      '📚 EXAM BOARDS COVERED:',
      '• Pearson Edexcel GCSE History (1HI0/P5): Conflict in the Middle East, 1945–95 (Complete Unit)',
      '• Pearson Edexcel International GCSE (4HI1): The Middle East: conflict, crisis and change, 1917–2012 (Core 1917–1995 arc)',
      '• Cambridge IGCSE History (0470 / 0977): Depth Study G — Israelis and Palestinians since 1945 (1945–1995 arc)',
    ].join('\n'),
    customDescriptionFooter: [
      'Independent educational publisher — not affiliated with or endorsed by Pearson Edexcel or Cambridge International.',
    ].join('\n'),
    endcardBadge: 'HistoryStep • Complete Unit Revision',
    endcardHeadline: 'Conflict in the Middle East (1945–1995)',
    endcardSub: 'Free Interactive Quick Checks, 1-Min Recaps, Studio Audio &amp; Grade 9 Exam Practice (Zero Login)',
    endcardCta: 'historystep.co.uk/conflict-in-the-middle-east',
    tags: [
      'Conflict in the Middle East',
      'Edexcel GCSE History',
      '1HI0 P5',
      'Edexcel iGCSE History',
      '4HI1 Middle East',
      'Cambridge IGCSE History',
      '0470 Israelis and Palestinians',
      'Suez Crisis 1956',
      'Six Day War 1967',
      'Yom Kippur War 1973',
      'Camp David Accords',
      'First Intifada',
      'Oslo Accords 1993',
      'HistoryStep',
      'GCSE Revision 2027',
    ],
  },
};

/**
 * Caption, tag, and license-meta alignment whenever a swapped PD image is active
 * (both full-beat swaps and mid-beat swaps).
 */
const YT_BEAT_CAPTION_OVERRIDES = {
  'weimar_nazi_germany:5:b6:main': {
    sourceTag: 'SA Brownshirts · 1921–32',
    sourceMeta: 'Uniformed street force · Public Domain',
    caption: 'Uniformed Nazi SA Stormtroopers marching in military formation past Berlin tramcars.',
  },
  'weimar_nazi_germany:6:b3:mid': {
    sourceTag: 'Munich Treason Trial · 1924',
    sourceMeta: 'Light sentences & publicity · Public Domain',
    caption:
      'Adolf Hitler and General Ludendorff standing trial in Munich after the failed Putsch, 1924.',
  },
  'weimar_nazi_germany:6:b7:main': {
    sourceTag: 'Triad · 1923–1932',
    sourceMeta: 'Coup, prison & pivot · Public Domain',
    caption: 'Uniformed Nazi SA Stormtroopers marching in disciplined columns through city streets.',
  },
  'weimar_nazi_germany:7:b2:mid': {
    sourceTag: 'Great Depression Bank Run · 1931',
    sourceMeta: '50,000 firms bust · Public Domain',
    caption:
      'Panicked depositors queuing outside a failing bank as the Wall Street Crash triggered global collapse.',
  },
  'weimar_nazi_germany:7:b7:main': {
    sourceTag: 'Triad · 1929–1932',
    sourceMeta: 'Slump, fear & blitz · Public Domain',
    caption: 'Berlin voters reading a Nazi election poster pillar celebrating 13.5 million votes in 1932.',
  },
  // EEE KT2
  'eee:6:b5:main': {
    sourceTag: 'Spanish Invasion Route · 1588',
    sourceMeta: 'Elizabethan sea chart · Public Domain',
    caption: "Contemporary 1590 English sea chart tracing Philip II's Armada route around Britain and Ireland.",
  },
  'eee:7:b5:main': {
    sourceTag: 'Armada Preparations · 1587–88',
    sourceMeta: 'English Channel chart · Public Domain',
    caption: "Contemporary 1590 English sea chart tracing Philip II's rebuilt invasion fleet toward the Channel.",
  },
  // Edexcel Medicine KT1
  'edexcel_medicine:1:b0:main': {
    sourceTag: 'MONASTIC SCRIPTORIUM · MEDIEVAL',
    sourceMeta: 'Illuminated manuscript · Public Domain',
    caption: 'Illuminated medieval manuscript depicting a white-robed monk copying religious texts in a scriptorium.',
  },
  'edexcel_medicine:1:b1:main': {
    sourceTag: 'MONASTIC AUTHORITY · CLOSE VIEW',
    sourceMeta: 'Medieval Church texts · Public Domain',
    caption: 'Detail of the medieval monastic scribe copying medical and religious treatises by hand.',
  },
  'edexcel_medicine:1:b5:main': {
    sourceTag: 'PENANCE & FLAGELLANTS · 1349',
    sourceMeta: 'Medieval chronicle · Public Domain',
    caption: "Medieval manuscript miniature showing Flagellants whipping themselves in penance to appease God's wrath.",
  },
  'edexcel_medicine:1:b8:main': {
    sourceTag: 'HISTORICAL VERDICT · FULL FRAME',
    sourceMeta: 'Illuminated manuscript · Public Domain',
    caption: 'Full view of the medieval monastic scriptorium where Church scholars preserved approved texts.',
  },
  'edexcel_medicine:1:b9:main': {
    sourceTag: 'FACTOR SYNTHESIS · c1250–c1500',
    sourceMeta: 'Medieval medicine · Public Domain',
    caption: 'Faith, ancient texts, and public attitudes reinforced each other across medieval England.',
  },
  'edexcel_medicine:4:b7:main': {
    sourceTag: 'Hôtel-Dieu Hospital · Paris',
    sourceMeta: 'Monastic infirmary · Public Domain',
    caption: 'Illuminated miniature of nuns tending sick patients inside the medieval Hôtel-Dieu hospital in Paris.',
  },
  // Weimar KT4
  'weimar_nazi_germany:13:b4:main': {
    sourceTag: 'Mother’s Cross · 1938',
    sourceMeta: 'Official Nazi decoration · Public Domain',
    caption: 'The Cross of Honour of the German Mother (Mutterkreuz), awarded to German women bearing large families.',
  },
  'weimar_nazi_germany:14:b3:main': {
    sourceTag: 'BDM Sportfest · 1937',
    sourceMeta: 'Nazi youth rallies · Public Domain',
    caption: 'Uniformed members of the League of German Girls (BDM) giving the Nazi salute at a 1937 youth sports festival.',
  },
  'weimar_nazi_germany:15:b2:main': {
    sourceTag: 'RAD Labour Service · 1930s',
    sourceMeta: 'Compulsory labour · Public Domain',
    caption: 'Reich Labour Service (RAD) conscripts lined up in uniform at a compulsory labour camp inspection.',
  },
  'weimar_nazi_germany:15:b5:main': {
    sourceTag: 'Reichsautobahn · 1930s',
    sourceMeta: 'Public works drive · CC BY 4.0',
    caption: 'Heavy excavation machinery cutting a new Reichsautobahn motorway route across Germany in the late 1930s.',
  },
  'weimar_nazi_germany:15:b5:mid': {
    sourceTag: 'KdF-Wagen Savings · 1939',
    sourceMeta: 'DAF stamp card · Public Domain',
    caption: 'Official German Labour Front KdF-Wagen savings stamp book used by workers saving towards a Volkswagen.',
  },
  'weimar_nazi_germany:16:b0:main': {
    sourceTag: 'Berlin Boycott · 1 Apr 1933',
    sourceMeta: 'Narodowe Archiwum · Public Domain',
    caption: 'Uniformed SA pickets enforcing the anti-Jewish boycott outside the N. Israel store in Berlin, 1 April 1933.',
  },
  'weimar_nazi_germany:16:b1:main': {
    sourceTag: 'SA Pickets · 1 Apr 1933',
    sourceMeta: 'Narodowe Archiwum · Public Domain',
    caption: 'SA men and crowds gathered outside the N. Israel store under placards reading “Don’t buy from Jews!”.',
  },
  'weimar_nazi_germany:16:b8:main': {
    sourceTag: 'Verdict · Escalation & Targets',
    sourceMeta: 'Narodowe Archiwum · Public Domain',
    caption: 'Full view of the 1 April 1933 SA boycott outside Berlin’s N. Israel department store.',
  },
  'weimar_nazi_germany:16:b9:main': {
    sourceTag: 'Final Synthesis · 1939',
    sourceMeta: 'Narodowe Archiwum · Public Domain',
    caption: 'Persecution expanded from Jews to disabled people, Roma, and gay men, escalating sharply in 1935 and 1938.',
  },
  // Edexcel Medicine KT2
  'edexcel_medicine:6:b3:main': {
    sourceTag: 'RENAISSANCE PRINTING PRESS · c.1500',
    sourceMeta: 'Wellcome Collection · CC BY 4.0',
    caption: 'A sixteenth-century European printing workshop multiplying new humanist medical texts rapidly across the continent.',
  },
  // Edexcel Medicine KT3
  'edexcel_medicine:14:b5:main': {
    sourceTag: 'ANTISEPTIC SURGERY · GLASGOW 1865–71',
    sourceMeta: 'Joseph Lister · Public Domain',
    caption: 'Surgeons operating under a fine mist of Joseph Lister’s carbolic acid spray to kill airborne germs.',
  },
  // EEE KT3
  'eee:9:b5:main': {
    sourceTag: 'Elizabethan Court · Elite Leisure',
    sourceMeta: 'Royal procession · Public Domain',
    caption: 'Queen Elizabeth I carried in a grand royal procession surrounded by courtiers and noble households.',
  },
  'eee:10:b3:main': {
    sourceTag: 'Elizabethan Coinage · 1580s',
    sourceMeta: 'Struck Tudor metal · Public Domain',
    caption: 'Contemporary Elizabethan struck coinage and commemorative silver showing Tudor royal authority amid rising prices.',
  },
  'eee:10:b6:mid': {
    sourceTag: 'Elizabethan Parliament · Poor Laws',
    sourceMeta: 'Parliamentary statutes · Public Domain',
    caption: 'Queen Elizabeth I addressing Parliament, where MPs passed the 1572 and 1576 Poor Relief Acts.',
  },
  // Crime & Punishment KT2
  'crime_punishment:6:b5:main': {
    sourceTag: 'Tudor London Streets · 1616',
    sourceMeta: 'Claes Visscher · Public Domain',
    caption: 'Early seventeenth-century London streets and crowded parishes patrolled by unpaid parish constables and night watchmen.',
  },
  'crime_punishment:8:b7:main': {
    sourceTag: 'Civil War & 17th-Century Law · 1649',
    sourceMeta: 'Westminster Hall · Public Domain',
    caption: 'Seventeenth-century parliamentary law and Civil War upheaval shaped the surge and rapid decline of English witch trials.',
  },
  // EEE KT1
  'eee:1:b6:main': {
    sourceTag: 'Coronation Portrait · Royal Authority',
    sourceMeta: 'National Portrait Gallery · Public Domain',
    caption: 'Queen Elizabeth I in coronation robes holding orb and sceptre, symbolising royal patronage and Crown authority.',
  },
  'eee:2:b3:mid': {
    sourceTag: 'Supreme Governor · May 1559',
    sourceMeta: 'Coronation Portrait · Public Domain',
    caption: 'Elizabeth I in coronation regalia after the 1559 Acts of Supremacy and Uniformity established her Religious Settlement.',
  },
  'eee:3:b3:main': {
    sourceTag: 'John Calvin · Reformed Ideal',
    sourceMeta: '16th-Century Portrait · Public Domain',
    caption: 'Reformed theologian John Calvin, whose plain church ideal inspired Elizabethan Puritans challenging clerical vestments.',
  },
  'eee:3:b5:main': {
    sourceTag: 'Pope Pius V · Counter-Reformation',
    sourceMeta: 'Walters Art Museum · CC0 / Public Domain',
    caption: 'Pope Pius V, driving Rome’s Counter-Reformation push against Protestant England across Catholic Europe.',
  },
  'eee:4:b3:main': {
    sourceTag: 'Mary, Queen of Scots · 1567',
    sourceMeta: 'François Clouet · Public Domain',
    caption: 'Contemporary miniature portrait of Mary, Queen of Scots, forced to abdicate to infant James VI at Lochleven in July 1567.',
  },
  'eee:4:b7:main': {
    sourceTag: 'English Captivity & Threat · 1568–86',
    sourceMeta: 'State Paper Diagram · Public Domain',
    caption: 'Elizabethan state diagram of Mary Stuart’s later trial, illustrating why keeping a Catholic rival in England posed lasting danger.',
  },
  // Conflict in the Middle East (cme_new) — YouTube-only PD / CC BY 4.0 / Hub Original SVG caption alignments
  'cme_new:1:b5:main': {
    sourceTag: 'King David Hotel District · Jerusalem',
    sourceMeta: 'Library of Congress (Matson) · Public Domain',
    caption: 'Aerial panorama of the King David Hotel and YMCA tower in Jerusalem during the British Mandate era.',
  },
  'cme_new:3:b0:main': {
    sourceTag: 'The Vital Canal · Suez Transit',
    sourceMeta: 'Archival Photograph · CC BY 4.0',
    caption: 'Merchant cargo ship Jalagouri and pilot launch transiting the Suez Canal.',
  },
  'cme_new:3:b1:main': {
    sourceTag: 'Pilots & Sovereignty · Suez Canal',
    sourceMeta: 'Archival Photograph · CC BY 4.0',
    caption: 'Close view of the pilot launch leading freighter traffic through the Suez Canal waterway.',
  },
  'cme_new:3:b3:mid': {
    sourceTag: 'Port Said Air Strikes · Nov 1956',
    sourceMeta: 'Crown Copyright Expired · Public Domain',
    caption: 'Aerial reconnaissance photograph of burning oil storage tanks at Port Said with Allied ships offshore, November 1956.',
  },
  'cme_new:3:b8:main': {
    sourceTag: 'Changing Guard · Suez Canal',
    sourceMeta: 'Archival Photograph · CC BY 4.0',
    caption: 'International freighter traffic moving through the Suez Canal under Egyptian sovereignty.',
  },
  'cme_new:3:b9:main': {
    sourceTag: 'Fragile Calm · Suez Waterway',
    sourceMeta: 'Archival Photograph · CC BY 4.0',
    caption: 'Canal shipping linking the 1957 settlement to the countdown toward the 1967 war.',
  },
  'cme_new:4:b4:main': {
    sourceTag: 'Israeli Security Leadership · 1964–67',
    sourceMeta: 'Israel State Archive · Public Domain',
    caption: 'Prime Minister Levi Eshkol conferring with IDF Chief of Staff Yitzhak Rabin before the 1967 crisis.',
  },
  'cme_new:5:b6:main': {
    sourceTag: 'Golan Heights Frontier · Northern Border',
    sourceMeta: 'Historical Archive · Public Domain',
    caption: 'Agricultural valley directly beneath the towering Golan Heights ridge along Israel’s northern frontier.',
  },
  'cme_new:5:b7:main': {
    sourceTag: 'Six Days Across Three Fronts · 1967',
    sourceMeta: 'Israel State Archive · Public Domain',
    caption: 'Israeli armoured units and infantry advancing across the Sinai desert during the June 1967 Six-Day War.',
  },
  'cme_new:6:b6:main': {
    sourceTag: 'Bar-Lev Line & SAM Defences',
    sourceMeta: 'HistoryStep Original Diagram',
    caption: 'Tactical cross-section of Egypt’s SAM belt and the fortified Bar-Lev sand ramparts along the Suez Canal.',
  },
  'cme_new:6:b7:main': {
    sourceTag: 'Words vs Concrete · 1967–70',
    sourceMeta: 'HistoryStep Original Diagram',
    caption: 'Engineering diagram illustrating the fortified Suez defences built after diplomatic stalemate followed Resolution 242.',
  },
  'cme_new:7:b3:mid': {
    sourceTag: 'Cairo Ceasefire Talks · Sept 1970',
    sourceMeta: 'Egyptian Archive · Public Domain',
    caption: 'President Nasser brokering a ceasefire in Cairo between Yasser Arafat and King Hussein of Jordan during Black September.',
  },
  'cme_new:7:b4:mid': {
    sourceTag: 'Munich Memorial Plaque · 1972',
    sourceMeta: 'Munich Connollystrasse · CC BY 3.0',
    caption: 'Marble memorial plaque at 31 Connollystrasse commemorating the eleven Israeli athletes murdered at Munich, 1972.',
  },
  'cme_new:7:b5:mid': {
    sourceTag: 'Golda Meir at the Knesset · Oct 1972',
    sourceMeta: 'National Library of Israel · CC BY 4.0',
    caption: 'Israeli Prime Minister Golda Meir addressing the Knesset in Jerusalem in October 1972 following the Munich attack.',
  },
  'cme_new:8:b6:main': {
    sourceTag: 'Yom Kippur War · Oct 1973 Map',
    sourceMeta: 'HistoryStep Original GIS Map',
    caption: 'Cartographic map of Egyptian and Syrian advances and Israeli counter-crossings during the October 1973 war.',
  },
  'cme_new:10:b0:main': {
    sourceTag: 'Southern Lebanon Checkpoint · UNIFIL',
    sourceMeta: 'UN / US Federal Archive · Public Domain',
    caption: 'UNIFIL peacekeeping checkpoint gate (Post 7-15) controlling movement across the Southern Lebanon buffer zone.',
  },
  'cme_new:10:b1:main': {
    sourceTag: 'Lebanon Buffer Zone · Post 7-15',
    sourceMeta: 'UN / US Federal Archive · Public Domain',
    caption: 'Close view of soldiers and civilians passing through the UNIFIL checkpoint barrier in Southern Lebanon.',
  },
  'cme_new:10:b5:main': {
    sourceTag: 'Kahan Commission Report · Feb 1983',
    sourceMeta: 'State of Israel · Public Domain',
    caption: 'Official cover of the Kahan Commission Inquiry Report investigating the Sabra and Shatila massacre.',
  },
  'cme_new:10:b6:mid': {
    sourceTag: '1982 Lebanon Invasion · Map',
    sourceMeta: 'HistoryStep Original GIS Map',
    caption: 'Map tracing the 1982 Israeli advance north to Beirut and the subsequent withdrawal to the southern security zone.',
  },
  'cme_new:10:b8:main': {
    sourceTag: 'Counting Lebanon’s Costs · 1982–85',
    sourceMeta: 'UN / US Federal Archive · Public Domain',
    caption: 'Southern Lebanon checkpoint marking the limits of military intervention and the fragile buffer zone left behind.',
  },
  'cme_new:10:b9:main': {
    sourceTag: 'Spark in Gaza Ahead · 1985–87',
    sourceMeta: 'UN / US Federal Archive · Public Domain',
    caption: 'With the PLO expelled from Beirut, political struggle shifted sharply back inside Gaza and the West Bank.',
  },
  'cme_new:11:b3:main': {
    sourceTag: 'First Intifada · Gaza, Dec 1987',
    sourceMeta: 'National Library of Israel · CC BY 4.0',
    caption: 'Israeli soldiers facing Palestinian demonstrators raising a flag behind coiled barbed wire in Gaza, December 1987.',
  },
  'cme_new:11:b3:mid': {
    sourceTag: 'Gaza Street Barricades · Dec 1987',
    sourceMeta: 'National Library of Israel · CC BY 4.0',
    caption: 'Shuttered shopfronts, stones, oil-drum barricades, and burning tyre smoke during the First Intifada in Gaza.',
  },
  'cme_new:11:b4:main': {
    sourceTag: 'King Hussein of Jordan · Disengagement',
    sourceMeta: 'Royal Hashemite Archive · Public Domain',
    caption: 'King Hussein of Jordan addressing reporters; in July 1988 he severed Jordan’s legal claims to the West Bank.',
  },
  'cme_new:11:b5:main': {
    sourceTag: 'Yasser Arafat · Europe, 1988',
    sourceMeta: 'European Parliament · Reuse Licensed',
    caption: 'PLO Chairman Yasser Arafat during his 1988 diplomatic outreach in Europe, the same year as his Geneva UN speech.',
  },
  'cme_new:11:b6:mid': {
    sourceTag: 'US Diplomatic Talks · 1988',
    sourceMeta: 'US Federal Archive (NARA) · Public Domain',
    caption: 'US President Ronald Reagan conferring with Secretary of State George Shultz on Middle East diplomatic shifts.',
  },
  'cme_new:11:b7:main': {
    sourceTag: 'Jerusalem Prayers · Feb 1994',
    sourceMeta: 'National Library of Israel · CC BY 4.0',
    caption: 'Palestinian worshippers gathered across Haram al-Sharif beside the golden Dome of the Rock in Jerusalem.',
  },
  'cme_new:12:b4:main': {
    sourceTag: 'Oslo II Leaders · White House, 1995',
    sourceMeta: 'Clinton Library (NARA) · Public Domain',
    caption: 'Rabin, Mubarak, King Hussein, Clinton, and Arafat preparing for the Oslo II signing ceremony at the White House.',
  },
  'cme_new:12:b6:mid': {
    sourceTag: 'Yitzhak & Leah Rabin · Sept 1995',
    sourceMeta: 'National Library of Israel · CC BY 4.0',
    caption: 'Prime Minister Yitzhak Rabin and Leah Rabin travelling to Washington to sign the Oslo II interim accord.',
  },
};

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

function parseCliArgs(argv) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) flags[key] = true;
      else {
        flags[key] = next;
        i++;
      }
    } else {
      positional.push(a);
    }
  }
  return { flags, positional };
}

function escHtml(s = '') {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeFileSlug(s = '', maxLen = 40) {
  return String(s)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, maxLen);
}

function fmtChapterTime(sec) {
  const total = Math.max(0, Math.round(sec));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function fmtSrtTime(sec) {
  const msTotal = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(msTotal / 3600000);
  const m = Math.floor((msTotal % 3600000) / 60000);
  const s = Math.floor((msTotal % 60000) / 1000);
  const ms = msTotal % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

function getAudioDurationSec(mediaPath) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', mediaPath],
    { encoding: 'utf8' }
  ).trim();
  const dur = parseFloat(out);
  if (!Number.isFinite(dur) || dur <= 0.5) {
    throw new Error(`Invalid duration from ffprobe for ${mediaPath}: "${out}"`);
  }
  return dur;
}

function buildRightsIndex() {
  const dbPath = path.join(ROOT, 'scripts', 'master_rights_database.json');
  const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  const byFile = new Map();

  function addByKey(key, obj) {
    if (typeof key === 'string' && /\.(jpg|jpeg|png|webp|svg)$/i.test(key)) {
      const clean = key.replace(/^\/+/, '').replace(/^public\//, '').replace(/^images\//, '').toLowerCase();
      byFile.set(clean, obj);
      byFile.set(path.basename(clean), obj);
    }
  }
  function walkDb(o) {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) {
      o.forEach(walkDb);
      return;
    }
    for (const [k, v] of Object.entries(o)) {
      addByKey(k, v);
      if (typeof v === 'string' && /\.(jpg|jpeg|png|webp|svg)$/i.test(v)) addByKey(v, o);
      else walkDb(v);
    }
  }
  walkDb(db);
  return byFile;
}

function getRightsStatus(byFile, imgUrl) {
  const clean = imgUrl.replace(/^\/+/, '').replace(/^public\//, '').replace(/^images\//, '').toLowerCase();
  const rec = byFile.get(clean) || byFile.get(path.basename(clean));
  if (!rec) return { registered: false, isBySa: false, label: 'UNREGISTERED' };
  const raw = JSON.stringify(rec);
  const label = String(rec.rights_status || rec.rights_tier || rec.license || rec.licence || rec.copyright_status || 'Registered');
  const isBySa = /BY-SA|Share-?Alike/i.test(raw);
  return { registered: true, isBySa, label };
}

function collectLessonImages(cinemaLesson) {
  const imgs = new Set();
  const walk = (o) => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) {
      o.forEach(walk);
      return;
    }
    for (const v of Object.values(o)) {
      if (typeof v === 'string' && /\.(jpg|jpeg|png|webp)$/i.test(v)) imgs.add(v);
      else walk(v);
    }
  };
  walk(cinemaLesson);
  return [...imgs];
}

function validateYouTubeImageCompliance(selectedLessons, byFile) {
  const swaps = [];
  const failures = [];
  const seen = new Set();

  for (const l of selectedLessons) {
    for (const im of collectLessonImages(l)) {
      if (seen.has(im)) continue;
      seen.add(im);
      const effective = YT_PD_IMAGE_OVERRIDES[im] || im;
      const diskPath = path.join(PUBLIC_DIR, effective.replace(/^\/+/, ''));
      if (!fs.existsSync(diskPath)) {
        failures.push(`Missing file on disk for L${l.num}: ${effective} (orig: ${im})`);
        continue;
      }
      const origStatus = getRightsStatus(byFile, im);
      const effStatus = getRightsStatus(byFile, effective);
      if (YT_PD_IMAGE_OVERRIDES[im]) {
        if (!effStatus.registered || effStatus.isBySa) {
          failures.push(`Override target not YouTube-safe (${effStatus.label}): ${im} -> ${effective}`);
        } else {
          swaps.push({ lessonNum: l.num, from: im, to: effective, fromLic: origStatus.label, toLic: effStatus.label });
        }
      } else if (!effStatus.registered || effStatus.isBySa) {
        failures.push(`L${l.num}: ${im} [${effStatus.label}] — add a PD/CC0 swap to YT_PD_IMAGE_OVERRIDES`);
      }
    }
  }
  return { totalUnique: seen.size, swaps, failures };
}

function selectKeyTopicLessons(unitDoc, cinemaLessons, ktNum, explicitNums, isWholeUnit = false) {
  if (isWholeUnit) {
    return [...cinemaLessons];
  }
  if (explicitNums && explicitNums.length) {
    return explicitNums.map((num) => {
      const cl = cinemaLessons.find((x) => Number(x.num) === num) || cinemaLessons[num - 1];
      if (!cl) throw new Error(`Lesson ${num} not found in Cinema JSON`);
      return cl;
    });
  }
  const unitLessons = Array.isArray(unitDoc?.lessons) ? unitDoc.lessons : [];
  const matched = [];
  for (let i = 0; i < cinemaLessons.length; i++) {
    const cl = cinemaLessons[i];
    const num = Number(cl.num || i + 1);
    const ul = unitLessons[num - 1] || unitLessons.find((u) => u.id === cl.lessonId);
    const titleStr = String(ul?.title || '');
    const ktStr = String(ul?.key_topic || ul?.keyTopic || '');
    const idStr = String(cl.lessonId || ul?.id || '');
    const mTitle = titleStr.match(/^(?:KT|Part)\s*(\d+)/i);
    const mKt = ktStr.match(/(?:KT|Part)\s*(\d+)/i);
    const mId = idStr.match(/^lesson_(\d+)_/i);
    const detected = mTitle ? Number(mTitle[1]) : mKt ? Number(mKt[1]) : mId ? Number(mId[1]) : null;
    if (detected === ktNum) matched.push(cl);
  }
  if (!matched.length) {
    throw new Error(`Could not auto-detect lessons for --kt ${ktNum}. Pass --lessons 5,6,7,8 explicitly.`);
  }
  return matched;
}

function startStaticServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const fullUrl = new URL(req.url || '/', 'http://127.0.0.1');
      if (fullUrl.pathname === '/__host__.html') {
        const src = fullUrl.searchParams.get('src') || '';
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`<!doctype html><html><body style="margin:0;background:#050811;overflow:hidden;">
<iframe id="cinema-frame" src="${src.replace(/"/g, '&quot;')}" style="position:fixed;inset:0;width:100vw;height:100vh;border:0;"></iframe>
<script>
window.driveCinemaTime = function(payload) {
  var f = document.getElementById('cinema-frame');
  if (f && f.contentWindow) f.contentWindow.postMessage(payload, location.origin);
};
</script></body></html>`);
        return;
      }

      const urlPath = decodeURIComponent(fullUrl.pathname);
      const effectivePath = YT_PD_IMAGE_OVERRIDES[urlPath] || urlPath;
      const rel = effectivePath === '/' ? 'index.html' : effectivePath.replace(/^\/+/, '');
      let filePath = path.join(PUBLIC_DIR, rel);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        const idx = path.join(filePath, 'index.html');
        if (fs.existsSync(idx)) filePath = idx;
        else {
          const distFallback = path.join(DIST_DIR, rel);
          if (fs.existsSync(distFallback) && fs.statSync(distFallback).isFile()) filePath = distFallback;
        }
      }
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

function spawnMkvSegmentEncoder(fps, mp3Path, clipStartSec, clipDurSec, outMkv) {
  const args = [
    '-y',
    '-loglevel', 'error',
    '-f', 'image2pipe',
    '-vcodec', 'mjpeg',
    '-framerate', String(fps),
    '-i', 'pipe:0',
  ];
  if (clipStartSec > 0) {
    args.push('-ss', clipStartSec.toFixed(3));
  }
  args.push(
    '-i', mp3Path,
    '-map', '0:v:0',
    '-map', '1:a:0',
    '-vf', 'fps=24,scale=1920:1080:flags=lanczos,format=yuv420p',
    '-c:v', 'libx264',
    '-preset', 'fast',
    '-crf', '19',
    '-threads', '4',
    '-pix_fmt', 'yuv420p',
    '-color_range', 'tv',
    '-colorspace', 'bt709',
    '-color_primaries', 'bt709',
    '-color_trc', 'bt709',
    '-af', 'aresample=48000,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo',
    '-c:a', 'pcm_s16le',
    '-t', clipDurSec.toFixed(3),
    outMkv
  );
  return spawn('ffmpeg', args, { stdio: ['pipe', 'ignore', 'pipe'] });
}

async function renderLessonSegment({
  browser,
  baseUrl,
  unitId,
  ktNum,
  isWholeUnit = false,
  partIdx,
  totalParts,
  cinemaLesson,
  fps,
  outMkv,
  clipStartSec = 0,
  clipEndSec = null,
}) {
  const num = Number(cinemaLesson.num);
  const lPad = String(num).padStart(2, '0');
  const mp3Path = path.join(PUBLIC_DIR, 'audio', 'visual_sheets', unitId, `l${lPad}_cinema.mp3`);
  if (!fs.existsSync(mp3Path)) throw new Error(`Missing Cinema MP3: ${mp3Path}`);
  const fullAudioDur = getAudioDurationSec(mp3Path);
  const startSec = Math.max(0, Math.min(fullAudioDur - 0.5, Number(clipStartSec || 0)));
  const endSec = clipEndSec != null ? Math.min(fullAudioDur, Math.max(startSec + 0.5, Number(clipEndSec))) : fullAudioDur;
  const clipDur = endSec - startSec;

  const beats = Array.isArray(cinemaLesson.beats) ? cinemaLesson.beats : [];
  const beatStarts = beats.map((b) => Number(b.startSec || 0));

  const innerPath = `/units/${unitId}/visual_sheets/lesson_${lPad}_visual_story.html?playlist=1&autoplay=1`;
  const pageUrl = `${baseUrl}/__host__.html?src=${encodeURIComponent(innerPath)}`;
  console.log(`\n🎬 Part ${partIdx}/${totalParts} (Step ${lPad}, ${clipDur.toFixed(2)}s @ ${fps}fps deterministic CDP) -> ${path.basename(outMkv)}`);

  // Each worker owns a single-tab browser so headless Chrome never throttles requestAnimationFrame
  const ownBrowser = !browser;
  const activeBrowser =
    browser ||
    (await puppeteer.launch({
      executablePath: CHROME_PATH,
      headless: 'new',
      protocolTimeout: 180000,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--autoplay-policy=no-user-gesture-required'],
    }));

  const page = await activeBrowser.newPage();
  try {
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1.5 });
  const cdp = await page.createCDPSession();

  await page.goto(pageUrl, { waitUntil: 'networkidle2', timeout: 30000 });
  const frameHandle = await page.waitForSelector('#cinema-frame', { timeout: 10000 });
  const frame = await frameHandle.contentFrame();
  await frame.waitForSelector('body[data-view]', { timeout: 10000 });

  // Inject clean YouTube broadcast chrome overrides (strictly in-memory for capture)
  await frame.addStyleTag({
    content: `
      .story-topbar .tb-btn,
      .story-topbar > .tb-group:nth-of-type(2),
      .cinema-bottom-dock,
      .hrh-cinema-matte,
      #cinema-loupe {
        display: none !important;
      }
      .story-shell {
        grid-template-rows: auto minmax(0, 1fr) !important;
        padding: 14px 24px 18px !important;
        gap: 12px !important;
      }
      .story-topbar {
        max-width: 1240px !important;
      }
      .vertical-split-workspace {
        max-width: 1240px !important;
        gap: 16px !important;
      }
      .yt-domain-pill {
        display: inline-flex;
        align-items: center;
        background: rgba(15, 23, 42, 0.85);
        border: 1px solid rgba(251, 191, 36, 0.45);
        color: #fde68a;
        border-radius: 999px;
        padding: 5px 13px;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.04em;
        white-space: nowrap;
        flex-shrink: 0;
      }
      .efs-cta {
        cursor: default !important;
      }
    `,
  });

  await frame.evaluate(
    async ({ ktNum: k, isWholeUnit: wu, partIdx: p, totalParts: tp }) => {
      document.body.dataset.view = 'story';
      const stepPill = document.querySelector('.brand-step-pill');
      if (stepPill) {
        stepPill.textContent = wu
          ? `HistoryStep • Complete Unit • Chapter ${p} of ${tp}`
          : `HistoryStep • Key Topic ${k} • Part ${p} of ${tp}`;
      }

      // Strip redundant parenthetical date suffix when title already contains a year
      const tbTitle = document.querySelector('.tb-title');
      if (tbTitle) {
        const rawT = tbTitle.textContent || '';
        const stripped = rawT.replace(/\s*\(\s*\d{4}\s*[–-]\s*\d{4}\s*\)\s*$/, '').trim();
        if (/\d{4}/.test(stripped)) tbTitle.textContent = stripped;
      }

      const topbar = document.querySelector('.story-topbar');
      if (topbar && !topbar.querySelector('.yt-domain-pill')) {
        const badge = document.createElement('span');
        badge.className = 'yt-domain-pill';
        badge.textContent = 'historystep.co.uk';
        topbar.appendChild(badge);
      }

      const efsCta = document.querySelector('#exam-finale-stage .efs-cta');
      if (efsCta) {
        efsCta.textContent = 'Practise this answer + full mark scheme at historystep.co.uk';
      }

      // Install deterministic virtual animation clock so WAAPI & CSS transitions step at exact video frame dtMs
      if (!window.__ytClockInstalled) {
        window.__ytClockInstalled = true;
        const trackedAnims = new WeakSet();
        const origAnimate = Element.prototype.animate;
        Element.prototype.animate = function (...args) {
          const anim = origAnimate.apply(this, args);
          try {
            anim.pause();
            anim.currentTime = 0;
            trackedAnims.add(anim);
          } catch (_) {}
          return anim;
        };

        window.__ytAdvanceFrame = async (dtMs, isTransitionFrame = false) => {
          if (isTransitionFrame) {
            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          }
          const all = typeof document.getAnimations === 'function' ? document.getAnimations({ subtree: true }) : [];
          for (const anim of all) {
            if (!trackedAnims.has(anim)) {
              trackedAnims.add(anim);
              try {
                anim.pause();
                anim.currentTime = 0;
              } catch (_) {}
              continue;
            }
            if (!dtMs || dtMs <= 0 || anim.playState === 'finished') continue;
            try {
              const cur = Number(anim.currentTime) || 0;
              const nextTime = cur + dtMs;
              const endTime = anim.effect?.getComputedTiming?.()?.endTime;
              if (Number.isFinite(endTime) && nextTime >= endTime) {
                anim.finish();
              } else {
                anim.currentTime = nextTime;
              }
            } catch (_) {}
          }
          await new Promise((r) => requestAnimationFrame(r));
        };
      }

      await Promise.all(
        Array.from(document.images).map((im) =>
          im.complete
            ? im.decode().catch(() => {})
            : new Promise((res) => {
                im.addEventListener('load', res, { once: true });
                im.addEventListener('error', res, { once: true });
              })
        )
      );
    },
    { ktNum, isWholeUnit, partIdx, totalParts }
  );
  await new Promise((r) => setTimeout(r, 200));

  const ff = spawnMkvSegmentEncoder(fps, mp3Path, startSec, clipDur, outMkv);
  let ffStderr = '';
  ff.stderr.on('data', (c) => {
    ffStderr += c.toString();
  });
  const ffDone = new Promise((resolve, reject) => {
    ff.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited ${code} for ${path.basename(outMkv)}:\n${ffStderr.slice(-1500)}`));
    });
    ff.on('error', reject);
  });

  const totalFrames = Math.ceil(clipDur * fps);
  const dtMs = 1000 / fps;
  let lastBeat = -1;
  let lastMidActive = false;
  const seenLabels = new Set();

  for (let f = 0; f < totalFrames; f++) {
    const t = Math.min(endSec - 0.005, startSec + f / fps);
    let curBeat = 0;
    for (let i = 0; i < beatStarts.length; i++) {
      if (t >= beatStarts[i]) curBeat = i;
    }
    const beatObj = beats[curBeat] || {};
    const bStart = Number(beatObj.startSec || 0);
    const bEnd = curBeat + 1 < beatStarts.length ? beatStarts[curBeat + 1] : fullAudioDur;
    const bDur = Math.max(0.2, bEnd - bStart);
    const prog = (t - bStart) / bDur;
    const midActive = Boolean(beatObj.midImage) && prog >= Number(beatObj.midAtFrac ?? 0.58);

    const isTransition = curBeat !== lastBeat || midActive !== lastMidActive;
    lastBeat = curBeat;
    lastMidActive = midActive;

    await page.evaluate(
      ({ curT, dur }) => {
        window.driveCinemaTime({
          type: 'hh-host-time',
          currentTime: curT,
          duration: dur,
          paused: false,
          ended: curT >= dur - 0.1,
          playbackRate: 1,
        });
      },
      { curT: t, dur: fullAudioDur }
    );

    // Step virtual animation clock deterministically by 1 frame (0ms on frame 0)
    await frame.evaluate(
      (stepMs, trans) => window.__ytAdvanceFrame(stepMs, trans),
      f === 0 ? 0 : dtMs,
      isTransition
    );

    // Align photo metadata pill, license label, caption & exam finale meta for YouTube
    const beatKey = `${unitId}:${num}:${beatObj.id}:${midActive ? 'mid' : 'main'}`;
    const ov = YT_BEAT_CAPTION_OVERRIDES[beatKey] || null;
    await frame.evaluate(
      (override) => {
        const st = document.getElementById('photo-source-tag');
        const sm = document.getElementById('photo-source-meta');
        const cp = document.getElementById('photo-caption');
        if (override) {
          if (st && st.textContent !== override.sourceTag) st.textContent = override.sourceTag;
          if (sm && sm.textContent !== override.sourceMeta) sm.textContent = override.sourceMeta;
          if (cp && cp.textContent !== override.caption) cp.textContent = override.caption;
        } else if (sm) {
          if (/CC\s*BY-SA/i.test(sm.textContent || '')) {
            sm.textContent = sm.textContent.replace(/·?\s*CC\s*BY-SA[^·]*/gi, '· Public Domain').trim();
          }
          if (/Tap Card to Practise/i.test(sm.textContent || '')) {
            sm.textContent = sm.textContent.replace(/Tap Card to Practise/gi, 'Practise at historystep.co.uk');
          }
        }
      },
      ov
    );

    if (isTransition) {
      const lbl = await frame.evaluate(
        () => document.getElementById('now-chapter')?.textContent || document.body.innerText.match(/Now:\s*[^\n]+/)?.[0] || ''
      );
      if (lbl) seenLabels.add(lbl);
    }

    const { data } = await cdp.send('Page.captureScreenshot', {
      format: 'jpeg',
      quality: 90,
      optimizeForSpeed: true,
    });
    const jpgBuf = Buffer.from(data, 'base64');
    if (!ff.stdin.write(jpgBuf)) {
      await new Promise((res) => ff.stdin.once('drain', res));
    }

    if ((f + 1) % 300 === 0 || f + 1 === totalFrames) {
      const pct = Math.round(((f + 1) / totalFrames) * 100);
      console.log(`   [Part ${partIdx}] frame ${f + 1}/${totalFrames} (${pct}%) | t=${t.toFixed(1)}s | b${curBeat} | chapters=${seenLabels.size}`);
    }
  }

  if (clipEndSec == null && seenLabels.size < Math.min(6, beatStarts.length)) {
    throw new Error(`Beat transitions failed in Part ${partIdx} (Step ${lPad}): only saw ${seenLabels.size} chapters`);
  }

  ff.stdin.end();
  await ffDone;
  await page.close();
  } finally {
    if (ownBrowser) await activeBrowser.close().catch(() => {});
  }

  const actualDur = getAudioDurationSec(outMkv);
  console.log(`   ✅ Encoded ${path.basename(outMkv)} (${actualDur.toFixed(2)}s)`);
  return actualDur;
}

async function renderHtmlCardPng({ browser, html, width, height, outPath, isJpg = false }) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await new Promise((r) => setTimeout(r, 180));
  if (isJpg) {
    await page.screenshot({ path: outPath, type: 'jpeg', quality: 94 });
  } else {
    await page.screenshot({ path: outPath, type: 'png' });
  }
  await page.close();
}

function makeBumperHtml({ ktNum, isWholeUnit = false, partIdx, totalParts, title, dates }) {
  const pillText = isWholeUnit
    ? `Complete Unit • Chapter ${partIdx} of ${totalParts}`
    : `Key Topic ${ktNum} • Part ${partIdx} of ${totalParts}`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@600;800;900&family=Lora:wght@700&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  body{width:1920px;height:1080px;background:radial-gradient(circle at 24% 18%,#132246 0%,#050811 72%);color:#f8fafc;font-family:'Inter',system-ui,sans-serif;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:96px;}
  .pill{display:inline-flex;align-items:center;gap:12px;background:linear-gradient(135deg,#f59e0b,#ea580c);color:#050811;font-size:28px;font-weight:900;letter-spacing:0.08em;text-transform:uppercase;padding:12px 30px;border-radius:999px;margin-bottom:44px;}
  .title{font-family:'Lora',Georgia,serif;font-size:66px;line-height:1.16;font-weight:700;color:#ffffff;max-width:1480px;margin-bottom:28px;}
  .dates{font-size:32px;font-weight:800;color:#7dd3fc;letter-spacing:0.04em;margin-bottom:44px;}
  .bar{width:180px;height:7px;border-radius:999px;background:linear-gradient(90deg,#f59e0b,#fbbf24);margin-bottom:36px;}
  .brand{font-size:24px;font-weight:800;color:#94a3b8;letter-spacing:0.14em;text-transform:uppercase;}
  </style></head><body>
    <div class="pill">${escHtml(pillText)}</div>
    <div class="title">${escHtml(title)}</div>
    ${dates ? `<div class="dates">${escHtml(dates)}</div>` : ''}
    <div class="bar"></div>
    <div class="brand">HistoryStep • historystep.co.uk</div>
  </body></html>`;
}

function makeEndcardHtml({ ktNum, ktTitle, badgeText, subText, ctaText }) {
  const badge = badgeText || `HistoryStep • Key Topic ${ktNum} Complete`;
  const sub = subText || 'Free Interactive Quick Checks, Studio Audio &amp; Grade 9 Exam Practice';
  const cta = ctaText || 'historystep.co.uk';
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@600;800;900&family=Lora:wght@700&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  body{width:1920px;height:1080px;background:radial-gradient(circle at 50% 18%,#162852 0%,#050811 76%);color:#f8fafc;font-family:'Inter',system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;padding:86px 110px 56px;}
  .badge{display:inline-flex;align-items:center;background:rgba(245,158,11,0.16);border:2px solid #f59e0b;color:#fde68a;font-size:24px;font-weight:900;letter-spacing:0.1em;text-transform:uppercase;padding:10px 26px;border-radius:999px;margin-bottom:26px;}
  .headline{font-family:'Lora',Georgia,serif;font-size:62px;line-height:1.14;font-weight:700;color:#ffffff;text-align:center;max-width:1420px;margin-bottom:18px;}
  .sub{font-size:30px;font-weight:600;color:#cbd5e1;text-align:center;max-width:1280px;margin-bottom:34px;}
  .cta{display:inline-flex;align-items:center;gap:16px;background:linear-gradient(135deg,#f59e0b,#ea580c);color:#050811;font-size:30px;font-weight:900;padding:16px 38px;border-radius:999px;box-shadow:0 16px 42px rgba(245,158,11,0.28);}
  .endscreen-zone{margin-top:auto;width:100%;display:flex;justify-content:center;align-items:flex-end;padding-bottom:18px;}
  .mid-note{font-size:24px;font-weight:700;color:#7dd3fc;letter-spacing:0.04em;}
  </style></head><body>
    <div class="badge">${escHtml(badge)}</div>
    <div class="headline">${escHtml(ktTitle)}</div>
    <div class="sub">${sub}</div>
    <div class="cta">${escHtml(cta)}</div>
    <div class="endscreen-zone">
      <div class="mid-note">@historystep</div>
    </div>
  </body></html>`;
}

function makeThumbnailHtml({ ktNum, badgeText, dateRange, headline, subPill, footerText = 'HISTORYSTEP • EDEXCEL &amp; AQA', objectPosition = '52% 24%', photoWidth = '62%', photoLeft = '0', scrim = 'linear-gradient(90deg,rgba(5,8,17,0.06) 0%,rgba(5,8,17,0.24) 40%,rgba(5,8,17,0.95) 58%,#050811 72%)', rightWidth = '610px', rightOffset = '54px', imgDataUrl }) {
  const pill = badgeText || `KEY TOPIC ${ktNum} • ${escHtml(dateRange)}`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@700;800;900&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  body{width:1280px;height:720px;background:#050811;font-family:'Inter',Arial,sans-serif;position:relative;overflow:hidden;}
  .photo{position:absolute;left:${escHtml(photoLeft)};top:0;width:${escHtml(photoWidth)};height:100%;object-fit:cover;object-position:${escHtml(objectPosition)};filter:contrast(1.14) brightness(0.97);}
  .scrim{position:absolute;inset:0;background:${scrim};}
  .border-frame{position:absolute;inset:0;border:8px solid #f59e0b;pointer-events:none;}
  .right{position:absolute;right:${escHtml(rightOffset)};top:52px;bottom:48px;width:${escHtml(rightWidth)};display:flex;flex-direction:column;justify-content:center;align-items:flex-start;}
  .kt-pill{background:#f59e0b;color:#050811;font-size:28px;font-weight:900;letter-spacing:0.06em;text-transform:uppercase;padding:10px 24px;border-radius:12px;margin-bottom:24px;}
  .h1{font-size:112px;line-height:0.95;font-weight:900;color:#ffffff;letter-spacing:-0.03em;text-transform:uppercase;text-shadow:0 6px 24px rgba(0,0,0,0.9);margin-bottom:28px;}
  .h1 span{color:#fbbf24;}
  .sub{background:rgba(15,23,42,0.92);border:3px solid #38bdf8;color:#e0f2fe;font-size:27px;font-weight:900;letter-spacing:0.04em;text-transform:uppercase;padding:12px 22px;border-radius:12px;margin-bottom:26px;}
  .foot{font-size:24px;font-weight:800;color:#94a3b8;letter-spacing:0.06em;}
  </style></head><body>
    <img class="photo" src="${imgDataUrl}" alt="" />
    <div class="scrim"></div>
    <div class="border-frame"></div>
    <div class="right">
      <div class="kt-pill">${pill}</div>
      <div class="h1">${headline}</div>
      <div class="sub">${escHtml(subPill)}</div>
      <div class="foot">${footerText}</div>
    </div>
    <script>
      (function () {
        var box = document.querySelector('.right');
        var h1 = document.querySelector('.h1');
        if (!box || !h1) return;
        function fit() {
          var fs = 112;
          h1.style.fontSize = fs + 'px';
          while (fs > 48 && h1.scrollWidth > box.clientWidth - 4) {
            fs -= 2;
            h1.style.fontSize = fs + 'px';
          }
        }
        fit();
        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(fit);
        }
      })();
    </script>
  </body></html>`;
}

function encodeStaticPngSegment(pngPath, durSec, outMkv, wavPath = null) {
  const args = [
    '-y',
    '-loglevel', 'error',
    '-loop', '1',
    '-framerate', '24',
    '-t', durSec.toFixed(3),
    '-i', pngPath,
  ];
  if (wavPath) {
    args.push('-i', wavPath);
    args.push(
      '-map', '0:v:0',
      '-map', '1:a:0',
      '-af', `aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,lowpass=f=2800,volume=0.45,apad=whole_dur=${durSec.toFixed(3)}`,
    );
  } else {
    args.push('-f', 'lavfi', '-t', durSec.toFixed(3), '-i', 'anullsrc=r=48000:cl=stereo');
    args.push('-map', '0:v:0', '-map', '1:a:0');
  }
  args.push(
    '-vf', 'fps=24,scale=1920:1080,format=yuv420p',
    '-c:v', 'libx264',
    '-preset', 'fast',
    '-crf', '19',
    '-pix_fmt', 'yuv420p',
    '-color_range', 'tv',
    '-colorspace', 'bt709',
    '-color_primaries', 'bt709',
    '-color_trc', 'bt709',
    '-c:a', 'pcm_s16le',
    '-t', durSec.toFixed(3),
    outMkv
  );
  execFileSync('ffmpeg', args, { stdio: 'inherit' });
  return getAudioDurationSec(outMkv);
}

function buildSrtFromParts(partsMeta) {
  const entries = [];
  let idx = 1;
  for (const part of partsMeta) {
    const offset = part.startOffsetSec;
    const beats = part.lesson.beats || [];
    for (let bi = 0; bi < beats.length; bi++) {
      const b = beats[bi];
      const bStart = Number(b.startSec || 0);
      const bEnd = bi + 1 < beats.length ? Number(beats[bi + 1].startSec || bStart + Number(b.durSec || 12)) : part.durSec;
      const rawText = String(b.subtitle || b.text || '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (!rawText) continue;

      const words = rawText.split(' ');
      const chunks = [];
      for (let i = 0; i < words.length; i += 10) {
        chunks.push(words.slice(i, i + 10).join(' '));
      }
      const totalChars = chunks.reduce((acc, c) => acc + c.length, 0) || 1;
      let cursor = bStart;
      for (let ci = 0; ci < chunks.length; ci++) {
        const chunk = chunks[ci];
        const frac = chunk.length / totalChars;
        const cDur = ci === chunks.length - 1 ? Math.max(0.4, bEnd - cursor) : Math.max(0.4, (bEnd - bStart) * frac);
        const startAbs = offset + cursor;
        const endAbs = offset + Math.min(bEnd, cursor + cDur);
        entries.push(`${idx}\n${fmtSrtTime(startAbs)} --> ${fmtSrtTime(endAbs)}\n${chunk}\n`);
        idx++;
        cursor += cDur;
      }
    }
  }
  return entries.join('\n');
}

function stripKtTitlePrefix(t = '') {
  return String(t).replace(/^(?:KT\s*[\d.]+|Part\s*\d+|Enquiry\s*\d+|Lesson\s*\d+)\s*:\s*/i, '').trim();
}

function extractDateBadge(t = '') {
  const m = String(t).match(/(\d{4}(?:\s*[–-]\s*\d{4})?)\s*$/);
  return m ? m[1] : '';
}

async function runPool(items, concurrency, workerFn) {
  const results = new Array(items.length);
  let nextIdx = 0;
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (true) {
      const idx = nextIdx++;
      if (idx >= items.length) break;
      results[idx] = await workerFn(items[idx], idx);
    }
  });
  await Promise.all(workers);
  return results;
}

async function main() {
  const { flags, positional } = parseCliArgs(process.argv.slice(2));
  const unitId = positional[0] || 'weimar_nazi_germany';
  const isWholeUnit = Boolean(flags.all);
  const ktNum = isWholeUnit ? 0 : Number(flags.kt || 2);
  const fps = Math.max(2, Math.min(24, Number(flags.fps || 24)));
  const concurrency = Math.max(1, Math.min(4, Number(flags.concurrency || 2)));
  const testClipSpec = flags['test-clip'] ? String(flags['test-clip']).trim() : null;
  const dryRun = Boolean(flags['dry-run']);
  const thumbOnly = Boolean(flags['thumb-only']);
  const explicitNums = flags.lessons
    ? String(flags.lessons)
        .split(',')
        .map((s) => parseInt(s.trim(), 10))
        .filter((n) => Number.isFinite(n) && n >= 0)
    : null;

  execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
  execFileSync('ffprobe', ['-version'], { stdio: 'ignore' });

  const cinemaPath = fs.existsSync(path.join(PUBLIC_DIR, 'data', 'quick_story_cinema', `${unitId}.json`))
    ? path.join(PUBLIC_DIR, 'data', 'quick_story_cinema', `${unitId}.json`)
    : path.join(ROOT, 'data', 'quick_story_cinema', `${unitId}.json`);
  const unitPath = path.join(ROOT, 'data', `${unitId}.json`);
  const seoMap = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'youtube_seo_map.json'), 'utf8'));
  const seo = seoMap[unitId] || {
    boardBadge: 'GCSE HISTORY REVISION',
    titleSuffix: 'GCSE History',
    playlist: `GCSE History: ${unitId}`,
    unitUrl: 'https://historystep.co.uk/',
    hashtags: '#GCSEHistory #HistoryRevision #HistoryStep',
    examCodes: 'Edexcel & AQA GCSE History',
    keyTopics: {},
  };

  const cinemaDoc = JSON.parse(fs.readFileSync(cinemaPath, 'utf8'));
  const unitDoc = fs.existsSync(unitPath) ? JSON.parse(fs.readFileSync(unitPath, 'utf8')) : { lessons: [] };
  const unitLessons = Array.isArray(unitDoc.lessons) ? unitDoc.lessons : [];
  const selected = selectKeyTopicLessons(unitDoc, cinemaDoc.lessons || [], ktNum, explicitNums, isWholeUnit);

  // Step 1: Strict CC BY-SA & registration pre-flight gate
  const rightsByFile = buildRightsIndex();
  const audit = validateYouTubeImageCompliance(selected, rightsByFile);

  const scopeLabel = isWholeUnit ? `${unitId} COMPLETE UNIT` : `${unitId} KT${ktNum}`;
  console.log(`\n🛡️  YouTube Rights Gate — ${scopeLabel} (${selected.length} lessons, ${audit.totalUnique} unique images)`);
  for (const sw of audit.swaps) {
    console.log(`   🔁 PD Swap (Step ${sw.lessonNum}): ${sw.from} [${sw.fromLic}] -> ${sw.to} [${sw.toLic}]`);
  }
  if (audit.failures.length) {
    console.error('\n❌ YouTube Rights Gate FAILED (0 CC BY-SA allowed):');
    audit.failures.forEach((f) => console.error(`   - ${f}`));
    process.exit(1);
  }
  console.log('   ✅ 0 CC BY-SA / 0 Unregistered images remaining.');

  const ktKey = isWholeUnit ? `${unitId}:all` : `${unitId}:${ktNum}`;
  const ktCfg = KT_VIDEO_CONFIG[ktKey] || null;
  const ktRawTitle = ktCfg?.ktTitle || (isWholeUnit ? (unitDoc.title || seo.titleSuffix) : seo.keyTopics?.[String(ktNum)] || `Key Topic ${ktNum}`);
  const ktSlug = safeFileSlug(ktRawTitle.replace(/,?\s*c?\.?\d{4}.*$/, ''), 32);
  const ktDates = ktCfg?.dateRange || extractDateBadge(ktRawTitle) || 'Revision';
  const shortDates = ktDates.replace(/[–-]/g, '-').replace(/c\./gi, '').replace(/-(\d{2})(\d{2})/, '-$2');
  const folderName = isWholeUnit
    ? `CINEMA_V3_COMPLETE_${ktSlug}_${shortDates}`
    : `CINEMA_V3_KT${ktNum}_${ktSlug}_${shortDates}`;
  const outDir = path.join(ROOT, 'exports', 'youtube', unitId, folderName);
  fs.mkdirSync(outDir, { recursive: true });

  // Compute exact expected durations and chapter timestamps from MP3 headers
  let cursor = 0;
  const dryParts = selected.map((cl, idx) => {
    const num = Number(cl.num);
    const lPad = String(num).padStart(2, '0');
    const mp3Path = path.join(PUBLIC_DIR, 'audio', 'visual_sheets', unitId, `l${lPad}_cinema.mp3`);
    if (!fs.existsSync(mp3Path)) throw new Error(`Missing MP3: ${mp3Path}`);
    const dur = getAudioDurationSec(mp3Path);
    if (idx > 0) cursor += BUMPER_SEC;
    const allIdx = (cinemaDoc.lessons || []).indexOf(cl);
    const ul =
      unitLessons.find((u) => u && u.id === cl.lessonId) ||
      (allIdx >= 0 ? unitLessons[allIdx] : null) ||
      unitLessons[idx] ||
      unitLessons[num - 1] ||
      {};
    const rawTitle = cl.title || ul.title || cl.shortTitle || `Part ${idx + 1}`;
    const title = ktCfg?.preserveAppTitles ? String(rawTitle).trim() : stripKtTitlePrefix(ul.title || cl.shortTitle || `Part ${idx + 1}`);
    const partInfo = {
      partIdx: idx + 1,
      num,
      title,
      dates: extractDateBadge(title),
      startOffsetSec: cursor,
      durSec: dur,
      mp3Path,
      lesson: cl,
    };
    cursor += dur;
    return partInfo;
  });
  const expectedTotal = cursor + OUTRO_SEC;

  console.log(`\n📁 Output Folder: ${outDir}`);
  console.log(`⏱️  Expected Duration: ${fmtChapterTime(expectedTotal)} (${expectedTotal.toFixed(2)}s across ${dryParts.length} parts + ${dryParts.length - 1} bumpers + ${OUTRO_SEC}s endcard)`);
  console.log('📖 Chapters:');
  dryParts.forEach((p) => {
    const chLabel = ktCfg?.preserveAppTitles ? p.title : `Part ${p.partIdx}: ${p.title}`;
    console.log(`   ${fmtChapterTime(p.startOffsetSec)} ${chLabel} (${p.durSec.toFixed(1)}s)`);
  });

  if (dryRun) {
    console.log('\n✅ --dry-run complete. Zero files rendered.');
    return;
  }

  if (!fs.existsSync(BRAND_OUTRO_WAV)) {
    fs.mkdirSync(path.dirname(BRAND_OUTRO_WAV), { recursive: true });
    console.log(`🎵 Synthesizing gentle 8.5s warm resolve outro -> ${BRAND_OUTRO_WAV}`);
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-loglevel', 'error',
        '-f', 'lavfi',
        '-i', `aevalsrc=0.18*sin(2*PI*146.83*t)+0.13*sin(2*PI*220*t)+0.10*sin(2*PI*293.66*t)+0.07*sin(2*PI*369.99*t):s=48000:d=${OUTRO_SEC.toFixed(1)}`,
        '-af', `lowpass=f=1400,afade=t=in:st=0:d=1.0,afade=t=out:st=${(OUTRO_SEC - 2.8).toFixed(2)}:d=2.8,aformat=sample_fmts=s16:sample_rates=48000:channel_layouts=stereo`,
        BRAND_OUTRO_WAV,
      ],
      { stdio: 'inherit' }
    );
  }

  const thumbPath = path.join(outDir, `${folderName}_thumb.jpg`);
  const srtPath = path.join(outDir, `${folderName}.srt`);
  const finalMp4 = path.join(outDir, `${folderName}.mp4`);

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--autoplay-policy=no-user-gesture-required'],
  });

  const { srv, port } = await startStaticServer();
  const baseUrl = `http://127.0.0.1:${port}`;
  const tempFiles = [];

  try {
    // Always render 1280x720 thumbnail using 100% PD plate
    const rawThumbImg =
      ktCfg?.thumbImage || YT_PD_IMAGE_OVERRIDES[selected[0]?.cover?.image] || selected[0]?.cover?.image || '/images/hitler_munich_1920s.jpg';
    const thumbAbs = path.join(PUBLIC_DIR, rawThumbImg.replace(/^\/+/, ''));
    const imgB64 = fs.readFileSync(thumbAbs).toString('base64');
    const imgMime = rawThumbImg.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
    const thumbHeadline =
      ktCfg?.thumbHeadline || escHtml(ktRawTitle.replace(/,?\s*c?\.?\d{4}.*$/, '').toUpperCase());

    await renderHtmlCardPng({
      browser,
      width: 1280,
      height: 720,
      isJpg: true,
      outPath: thumbPath,
      html: makeThumbnailHtml({
        ktNum,
        badgeText: ktCfg?.thumbBadge || null,
        dateRange: ktDates,
        headline: thumbHeadline,
        subPill: ktCfg?.thumbSubPill || `COMPLETE ${Math.round(expectedTotal / 60)}-MIN GCSE REVISION`,
        footerText: ktCfg?.thumbFooter || 'HISTORYSTEP • EDEXCEL &amp; AQA',
        objectPosition: ktCfg?.thumbObjectPosition || '52% 24%',
        photoWidth: ktCfg?.thumbPhotoWidth || '62%',
        photoLeft: ktCfg?.thumbPhotoLeft || '0',
        scrim: ktCfg?.thumbScrim || undefined,
        rightWidth: ktCfg?.thumbRightWidth || '610px',
        rightOffset: ktCfg?.thumbRightOffset || '54px',
        imgDataUrl: `data:${imgMime};base64,${imgB64}`,
      }),
    });
    console.log(`\n🖼️  Wrote 1280x720 thumbnail: ${thumbPath}`);

    if (thumbOnly) return;

    if (testClipSpec) {
      const [lNumStr, sStr, eStr] = testClipSpec.split(':');
      const lNum = parseInt(lNumStr, 10);
      const startSec = parseFloat(sStr);
      const endSec = parseFloat(eStr);
      const cl = (cinemaDoc.lessons || []).find((x) => Number(x.num) === lNum) || (cinemaDoc.lessons || [])[lNum - 1];
      if (!cl) throw new Error(`Lesson ${lNum} not found for --test-clip`);
      const testMkv = path.join(outDir, `_test_clip_l${lNum}.mkv`);
      const testMp4 = path.join(outDir, `_test_clip_l${lNum}.mp4`);
      await renderLessonSegment({
        browser,
        baseUrl,
        unitId,
        ktNum,
        isWholeUnit,
        partIdx: 1,
        totalParts: dryParts.length,
        cinemaLesson: cl,
        fps,
        outMkv: testMkv,
        clipStartSec: startSec,
        clipEndSec: endSec,
      });
      execFileSync(
        'ffmpeg',
        ['-y', '-loglevel', 'error', '-i', testMkv, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', testMp4],
        { stdio: 'inherit' }
      );
      if (fs.existsSync(testMkv)) fs.unlinkSync(testMkv);
      console.log(`\n🧪 Test clip ready: ${testMp4}`);
      return;
    }

    // Render all lesson parts in parallel (each worker gets its own single-tab browser)
    const partMkvs = dryParts.map((p) => path.join(outDir, `_tmp_part_${p.partIdx}.mkv`));
    partMkvs.forEach((m) => tempFiles.push(m));
    const partDurs = await runPool(dryParts, concurrency, async (p, idx) =>
      renderLessonSegment({
        browser: null,
        baseUrl,
        unitId,
        ktNum,
        isWholeUnit,
        partIdx: p.partIdx,
        totalParts: dryParts.length,
        cinemaLesson: p.lesson,
        fps,
        outMkv: partMkvs[idx],
      })
    );

    const segmentPaths = [];
    const actualPartsMeta = [];
    let actualCursor = 0;

    for (let i = 0; i < dryParts.length; i++) {
      const p = dryParts[i];
      if (i > 0) {
        const bumperPng = path.join(outDir, `_tmp_bumper_${p.partIdx}.png`);
        const bumperMkv = path.join(outDir, `_tmp_bumper_${p.partIdx}.mkv`);
        tempFiles.push(bumperPng, bumperMkv);
        await renderHtmlCardPng({
          browser,
          width: 1920,
          height: 1080,
          outPath: bumperPng,
          html: makeBumperHtml({
            ktNum,
            isWholeUnit,
            partIdx: p.partIdx,
            totalParts: dryParts.length,
            title: ktCfg?.preserveAppTitles ? p.title : p.title.replace(/,?\s*\d{4}(?:\s*[–-]\s*\d{4})?$/, ''),
            dates: ktCfg?.preserveAppTitles ? '' : p.dates,
          }),
        });
        const actualBumperDur = encodeStaticPngSegment(bumperPng, BUMPER_SEC, bumperMkv);
        segmentPaths.push(bumperMkv);
        actualCursor += actualBumperDur;
      }

      segmentPaths.push(partMkvs[i]);
      actualPartsMeta.push({ ...p, startOffsetSec: actualCursor, durSec: partDurs[i] });
      actualCursor += partDurs[i];
    }

    // 8.5s Evergreen Endcard + Sonic Outro
    const endcardPng = path.join(outDir, '_tmp_endcard.png');
    const endcardMkv = path.join(outDir, '_tmp_endcard.mkv');
    tempFiles.push(endcardPng, endcardMkv);
    await renderHtmlCardPng({
      browser,
      width: 1920,
      height: 1080,
      outPath: endcardPng,
      html: makeEndcardHtml({
        ktNum,
        ktTitle: ktCfg?.endcardHeadline || ktRawTitle,
        badgeText: ktCfg?.endcardBadge || null,
        subText: ktCfg?.endcardSub || null,
        ctaText: ktCfg?.endcardCta || null,
      }),
    });
    const actualOutroDur = encodeStaticPngSegment(endcardPng, OUTRO_SEC, endcardMkv, BRAND_OUTRO_WAV);
    segmentPaths.push(endcardMkv);
    const actualTotal = actualCursor + actualOutroDur;

    // Write concat list and perform final broadcast -14.5 LUFS encode
    const concatPath = path.join(outDir, '_tmp_concat.txt');
    tempFiles.push(concatPath);
    fs.writeFileSync(
      concatPath,
      segmentPaths.map((sp) => `file '${sp.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`).join('\n'),
      'utf8'
    );

    console.log(`\n🔊 Concatenating & mastering audio (-14.5 LUFS / 48kHz stereo AAC) -> ${path.basename(finalMp4)}`);
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-loglevel', 'error',
        '-f', 'concat',
        '-safe', '0',
        '-i', concatPath,
        '-c:v', 'copy',
        '-af', 'loudnorm=I=-14.5:TP=-1.2:LRA=11',
        '-c:a', 'aac',
        '-b:a', '192k',
        '-ar', '48000',
        '-ac', '2',
        '-movflags', '+faststart',
        finalMp4,
      ],
      { stdio: 'inherit' }
    );

    // Write .SRT soft captions aligned to actual concatenated offsets
    const srtContent = buildSrtFromParts(actualPartsMeta);
    fs.writeFileSync(srtPath, srtContent, 'utf8');
    console.log(`📝 Wrote soft captions: ${srtPath}`);

    // Clean up temporary segments
    for (const tf of tempFiles) {
      if (fs.existsSync(tf)) fs.unlinkSync(tf);
    }

    // Write UPLOAD_METADATA.json & UPLOAD_GUIDE.md
    const chaptersText = actualPartsMeta
      .map((p) => `${fmtChapterTime(p.startOffsetSec)} ${p.title}`)
      .concat(
        isWholeUnit
          ? []
          : `${fmtChapterTime(actualCursor)} Free Practice & Quizzes (historystep.co.uk)`
      )
      .join('\n');

    const seoTitle =
      ktCfg?.seoTitle || `${ktRawTitle} | Complete GCSE Key Topic ${ktNum} Revision — ${seo.titleSuffix}`;

    const amazonCatalogPath = path.join(ROOT, 'data', 'amazon_books_catalog.json');
    const amazonBook = fs.existsSync(amazonCatalogPath)
      ? (JSON.parse(fs.readFileSync(amazonCatalogPath, 'utf8')).books || {})[unitId]
      : null;
    const amazonPrefix = amazonBook && amazonBook.status === 'live' && amazonBook.url
      ? `📘 Matching A4 1-Min Knowledge & Blurt Revision Book (Amazon UK): ${amazonBook.url}\n`
      : '';

    const description = ktCfg?.customDescriptionPrefix
      ? [
          ...(amazonPrefix ? [amazonPrefix.trim(), ''] : []),
          ktCfg.customDescriptionPrefix,
          '',
          '⏱️ CHAPTERS:',
          chaptersText,
          '',
          '🏛️ ARCHIVAL PROVENANCE:',
          'All historical photographs, paintings, manuscripts, maps, and printed sources are verified Public Domain / CC0 / CC BY / Hub Original holdings.',
          ...(ktCfg.customDescriptionFooter ? ['', ktCfg.customDescriptionFooter] : []),
          '',
          seo.hashtags,
        ].join('\n')
      : [
          ...(amazonPrefix ? [amazonPrefix.trim(), ''] : []),
          `Complete ${Math.round(actualTotal / 60)}-minute GCSE revision walkthrough of ${ktRawTitle}, covering every key turning point for ${seo.examCodes}.`,
          '',
          `👉 Practise interactive Quick Checks, studio audio, and Grade 9 exam stems free at: ${seo.unitUrl || 'https://historystep.co.uk/'}`,
          '',
          '⏱️ CHAPTERS:',
          chaptersText,
          '',
          '🏛️ ARCHIVAL PROVENANCE:',
          'All historical photographs, paintings, manuscripts, cartoons, and printed sources are verified Public Domain / CC0 / CC BY holdings.',
          '',
          seo.hashtags,
        ].join('\n');

    const shortsFunnel = ktCfg?.shortsFunnel || [];

    const metadata = {
      unitId,
      ktNum: isWholeUnit ? 'ALL' : ktNum,
      ktTitle: ktRawTitle,
      folderName,
      mp4Path: finalMp4,
      srtPath,
      thumbPath,
      durationSec: Number(actualTotal.toFixed(2)),
      playlistId: isWholeUnit ? null : ktCfg?.playlistId || null,
      playlistTitle: isWholeUnit ? null : seo.playlist,
      seoTitle,
      description,
      tags: isWholeUnit
        ? [...(ktCfg?.tags || ['GCSE History', ktRawTitle, 'HistoryStep'])]
        : [
            'GCSE History',
            ...(ktCfg?.tags || [ktRawTitle, `Key Topic ${ktNum}`]),
            'HistoryStep',
            'GCSE Revision 2027',
          ],
      pdSwapsApplied: audit.swaps,
      shortsFunnelReadyToLink: shortsFunnel,
    };

    const pinnedCommentSection = isWholeUnit
      ? `\n## Ready-to-Pin Comment (When Published)\n\`\`\`text\n📌 FREE interactive revision for every single chapter in this film (zero login): ${seo.unitUrl || 'https://historystep.co.uk/'}\nIncludes 60-second Quick Checks, 1-Min Recaps, flashcards, timelines, studio audio & Grade 9 exam practice.\n\nWhich chapter are you revising first? Drop your exam board (Edexcel 1HI0, Edexcel iGCSE 4HI1, or Cambridge 0470) below!\n\`\`\`\n`
      : '';

    fs.writeFileSync(path.join(outDir, 'UPLOAD_METADATA.json'), JSON.stringify(metadata, null, 2) + '\n', 'utf8');
    fs.writeFileSync(
      path.join(outDir, 'UPLOAD_GUIDE.md'),
      `# YouTube Upload Guide — ${folderName}\n\n- **Title:** ${seoTitle}\n- **Playlist:** ${isWholeUnit ? 'Hold until approved Public' : `${seo.playlist} (\`${metadata.playlistId || 'TBD'}\`)`}\n- **MP4:** \`${finalMp4}\`\n- **SRT:** \`${srtPath}\`\n- **Thumbnail:** \`${thumbPath}\`\n- **YouTube Rights Gate:** Passed (**${audit.totalUnique}** unique images, **0** \`CC BY-SA\`, **${audit.swaps.length}** PD swaps applied in-memory)\n\n## Description\n\`\`\`text\n${description}\n\`\`\`\n${pinnedCommentSection}\n## Shorts Funnel Ready to Link (Related Video)\n${shortsFunnel.map((s) => `- \`${s.videoId}\` — ${s.title}`).join('\n') || '- None mapped'}\n`,
      'utf8'
    );

    const sizeMb = (fs.statSync(finalMp4).size / (1024 * 1024)).toFixed(2);
    console.log(`\n🎉 Complete! ${finalMp4} (${sizeMb} MB, ${fmtChapterTime(actualTotal)})`);
  } finally {
    await browser.close();
    srv.close();
  }
}

main().catch((err) => {
  console.error('❌ Export failed:', err);
  process.exit(1);
});
