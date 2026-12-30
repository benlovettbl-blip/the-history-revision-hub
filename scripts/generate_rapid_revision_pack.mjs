#!/usr/bin/env node
/**
 * scripts/generate_rapid_revision_pack.mjs
 *
 * HISTORYSTEP — Reusable 1-Min Revision Pack PDF Compiler.
 * Compiles board-neutral, saddle-stitch A3/A4 pupil booklets directly from
 * `data/rapid_recap/<unit>.json` (Single Source of Truth).
 *
 * Usage:
 *   node scripts/generate_rapid_revision_pack.mjs --all
 *   node scripts/generate_rapid_revision_pack.mjs --unit=weimar_nazi_germany
 *   node scripts/generate_rapid_revision_pack.mjs --all --preview=<dir>
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer');
const QRCode = require('qrcode');
const sharp = require('sharp');
const { PDFDocument } = require('pdf-lib');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const UNIT_PACK_META = {
  weimar_nazi_germany: {
    slug: 'weimar-nazi-germany',
    shortTitle: 'Weimar & Nazi Germany',
    coverImage: '/images/weimar_assembly_1919.jpg',
    coverCaption: 'The German National Assembly opens in Weimar, February 1919',
    accentHex: '#1e293b',
    expectedPages: 28,
    ktNames: {
      'KT 1': 'The Weimar Republic, 1918–\u206029',
      'KT 2': 'Hitler’s Rise to Power, 1919–\u206033',
      'KT 3': 'Nazi Control & Dictatorship, 1933–\u206039',
      'KT 4': 'Life in Nazi Germany, 1933–\u206039',
    },
  },
  cme_new: {
    slug: 'conflict-in-the-middle-east',
    shortTitle: 'Conflict in the Middle East',
    coverImage: '/images/cme_cover.jpg',
    coverCaption: 'Menachem Begin, Jimmy Carter and Anwar Sadat at Camp David, 1978',
    accentHex: '#1b365d',
    expectedPages: 20,
    ktNames: {
      'KT 1': 'Birth of the State of Israel, 1945–\u206063',
      'KT 2': 'The Escalating Conflict, 1963–\u206073',
      'KT 3': 'Attempts at a Solution, 1974–\u206095',
    },
  },
  edexcel_medicine: {
    slug: 'medicine-through-time',
    shortTitle: 'Medicine Through Time',
    coverImage: '/images/med_banner_kt3_3_scutari_ward.jpg',
    coverCaption: 'One of the Wards of the Hospital at Scutari, lithograph by William Simpson, 1856',
    accentHex: '#1e3a5f',
    expectedPages: 32,
    ktNames: {
      'KT 1': 'Medieval Medicine, c1250–c1500',
      'KT 2': 'Medical Renaissance, c1500–c1700',
      'KT 3': '18th & 19th Century, c1700–c1900',
      'KT 4': 'Modern Medicine, c1900–present',
      'KT 5': 'The Western Front, 1914–\u206018',
    },
  },
  eee: {
    slug: 'early-elizabethan-england',
    shortTitle: 'Early Elizabethan England',
    coverImage: '/images/eee/iconic/elizabeth_i_armada_portrait_woburn_hires.jpg',
    coverCaption: 'The Armada Portrait of Queen Elizabeth I, c. 1588 (Woburn Abbey version, Royal Museums Greenwich)',
    accentHex: '#4c1d24',
    expectedPages: 16,
    ktNames: {
      'KT 1': 'Queen, Government & Religion, 1558–\u206069',
      'KT 2': 'Challenges Home & Abroad, 1569–\u206088',
      'KT 3': 'Age of Exploration & Society, 1558–\u206088',
    },
  },
  gcse_cold_war: {
    slug: 'superpower-relations-cold-war',
    shortTitle: 'Superpower Relations & the Cold War',
    coverImage: '/images/gcse_cold_war/kt3/cw_l12_banner_brandenburg_gate_wall_1989.jpg',
    coverCaption: 'A crane lifts a slab from the Berlin Wall beside the Brandenburg Gate, 21 December 1989 (US Air Force)',
    accentHex: '#1b365d',
    expectedPages: 16,
    ktNames: {
      'KT 1': 'Origins of the Cold War, 1941–\u206058',
      'KT 2': 'Cold War Crises, 1958–\u206070',
      'KT 3': 'The End of the Cold War, 1970–\u206091',
    },
  },
  american_west: {
    slug: 'american-west',
    shortTitle: 'The American West',
    coverImage: '/images/american_west/unit_cover_promontory_1869.jpg',
    coverCaption: 'Union Pacific and Central Pacific engineers meet at Promontory Summit, Utah, 10 May 1869 (Andrew J. Russell, Yale University Libraries)',
    accentHex: '#7c2d12',
    expectedPages: 16,
    ktNames: {
      'KT 1': 'Early Settlement of the West, c1835–\u206062',
      'KT 2': 'Development of the Plains, c1862–\u206076',
      'KT 3': 'Later Developments in the West, c1876–\u206095',
    },
  },
  spain_new_world: {
    slug: 'gcse-spain-new-world-1490-1555',
    shortTitle: 'Spain & the ‘New World’',
    coverImage: '/images/spain_new_world/unit_cover_spain_new_world.jpg',
    coverCaption: 'Reconstruction view of Tenochtitlan across Lake Texcoco before 1521 (Thomas Kole, Wikimedia Commons, CC BY 4.0)',
    accentHex: '#9a3412',
    expectedPages: 20,
    ktNames: {
      'KT 1': 'Spain Reaches the Americas, c1490–\u20601512',
      'KT 2': 'The Conquistadors, 1513–\u2060c1528',
      'KT 3': 'The Spanish Empire, c1528–\u2060c1555',
    },
  },
  british_america: {
    slug: 'gcse-british-america-1713-1783',
    shortTitle: 'British America, 1713–83',
    coverImage: '/images/british_america/cover_british_america.jpg',
    coverCaption: 'Declaration of Independence (1819) by John Trumbull — Continental Congress, July 1776 (Wikimedia Commons, Public Domain)',
    accentHex: '#0c4a6e',
    expectedPages: 20,
    ktNames: {
      'KT 1': 'British Settlement, 1713–\u206041',
      'KT 2': 'A Disrupted Society, 1742–\u206064',
      'KT 3': 'Loss of an Empire, 1765–\u206083',
    },
  },
  anglo_saxon_norman: {
    slug: 'anglo-saxon-norman-england',
    shortTitle: 'Anglo-Saxon & Norman England',
    coverImage: '/images/anglo_saxon_norman/unit_cover_bayeux_hastings_wide.jpg',
    coverCaption: 'The Bayeux Tapestry (c.1070s): Duke William rallies mounted Norman knights and archers at the Battle of Hastings (Musée de la Tapisserie de Bayeux)',
    accentHex: '#1b365d',
    expectedPages: 16,
    ktNames: {
      'KT 1': 'Anglo-Saxon & Conquest, 1060–\u206066',
      'KT 2': 'Securing the Kingdom, 1066–\u206087',
      'KT 3': 'Norman England, 1066–\u206088',
    },
  },
  richard_and_john: {
    slug: 'richard-and-john',
    shortTitle: 'King Richard I & King John',
    coverImage: '/images/richard_and_john/l10_banner_battle_of_bouvines_1214.jpg',
    coverCaption: 'The Battle of Bouvines (27 July 1214), illuminated miniature by Loyset Liédet (c.1470, Bibliothèque de l’Arsenal Ms. 5090, Public Domain)',
    accentHex: '#1b365d',
    expectedPages: 16,
    ktNames: {
      'KT 1': 'Life & Government, 1189–\u20601216',
      'KT 2': 'Involvements Overseas, 1189–\u20601204',
      'KT 3': 'King John’s Downfall, 1205–\u206016',
    },
  },
  henry_viii_ministers: {
    slug: 'henry-viii-ministers',
    shortTitle: 'Henry VIII & his Ministers',
    coverImage: '/images/henry_viii_ministers/unit_cover_field_of_cloth_of_gold_1520.jpg',
    coverCaption: 'The Field of the Cloth of Gold (June 1520 Anglo-French summit near Calais), Tudor Court Workshop (c.1545, Royal Collection Trust RCIN 405794, Public Domain)',
    accentHex: '#1b365d',
    expectedPages: 16,
    ktNames: {
      'KT 1': 'Henry VIII & Wolsey, 1509–\u206029',
      'KT 2': 'Henry VIII & Cromwell, 1529–\u206040',
      'KT 3': 'The Reformation & Impact, 1529–\u206040',
    },
  },
  usa: {
    slug: 'usa-conflict-home-abroad',
    shortTitle: 'The USA, 1954–75',
    coverImage: '/images/usa_march_on_washington_leaders.jpg',
    coverCaption: 'Civil rights leaders linking arms at the March on Washington, 28 August 1963 (Rowland Scherman, USIA / NARA, Public Domain)',
    accentHex: '#1e3a5f',
    expectedPages: 20,
    ktNames: {
      'KT 1': 'Civil Rights Movement, 1954–\u206060',
      'KT 2': 'Protest, Progress & Radicalism, 1960–\u206075',
      'KT 3': 'US Involvement in Vietnam, 1954–\u206075',
      'KT 4': 'Reactions & End of Vietnam War, 1969–\u206075',
    },
  },
  russia_soviet_union: {
    slug: 'russia-soviet-union-1917-41',
    shortTitle: 'Russia & the Soviet Union, 1917–41',
    coverImage: '/images/russia_soviet_union/unit_cover_russia_wide.jpg',
    coverCaption: 'Peace demonstration carrying banners across snowy Petrograd, 17 December 1917 (Edward Alsworth Ross, 1921, Public Domain)',
    accentHex: '#7f1d1d',
    expectedPages: 20,
    ktNames: {
      'KT 1': 'The Revolutions of 1917',
      'KT 2': 'The Bolsheviks in Power, 1917–\u206024',
      'KT 3': 'Stalin’s Rise & Dictatorship, 1924–\u206041',
      'KT 4': 'Economic & Social Changes, 1924–\u206041',
    },
  },
  maos_china: {
    slug: 'maos-china-1945-1976',
    shortTitle: 'Mao’s China, 1945–76',
    coverImage: '/images/maos_china/l01_banner_civil_war_nanjing.jpg',
    coverCaption: 'People’s Liberation Army troops on the roof of the Presidential Palace, Nanjing, April 1949 (Zou Jiandong, Public Domain)',
    accentHex: '#8b1e1e',
    expectedPages: 20,
    ktNames: {
      'KT 1': 'Establishing Communist Rule, 1945–\u206059',
      'KT 2': 'Economic Policy, 1949–\u206065',
      'KT 3': 'The Cultural Revolution, 1966–\u206076',
      'KT 4': 'Life in Mao’s China, 1949–\u206076',
    },
  },
  crime_punishment: {
    slug: 'crime-and-punishment',
    shortTitle: 'Crime & Punishment',
    coverImage: '/images/crime_punishment/kt5_old_bailey_courtroom_19c.jpg',
    coverCaption: 'The Old Bailey (Central Criminal Court), hand-coloured aquatint by Rowlandson & Pugin, 1808 (Public Domain)',
    accentHex: '#1e293b',
    expectedPages: 24,
    ktNames: {
      'KT 1': 'Medieval England, c1000–\u2060c1500',
      'KT 2': 'Early Modern, c1500–\u2060c1700',
      'KT 3': '18th & 19th Century, c1700–\u2060c1900',
      'KT 4': 'Modern Britain, c1900–\u2060present',
      'KT 5': 'Whitechapel, c1870–\u2060c1900',
    },
  },
  migrants_britain: {
    slug: 'migrants-in-britain',
    shortTitle: 'Migrants in Britain',
    coverImage: '/images/migrants_britain/unit_cover_hmt_empire_windrush.jpg',
    coverCaption: 'HMT Empire Windrush at sea — arrival at Tilbury Docks, 22 June 1948 (Royal Navy official photograph, Public Domain)',
    accentHex: '#1e3a5f',
    expectedPages: 24,
    ktNames: {
      'KT 1': 'Medieval England, c800–\u2060c1500',
      'KT 2': 'Early Modern, c1500–\u2060c1700',
      'KT 3': '18th & 19th Century, c1700–\u2060c1900',
      'KT 4': 'Modern Britain, c1900–\u2060present',
      'KT 5': 'Notting Hill, c1948–\u2060c1970',
    },
  },
  warfare_british_society: {
    slug: 'warfare-british-society',
    shortTitle: 'Warfare & British Society',
    coverImage: '/images/warfare_british_society/unit_cover_warfare_british_society.jpg',
    coverCaption: 'St Paul’s Cathedral standing intact amidst cleared Blitz rubble in London, 1944 (IWM TR 1693, Crown Copyright Expired / Public Domain)',
    accentHex: '#1e293b',
    expectedPages: 28,
    ktNames: {
      'KT 1': 'Medieval Warfare, c1250–\u2060c1500',
      'KT 2': 'Early Modern, c1500–\u2060c1700',
      'KT 3': '18th & 19th Century, c1700–\u2060c1900',
      'KT 4': 'Modern Warfare, c1900–\u2060present',
      'KT 5': 'London WWII, 1939–\u206045',
    },
  },
  aqa_germany: {
    slug: "aqa-gcse-germany-1890-1945",
    shortTitle: "Germany, 1890–1945",
    coverImage: "/images/aqa_germany/unit_cover_germany_democracy_dictatorship.jpg",
    coverCaption: "Pro-government demonstration in Berlin, January 1919 ('For Ebert–Scheidemann, against terror')",
    accentHex: "#1e293b",
    expectedPages: 16,
    ktNames: {
      'KT 1': "Germany & the Growth of Democracy, 1890–⁠1929",
      'KT 2': "Germany & the Depression, 1929–⁠1934",
      'KT 3': "The Experiences of Germans under the Nazis, 1933–⁠45",
    },
  },
  aqa_elizabethan_england: {
    slug: "aqa-gcse-elizabethan-england-c1568-1603",
    shortTitle: "Elizabethan England, c1568–1603",
    coverImage: "/images/aqa_elizabethan_england/cover_unit_elizabethan.jpg",
    coverCaption: "Queen Elizabeth I in royal state portrait",
    accentHex: "#5c1d24",
    expectedPages: 16,
    ktNames: {
      'KT 1': "Elizabeth’s Court & Parliament, 1568–⁠1603",
      'KT 2': "Life in Elizabethan Times",
      'KT 3': "Troubles at Home & Abroad, 1568–⁠1603",
      'KT 4': "The Historic Environment",
    },
  },
  aqa_norman_england: {
    slug: "aqa-gcse-norman-england-1066-1100",
    shortTitle: "Norman England, c1066–c1100",
    coverImage: "/images/aqa_norman_england/cover_unit_norman.jpg",
    coverCaption: "The Norman Conquest and consolidation of England",
    accentHex: "#2c3e5a",
    expectedPages: 16,
    ktNames: {
      'KT 1': "The Normans: Conquest & Control, 1066–⁠1087",
      'KT 2': "Life Under the Normans",
      'KT 3': "The Norman Church & Monasticism",
      'KT 4': "The Historic Environment",
    },
  },
  aqa_health_people: {
    slug: "aqa-gcse-health-and-the-people-c1000-present",
    shortTitle: "Health & the People, c1000–Present",
    coverImage: "/images/aqa_health_people/cover_unit_health_people.jpg",
    coverCaption: "Medicine, public health, and surgical reform through time",
    accentHex: "#1e463a",
    expectedPages: 20,
    ktNames: {
      'KT 1': "Medicine Stands Still, c1000–⁠1500",
      'KT 2': "The Beginnings of Change, c1500–⁠1800",
      'KT 3': "A Revolution in Medicine, c1800–⁠1900",
      'KT 4': "Modern Medicine, c1900–⁠Present",
    },
  },
  aqa_conflict_interwar: {
    slug: "aqa-gcse-conflict-interwar-1918-1939",
    shortTitle: "The Inter-War Years, 1918–1939",
    coverImage: "/images/aqa_conflict_interwar/unit_cover_versailles_hall_of_mirrors_1919.jpg",
    coverCaption: "Signing the Treaty of Versailles in the Hall of Mirrors, June 1919",
    accentHex: "#334155",
    expectedPages: 16,
    ktNames: {
      'KT 1': "Peacemaking & the Treaty of Versailles, 1918–⁠23",
      'KT 2': "The League of Nations & International Peace, 1920–⁠36",
      'KT 3': "The Origins & Outbreak of WWII, 1933–⁠39",
    },
  },
  aqa_cold_war: {
    slug: "aqa-gcse-cold-war-1945-1972",
    shortTitle: "East & West Tension, 1945–1972",
    coverImage: "/images/aqa_cold_war/unit_cover_cold_war_potsdam_1945.jpg",
    coverCaption: "The Potsdam Conference, July–August 1945",
    accentHex: "#1e3a5f",
    expectedPages: 16,
    ktNames: {
      'KT 1': "The Origins of the Cold War, 1945–⁠49",
      'KT 2': "The Development of the Cold War, 1950–⁠60",
      'KT 3': "Transformation of the Cold War, 1961–⁠72",
    },
  },
  aqa_america_opportunity: {
    slug: "aqa-gcse-america-1920-1973",
    shortTitle: "America, 1920–1973",
    coverImage: "/images/aqa_america_opportunity/unit_cover_america_opportunity.jpg",
    coverCaption: "Opportunity and inequality across twentieth-century America",
    accentHex: "#1f364d",
    expectedPages: 16,
    ktNames: {
      'KT 1': "American People & the Boom, 1920–⁠29",
      'KT 2': "Bust — Americans’ Experiences, 1929–⁠45",
      'KT 3': "Post-War America, 1945–⁠73",
    },
  },
  aqa_conflict_ww1: {
    slug: "aqa-gcse-conflict-first-world-war-1894-1918",
    shortTitle: "The First World War, 1894–1918",
    coverImage: "/images/aqa_conflict_ww1/unit_cover_chain_of_friendship_1914.jpg",
    coverCaption: "Alliance chain cartoon illustrating the July Crisis of 1914",
    accentHex: "#3f3a34",
    expectedPages: 16,
    ktNames: {
      'KT 1': "The Causes of the First World War, 1894–⁠1914",
      'KT 2': "The First World War: Stalemate, 1914–⁠17",
      'KT 3': "Ending the War, 1917–⁠18",
    },
  },
  aqa_conflict_asia: {
    slug: "aqa-gcse-conflict-in-asia-1950-1975",
    shortTitle: "Conflict in Asia, 1950–1975",
    coverImage: "/images/aqa_conflict_asia/unit_cover_conflict_asia.jpg",
    coverCaption: "Conflict and tension across Korea and Vietnam, 1950–1975",
    accentHex: "#3b2f2f",
    expectedPages: 16,
    ktNames: {
      'KT 1': "Conflict in Korea, 1950–⁠53",
      'KT 2': "Escalation of Conflict in Vietnam, 1954–⁠68",
      'KT 3': "The Ending of Conflict in Vietnam, 1969–⁠75",
    },
  },

  aqa_power_people: {
    slug: "aqa-gcse-power-and-the-people-c1170-present",
    shortTitle: "Power & the People, c1170–Present",
    coverImage: "/images/aqa_power_people/cover_unit_power_people.jpg",
    coverCaption: "Protesters, petitions, and the long road to parliamentary rights",
    accentHex: "#4a2c2a",
    expectedPages: 20,
    ktNames: {
      'KT 1': "Challenging Royal Authority, c1170–⁠1450",
      'KT 2': "Challenging Royal Power, 1500–⁠1783",
      'KT 3': "Reform & Reformers, 1789–⁠1900",
      'KT 4': "Equality & Rights, 1900–⁠Present",
    },
  },
  aqa_migration_empires: {
    slug: "aqa-gcse-migration-empires-and-the-people-c790-present",
    shortTitle: "Migration, Empires & the People, c790–Present",
    coverImage: "/images/aqa_migration_empires/unit_cover_empire_windrush.jpg",
    coverCaption: "HMT Empire Windrush arriving at Tilbury Docks, June 1948",
    accentHex: "#1e3f4d",
    expectedPages: 20,
    ktNames: {
      'KT 1': "Conquered & Conquerors, c790–⁠1500",
      'KT 2': "Looking West, 1500–⁠1783",
      'KT 3': "Expansion & Empire, 1750–⁠1900",
      'KT 4': "Britain in the 20th Century",
    },
  },

  ocr_persian_empire: {
    slug: "ocr-persian-empire",
    shortTitle: "The Persian Empire, 559–465 BC",
    coverImage: "/images/ocr_ancient/persia_cover_cyrus_tomb.jpg",
    coverCaption: "The limestone tomb of Cyrus the Great at Pasargadae",
    accentHex: "#7c4d12",
    expectedPages: 16,
    ktNames: {
      'KT 1': "The Rise of Persia Under Cyrus, 559–⁠530 BC",
      'KT 2': "Cambyses & the Rise of Darius, 530–⁠521 BC",
      'KT 3': "Darius & the Ionian Revolt, 521–⁠490 BC",
      'KT 4': "Xerxes & the Persian Wars, 486–⁠465 BC",
    },
  },
  ocr_alexander: {
    slug: "ocr-alexander-the-great",
    shortTitle: "Alexander the Great, 356–323 BC",
    coverImage: "/images/ocr_ancient/alexander_cover_mosaic.jpg",
    coverCaption: "Detail from the Alexander Mosaic, House of the Faun, Pompeii",
    accentHex: "#5c1d24",
    expectedPages: 16,
    ktNames: {
      'KT 1': "Upbringing, Accession & Army, 356–⁠334 BC",
      'KT 2': "Conquests From Granicus to Gaugamela, 334–⁠330 BC",
      'KT 3': "Opposition, Customs & India, 330–⁠325 BC",
      'KT 4': "Return, Final Year & Death, 325–⁠323 BC",
    },
  },
  ocr_foundations_of_rome: {
    slug: "ocr-foundations-of-rome",
    shortTitle: "Foundations of Rome, 753–440 BC",
    coverImage: "/images/ocr_ancient/rome_cover_capitoline_wolf.jpg",
    coverCaption: "The Capitoline Wolf symbolising the legendary founding of Rome",
    accentHex: "#4a2c2a",
    expectedPages: 16,
    ktNames: {
      'KT 1': "Origins & Early Kings, 753–⁠616 BC",
      'KT 2': "Etruscan Kings & Reform, 616–⁠509 BC",
      'KT 3': "The Early Republic & Survival, 509–⁠493 BC",
      'KT 4': "Plebeian Secessions & Written Law, 494–⁠440 BC",
    },
  },
  ocr_cleopatra: {
    slug: "ocr-cleopatra",
    shortTitle: "Cleopatra: Rome & Egypt, 69–30 BC",
    coverImage: "/images/ocr_ancient/cleopatra_cover_berlin_bust.jpg",
    coverCaption: "Marble portrait bust identified as Cleopatra VII of Egypt",
    accentHex: "#1b4965",
    expectedPages: 16,
    ktNames: {
      'KT 1': "Cleopatra, Ptolemy & Julius Caesar, 69–⁠47 BC",
      'KT 2': "Ruling Egypt & Visiting Rome, 47–⁠44 BC",
      'KT 3': "Cleopatra, Mark Antony & Rival Rome, 41–⁠32 BC",
      'KT 4': "The Actium Campaign & 30 BC, 32–⁠30 BC",
    },
  },
  cie_20c_core: {
    slug: "cambridge-igcse-20th-century-core-1919-1989",
    shortTitle: "The Twentieth Century: International Relations, 1919–89",
    coverImage: "/images/gcse_cold_war/kt3/cw_l12_banner_brandenburg_gate_wall_1989.jpg",
    coverCaption: "Opening of the Berlin Wall at the Brandenburg Gate, 1989",
    accentHex: "#1e3a5f",
    expectedPages: 16,
    ktNames: {
      'KT 1': "Treaty of Versailles, 1919–⁠23",
      'KT 2': "League of Nations, 1920–⁠36",
      'KT 3': "Road to War, 1933–⁠39",
      'KT 4': "Origins of the Cold War, 1945–⁠49",
      'KT 5': "US Containment, 1950–⁠75",
      'KT 6': "Soviet Control & Collapse, 1948–⁠89",
    },
  },
  cie_germany: {
    slug: "cambridge-igcse-germany-1918-1945",
    shortTitle: "Germany, 1918–45",
    coverImage: "/images/aqa_germany/l02_banner_berlin_revolution_1918.jpg",
    coverCaption: "Pro-government demonstration in Berlin, January 1919 ('For Ebert–Scheidemann, against terror')",
    accentHex: "#1f2937",
    expectedPages: 16,
    ktNames: {
      'KT 1': "Weimar Republic, 1918–⁠29",
      'KT 2': "Hitler’s Rise to Power, 1919–⁠34",
      'KT 3': "Nazi Control & Terror, 1933–⁠45",
      'KT 4': "Life in Nazi Germany, 1933–⁠45",
    },
  },
  cie_russia: {
    slug: "cambridge-igcse-russia-1905-1941",
    shortTitle: "Russia, 1905–41",
    coverImage: "/images/russia_soviet_union/unit_cover_russia_wide.jpg",
    coverCaption: "Demonstrators marching in snow during the Russian Revolution, 1917",
    accentHex: "#7f1d1d",
    expectedPages: 16,
    ktNames: {
      'KT 1': "Collapse of Tsarism, 1905–⁠17",
      'KT 2': "Bolshevik Rule & Civil War, 1917–⁠24",
      'KT 3': "Stalin’s Rise & Terror, 1924–⁠41",
      'KT 4': "Economic Policies & Life, 1928–⁠41",
    },
  },
  cie_usa: {
    slug: "cambridge-igcse-usa-1919-1941",
    shortTitle: "The United States, 1919–41",
    coverImage: "/images/aqa_america_opportunity/l01_banner_ford_assembly_line.jpg",
    coverCaption: "Workers on the Ford moving assembly line in the 1920s",
    accentHex: "#1d4e89",
    expectedPages: 16,
    ktNames: {
      'KT 1': "1920s Economic Boom, 1919–⁠29",
      'KT 2': "Society & Intolerance, 1919–⁠29",
      'KT 3': "Wall Street Crash & Depression, 1929–⁠33",
      'KT 4': "FDR & the New Deal, 1933–⁠41",
    },
  },
  cie_ww1: {
    slug: "cambridge-igcse-first-world-war-1914-1918",
    shortTitle: "The First World War, 1914–18",
    coverImage: "/images/aqa_conflict_ww1/l07_banner_somme_ginchy_1916.jpg",
    coverCaption: "British troops advancing across shell-torn ground near Ginchy, 1916",
    accentHex: "#3f3a34",
    expectedPages: 16,
    ktNames: {
      'KT 1': "Western Front Stalemate, 1914–⁠17",
      'KT 2': "Other Fronts & War at Sea, 1914–⁠18",
      'KT 3': "The Home Fronts, 1914–⁠18",
      'KT 4': "US Entry & Armistice, 1917–⁠18",
    },
  },
  igcse_edexcel_germany: {
    slug: "edexcel-igcse-germany-1918-1945",
    shortTitle: "Germany: Dictatorship, 1918–45",
    coverImage: "/images/aqa_germany/l02_banner_berlin_revolution_1918.jpg",
    coverCaption: "Pro-government demonstration in Berlin, January 1919 ('For Ebert–Scheidemann, against terror')",
    accentHex: "#1f2937",
    expectedPages: 16,
    ktNames: {
      'KT 1': "Weimar Republic & Problems, 1918–\u206023",
      'KT 2': "Recovery of Germany, 1924–\u206029",
      'KT 3': "Rise of Hitler & the Nazis, 1919–\u206033",
      'KT 4': "Nazi Germany, 1933–\u206039",
      'KT 5': "Occupied Europe & WWII, 1939–\u206045",
    },
  },
  igcse_edexcel_cold_war: {
    slug: "edexcel-igcse-cold-war-1943-1972",
    shortTitle: "Superpower Relations, 1943–72",
    coverImage: "/images/aqa_cold_war/unit_cover_cold_war_potsdam_1945.jpg",
    coverCaption: "The Potsdam Conference, July–August 1945",
    accentHex: "#1e3a5f",
    expectedPages: 16,
    ktNames: {
      'KT 1': "Reasons for the Cold War, 1943–\u206045",
      'KT 2': "Early Cold War, 1945–\u206049",
      'KT 3': "The Cold War in the 1950s",
      'KT 4': "Berlin, Cuba & Prague, 1958–\u206068",
      'KT 5': "The Thaw & Détente, 1963–\u206072",
    },
  },
  igcse_edexcel_ussr: {
    slug: "edexcel-igcse-ussr-1924-1953",
    shortTitle: "Dictatorship in the USSR, 1924–53",
    coverImage: "/images/russia_soviet_union/cover_kt3_stalin_dictatorship.jpg",
    coverCaption: "Molotov, Stalin, and Marshal Voroshilov in the 1930s",
    accentHex: "#7f1d1d",
    expectedPages: 16,
    ktNames: {
      'KT 1': "Leadership Struggle, 1924–\u206029",
      'KT 2': "Five-Year Plans & Collectivisation",
      'KT 3': "Purges, Show Trials & Cult",
      'KT 4': "Life in the Soviet Union, 1924–\u206041",
      'KT 5': "Second World War & After, 1941–\u206053",
    },
  },
  igcse_edexcel_usa: {
    slug: "edexcel-igcse-usa-1918-1941",
    shortTitle: "The USA, 1918–41",
    coverImage: "/images/aqa_america_opportunity/l01_banner_ford_assembly_line.jpg",
    coverCaption: "Workers on the Ford moving assembly line in the 1920s",
    accentHex: "#1d4e89",
    expectedPages: 16,
    ktNames: {
      'KT 1': "The Roaring Twenties, 1918–\u206029",
      'KT 2': "Social Tensions in the 1920s",
      'KT 3': "The USA in Depression, 1929–\u206033",
      'KT 4': "Roosevelt & the New Deal, 1933–\u206041",
      'KT 5': "Opposition to the New Deal, 1934–\u206037",
    },
  },
  igcse_edexcel_medicine: {
    slug: "edexcel-igcse-medicine-1848-1948",
    shortTitle: "Changes in Medicine, c1848–c1948",
    coverImage: "/images/edexcel_medicine/kt3/med_kt3_l3_banner_nightingale_scutari_arrival.jpg",
    coverCaption: "Florence Nightingale and nurses arriving at Scutari hospital, 1854",
    accentHex: "#1e463a",
    expectedPages: 16,
    ktNames: {
      'KT 1': "Mid-19th Century Progress, 1848–\u206060",
      'KT 2': "Discovery & Development, 1860–\u206075",
      'KT 3': "Accelerating Change, 1875–\u20601905",
      'KT 4': "Government Action & War, 1905–\u206020",
      'KT 5': "Medicine, Surgery & NHS, 1920–\u206048",
    },
  },
  igcse_edexcel_ww1: {
    slug: "edexcel-igcse-first-world-war-1905-1918",
    shortTitle: "The First World War, 1905–18",
    coverImage: "/images/aqa_conflict_ww1/l07_banner_somme_ginchy_1916.jpg",
    coverCaption: "British troops advancing across shell-torn ground near Ginchy, 1916",
    accentHex: "#3f3a34",
    expectedPages: 16,
    ktNames: {
      'KT 1': "Alliance System & Rivalry, 1905–\u206014",
      'KT 2': "Growth of Tension, 1905–\u206014",
      'KT 3': "Schlieffen Plan & Outbreak, 1914",
      'KT 4': "War on Land & Sea, 1914–\u206018",
      'KT 5': "The Defeat of Germany, 1916–\u206018",
    },
  },

};

function parseArgs(argv) {
  const out = { units: [], all: false, preview: null, pilot: false };
  for (const a of argv) {
    if (a === '--all') out.all = true;
    else if (a === '--pilot') out.pilot = true;
    else if (a.startsWith('--unit=')) out.units.push(a.slice('--unit='.length).trim());
    else if (a.startsWith('--preview=')) out.preview = a.slice('--preview='.length).trim();
  }
  return out;
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function extractKtGroup(kt = '') {
  const m = String(kt || '').trim().match(/^(KT\s*\d+)/i);
  return m ? m[1].replace(/\s+/g, ' ').toUpperCase() : 'KT 1';
}

function lensPrompts(lensOrLesson = '') {
  const lesson = typeof lensOrLesson === 'object' && lensOrLesson !== null ? lensOrLesson : null;
  const lens = lesson ? lesson.lens : lensOrLesson;
  switch (String(lens || '').toLowerCase()) {
    case 'consequence':
      return {
        pick: 'Biggest impact',
        counter: 'How could someone argue a different impact mattered more?',
        rightColLabel: 'WHY IT MATTERED',
      };
    case 'narrative':
      return {
        pick: 'Key turning point',
        counter: 'How could someone argue a different step was the real turning point?',
        rightColLabel: 'WHY IT MATTERED',
      };
    case 'importance':
      return {
        pick: 'Biggest shift',
        counter: 'How could someone defend a different reason it mattered?',
        rightColLabel: 'WHY IT MATTERED',
      };
    case 'change_continuity':
      return {
        pick: 'Strongest judgement',
        counter: 'How could someone argue the opposite side of this debate?',
        rightColLabel: 'WHY IT MATTERED',
      };
    case 'features': {
      const q = String(lesson?.hookQuestion || '');
      const metaStr = `${lesson?.judgement?.badge || ''} ${lesson?.lensLabel || ''}`;
      if (/\bsources\b/i.test(q) || /\bsource\s+skill\b/i.test(metaStr)) {
        return {
          pick: 'Key source skill',
          counter: 'What might one archive miss without cross-checking another record?',
          rightColLabel: 'USEFULNESS & LIMITS',
          routineLine: '1. Jot 3 archive types · 2. Note usefulness & limits · 3. Pick your key skill & unpack 2 clues',
        };
      }
      if (/\bbiggest\s+impact\b|\bkey\s+impact\b/i.test(metaStr)) {
        return {
          pick: 'Biggest impact',
          counter: 'How could someone argue a different development mattered more?',
          rightColLabel: 'WHY IT MATTERED',
        };
      }
      return {
        pick: 'Biggest challenge',
        counter: 'How could someone argue a different challenge mattered more?',
        rightColLabel: 'WHY IT MATTERED',
      };
    }
    default:
      return {
        pick: 'Strongest factor',
        counter: 'How could someone defend a different factor?',
        rightColLabel: 'WHY IT MATTERED',
      };
  }
}

function qrSvg(url) {
  const qr = QRCode.create(url, { margin: 0, errorCorrectionLevel: 'M' });
  const size = qr.modules.size;
  const data = qr.modules.data;
  let d = '';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (data[r * size + c]) d += `M${c},${r}h1v1h-1z`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 ${size + 2} ${size + 2}" shape-rendering="crispEdges" preserveAspectRatio="xMidYMid meet"><rect x="-1" y="-1" width="${size + 2}" height="${size + 2}" fill="#ffffff"/><path fill="#000000" d="${d}"/></svg>`;
}

async function imageDataUri(relUrl) {
  const abs = path.join(ROOT, 'public', String(relUrl || '').replace(/^\/+/, ''));
  if (!fs.existsSync(abs)) throw new Error(`Cover image missing: ${abs}`);
  const { data } = await sharp(abs)
    .rotate()
    .resize({ width: 1600, height: 1200, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });
  return `data:image/jpeg;base64,${data.toString('base64')}`;
}

function brandSpan() {
  return '<span data-department-name="The History Department"><span class="school-brand-target">The History Department</span></span>';
}

function buildKtSummary(lessons, ktNames) {
  const counts = new Map();
  for (const l of lessons) {
    const g = extractKtGroup(l.kt);
    counts.set(g, (counts.get(g) || 0) + 1);
  }
  return [...counts.entries()].map(([id, count]) => ({
    id,
    name: ktNames[id] || id,
    count,
  }));
}

function renderCover({ data, meta, coverUri, totalPages, ktSummary }) {
  const hubUrl = `https://historystep.co.uk/${meta.slug}/?recap=1`;
  const ktCards = ktSummary
    .map(
      (k) => `
      <div class="cv-kt">
        <div class="cv-kt-id">${esc(k.id)}</div>
        <div class="cv-kt-name">${esc(k.name)}</div>
        <div class="cv-kt-cnt">${k.count} ${k.count === 1 ? 'sheet' : 'sheets'}</div>
      </div>`,
    )
    .join('');

  return `
  <section class="page recto cover" data-page="1" data-kind="cover" style="--cv-accent:${esc(meta.accentHex)};">
    <header class="cv-mast">
      <div class="cv-mast-in">
        <span class="cv-brand">HISTORYSTEP</span>
        <span class="cv-series">1-MIN REVISION PACK</span>
      </div>
    </header>
    <div class="cv-body">
      <div class="cv-top">
        <div class="cv-eyebrow">GCSE HISTORY &middot; 1-MIN REVISION PACK</div>
        <h1 class="cv-title">${esc(data.unitTitle)}</h1>
        <div class="cv-sub">Recall blurt sheets, Key Facts &amp; Why It Mattered, Verdict unpackers and audio QR codes.</div>
      </div>

      <figure class="cv-plate">
        <div class="cv-frame">
          <img src="${coverUri}" alt="${esc(meta.coverCaption)}">
        </div>
        <figcaption>${esc(meta.coverCaption)}</figcaption>
      </figure>

      <div class="cv-kts-wrap">
        <div class="cv-kts-lbl">Inside This Pack</div>
        <div class="cv-kts${ktSummary.length === 5 ? ' is-five' : ''}" style="grid-template-columns:repeat(${ktSummary.length === 4 ? 2 : ktSummary.length === 5 ? 6 : 3}, 1fr);">${ktCards}</div>
      </div>

      <div class="cv-stats">
        <div class="cv-stat"><b>${data.lessons.length}</b><span>Revision Sheets</span></div>
        <div class="cv-stat"><b>${totalPages} Pages</b><span>A3 Saddle-Stitch</span></div>
        <div class="cv-stat"><b>QR Audio</b><span>On Every Sheet</span></div>
      </div>

      <div class="cv-name">
        <div class="cv-field cv-wide"><span>Name</span><span class="cv-line"></span></div>
        <div class="cv-field"><span>Class</span><span class="cv-line"></span></div>
        <div class="cv-field"><span>Teacher</span><span class="cv-line"></span></div>
      </div>
    </div>
    <footer class="cv-foot">
      <div class="cv-qr">${qrSvg(hubUrl)}</div>
      <div class="cv-foot-txt">
        <div class="cv-issued">Issued by ${brandSpan()}</div>
        <div class="cv-url">Scan for all ${data.lessons.length} audio 1-Min Recaps &amp; Hide &amp; Blurt mode &middot; historystep.co.uk</div>
      </div>
      <div class="cv-ed">A4 / A3 Edition</div>
    </footer>
  </section>`;
}

function renderInsideTracker({ data, meta, totalPages }) {
  const n = data.lessons.length;
  const compact = n > 18;
  const rows = data.lessons
    .map((l, i) => {
      const sheetPage = i + 3;
      return `
      <tr>
        <td class="tr-kt">${esc(l.kt)}</td>
        <td class="tr-q">${esc(l.hookQuestion)}</td>
        <td class="tr-pg">p.${sheetPage}</td>
      </tr>`;
    })
    .join('');

  return `
  <section class="page verso tracker${compact ? ' is-compact' : ''}" data-page="2" data-kind="tracker">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; How To Use &amp; Contents</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>

    <div class="how-grid">
      <div class="how-card">
        <div class="how-num">1</div>
        <div>
          <b>Blurt from memory</b>
          <p>Turn <i>Hide &amp; Blurt</i> ON (or pause the audio). Jot 3 core facts and explain why each factor mattered before checking.</p>
        </div>
      </div>
      <div class="how-card">
        <div class="how-num">2</div>
        <div>
          <b>Green-pen check</b>
          <p>Scan the sheet QR code to open the exact 1-Min Recap. Reveal each side, check what you remembered, and fix gaps in green.</p>
        </div>
      </div>
      <div class="how-card">
        <div class="how-num">3</div>
        <div>
          <b>Verdict &amp; 2 clues</b>
          <p>Choose your strongest verdict, write one <i>Or argue</i> line, then unpack 2 Going Deeper clues on screen.</p>
        </div>
      </div>
    </div>

    <div class="honesty-bar">
      <span><span class="pen-dot dot-blk"></span><b>Blue / black pen:</b> from memory</span>
      <span><span class="pen-dot dot-wht"></span><b>Green pen:</b> checked &amp; corrected</span>
      <span class="honesty-note">Honest gaps fixed in green beat copied notes every time.</span>
    </div>

    <div class="tr-wrap">
      <div class="sec-h">Contents <span>${n} Revision Sheets &middot; Pages 3–${n + 2}</span></div>
      <table class="tr-table">
        <thead>
          <tr>
            <th class="th-kt">Topic</th>
            <th class="th-q">Revision Question</th>
            <th class="th-pg">Page</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>

    <footer class="footer">
      ${brandSpan()}
      <span>1-Min Revision Pack &middot; historystep.co.uk &middot; Page 2 of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderSheet({ data, meta, lesson, index, totalPages }) {
  const pageNo = index + 3;
  const side = pageNo % 2 === 1 ? 'recto' : 'verso';
  const lessonId = lesson.lessonId || lesson.id;
  const qrUrl = `https://historystep.co.uk/${meta.slug}/?recap=${encodeURIComponent(lessonId)}`;
  const lp = lensPrompts(lesson);
  const rightColLabel = lp.rightColLabel || 'WHY IT MATTERED';
  const routineLine = lp.routineLine || '1. Jot 3 facts · 2. Explain why each mattered · 3. Pick your verdict & unpack 2 clues';

  const rowsHtml = lesson.nodes
    .map(
      (n, i) => `
    <section class="row">
      <div class="row-head">
        <span class="num">${i + 1}</span>
        <span class="tag">${esc(n.tag)}</span>
        <h2 class="row-title">${esc(n.headline)}</h2>
      </div>
      <div class="row-grid">
        <div class="col-left">
          <div class="col-lbl">KEY FACTS</div>
          <div class="line"><span class="ln-num">1.</span></div>
          <div class="line"><span class="ln-num">2.</span></div>
          <div class="line"><span class="ln-num">3.</span></div>
        </div>
        <div class="col-right">
          <div class="col-lbl">${esc(rightColLabel)}</div>
          <div class="line"></div>
          <div class="line"></div>
          <div class="line"></div>
        </div>
      </div>
    </section>`,
    )
    .join('');

  return `
  <section class="page ${side} sheet" data-page="${pageNo}" data-kind="sheet" data-lesson="${esc(lessonId)}">
    <header class="top-bar">
      <div class="brand">
        HistoryStep &middot; 1-Min Revision Sheet
        <span class="kt-pill">${esc(lesson.kt)}</span>
      </div>
      <div class="meta-fields">
        Name:<span class="blank-line" style="width:32mm"></span>
        Date:<span class="blank-line" style="width:18mm"></span>
      </div>
    </header>

    <section class="enquiry">
      <div class="eq-left">
        <div class="eq-kicker">${esc(data.unitTitle)}</div>
        <h1 class="eq-title">${esc(lesson.hookQuestion)}</h1>
        <div class="routine-line">${esc(routineLine)}</div>
      </div>
      <div class="eq-qr-box">
        <div class="eq-qr">${qrSvg(qrUrl)}</div>
        <div class="eq-qr-lbl">1-MIN AUDIO</div>
      </div>
    </section>

    <div class="rows">${rowsHtml}</div>

    <section class="bottom-grid">
      <div class="panel">
        <div class="panel-title">MY VERDICT</div>
        <div class="prompt">
          ${esc(lp.pick)}:
          <span class="verdict-picks">
            <span class="chk"><span class="box"></span>1</span>
            <span class="chk"><span class="box"></span>2</span>
            <span class="chk"><span class="box"></span>3</span>
          </span>
          &mdash; Why?
        </div>
        <div class="line"></div>
        <div class="line"></div>
        <div class="line"></div>
        <div class="prompt" style="margin-top:2.8mm;"><b>Or argue:</b> ${esc(lp.counter)}</div>
        <div class="line"></div>
        <div class="line"></div>
        <div class="line"></div>
      </div>

      <div class="panel">
        <div class="panel-title">GOING DEEPER &mdash; PICK 2 TO UNPACK</div>
        <div class="prompt">Pick 2 Going Deeper clues on screen. Note what happened and why it links to the question.</div>
        <div class="clue-tag-line" style="margin-top:1.4mm;">Clue 1:</div>
        <div class="line"></div>
        <div class="line"><span class="ln-num">&rarr;</span></div>
        <div class="clue-tag-line" style="margin-top:2.2mm;">Clue 2:</div>
        <div class="line"></div>
        <div class="line"><span class="ln-num">&rarr;</span></div>
      </div>
    </section>

    <footer class="footer">
      ${brandSpan()}
      <span>1-Min Recap ${esc(lesson.kt)} &middot; historystep.co.uk &middot; Page ${pageNo}</span>
    </footer>
  </section>`;
}

function renderRetestPage({ meta, pageNo, totalPages }) {
  const side = pageNo % 2 === 1 ? 'recto' : 'verso';
  const rows = Array.from(
    { length: 26 },
    () => `
    <tr>
      <td class="rt-col-a"></td>
      <td class="rt-col-b"></td>
    </tr>`,
  ).join('');

  return `
  <section class="page ${side} pad-page" data-page="${pageNo}" data-kind="retest">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; My Re-Test List</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>
    <div class="pad-intro">
      <h1>Tricky Dates, Names &amp; Spellings</h1>
      <p>Whenever a green-pen check catches a gap, copy it here. Cover the right column and test yourself again 3 days later.</p>
    </div>
    <table class="rt-table">
      <thead>
        <tr>
          <th class="rt-col-a">Date / Name / Key Term</th>
          <th class="rt-col-b">What happened &amp; why it matters</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <footer class="footer">
      ${brandSpan()}
      <span>Re-Test List &middot; historystep.co.uk &middot; Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderBigPicturePage({ meta, ktSummary, pageNo, totalPages, includeRetest }) {
  const side = pageNo % 2 === 1 ? 'recto' : 'verso';
  const isFiveKtRetest = ktSummary.length === 5 && includeRetest;
  const isGridKt = ktSummary.length >= 6 || isFiveKtRetest;
  const isFiveKt = ktSummary.length === 5 && !includeRetest;
  const isCompactFourKt = includeRetest && ktSummary.length === 4;
  const lineCount = isGridKt ? 3 : isFiveKt || isCompactFourKt ? 2 : 3;
  const retestRowCount = isCompactFourKt ? 7 : 8;
  const boxes = ktSummary
    .map(
      (k) => `
    <div class="bp-box">
      <div class="bp-head">
        <span class="kt-pill" style="margin-left:0;">${esc(k.id)}</span>
        <span class="bp-name">${esc(k.name)}</span>
      </div>
      <div class="bp-prompt">Biggest turning point &amp; 3 must-remember facts:</div>
      ${'<div class="line"></div>'.repeat(lineCount)}
    </div>`,
    )
    .join('');

  const bottomBox = includeRetest
    ? `
    <div class="bp-box bp-retest">
      <div class="bp-head">
        <span class="bp-name">My Re-Test List: Tricky Dates, Names &amp; Key Terms</span>
      </div>
      <table class="rt-table rt-mini">
        <thead>
          <tr>
            <th class="rt-col-a">Date / Name / Key Term</th>
            <th class="rt-col-b">What happened &amp; why it matters</th>
          </tr>
        </thead>
        <tbody>
          ${Array.from({ length: retestRowCount }, () => '<tr><td class="rt-col-a"></td><td class="rt-col-b"></td></tr>').join('')}
        </tbody>
      </table>
    </div>`
    : `
    <div class="bp-box bp-thread">
      <div class="bp-head">
        <span class="bp-name">Big Thread Across the Whole Unit</span>
      </div>
      <div class="bp-prompt">How do these ${ktSummary.length} Key Topics link together from start to finish?</div>
      <div class="line"></div>
      <div class="line"></div>
      <div class="line"></div>
    </div>`;

  return `
  <section class="page ${side} pad-page" data-page="${pageNo}" data-kind="big-picture">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Whole-Unit Big Picture${includeRetest ? ' &amp; Re-Test List' : ''}</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>
    <div class="pad-intro">
      <h1>${includeRetest ? 'Connecting the Key Topics &amp; Fixing Gaps' : 'Connecting the Key Topics'}</h1>
      <p>Use this page after finishing the unit to tie each Key Topic into one clear story before timed practice.</p>
    </div>
    <div class="bp-grid${isGridKt ? ' is-six-kt' : isFiveKt ? ' is-five-kt' : ''}${isFiveKtRetest ? ' has-odd' : ''}">${boxes}${bottomBox}</div>
    <footer class="footer">
      ${brandSpan()}
      <span>Big Picture &middot; historystep.co.uk &middot; Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderBackCover({ data, meta, totalPages }) {
  const hubUrl = `https://historystep.co.uk/${meta.slug}/?recap=1`;
  const steps = [
    ['Day 1', 'Blurt & green-pen check'],
    ['Day 3', 'Re-test every gap you missed'],
    ['Day 7', 'Cover sheets & test out loud'],
    ['Pre-Exam', 'Mix sheets across Key Topics'],
  ];

  return `
  <section class="page verso back-cover" data-page="${totalPages}" data-kind="back">
    <div class="bk-body">
      <div class="bk-hero">
        <div class="bk-eyebrow">GCSE HISTORY &middot; 1-MIN REVISION PACK</div>
        <h2 class="bk-title">${esc(data.unitTitle)}</h2>
        <p class="bk-lead">This pack turns all <b>${data.lessons.length} 1-Min Recaps</b> into calm, repeatable recall sheets. Keep facts crisp, explain why each factor mattered, and revisit weak sheets little and often.</p>
      </div>

      <div class="bk-section">
        <div class="sec-h">Making 1-Min Recall Stick</div>
        <div class="bk-days">
          ${steps.map(([d, s]) => `<div class="bk-day"><b>${esc(d)}</b><span>${esc(s)}</span></div>`).join('')}
        </div>
      </div>

      <div class="bk-section bk-bridge">
        <h3>From 1-Min Recall to Full Exam Answers</h3>
        <p>Knowing the 3 core facts frees your working memory for explanation and judgement. Once a sheet feels secure, pair it with the <b>2-Min Story</b>, your class textbook, and timed exam questions.</p>
      </div>

      <div class="bk-section bk-print">
        <h3>Quick Self-Check Routine</h3>
        <p>Before moving to the next Key Topic, cover one sheet with your hand and ask: <b>Can I name all 3 facts? Can I explain why my verdict beats the other two? Can I drop in one Going Deeper clue?</b></p>
      </div>

      <div class="bk-section bk-print">
        <h3>Printing This Pack</h3>
        <p><b>School booklet (best):</b> Print on A3, duplex, flip on short edge, fold and centre-staple into a crisp ${totalPages}-page booklet.<br><b>Loose sheets:</b> Print single pages on A4 at 100% scale (no fit-to-page needed) for revision folders or lesson starters.</p>
      </div>
    </div>

    <footer class="bk-foot">
      <div class="bk-qr">${qrSvg(hubUrl)}</div>
      <div class="bk-foot-txt">
        <div class="bk-brand">HISTORYSTEP</div>
        <div class="bk-meta">${esc(data.unitTitle)} &middot; ${data.lessons.length} Sheets &middot; ${totalPages} Pages</div>
        <div class="bk-meta">Issued by ${brandSpan()} &middot; Scan to launch all 1-Min Recaps &amp; Hide &amp; Blurt &middot; historystep.co.uk</div>
      </div>
    </footer>
  </section>`;
}

function buildHtml({ data, meta, coverUri }) {
  const ktSummary = buildKtSummary(data.lessons, meta.ktNames);
  const n = data.lessons.length;
  const padCount = (4 - ((n + 3) % 4)) % 4;
  const totalPages = n + 3 + padCount;

  const pages = [];
  pages.push(renderCover({ data, meta, coverUri, totalPages, ktSummary }));
  pages.push(renderInsideTracker({ data, meta, totalPages }));
  data.lessons.forEach((lesson, index) => {
    pages.push(renderSheet({ data, meta, lesson, index, totalPages }));
  });

  if (padCount === 1) {
    pages.push(renderBigPicturePage({ meta, ktSummary, pageNo: n + 3, totalPages, includeRetest: true }));
  } else if (padCount === 2) {
    pages.push(renderRetestPage({ meta, pageNo: n + 3, totalPages }));
    pages.push(renderBigPicturePage({ meta, ktSummary, pageNo: n + 4, totalPages, includeRetest: false }));
  } else if (padCount === 3) {
    pages.push(renderRetestPage({ meta, pageNo: n + 3, totalPages }));
    pages.push(renderBigPicturePage({ meta, ktSummary, pageNo: n + 4, totalPages, includeRetest: false }));
    pages.push(renderRetestPage({ meta, pageNo: n + 5, totalPages }));
  }

  pages.push(renderBackCover({ data, meta, totalPages }));

  const css = `
    @font-face {
      font-family: 'Lora';
      src: url('file:///c:/Projects/historystep/public/fonts/lora-normal-latin-_JOuMwr7Iw.woff2') format('woff2');
      font-weight: 400 700;
      font-style: normal;
    }
    @font-face {
      font-family: 'Lora';
      src: url('file:///c:/Projects/historystep/public/fonts/lora-italic-latin-OuMw_LIftL.woff2') format('woff2');
      font-weight: 400 700;
      font-style: italic;
    }
    @font-face {
      font-family: 'Inter';
      src: url('file:///c:/Projects/historystep/public/fonts/inter-normal-latin-50SjIa1ZL7.woff2') format('woff2');
      font-weight: 400 800;
      font-style: normal;
    }

    @page { size: 210mm 297mm; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 210mm;
      background: #ffffff;
      color: #000000;
      font-family: 'Inter', -apple-system, Helvetica, Arial, sans-serif;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .page {
      width: 210mm;
      height: 297mm;
      position: relative;
      background: #ffffff;
      color: #000000;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
    }
    .page:last-child {
      page-break-after: auto;
      break-after: auto;
    }
    /* Single-layer mirrored saddle-stitch margins: 10.5mm spine, 7.5mm outer */
    .page.recto { padding: 7mm 7.5mm 6.5mm 10.5mm; }
    .page.verso { padding: 7mm 10.5mm 6.5mm 7.5mm; }
    .page.cover { padding: 0; }

    /* ---------- Front Cover (Museum-Grade, >= 7.5pt everywhere) ---------- */
    .cv-mast {
      background: var(--cv-accent);
      color: #ffffff;
      flex-shrink: 0;
    }
    .cv-mast-in {
      padding: 5.2mm 8.5mm 5.2mm 11mm;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 800;
      letter-spacing: 0.14em;
      font-size: 9pt;
    }
    .cv-series {
      font-size: 8pt;
      letter-spacing: 0.1em;
      opacity: 0.92;
    }
    .cv-body {
      flex: 1;
      padding: 9mm 8.5mm 6mm 11mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 4.5mm;
    }
    .cv-eyebrow {
      font-size: 8pt;
      font-weight: 800;
      letter-spacing: 0.12em;
      color: var(--cv-accent);
      text-transform: uppercase;
      margin-bottom: 2.2mm;
    }
    .cv-title {
      font-family: 'Lora', Georgia, serif;
      font-size: 29pt;
      font-weight: 700;
      line-height: 1.1;
      color: #0f172a;
      letter-spacing: -0.01em;
    }
    .cv-sub {
      font-size: 10pt;
      line-height: 1.42;
      color: #334155;
      margin-top: 2.6mm;
      max-width: 170mm;
    }
    .cv-plate {
      border: 1pt solid #cbd5e1;
      background: #f8fafc;
      padding: 3.2mm;
      border-radius: 2mm;
    }
    .cv-frame {
      height: 104mm;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #ffffff;
      border: 0.5pt solid #e2e8f0;
      overflow: hidden;
    }
    .cv-frame img {
      max-width: 100%;
      max-height: 100%;
      width: auto;
      height: auto;
      object-fit: contain;
      display: block;
    }
    .cv-plate figcaption {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 8.2pt;
      color: #334155;
      text-align: center;
      margin-top: 2.2mm;
    }
    .cv-kts-lbl {
      font-size: 7.8pt;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--cv-accent);
      margin-bottom: 2mm;
    }
    .cv-kts {
      display: grid;
      gap: 2.5mm;
    }
    .cv-kts.is-five .cv-kt:nth-child(-n+3) { grid-column: span 2; }
    .cv-kts.is-five .cv-kt:nth-child(n+4) { grid-column: span 3; }
    .cv-kt {
      border: 0.9pt solid #0f172a;
      border-radius: 1.8mm;
      padding: 2.4mm 3mm;
      background: #ffffff;
    }
    .cv-kt-id {
      font-size: 7.6pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      color: var(--cv-accent);
      text-transform: uppercase;
    }
    .cv-kt-name {
      font-family: 'Lora', Georgia, serif;
      font-size: 9.2pt;
      font-weight: 700;
      color: #0f172a;
      line-height: 1.24;
      margin: 0.8mm 0;
    }
    .cv-kt-cnt {
      font-size: 7.6pt;
      font-weight: 600;
      color: #475569;
    }
    .cv-stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      border: 1.1pt solid #0f172a;
      border-radius: 1.8mm;
      overflow: hidden;
    }
    .cv-stat {
      padding: 2.8mm 3mm;
      text-align: center;
      border-right: 0.8pt solid #cbd5e1;
      display: flex;
      flex-direction: column;
      gap: 0.6mm;
    }
    .cv-stat:last-child { border-right: none; }
    .cv-stat b {
      font-family: 'Lora', Georgia, serif;
      font-size: 12pt;
      color: var(--cv-accent);
    }
    .cv-stat span {
      font-size: 7.6pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #334155;
    }
    .cv-name {
      display: grid;
      grid-template-columns: 1.4fr 0.8fr 1fr;
      gap: 5mm;
      padding-top: 1.5mm;
    }
    .cv-field {
      display: flex;
      align-items: flex-end;
      gap: 2mm;
      font-size: 8.6pt;
      font-weight: 700;
      color: #0f172a;
    }
    .cv-line {
      flex: 1;
      border-bottom: 0.9pt solid #0f172a;
      height: 4.5mm;
    }
    .cv-foot {
      border-top: 1.6pt solid var(--cv-accent);
      background: #f8fafc;
      padding: 3.8mm 8.5mm 4.2mm 11mm;
      display: flex;
      align-items: center;
      gap: 4mm;
      flex-shrink: 0;
    }
    .cv-qr {
      width: 16mm;
      height: 16mm;
      border: 0.8pt solid #0f172a;
      padding: 0.8mm;
      background: #ffffff;
      flex-shrink: 0;
    }
    .cv-qr svg { width: 100%; height: 100%; display: block; }
    .cv-foot-txt { flex: 1; }
    .cv-issued {
      font-size: 8.4pt;
      font-weight: 800;
      color: #0f172a;
    }
    .cv-url {
      font-size: 7.6pt;
      color: #334155;
      margin-top: 0.8mm;
    }
    .cv-ed {
      font-size: 7.6pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      border: 0.9pt solid #0f172a;
      padding: 1.3mm 2.6mm;
      border-radius: 1.2mm;
      white-space: nowrap;
    }

    /* ---------- Shared Interior Monochrome Chrome ---------- */
    .mini-bar, .top-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1.5pt solid #000000;
      padding-bottom: 2.1mm;
      gap: 5mm;
      flex-shrink: 0;
    }
    .brand {
      font-size: 7.4pt;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      display: inline-flex;
      align-items: center;
      white-space: nowrap;
    }
    .mini-right {
      font-size: 7.6pt;
      font-weight: 700;
    }
    .kt-pill {
      display: inline-block;
      border: 1pt solid #000000;
      padding: 0.5mm 2.1mm;
      border-radius: 1.8mm;
      font-size: 7.2pt;
      font-weight: 800;
      margin-left: 2mm;
      letter-spacing: 0.04em;
    }
    .meta-fields {
      font-size: 7.8pt;
      font-weight: 600;
      white-space: nowrap;
    }
    .blank-line {
      display: inline-block;
      border-bottom: 0.7pt solid #000000;
      height: 3.2mm;
      vertical-align: bottom;
      margin: 0 1mm;
    }
    .footer {
      border-top: 0.7pt solid #000000;
      padding-top: 1.6mm;
      display: flex;
      justify-content: space-between;
      font-size: 6.9pt;
      font-weight: 600;
      flex-shrink: 0;
    }
    .sec-h {
      font-size: 8.2pt;
      font-weight: 800;
      letter-spacing: 0.07em;
      text-transform: uppercase;
      border-bottom: 1.2pt solid #000000;
      padding-bottom: 1.3mm;
      margin-bottom: 2mm;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }
    .sec-h span {
      font-size: 7.2pt;
      font-weight: 600;
      text-transform: none;
      letter-spacing: 0;
    }

    /* ---------- Inside Cover / Tracker ---------- */
    .tracker { gap: 3.5mm; }
    .how-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 3mm;
    }
    .how-card {
      border: 1pt solid #000000;
      border-radius: 2mm;
      padding: 2.8mm 3mm;
      display: flex;
      gap: 2.4mm;
      align-items: flex-start;
    }
    .how-num {
      width: 5.8mm;
      height: 5.8mm;
      border: 1.2pt solid #000000;
      border-radius: 999px;
      font-size: 8.5pt;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .how-card b { display: block; font-size: 8.1pt; margin-bottom: 0.8mm; }
    .how-card p { font-size: 7.4pt; line-height: 1.32; }
    .honesty-bar {
      border: 0.9pt dashed #000000;
      border-radius: 1.8mm;
      padding: 2mm 3.4mm;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 2mm 5mm;
      font-size: 7.5pt;
    }
    .honesty-note { margin-left: auto; font-style: italic; font-weight: 600; }
    .pen-dot {
      display: inline-block;
      width: 2.8mm;
      height: 2.8mm;
      border-radius: 999px;
      border: 0.9pt solid #000000;
      vertical-align: -0.4mm;
      margin-right: 1.2mm;
    }
    .dot-blk { background: #000000; }
    .dot-wht { background: #ffffff; }
    .tr-wrap { flex: 1; display: flex; flex-direction: column; }
    .tr-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 8.2pt;
      flex: 1;
    }
    .tracker.is-compact .tr-table { font-size: 7.7pt; }
    .tr-table th {
      border-bottom: 1.1pt solid #000000;
      padding: 1.8mm 1.6mm;
      font-size: 6.9pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      text-align: center;
    }
    .tr-table th.th-kt, .tr-table th.th-q { text-align: left; }
    .tr-table th.th-pg { text-align: right; }
    .tr-table td {
      border-bottom: 0.6pt solid #000000;
      padding: 2.8mm 1.6mm;
      vertical-align: middle;
    }
    .tracker.is-compact .tr-table td { padding: 1.9mm 1.5mm; }
    .tr-kt { font-weight: 800; white-space: nowrap; width: 22mm; }
    .tr-q { font-family: 'Lora', Georgia, serif; font-weight: 600; }
    .tr-pg { text-align: right; font-weight: 700; width: 16mm; white-space: nowrap; }

    /* ---------- 1-Min Revision Sheet (User-Approved Design) ---------- */
    .sheet { gap: 2.4mm; }
    .enquiry {
      border: 1.4pt solid #000000;
      border-left-width: 4pt;
      border-radius: 2mm;
      padding: 2.2mm 3mm 2.2mm 3.8mm;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 4mm;
      flex-shrink: 0;
    }
    .eq-left {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 1.2mm;
    }
    .eq-kicker {
      font-size: 6.8pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }
    .eq-title {
      font-family: 'Lora', Georgia, serif;
      font-size: 15.2pt;
      font-weight: 700;
      line-height: 1.14;
    }
    .routine-line {
      border-top: 0.7pt dashed #000000;
      padding-top: 1.3mm;
      font-size: 7.3pt;
      font-weight: 600;
      line-height: 1.25;
    }
    .eq-qr-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.7mm;
      padding-left: 3.2mm;
      border-left: 0.7pt dashed #000000;
      flex-shrink: 0;
    }
    .eq-qr {
      width: 14.5mm;
      height: 14.5mm;
      border: 0.8pt solid #000000;
      padding: 0.5mm;
      background: #ffffff;
    }
    .eq-qr svg { width: 100%; height: 100%; display: block; }
    .eq-qr-lbl {
      font-size: 5.8pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      white-space: nowrap;
    }

    .rows {
      display: flex;
      flex-direction: column;
      gap: 3.4mm;
      flex: 1;
    }
    .row {
      border: 1pt solid #000000;
      border-radius: 2.2mm;
      padding: 3mm 3.6mm 3.6mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 2.2mm;
      flex: 1;
    }
    .row-head {
      display: flex;
      align-items: center;
      gap: 2.5mm;
      border-bottom: 0.7pt solid #000000;
      padding-bottom: 1.2mm;
    }
    .num {
      width: 5.8mm;
      height: 5.8mm;
      border-radius: 999px;
      border: 1.2pt solid #000000;
      font-size: 8.5pt;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .tag {
      font-size: 6.7pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      border: 0.7pt solid #000000;
      border-radius: 1.2mm;
      padding: 0.5mm 1.8mm;
      white-space: nowrap;
    }
    .row-title {
      font-family: 'Lora', Georgia, serif;
      font-size: 11.4pt;
      font-weight: 700;
      line-height: 1.15;
    }
    .row-grid {
      display: grid;
      grid-template-columns: 0.94fr 1.06fr;
      gap: 4mm;
      align-items: stretch;
      flex: 1;
    }
    .col-left, .col-right {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .col-right {
      border-left: 0.8pt dashed #000000;
      padding-left: 3.8mm;
    }
    .col-lbl {
      font-size: 6.8pt;
      font-weight: 800;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      margin-bottom: 1.1mm;
    }
    .line {
      height: 8.5mm;
      border-bottom: 0.6pt solid #000000;
      display: flex;
      align-items: flex-end;
      padding-bottom: 0.9mm;
    }
    .ln-num {
      font-size: 7.4pt;
      font-weight: 700;
      width: 4.2mm;
    }
    .chk {
      display: inline-flex;
      align-items: center;
      gap: 1.1mm;
      font-weight: 600;
    }
    .box {
      width: 2.8mm;
      height: 2.8mm;
      border: 0.8pt solid #000000;
      display: inline-block;
      flex-shrink: 0;
    }

    .bottom-grid {
      display: grid;
      grid-template-columns: 1.06fr 0.94fr;
      gap: 3.6mm;
      align-items: stretch;
      flex-shrink: 0;
    }
    .panel {
      border: 1.2pt solid #000000;
      border-radius: 2.2mm;
      padding: 2.8mm 3.5mm 3.2mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .panel-title {
      font-size: 7.4pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      border-bottom: 0.7pt solid #000000;
      padding-bottom: 1.2mm;
      margin-bottom: 1.2mm;
    }
    .prompt {
      font-size: 7.3pt;
      font-weight: 600;
      line-height: 1.28;
      margin-top: 1mm;
    }
    .verdict-picks {
      display: inline-flex;
      gap: 2.4mm;
      margin-left: 1.4mm;
      vertical-align: middle;
    }
    .clue-tag-line {
      height: 8.5mm;
      border-bottom: 0.6pt solid #000000;
      display: flex;
      align-items: flex-end;
      font-size: 7.1pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      padding-bottom: 0.9mm;
      gap: 1.5mm;
    }

    /* ---------- Saddle-Stitch Pad Pages (Re-Test & Big Picture) ---------- */
    .pad-page { gap: 3.2mm; }
    .pad-intro h1 {
      font-family: 'Lora', Georgia, serif;
      font-size: 16.5pt;
      font-weight: 700;
      line-height: 1.15;
    }
    .pad-intro p {
      font-size: 8.2pt;
      line-height: 1.35;
      margin-top: 1.2mm;
    }
    .rt-table {
      width: 100%;
      border-collapse: collapse;
      border: 1pt solid #000000;
      flex: 1;
    }
    .rt-table th {
      border-bottom: 1.1pt solid #000000;
      border-right: 0.8pt dashed #000000;
      padding: 2mm 2.8mm;
      font-size: 7.2pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      text-align: left;
    }
    .rt-table th:last-child { border-right: none; }
    .rt-table td {
      height: 8.5mm;
      border-bottom: 0.6pt solid #000000;
      border-right: 0.8pt dashed #000000;
      padding: 0 2.8mm;
    }
    .rt-table td:last-child { border-right: none; }
    .rt-col-a { width: 34%; }
    .rt-col-b { width: 66%; }
    .rt-mini { border-width: 0.8pt; margin-top: 1.5mm; }
    .rt-mini td { height: 8.5mm; }
    .bp-grid {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 2.8mm;
    }
    .bp-box {
      border: 1pt solid #000000;
      border-radius: 2mm;
      padding: 2.4mm 3.4mm 2.8mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      flex: 1;
    }
    .bp-head {
      display: flex;
      align-items: center;
      gap: 2.5mm;
      border-bottom: 0.7pt solid #000000;
      padding-bottom: 1.2mm;
      margin-bottom: 1mm;
    }
    .bp-name {
      font-family: 'Lora', Georgia, serif;
      font-size: 11pt;
      font-weight: 700;
    }
    .bp-prompt {
      font-size: 7.5pt;
      font-weight: 700;
      margin-bottom: 0.5mm;
    }
    .bp-grid.is-five-kt { gap: 2.2mm; }
    .bp-grid.is-five-kt .bp-box { padding: 2mm 3.2mm 2.2mm; }
    .bp-grid.is-five-kt .bp-head { padding-bottom: 1mm; margin-bottom: 0.8mm; }
    .bp-grid.is-six-kt { display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: auto; gap: 2.8mm; align-content: start; }
    .bp-grid.is-six-kt .bp-box { padding: 2.4mm 3mm 2.8mm; }
    .bp-grid.is-six-kt .bp-name { font-size: 9.8pt; }
    .bp-grid.is-six-kt .bp-retest, .bp-grid.is-six-kt .bp-thread { grid-column: 1 / -1; }
    .bp-grid.is-six-kt.has-odd .bp-box:nth-child(5) { grid-column: 1 / -1; }
    .bp-retest { flex: 1.55; }
    .bp-thread { flex: 0.92; border-width: 1.3pt; }

    /* ---------- Back Cover (100% Monochrome) ---------- */
    .back-cover { gap: 4mm; }
    .bk-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      gap: 9mm;
      padding: 10mm 2mm 6mm;
    }
    .bk-hero {
      border-bottom: 1.4pt solid #000000;
      padding-bottom: 5mm;
    }
    .bk-eyebrow {
      font-size: 7.8pt;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      margin-bottom: 2mm;
    }
    .bk-title {
      font-family: 'Lora', Georgia, serif;
      font-size: 22pt;
      font-weight: 700;
      line-height: 1.14;
      margin-bottom: 3mm;
    }
    .bk-lead {
      font-size: 9.8pt;
      line-height: 1.48;
      max-width: 165mm;
    }
    .bk-days {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 3mm;
    }
    .bk-day {
      border: 1pt solid #000000;
      border-radius: 1.8mm;
      padding: 3.6mm 3mm;
      text-align: center;
      display: flex;
      flex-direction: column;
      gap: 1.4mm;
    }
    .bk-day b {
      font-family: 'Lora', Georgia, serif;
      font-size: 11.5pt;
    }
    .bk-day span {
      font-size: 7.9pt;
      line-height: 1.3;
    }
    .bk-bridge, .bk-print {
      border: 1pt solid #000000;
      border-radius: 2mm;
      padding: 4.5mm 5mm;
    }
    .bk-bridge { border-left-width: 4pt; }
    .bk-bridge h3, .bk-print h3 {
      font-size: 8.6pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-bottom: 1.8mm;
    }
    .bk-bridge p, .bk-print p {
      font-size: 9.1pt;
      line-height: 1.46;
    }
    .bk-foot {
      border-top: 1.5pt solid #000000;
      padding-top: 3.6mm;
      display: flex;
      align-items: center;
      gap: 4mm;
      flex-shrink: 0;
    }
    .bk-qr {
      width: 18mm;
      height: 18mm;
      border: 0.9pt solid #000000;
      padding: 0.8mm;
      flex-shrink: 0;
    }
    .bk-qr svg { width: 100%; height: 100%; display: block; }
    .bk-brand {
      font-size: 9pt;
      font-weight: 800;
      letter-spacing: 0.12em;
      margin-bottom: 1mm;
    }
    .bk-meta {
      font-size: 7.8pt;
      line-height: 1.38;
    }
  `;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>HistoryStep — ${esc(data.unitTitle)} 1-Min Revision Pack</title>
<style>${css}</style>
</head>
<body>${pages.join('\n')}</body>
</html>`;
}

async function compileUnit(browser, unitId, previewDir, isPilot = false) {
  const meta = UNIT_PACK_META[unitId];
  if (!meta) throw new Error(`Unknown unitId: ${unitId}`);
  const dataPath = path.join(ROOT, 'data', 'rapid_recap', `${unitId}.json`);
  const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const coverUri = await imageDataUri(meta.coverImage);

  const n = data.lessons.length;
  const padCount = (4 - ((n + 3) % 4)) % 4;
  const expectedTotal = n + 3 + padCount;
  if (!isPilot && meta.expectedPages && expectedTotal !== meta.expectedPages) {
    throw new Error(`${unitId}: expected ${meta.expectedPages} pages, computed ${expectedTotal}`);
  }

  const html = buildHtml({ data, meta, coverUri });
  const tmpHtml = path.join(ROOT, 'temp_backups', `${unitId}_1min_revision_pack.html`);
  fs.mkdirSync(path.dirname(tmpHtml), { recursive: true });
  fs.writeFileSync(tmpHtml, html, 'utf8');

  const page = await browser.newPage();
  await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
  await page.goto(`file:///${tmpHtml.replace(/\\/g, '/')}`, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);

  const audit = await page.evaluate(() => {
    const pages = Array.from(document.querySelectorAll('.page'));
    const overflows = [];
    const badLines = [];
    for (const pg of pages) {
      const pNo = pg.getAttribute('data-page');
      const kind = pg.getAttribute('data-kind');
      const ov = Math.max(0, pg.scrollHeight - pg.clientHeight);
      if (ov > 0) overflows.push({ page: pNo, kind, scrollH: pg.scrollHeight, clientH: pg.clientHeight, ov });
      if (kind === 'sheet') {
        const line = pg.querySelector('.row .line');
        if (line) {
          const mm = Number(((line.getBoundingClientRect().height * 25.4) / 96).toFixed(2));
          if (mm < 8.4 || mm > 8.6) badLines.push({ page: pNo, mm });
        }
      }
    }

    const cover = document.querySelector('.page.cover');
    const coverH1 = cover.querySelector('h1');
    const h1Pt = coverH1 ? Number(((parseFloat(getComputedStyle(coverH1).fontSize) * 72) / 96).toFixed(2)) : 0;
    let minCoverPt = 999;
    let minCoverSample = '';
    const walker = document.createTreeWalker(cover, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || !node.nodeValue.trim()) continue;
      const el = node.parentElement;
      if (!el) continue;
      const pt = Number(((parseFloat(getComputedStyle(el).fontSize) * 72) / 96).toFixed(2));
      if (pt < minCoverPt) {
        minCoverPt = pt;
        minCoverSample = node.nodeValue.trim().slice(0, 32);
      }
    }

    const bodyText = document.body.innerText || '';
    const bannedPatterns = [
      { label: 'Pass 1', re: /\bpass\s*1\b/i },
      { label: 'Pass 2', re: /\bpass\s*2\b/i },
      { label: 'Chip:', re: /\bchip:/i },
      { label: 'Commercial Independent Edition', re: /commercial independent edition/i },
      { label: 'Edexcel', re: /\bedexcel\b/i },
      { label: 'AQA', re: /\baqa\b/i },
      { label: 'OCR', re: /\bocr\b/i },
      { label: 'iGCSE', re: /\bigcse\b/i },
      { label: 'Paper 1/2/3', re: /\bpaper\s*[123]\b/i },
      { label: '4/8/12/16-mark', re: /\b(?:4|8|12|16)-mark\b/i },
      { label: '3 CAUSES + VERDICT', re: /3 causes \+ verdict/i },
    ];
    const bannedHits = bannedPatterns.filter((p) => p.re.test(bodyText)).map((p) => p.label);

    return {
      totalPages: pages.length,
      overflows,
      badLines,
      h1Pt,
      minCoverPt,
      minCoverSample,
      bannedHits,
    };
  });

  console.log(`[${unitId}] AUDIT:`, JSON.stringify(audit));

  const problems = [];
  if (audit.totalPages !== expectedTotal) problems.push(`Page count mismatch: ${audit.totalPages} !== ${expectedTotal}`);
  if (audit.overflows.length) problems.push(`Overflows: ${JSON.stringify(audit.overflows)}`);
  if (audit.badLines.length) problems.push(`Bad line pitches: ${JSON.stringify(audit.badLines)}`);
  if (audit.h1Pt < 22) problems.push(`Cover h1 too small: ${audit.h1Pt}pt`);
  if (audit.minCoverPt < 7.5) problems.push(`Cover text < 7.5pt: ${audit.minCoverPt}pt ("${audit.minCoverSample}")`);
  if (audit.bannedHits.length) problems.push(`Banned copy hits: ${audit.bannedHits.join(', ')}`);

  if (previewDir) {
    fs.mkdirSync(previewDir, { recursive: true });
    let longestIdx = 0;
    let longestLen = 0;
    data.lessons.forEach((l, i) => {
      const score = l.hookQuestion.length + Math.max(...l.nodes.map((nd) => nd.headline.length));
      if (score > longestLen) {
        longestLen = score;
        longestIdx = i;
      }
    });
    const wantedPages = new Set([1, 2, 3, longestIdx + 3, expectedTotal]);
    for (let p = n + 3; p < expectedTotal; p++) wantedPages.add(p);

    for (const pNo of [...wantedPages].sort((a, b) => a - b)) {
      const el = await page.$(`.page[data-page="${pNo}"]`);
      if (!el) continue;
      const outPng = path.join(previewDir, `${unitId}_p${String(pNo).padStart(2, '0')}.png`);
      await el.screenshot({ path: outPng });
      console.log(`  preview -> ${outPng}`);
    }
  }

  const outPdf = isPilot
    ? path.join(ROOT, 'temp_backups', `${unitId}_pilot_1min_revision_pack.pdf`)
    : path.join(ROOT, 'public', 'pdfs', `${unitId}_1min_revision_pack.pdf`);
  fs.mkdirSync(path.dirname(outPdf), { recursive: true });
  await page.pdf({
    path: outPdf,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
  });
  await page.close();

  const pdfBytes = fs.readFileSync(outPdf);
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const pdfPages = pdfDoc.getPageCount();
  console.log(`[${unitId}] PDF verified: ${outPdf} (${pdfPages} pages, ${(pdfBytes.length / 1024).toFixed(1)} KB)`);
  if (pdfPages !== expectedTotal || pdfPages % 4 !== 0) {
    problems.push(`pdf-lib page count check failed: ${pdfPages} (expected ${expectedTotal}, %4===0)`);
  }

  if (problems.length) {
    throw new Error(`[${unitId}] HARD GATE FAILED:\n- ${problems.join('\n- ')}`);
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const units = args.all ? Object.keys(UNIT_PACK_META) : args.units;
  if (!units.length) {
    console.error('Usage: node scripts/generate_rapid_revision_pack.mjs --all | --unit=<id> [--preview=<dir>]');
    process.exit(1);
  }
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  try {
    for (const u of units) {
      await compileUnit(browser, u, args.preview, args.pilot);
    }
    console.log('✅ All 1-Min Revision Packs passed every gate.');
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('❌', err.message || err);
  process.exit(1);
});
