#!/usr/bin/env node
/**
 * scripts/generate_rapid_revision_cards.mjs
 *
 * HISTORYSTEP — Reusable Double-Sided A5 Revision Cards PDF Compiler (v2 Visual Design).
 * Compiles board-neutral, duplex print-and-cut decks (2-up A5 Landscape on A4 Portrait,
 * Flip on Long Edge, 1 straight horizontal cut) directly from `data/rapid_recap/<unit>.json`.
 *
 * Usage:
 *   node scripts/generate_rapid_revision_cards.mjs --all
 *   node scripts/generate_rapid_revision_cards.mjs --unit=weimar_nazi_germany
 *   node scripts/generate_rapid_revision_cards.mjs --all --preview=<dir>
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

const UNIT_CARD_META = {
  weimar_nazi_germany: {
    slug: 'weimar-nazi-germany',
    shortTitle: 'Weimar & Nazi Germany',
    coverImage: '/images/weimar_assembly_1919.jpg',
    coverCaption: 'The German National Assembly opens in Weimar, February 1919',
    accentHex: '#1e293b',
    expectedPages: 26,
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
    expectedPages: 18,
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
    expectedPages: 30,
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
    expectedPages: 14,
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
    expectedPages: 14,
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
    expectedPages: 14,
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
    expectedPages: 16,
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
    expectedPages: 18,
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
    expectedPages: 14,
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
    expectedPages: 14,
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
    expectedPages: 14,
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
    expectedPages: 18,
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
    expectedPages: 18,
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
    expectedPages: 18,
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
    expectedPages: 26,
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
    expectedPages: 14,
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
    expectedPages: 18,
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
    expectedPages: 14,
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
    expectedPages: 14,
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
    expectedPages: 14,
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
    expectedPages: 14,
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
    expectedPages: 14,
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
    expectedPages: 18,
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
    expectedPages: 18,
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
    expectedPages: 14,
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
    expectedPages: 14,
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
    expectedPages: 14,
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
    expectedPages: 14,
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
    expectedPages: 14,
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
    expectedPages: 14,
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
    expectedPages: 14,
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
    expectedPages: 14,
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
    expectedPages: 14,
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
    expectedPages: 14,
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
    expectedPages: 14,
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
    expectedPages: 14,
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
    expectedPages: 14,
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
    expectedPages: 14,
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
    expectedPages: 14,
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

function renderDetailWithBold(str) {
  return esc(str).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

function cleanCounter(raw = '') {
  return String(raw || '')
    .replace(/^or argue[,:]?\s+/i, '')
    .replace(/^[a-z]/, (ch) => ch.toUpperCase());
}

function extractKtGroup(kt = '') {
  const m = String(kt || '').trim().match(/^(KT\s*\d+)/i);
  return m ? m[1].replace(/\s+/g, ' ').toUpperCase() : 'KT 1';
}

function getLensLabels(lens = '', lesson = null) {
  switch (String(lens || '').toLowerCase()) {
    case 'narrative':
      return { normalTag: 'LINK →', winTag: '★ TURNING POINT →', winPill: '★ TURNING POINT' };
    case 'consequence':
      return { normalTag: 'IMPACT →', winTag: '★ KEY IMPACT →', winPill: '★ KEY IMPACT' };
    case 'importance':
      return { normalTag: 'SHIFT →', winTag: '★ BIGGEST SHIFT →', winPill: '★ BIGGEST SHIFT' };
    case 'change_continuity':
      if (/\bcontinuity\b/i.test(String(lesson?.judgement?.headline || ''))) {
        return { normalTag: 'CHANGE →', winTag: '★ CONTINUITY →', winPill: '★ MAIN CONTINUITY' };
      }
      return { normalTag: 'CHANGE →', winTag: '★ BIGGEST SHIFT →', winPill: '★ BIGGEST SHIFT' };
    case 'features': {
      const q = String(lesson?.hookQuestion || '');
      const metaStr = `${lesson?.judgement?.badge || ''} ${lesson?.lensLabel || ''}`;
      if (/\bsources\b/i.test(q) || /\bsource\s+skill\b/i.test(metaStr)) {
        return { normalTag: 'SOURCE →', winTag: '★ KEY SOURCE SKILL →', winPill: '★ KEY SOURCE SKILL' };
      }
      if (/\bbiggest\s+impact\b|\bkey\s+impact\b/i.test(metaStr)) {
        return { normalTag: 'IMPACT →', winTag: '★ BIGGEST IMPACT →', winPill: '★ BIGGEST IMPACT' };
      }
      return { normalTag: 'FEATURE →', winTag: '★ BIGGEST CHALLENGE →', winPill: '★ BIGGEST CHALLENGE' };
    }
    default:
      return { normalTag: 'ROLE →', winTag: '★ DECISIVE →', winPill: '★ DECISIVE' };
  }
}

function resolveCardFooterTag(lens = '', lesson = null, node = null, isWin = false) {
  const labels = getLensLabels(lens, lesson);
  if (isWin) return labels.winTag;
  if (String(lens || '').toLowerCase() === 'change_continuity') {
    const tag = String(node?.tag || '');
    if (/\bcontinuity\b/i.test(tag)) return 'CONTINUITY →';
    if (/\bbefore\b/i.test(tag)) return 'BEFORE →';
    if (/\b(limits?|backlash|resistance|errors?|strain)\b/i.test(tag)) return 'LIMIT →';
    return 'CHANGE →';
  }
  return labels.normalTag;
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
        <div class="cv-kt-cnt">${k.count} ${k.count === 1 ? 'card' : 'cards'}</div>
      </div>`,
    )
    .join('');

  return `
  <section class="page cover" data-page="1" data-kind="cover" style="--cv-accent:${esc(meta.accentHex)};">
    <header class="cv-mast">
      <div class="cv-mast-in">
        <span class="cv-brand">HISTORYSTEP</span>
        <span class="cv-series">DOUBLE-SIDED A5 REVISION CARDS</span>
      </div>
    </header>
    <div class="cv-body">
      <div class="cv-top">
        <div class="cv-eyebrow">GCSE HISTORY &middot; 1-MIN REVISION CARDS</div>
        <h1 class="cv-title">${esc(data.unitTitle)}</h1>
        <div class="cv-sub">Front: 3 core facts, verdict &amp; counter-argument. Back: all 9 points explained with key specifics &amp; links.</div>
      </div>

      <figure class="cv-plate">
        <div class="cv-frame">
          <img src="${coverUri}" alt="${esc(meta.coverCaption)}">
        </div>
        <figcaption>${esc(meta.coverCaption)}</figcaption>
      </figure>

      <div class="cv-kts-wrap">
        <div class="cv-kts-lbl">Inside This Deck</div>
        <div class="cv-kts${ktSummary.length === 5 ? ' is-five' : ''}" style="grid-template-columns:repeat(${ktSummary.length === 4 ? 2 : ktSummary.length === 5 ? 6 : 3}, 1fr);">${ktCards}</div>
      </div>

      <div class="cv-stats">
        <div class="cv-stat"><b>${data.lessons.length} Cards</b><span>Double-Sided A5</span></div>
        <div class="cv-stat"><b>${totalPages} Pages</b><span>A4 Duplex Deck</span></div>
        <div class="cv-stat"><b>1 Cut</b><span>Flip on Long Edge</span></div>
      </div>

      <div class="cv-name">
        <div class="cv-field"><span>Name</span><span class="cv-line"></span></div>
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
      <div class="cv-ed">A5 Cut Deck</div>
    </footer>
  </section>`;
}

function renderGuideIndex({ data, meta, totalPages }) {
  const n = data.lessons.length;
  const compact = n > 18;
  const rows = data.lessons
    .map((l, i) => {
      const sheetFront = 3 + Math.floor(i / 2) * 2;
      const slot = i % 2 === 0 ? 'Top' : 'Bottom';
      return `
      <tr>
        <td class="tr-kt">${esc(l.kt)}</td>
        <td class="tr-q">${esc(l.hookQuestion)}</td>
        <td class="tr-pg">p.${sheetFront} ${slot}</td>
      </tr>`;
    })
    .join('');

  return `
  <section class="page guide${compact ? ' is-compact' : ''}" data-page="2" data-kind="guide">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Print, Cut &amp; Card Index</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>

    <div class="print-box">
      <b>PRINT &amp; CUT INSTRUCTIONS</b>
      <p>Print <b>Pages 3–${totalPages}</b> on <b>160gsm A4 card</b>, double-sided (<b>Flip on Long Edge</b>), at 100% scale. Make <b>1 straight horizontal cut</b> along the dashed centre line to create <b>${n} double-sided A5 cards</b>${n % 2 === 1 ? ' plus <b>1 Bonus Self-Test Card</b>' : ''}.</p>
    </div>

    <div class="how-grid">
      <div class="how-card">
        <div class="how-num">1</div>
        <div>
          <b>Box 1: Test Daily</b>
          <p>Tricky cards where you miss dates, names, or the verdict. Cover the Front, say 3 facts aloud, then flip.</p>
        </div>
      </div>
      <div class="how-card">
        <div class="how-num">2</div>
        <div>
          <b>Box 2: Every 3 Days</b>
          <p>Cards you can recall cleanly once. Flip to check the bolded dates, names, and &rarr; links on the Back.</p>
        </div>
      </div>
      <div class="how-card">
        <div class="how-num">3</div>
        <div>
          <b>Box 3: Weekly</b>
          <p>Locked-in cards. Mix them across Key Topics once a week to defend your verdict and <i>Or argue</i> line.</p>
        </div>
      </div>
    </div>

    <div class="tr-wrap">
      <div class="sec-h">Complete Card Index <span>${n} Double-Sided A5 Cards &middot; Pages 3–${totalPages}</span></div>
      <table class="tr-table">
        <thead>
          <tr>
            <th class="th-kt">Topic</th>
            <th class="th-q">Card Question</th>
            <th class="th-pg">Sheet / Slot</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>

    <footer class="footer">
      ${brandSpan()}
      <span>A5 Revision Cards &middot; historystep.co.uk &middot; Page 2 of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderCardFront({ meta, lesson }) {
  const lessonId = lesson.lessonId || lesson.id;
  const qrUrl = `https://historystep.co.uk/${meta.slug}/?recap=${encodeURIComponent(lessonId)}`;
  const winIdx = Number(lesson.judgement?.winningNodeIndex ?? 0);
  const labels = getLensLabels(lesson.lens, lesson);

  const cols = lesson.nodes
    .map((n, i) => {
      const isWin = i === winIdx;
      return `
      <div class="cf-col${isWin ? ' is-win' : ''}">
        <div class="cf-col-top">
          <span class="cf-num">${i + 1}</span>
          <span class="cf-tag">${esc(n.tag)}</span>
          ${isWin ? `<span class="cf-win-pill">${esc(labels.winPill)}</span>` : ''}
        </div>
        <h3 class="cf-head">${esc(n.headline)}</h3>
        <ul class="cf-chips">
          ${(n.chips || []).map((c) => `<li>${esc(c)}</li>`).join('')}
        </ul>
        <div class="cf-jbar">
          <span class="cf-jrole">${esc(resolveCardFooterTag(lesson.lens, lesson, n, isWin))}</span>
          <span>${esc(n.judgementLine || '')}</span>
        </div>
      </div>`;
    })
    .join('');

  return `
  <article class="card-frame card-front" data-fit="0" data-lesson="${esc(lessonId)}" data-kt="${esc(lesson.kt)}">
    <header class="cf-header">
      <div class="cf-h-left">
        <div class="cf-eyebrow">
          <span class="cf-kt">${esc(lesson.kt)}</span>
          <span>${esc(meta.shortTitle.toUpperCase())} &middot; FRONT (CORE + VERDICT)</span>
        </div>
        <h2 class="cf-q">${esc(lesson.hookQuestion)}</h2>
      </div>
      <div class="cf-qr-box">
        <div class="cf-qr">${qrSvg(qrUrl)}</div>
        <div class="cf-qr-lbl">1-MIN AUDIO</div>
      </div>
    </header>

    <div class="cf-grid">${cols}</div>

    <div class="cf-verdict">
      <div class="cf-v-left">
        <span class="cf-v-badge">${esc(lesson.judgement?.badge || 'VERDICT • KEY FACTOR')}</span>
        <div class="cf-v-head">${esc(lesson.judgement?.headline || '')}</div>
        <div class="cf-v-sub">${esc(lesson.judgement?.sub || '')}</div>
      </div>
      <div class="cf-v-right">
        <div class="cf-arg-lbl">OR ARGUE:</div>
        <div class="cf-arg-txt">${esc(cleanCounter(lesson.judgement?.counter || ''))}</div>
      </div>
    </div>

    <footer class="cf-foot">
      ${brandSpan()}
      <span>Flip to check each point explained &#8635; &middot; historystep.co.uk</span>
    </footer>
  </article>`;
}

function renderCardBack({ meta, lesson, backCols }) {
  const lessonId = lesson.lessonId || lesson.id;
  const winIdx = Number(lesson.judgement?.winningNodeIndex ?? 0);
  const usingSidecar = Array.isArray(backCols);
  const cols = lesson.nodes
    .map((n, i) => {
      const isWin = i === winIdx;
      const sourceItems = usingSidecar ? (backCols[i] || []) : (n.boostDetails || []);
      const items = sourceItems
        .map(
          (b) => `
        <div class="cb-item">
          <div class="cb-item-t">${esc(b.title)}</div>
          <p class="cb-item-d">${renderDetailWithBold(b.detail)}</p>
          <p class="cb-item-l">&rarr; ${esc(b.link)}</p>
        </div>`,
        )
        .join('');
      return `
      <div class="cb-col${isWin ? ' is-win' : ''}">
        <div class="cb-col-head">
          <span class="cb-col-num">${i + 1}</span>
          <span class="cb-col-ttl">${esc(n.headline)}</span>
        </div>
        <div class="cb-items">${items}</div>
      </div>`;
    })
    .join('');

  return `
  <article class="card-frame card-back" data-fit="0" data-lesson="${esc(lessonId)}" data-kt="${esc(lesson.kt)}" style="--card-accent:${esc(meta.accentHex)};">
    <header class="cb-header">
      <div class="cb-h-left">
        <span class="cf-kt">${esc(lesson.kt)}</span>
        <h2 class="cb-q">${usingSidecar ? 'Explained' : 'Going Deeper'}: ${esc(lesson.hookQuestion)}</h2>
      </div>
      <span class="cb-side-lbl">${usingSidecar ? 'BACK &middot; THE 9 POINTS EXPLAINED' : 'BACK &middot; 9 DETAILS &amp; EXAM LINKS'}</span>
    </header>

    <div class="cb-body">
      <div class="cb-grid">${cols}</div>

      <footer class="cf-foot">
        ${brandSpan()}
        <span>Card ${esc(lesson.kt)} &middot; ${usingSidecar ? 'Flip to test yourself from the Front' : 'Flip for Core Facts &amp; Verdict'} &#8635; &middot; historystep.co.uk</span>
      </footer>
    </div>
  </article>`;
}

function renderBonusFront({ meta }) {
  const hubUrl = `https://historystep.co.uk/${meta.slug}/?recap=1`;
  return `
  <article class="card-frame card-front bonus-card" data-fit="0" data-kt="BONUS">
    <header class="cf-header">
      <div class="cf-h-left">
        <div class="cf-eyebrow">
          <span class="cf-kt">BONUS</span>
          <span>${esc(meta.shortTitle.toUpperCase())} &middot; SELF-TEST CARD</span>
        </div>
        <h2 class="cf-q">3-Step Quick-Check Routine (Use With Any Card)</h2>
      </div>
      <div class="cf-qr-box">
        <div class="cf-qr">${qrSvg(hubUrl)}</div>
        <div class="cf-qr-lbl">ALL RECAPS</div>
      </div>
    </header>

    <div class="cf-grid">
      <div class="cf-col">
        <div class="cf-col-top"><span class="cf-num">1</span><span class="cf-tag">RECALL</span></div>
        <h3 class="cf-head">Name the 3 Core Facts</h3>
        <ul class="cf-chips">
          <li>Cover the Front card</li>
          <li>Say 3 facts per column</li>
          <li>Include key dates &amp; names</li>
        </ul>
        <div class="cf-jbar"><span class="cf-jrole">AIM →</span><span>9 sharp facts from memory</span></div>
      </div>
      <div class="cf-col">
        <div class="cf-col-top"><span class="cf-num">2</span><span class="cf-tag">EXPLAIN</span></div>
        <h3 class="cf-head">Defend Your Verdict</h3>
        <ul class="cf-chips">
          <li>Pick the winning factor</li>
          <li>Explain why it beats others</li>
          <li>State 1 <i>Or argue</i> reply</li>
        </ul>
        <div class="cf-jbar"><span class="cf-jrole">AIM →</span><span>Clear balanced judgement</span></div>
      </div>
      <div class="cf-col is-win">
        <div class="cf-col-top"><span class="cf-num">3</span><span class="cf-tag">STRETCH</span><span class="cf-win-pill">★ TOP PRECISION</span></div>
        <h3 class="cf-head">Flip &amp; Check Depth</h3>
        <ul class="cf-chips">
          <li>Check every bold fact</li>
          <li>Read every &rarr; link line</li>
          <li>Fix gaps before moving on</li>
        </ul>
        <div class="cf-jbar"><span class="cf-jrole">AIM →</span><span>Specific evidence in answers</span></div>
      </div>
    </div>

    <div class="cf-verdict">
      <div class="cf-v-left">
        <span class="cf-v-badge">LEITNER BOX RULE</span>
        <div class="cf-v-head">Move a card up ONLY when all 3 steps are clean</div>
        <div class="cf-v-sub">Box 1 (Daily) &rarr; Box 2 (Every 3 days) &rarr; Box 3 (Weekly check)</div>
      </div>
      <div class="cf-v-right">
        <div class="cf-arg-lbl">PAIR WITH A FRIEND:</div>
        <div class="cf-arg-txt">Swap decks, read one question aloud, and award 1 point for each core fact plus 2 for a reasoned verdict.</div>
      </div>
    </div>

    <footer class="cf-foot">
      ${brandSpan()}
      <span>Flip for your My Tricky Cards Tracker &#8635; &middot; historystep.co.uk</span>
    </footer>
  </article>`;
}

function renderBonusBack({ meta }) {
  const rows = Array.from({ length: 10 }, () => '<tr><td class="bn-a"></td><td class="bn-b"></td></tr>').join('');
  return `
  <article class="card-frame card-back bonus-card" data-fit="0" data-kt="BONUS" style="--card-accent:${esc(meta.accentHex)};">
    <header class="cb-header">
      <div class="cb-h-left">
        <span class="cf-kt">BONUS</span>
        <h2 class="cb-q">My Tricky Cards &amp; Re-Test Tracker</h2>
      </div>
      <span class="cb-side-lbl">BACK &middot; KEEP AT FRONT OF DECK</span>
    </header>
    <div class="cb-body">
      <p class="bn-lead">Write down any card number, date, or key term that keeps catching you out. Test this card first before every revision session.</p>
      <table class="bn-table">
        <thead>
          <tr>
            <th class="bn-a">Card / Date / Key Term</th>
            <th class="bn-b">Quick reminder &amp; link to the question</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <footer class="cf-foot">
        ${brandSpan()}
        <span>Bonus Self-Test Card &middot; ${esc(meta.shortTitle)} &middot; historystep.co.uk</span>
      </footer>
    </div>
  </article>`;
}

function buildHtml({ data, meta, coverUri, sidecarLessons }) {
  const ktSummary = buildKtSummary(data.lessons, meta.ktNames);
  const pairs = [];
  for (let i = 0; i < data.lessons.length; i += 2) {
    pairs.push([data.lessons[i], data.lessons[i + 1] || null]);
  }
  const totalPages = 2 + pairs.length * 2;

  const pages = [];
  pages.push(renderCover({ data, meta, coverUri, totalPages, ktSummary }));
  pages.push(renderGuideIndex({ data, meta, totalPages }));

  pairs.forEach(([a, b], pIdx) => {
    const frontPageNo = 3 + pIdx * 2;
    const backPageNo = frontPageNo + 1;
    const aKey = a.id || a.lessonId;
    const bKey = b ? (b.id || b.lessonId) : null;
    const topFront = renderCardFront({ meta, lesson: a });
    const botFront = b ? renderCardFront({ meta, lesson: b }) : renderBonusFront({ meta });
    const topBack = renderCardBack({ meta, lesson: a, backCols: sidecarLessons?.[aKey] });
    const botBack = b ? renderCardBack({ meta, lesson: b, backCols: sidecarLessons?.[bKey] }) : renderBonusBack({ meta });

    pages.push(`
    <section class="page card-sheet" data-page="${frontPageNo}" data-kind="card-front-sheet">
      <div class="card-slot slot-top">${topFront}</div>
      <div class="cut-guide" aria-hidden="true"><span>&#9986;</span><span>&#9986;</span></div>
      <div class="card-slot slot-bot">${botFront}</div>
    </section>`);

    pages.push(`
    <section class="page card-sheet" data-page="${backPageNo}" data-kind="card-back-sheet">
      <div class="card-slot slot-top">${topBack}</div>
      <div class="cut-guide" aria-hidden="true"><span>&#9986;</span><span>&#9986;</span></div>
      <div class="card-slot slot-bot">${botBack}</div>
    </section>`);
  });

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
      color: #0f172a;
      font-family: 'Inter', -apple-system, Helvetica, Arial, sans-serif;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .page {
      width: 210mm;
      height: 297mm;
      position: relative;
      background: #ffffff;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
    }
    .page:last-child { page-break-after: auto; break-after: auto; }

    /* ---------- Page 1: Cover (Tight Photo Mat) ---------- */
    .page.cover { display: flex; flex-direction: column; justify-content: space-between; }
    .cv-mast { background: var(--cv-accent); color: #ffffff; flex-shrink: 0; }
    .cv-mast-in {
      padding: 5.2mm 9mm;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 800;
      letter-spacing: 0.14em;
      font-size: 9pt;
    }
    .cv-series { font-size: 8pt; letter-spacing: 0.1em; opacity: 0.92; }
    .cv-body {
      flex: 1;
      padding: 9mm 9mm 6mm;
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
    .cv-title { font-family: 'Lora', Georgia, serif; font-size: 29pt; font-weight: 700; line-height: 1.1; color: #0f172a; }
    .cv-sub { font-size: 10pt; line-height: 1.4; color: #334155; margin-top: 2.6mm; }
    .cv-plate {
      display: flex;
      flex-direction: column;
      align-items: center;
      align-self: center;
      max-width: 100%;
      border: 1pt solid #cbd5e1;
      background: #faf7f0;
      padding: 3mm 3mm 2.4mm;
      border-radius: 2mm;
    }
    .cv-frame {
      height: 102mm;
      width: fit-content;
      max-width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 0.7pt solid #94a3b8;
      background: #0f172a;
      overflow: hidden;
    }
    .cv-frame img { height: 100%; width: auto; max-width: 100%; object-fit: contain; display: block; }
    .cv-plate figcaption {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 8.2pt;
      color: #334155;
      text-align: center;
      margin-top: 2mm;
    }
    .cv-kts-lbl {
      font-size: 7.8pt;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--cv-accent);
      margin-bottom: 2mm;
    }
    .cv-kts { display: grid; gap: 2.5mm; }
    .cv-kts.is-five .cv-kt:nth-child(-n+3) { grid-column: span 2; }
    .cv-kts.is-five .cv-kt:nth-child(n+4) { grid-column: span 3; }
    .cv-kt { border: 0.9pt solid #0f172a; border-radius: 1.8mm; padding: 2.4mm 3mm; background: #ffffff; }
    .cv-kt-id { font-size: 7.6pt; font-weight: 800; letter-spacing: 0.06em; color: var(--cv-accent); text-transform: uppercase; }
    .cv-kt-name { font-family: 'Lora', Georgia, serif; font-size: 9.2pt; font-weight: 700; color: #0f172a; line-height: 1.24; margin: 0.8mm 0; }
    .cv-kt-cnt { font-size: 7.6pt; font-weight: 600; color: #475569; }
    .cv-stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      border: 1.1pt solid #0f172a;
      border-radius: 1.8mm;
      overflow: hidden;
    }
    .cv-stat { padding: 2.8mm 3mm; text-align: center; border-right: 0.8pt solid #cbd5e1; display: flex; flex-direction: column; gap: 0.6mm; }
    .cv-stat:last-child { border-right: none; }
    .cv-stat b { font-family: 'Lora', Georgia, serif; font-size: 12pt; color: var(--cv-accent); }
    .cv-stat span { font-size: 7.6pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #334155; }
    .cv-name { display: grid; grid-template-columns: 1.4fr 0.8fr 1fr; gap: 5mm; padding-top: 1.5mm; }
    .cv-field { display: flex; align-items: flex-end; gap: 2mm; font-size: 8.6pt; font-weight: 700; color: #0f172a; }
    .cv-line { flex: 1; border-bottom: 0.9pt solid #0f172a; height: 4.5mm; }
    .cv-foot {
      border-top: 1.6pt solid var(--cv-accent);
      background: #f8fafc;
      padding: 3.8mm 9mm 4.2mm;
      display: flex;
      align-items: center;
      gap: 4mm;
      flex-shrink: 0;
    }
    .cv-qr { width: 16mm; height: 16mm; border: 0.8pt solid #0f172a; padding: 0.8mm; background: #ffffff; flex-shrink: 0; }
    .cv-qr svg { width: 100%; height: 100%; display: block; }
    .cv-foot-txt { flex: 1; }
    .cv-issued { font-size: 8.4pt; font-weight: 800; color: #0f172a; }
    .cv-url { font-size: 7.6pt; color: #334155; margin-top: 0.8mm; }
    .cv-ed { font-size: 7.6pt; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; border: 0.9pt solid #0f172a; padding: 1.3mm 2.6mm; border-radius: 1.2mm; white-space: nowrap; }

    /* ---------- Page 2: Guide & Index (Pure Monochrome) ---------- */
    .page.guide {
      padding: 8mm 9mm 7mm;
      display: flex;
      flex-direction: column;
      gap: 3.2mm;
      justify-content: space-between;
      color: #000000;
    }
    .mini-bar { display: flex; align-items: center; justify-content: space-between; border-bottom: 1.5pt solid #000000; padding-bottom: 2mm; flex-shrink: 0; }
    .brand { font-size: 7.6pt; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; }
    .mini-right { font-size: 7.6pt; font-weight: 700; }
    .print-box { border: 1.3pt solid #000000; border-left-width: 4pt; border-radius: 2mm; padding: 2.8mm 3.8mm; font-size: 8pt; line-height: 1.38; }
    .print-box > b { display: block; font-size: 7.4pt; letter-spacing: 0.06em; margin-bottom: 0.8mm; }
    .how-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; }
    .how-card { border: 1pt solid #000000; border-radius: 2mm; padding: 2.5mm 3mm; display: flex; gap: 2.3mm; align-items: flex-start; }
    .how-num { width: 5.6mm; height: 5.6mm; border: 1.2pt solid #000000; border-radius: 999px; font-size: 8.2pt; font-weight: 800; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .how-card b { display: block; font-size: 7.9pt; margin-bottom: 0.6mm; }
    .how-card p { font-size: 7.2pt; line-height: 1.3; }
    .tr-wrap { flex: 1; display: flex; flex-direction: column; }
    .sec-h { font-size: 8pt; font-weight: 800; letter-spacing: 0.07em; text-transform: uppercase; border-bottom: 1.2pt solid #000000; padding-bottom: 1.2mm; margin-bottom: 1.6mm; display: flex; justify-content: space-between; align-items: baseline; }
    .sec-h span { font-size: 7.1pt; font-weight: 600; text-transform: none; letter-spacing: 0; }
    .tr-table { width: 100%; border-collapse: collapse; font-size: 8.1pt; flex: 1; }
    .guide.is-compact .tr-table { font-size: 7.5pt; }
    .tr-table th { border-bottom: 1.1pt solid #000000; padding: 1.6mm 1.4mm; font-size: 6.7pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; text-align: center; }
    .tr-table th.th-kt, .tr-table th.th-q { text-align: left; }
    .tr-table th.th-pg { text-align: right; }
    .tr-table td { border-bottom: 0.6pt solid #000000; padding: 2.5mm 1.4mm; vertical-align: middle; }
    .guide.is-compact .tr-table td { padding: 1.75mm 1.3mm; }
    .tr-kt { font-weight: 800; white-space: nowrap; width: 22mm; }
    .tr-q { font-family: 'Lora', Georgia, serif; font-weight: 600; }
    .tr-pg { text-align: right; font-weight: 700; width: 24mm; white-space: nowrap; font-size: 7.3pt; }
    .footer { border-top: 0.7pt solid #000000; padding-top: 1.5mm; display: flex; justify-content: space-between; font-size: 6.9pt; font-weight: 600; flex-shrink: 0; }

    /* ---------- Duplex A4 Sheet = 2 x A5 Landscape Slots (Symmetric 6.5mm Margins) ---------- */
    .page.card-sheet { display: flex; flex-direction: column; position: relative; }
    .card-slot { width: 210mm; height: 148.5mm; padding: 6.5mm; display: flex; flex-direction: column; overflow: hidden; }
    .cut-guide {
      position: absolute;
      left: 0;
      right: 0;
      top: 148.5mm;
      height: 0;
      border-top: 0.5pt dashed #64748b;
      display: flex;
      justify-content: space-between;
      align-items: center;
      pointer-events: none;
    }
    .cut-guide span { font-size: 7.5pt; line-height: 1; color: #64748b; background: #ffffff; padding: 0 1.2mm; transform: translateY(-50%); }

    .card-frame {
      width: 100%;
      height: 100%;
      border: 1.2pt solid var(--card-accent);
      border-radius: 2.6mm;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      background: #faf7f0;
    }

    /* Shared dark header band & cream KT badge */
    .cf-kt {
      display: inline-block;
      background: #fef3c7;
      color: #0f172a;
      font-size: 6.3pt;
      font-weight: 800;
      letter-spacing: 0.05em;
      padding: 0.45mm 1.7mm;
      border-radius: 1mm;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .cf-foot {
      border-top: 0.6pt solid #cbd5e1;
      padding-top: 1mm;
      display: flex;
      justify-content: space-between;
      font-size: 5.8pt;
      font-weight: 600;
      color: #475569;
      flex-shrink: 0;
    }

    /* ---------- Card Front (Original v1: Clean 3-Column Monochrome) ---------- */
    .card-frame.card-front {
      border: 1.2pt solid #0f172a;
      padding: 3.1mm 3.6mm 2.3mm;
      justify-content: space-between;
      gap: 2.1mm;
      background: #ffffff;
    }
    .card-front .cf-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 3mm;
      border-bottom: 1.1pt solid #0f172a;
      padding-bottom: 1.8mm;
      flex-shrink: 0;
    }
    .card-front .cf-h-left { flex: 1; min-width: 0; }
    .card-front .cf-eyebrow {
      display: flex;
      align-items: center;
      gap: 2mm;
      font-size: 6.2pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      color: #334155;
      margin-bottom: 0.8mm;
    }
    .card-front .cf-kt {
      display: inline-block;
      background: #0f172a;
      color: #ffffff;
      font-size: 6.3pt;
      font-weight: 800;
      letter-spacing: 0.05em;
      padding: 0.5mm 1.8mm;
      border-radius: 1mm;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .card-front .cf-q {
      font-family: 'Lora', Georgia, serif;
      font-size: 13pt;
      font-weight: 700;
      line-height: 1.14;
      color: #0f172a;
    }
    .card-front .cf-qr-box { display: flex; flex-direction: column; align-items: center; gap: 0.5mm; flex-shrink: 0; }
    .card-front .cf-qr { width: 12mm; height: 12mm; border: 0.7pt solid #0f172a; padding: 0.4mm; background: #ffffff; }
    .card-front .cf-qr svg { width: 100%; height: 100%; display: block; }
    .card-front .cf-qr-lbl { font-size: 5.2pt; font-weight: 800; letter-spacing: 0.05em; white-space: nowrap; color: #0f172a; }

    .card-front .cf-grid {
      flex: 1;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2.6mm;
      min-height: 0;
    }
    .card-front .cf-col {
      border: 0.85pt solid #475569;
      border-radius: 1.8mm;
      padding: 2mm 2.4mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 1.2mm;
      background: #ffffff;
      min-height: 0;
    }
    .card-front .cf-col.is-win {
      border: 1.5pt solid #0f172a;
      background: #f8fafc;
    }
    .card-front .cf-col-top { display: flex; align-items: center; gap: 1.2mm; flex-wrap: wrap; }
    .card-front .cf-num {
      width: 4.5mm;
      height: 4.5mm;
      border-radius: 999px;
      border: 1pt solid #0f172a;
      font-size: 6.7pt;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .card-front .cf-col.is-win .cf-num { background: #0f172a; color: #ffffff; }
    .card-front .cf-tag {
      font-size: 5.7pt;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      border: 0.6pt solid #475569;
      border-radius: 0.8mm;
      padding: 0.35mm 1.2mm;
      white-space: nowrap;
    }
    .card-front .cf-win-pill {
      margin-left: auto;
      background: #0f172a;
      color: #ffffff;
      font-size: 5.2pt;
      font-weight: 800;
      letter-spacing: 0.04em;
      padding: 0.35mm 1.2mm;
      border-radius: 0.8mm;
      white-space: nowrap;
    }
    .card-front .cf-head {
      font-family: 'Lora', Georgia, serif;
      font-size: 10.2pt;
      font-weight: 700;
      line-height: 1.18;
      color: #0f172a;
    }
    .card-front .cf-chips {
      list-style: none;
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-evenly;
      align-items: center;
      text-align: center;
      margin: 0;
      padding: 2mm 0;
    }
    .card-front .cf-chips li {
      font-size: 9.2pt;
      font-weight: 700;
      line-height: 1.24;
      padding: 0 2mm;
      text-align: center;
      color: #0f172a;
    }
    .card-front .cf-jbar {
      border-top: 0.6pt dashed #64748b;
      padding-top: 1.6mm;
      font-size: 7.8pt;
      font-weight: 700;
      line-height: 1.22;
      color: #0f172a;
    }
    .card-front .cf-jrole { font-size: 6.4pt; font-weight: 800; letter-spacing: 0.04em; margin-right: 0.8mm; }

    .card-front .cf-verdict {
      border: 1.2pt solid #0f172a;
      border-left-width: 3.5pt;
      border-radius: 1.8mm;
      background: #f8fafc;
      padding: 2mm 2.8mm;
      display: grid;
      grid-template-columns: 1.25fr 0.95fr;
      gap: 3mm;
      align-items: center;
      flex-shrink: 0;
    }
    .card-front .cf-v-badge {
      display: inline-block;
      background: #0f172a;
      color: #ffffff;
      font-size: 5.5pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      padding: 0.4mm 1.5mm;
      border-radius: 0.8mm;
      margin-bottom: 0.7mm;
    }
    .card-front .cf-v-head { font-family: 'Lora', Georgia, serif; font-size: 10.2pt; font-weight: 700; line-height: 1.16; color: #0f172a; }
    .card-front .cf-v-sub { font-size: 7.7pt; line-height: 1.24; color: #334155; margin-top: 0.6mm; }
    .card-front .cf-v-right { border-left: 0.8pt dashed #64748b; padding-left: 2.8mm; }
    .card-front .cf-arg-lbl { font-size: 6.6pt; font-weight: 800; letter-spacing: 0.05em; color: #0f172a; margin-bottom: 0.6mm; }
    .card-front .cf-arg-txt { font-size: 7.7pt; line-height: 1.26; color: #0f172a; }

    .card-front .cf-foot {
      border-top: 0.5pt solid #cbd5e1;
      padding-top: 1mm;
      display: flex;
      justify-content: space-between;
      font-size: 5.8pt;
      font-weight: 600;
      color: #334155;
      flex-shrink: 0;
    }

    /* Front adaptive fit steps */
    .card-front[data-fit="1"] .cf-q { font-size: 11.8pt; }
    .card-front[data-fit="1"] .cf-head { font-size: 8.8pt; }
    .card-front[data-fit="1"] .cf-chips li { font-size: 7.3pt; }
    .card-front[data-fit="1"] .cf-jbar, .card-front[data-fit="1"] .cf-v-sub, .card-front[data-fit="1"] .cf-arg-txt { font-size: 6.9pt; }
    .card-front[data-fit="2"] .cf-q { font-size: 11pt; }
    .card-front[data-fit="2"] .cf-head { font-size: 8.3pt; }
    .card-front[data-fit="2"] .cf-chips li { font-size: 6.9pt; }
    .card-front[data-fit="2"] .cf-verdict { padding: 1.5mm 2.3mm; }

    /* ---------- Card Back v2 (Zero Dead Gaps, Sub-Cards & Tinted → Strips) ---------- */
    .cb-header {
      background: var(--card-accent);
      color: #ffffff;
      padding: 1.8mm 3mm;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 2.5mm;
      flex-shrink: 0;
    }
    .cb-h-left { display: flex; align-items: center; gap: 2mm; min-width: 0; flex: 1; }
    .cb-q {
      font-family: 'Lora', Georgia, serif;
      font-size: 9.8pt;
      font-weight: 700;
      line-height: 1.15;
      color: #ffffff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .cb-side-lbl { font-size: 5.6pt; font-weight: 800; letter-spacing: 0.06em; color: #e2e8f0; white-space: nowrap; }

    .cb-body {
      flex: 1;
      padding: 2mm 2.6mm 1.7mm;
      display: flex;
      flex-direction: column;
      gap: 1.4mm;
      min-height: 0;
      background: #faf7f0;
    }
    .cb-grid {
      flex: 1;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2mm;
      min-height: 0;
    }
    .cb-col {
      border: 0.8pt solid #94a3b8;
      border-radius: 1.7mm;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      min-height: 0;
      background: #f1f5f9;
    }
    .cb-col.is-win {
      border: 1.2pt solid #047857;
      background: #ecfdf5;
    }
    .cb-col-head {
      background: var(--card-accent);
      color: #ffffff;
      padding: 1.1mm 1.8mm;
      display: flex;
      align-items: center;
      gap: 1.3mm;
      flex-shrink: 0;
    }
    .cb-col.is-win .cb-col-head { background: #047857; }
    .cb-col-num {
      font-size: 6pt;
      font-weight: 800;
      background: #ffffff;
      color: #0f172a;
      width: 3.8mm;
      height: 3.8mm;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .cb-col.is-win .cb-col-num { color: #047857; }
    .cb-col-ttl {
      font-family: 'Lora', Georgia, serif;
      font-size: 7pt;
      font-weight: 700;
      line-height: 1.12;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .cb-items {
      flex: 1;
      padding: 1.3mm;
      display: flex;
      flex-direction: column;
      gap: 1.2mm;
      min-height: 0;
    }
    .cb-item {
      flex: 1;
      background: #ffffff;
      border: 0.6pt solid #cbd5e1;
      border-radius: 1.2mm;
      padding: 1.3mm 1.8mm;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 0.45mm;
      min-height: 0;
    }
    .cb-col.is-win .cb-item { border-color: #a7f3d0; }
    .cb-item-t { font-weight: 800; color: #0f172a; line-height: 1.14; }
    .cb-item-d { font-weight: 400; color: #1e293b; }
    .cb-item-d strong { font-weight: 800; color: #0f172a; }
    .cb-item-l {
      background: #fffbeb;
      border-left: 2pt solid #b45309;
      border-radius: 0 0.9mm 0.9mm 0;
      padding: 0.65mm 1.3mm;
      color: #78350f;
      font-weight: 700;
      font-style: normal;
      margin-top: 0.55mm;
    }
    .cb-col.is-win .cb-item-l {
      background: #ecfdf5;
      border-left-color: #047857;
      color: #065f46;
    }

    /* 6-step adaptive fit ladder: roomy 8.0pt down to 6.35pt with 0px overflow */
    .card-back[data-fit="0"] .cb-item-t { font-size: 8.3pt; }
    .card-back[data-fit="0"] .cb-item-d { font-size: 8.0pt; line-height: 1.27; }
    .card-back[data-fit="0"] .cb-item-l { font-size: 7.3pt; line-height: 1.22; }

    .card-back[data-fit="1"] .cb-item-t { font-size: 7.9pt; }
    .card-back[data-fit="1"] .cb-item-d { font-size: 7.6pt; line-height: 1.24; }
    .card-back[data-fit="1"] .cb-item-l { font-size: 7.0pt; line-height: 1.2; padding: 0.55mm 1.2mm; }
    .card-back[data-fit="1"] .cb-item { padding: 1.15mm 1.65mm; }

    .card-back[data-fit="2"] .cb-item-t { font-size: 7.55pt; }
    .card-back[data-fit="2"] .cb-item-d { font-size: 7.25pt; line-height: 1.21; }
    .card-back[data-fit="2"] .cb-item-l { font-size: 6.7pt; line-height: 1.18; padding: 0.5mm 1.1mm; }
    .card-back[data-fit="2"] .cb-items { padding: 1.1mm; gap: 1mm; }
    .card-back[data-fit="2"] .cb-item { padding: 1mm 1.5mm; gap: 0.35mm; }

    .card-back[data-fit="3"] .cb-item-t { font-size: 7.2pt; }
    .card-back[data-fit="3"] .cb-item-d { font-size: 6.95pt; line-height: 1.19; }
    .card-back[data-fit="3"] .cb-item-l { font-size: 6.45pt; line-height: 1.16; padding: 0.45mm 1mm; margin-top: 0.4mm; }
    .card-back[data-fit="3"] .cb-items { padding: 1mm; gap: 0.9mm; }
    .card-back[data-fit="3"] .cb-item { padding: 0.9mm 1.4mm; gap: 0.3mm; }

    .card-back[data-fit="4"] .cb-item-t { font-size: 6.85pt; }
    .card-back[data-fit="4"] .cb-item-d { font-size: 6.65pt; line-height: 1.16; }
    .card-back[data-fit="4"] .cb-item-l { font-size: 6.2pt; line-height: 1.14; padding: 0.4mm 0.9mm; margin-top: 0.3mm; }
    .card-back[data-fit="4"] .cb-items { padding: 0.9mm; gap: 0.8mm; }
    .card-back[data-fit="4"] .cb-item { padding: 0.8mm 1.3mm; gap: 0.25mm; }

    .card-back[data-fit="5"] .cb-item-t { font-size: 6.5pt; }
    .card-back[data-fit="5"] .cb-item-d { font-size: 6.35pt; line-height: 1.14; }
    .card-back[data-fit="5"] .cb-item-l { font-size: 5.95pt; line-height: 1.12; padding: 0.35mm 0.85mm; margin-top: 0.25mm; }
    .card-back[data-fit="5"] .cb-items { padding: 0.8mm; gap: 0.7mm; }
    .card-back[data-fit="5"] .cb-item { padding: 0.7mm 1.2mm; gap: 0.2mm; }

    /* ---------- Bonus Card Back Table ---------- */
    .bn-lead { font-size: 7.4pt; line-height: 1.32; color: #1e293b; flex-shrink: 0; }
    .bn-table { width: 100%; border-collapse: collapse; border: 0.9pt solid #0f172a; background: #ffffff; flex: 1; }
    .bn-table th { border-bottom: 1pt solid #0f172a; border-right: 0.7pt dashed #64748b; padding: 1.5mm 2.2mm; font-size: 6.4pt; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; text-align: left; background: #f1f5f9; }
    .bn-table th:last-child { border-right: none; }
    .bn-table td { height: 8.5mm; border-bottom: 0.5pt solid #475569; border-right: 0.7pt dashed #64748b; }
    .bn-table td:last-child { border-right: none; }
    .bn-a { width: 35%; }
    .bn-b { width: 65%; }
  `;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>HistoryStep — ${esc(data.unitTitle)} Double-Sided A5 Revision Cards</title>
<style>${css}</style>
</head>
<body>${pages.join('\n')}</body>
</html>`;
}

async function compileUnit(browser, unitId, previewDir, isPilot = false) {
  const meta = UNIT_CARD_META[unitId];
  if (!meta) throw new Error(`Unknown unitId: ${unitId}`);
  const dataPath = path.join(ROOT, 'data', 'rapid_recap', `${unitId}.json`);
  const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const sidecarPath = path.join(ROOT, 'data', 'rapid_recap', `card_backs_${unitId}.json`);
  let sidecarLessons = null;
  if (fs.existsSync(sidecarPath)) {
    const sidecar = JSON.parse(fs.readFileSync(sidecarPath, 'utf8'));
    sidecarLessons = sidecar.lessons || {};
    for (const l of data.lessons) {
      const key = l.id || l.lessonId;
      const cols = sidecarLessons[key];
      if (!Array.isArray(cols) || cols.length !== 3) {
        throw new Error(`${unitId} sidecar missing 3 columns for ${l.kt} (${key})`);
      }
      l.nodes.forEach((n, ci) => {
        if (!Array.isArray(cols[ci]) || cols[ci].length !== n.chips.length) {
          throw new Error(`${unitId} sidecar item count mismatch on ${l.kt} col ${ci + 1}`);
        }
        n.chips.forEach((chip, ki) => {
          if (cols[ci][ki].title !== chip) {
            throw new Error(`${unitId} sidecar 1-to-1 title mismatch on ${l.kt} col ${ci + 1} item ${ki + 1}: "${cols[ci][ki].title}" !== "${chip}"`);
          }
        });
      });
    }
    console.log(`[${unitId}] Loaded 1-to-1 card backs sidecar (${Object.keys(sidecarLessons).length} lessons verified verbatim).`);
  }
  const coverUri = await imageDataUri(meta.coverImage);

  const pairCount = Math.ceil(data.lessons.length / 2);
  const expectedTotal = 2 + pairCount * 2;
  if (!isPilot && meta.expectedPages && expectedTotal !== meta.expectedPages) {
    throw new Error(`${unitId}: expected ${meta.expectedPages} pages, computed ${expectedTotal}`);
  }

  const html = buildHtml({ data, meta, coverUri, sidecarLessons });
  const tmpHtml = path.join(ROOT, 'temp_backups', `${unitId}_1min_revision_cards.html`);
  fs.mkdirSync(path.dirname(tmpHtml), { recursive: true });
  fs.writeFileSync(tmpHtml, html, 'utf8');

  const page = await browser.newPage();
  await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
  await page.goto(`file:///${tmpHtml.replace(/\\/g, '/')}`, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);

  const audit = await page.evaluate(() => {
    const fronts = Array.from(document.querySelectorAll('.card-front'));
    const backs = Array.from(document.querySelectorAll('.card-back'));

    const cardOverflows = [];
    const fitStats = { frontMax: 0, frontFitCounts: {}, backMax: 0, backFitCounts: {} };

    const checkOverflow = (card) => {
      const frameOv = Math.max(0, card.scrollHeight - card.clientHeight);
      let innerOv = 0;
      const inners = Array.from(card.querySelectorAll('.cf-grid, .cf-col, .cb-body, .cb-grid, .cb-col, .cb-items, .cb-item'));
      for (const c of inners) innerOv = Math.max(innerOv, Math.max(0, c.scrollHeight - c.clientHeight));
      return { frameOv, innerOv };
    };

    for (const card of fronts) {
      let fit = 0;
      card.setAttribute('data-fit', '0');
      while (fit < 2) {
        const { frameOv, innerOv } = checkOverflow(card);
        if (frameOv === 0 && innerOv === 0) break;
        fit++;
        card.setAttribute('data-fit', String(fit));
      }
      fitStats.frontMax = Math.max(fitStats.frontMax, fit);
      fitStats.frontFitCounts[fit] = (fitStats.frontFitCounts[fit] || 0) + 1;
      const finalOv = checkOverflow(card);
      if (finalOv.frameOv > 0 || finalOv.innerOv > 0) {
        cardOverflows.push({ side: 'front', kt: card.getAttribute('data-kt'), fit, ...finalOv });
      }
    }

    for (const card of backs) {
      let fit = 0;
      card.setAttribute('data-fit', '0');
      while (fit < 5) {
        const { frameOv, innerOv } = checkOverflow(card);
        if (frameOv === 0 && innerOv === 0) break;
        fit++;
        card.setAttribute('data-fit', String(fit));
      }
      fitStats.backMax = Math.max(fitStats.backMax, fit);
      fitStats.backFitCounts[fit] = (fitStats.backFitCounts[fit] || 0) + 1;
      const finalOv = checkOverflow(card);
      if (finalOv.frameOv > 0 || finalOv.innerOv > 0) {
        cardOverflows.push({ side: 'back', kt: card.getAttribute('data-kt'), fit, ...finalOv });
      }
    }

    const pages = Array.from(document.querySelectorAll('.page'));
    const pageOverflows = [];
    for (const pg of pages) {
      const ov = Math.max(0, pg.scrollHeight - pg.clientHeight);
      if (ov > 0) pageOverflows.push({ page: pg.getAttribute('data-page'), kind: pg.getAttribute('data-kind'), ov });
    }

    const cover = document.querySelector('.page.cover');
    const h1 = cover.querySelector('h1');
    const h1Pt = h1 ? Number(((parseFloat(getComputedStyle(h1).fontSize) * 72) / 96).toFixed(2)) : 0;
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
    const strayAsteriskCount = (bodyText.match(/\*/g) || []).length;

    return {
      totalPages: pages.length,
      pageOverflows,
      cardOverflows,
      fitStats,
      h1Pt,
      minCoverPt,
      minCoverSample,
      bannedHits,
      strayAsteriskCount,
    };
  });

  console.log(`[${unitId}] CARDS v2 AUDIT:`, JSON.stringify(audit));

  if (previewDir) {
    fs.mkdirSync(previewDir, { recursive: true });
    let densestIdx = 0;
    let densestChars = 0;
    data.lessons.forEach((l, i) => {
      const len = l.nodes
        .flatMap((n) => n.boostDetails || [])
        .reduce((a, b) => a + b.title.length + b.detail.length + b.link.length, 0);
      if (len > densestChars) {
        densestChars = len;
        densestIdx = i;
      }
    });
    const densestFrontPg = 3 + Math.floor(densestIdx / 2) * 2;
    const densestBackPg = densestFrontPg + 1;
    const wanted = new Set([1, 2, 3, 4, densestFrontPg, densestBackPg, expectedTotal - 1, expectedTotal]);

    for (const pNo of [...wanted].sort((a, b) => a - b)) {
      const el = await page.$(`.page[data-page="${pNo}"]`);
      if (!el) continue;
      const outPng = path.join(previewDir, `${unitId}_cards_p${String(pNo).padStart(2, '0')}.png`);
      await el.screenshot({ path: outPng });
      console.log(`  preview -> ${outPng}`);
    }
  }

  const outPdf = isPilot
    ? path.join(ROOT, 'temp_backups', `${unitId}_pilot_1min_revision_cards.pdf`)
    : path.join(ROOT, 'public', 'pdfs', `${unitId}_1min_revision_cards.pdf`);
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

  const problems = [];
  if (audit.totalPages !== expectedTotal) problems.push(`Page count mismatch: ${audit.totalPages} !== ${expectedTotal}`);
  if (audit.pageOverflows.length) problems.push(`Page overflows: ${JSON.stringify(audit.pageOverflows)}`);
  if (audit.cardOverflows.length) problems.push(`Card overflows: ${JSON.stringify(audit.cardOverflows)}`);
  if (audit.h1Pt < 22) problems.push(`Cover h1 too small: ${audit.h1Pt}pt`);
  if (audit.minCoverPt < 7.5) problems.push(`Cover text < 7.5pt: ${audit.minCoverPt}pt ("${audit.minCoverSample}")`);
  if (audit.bannedHits.length) problems.push(`Banned copy hits: ${audit.bannedHits.join(', ')}`);
  if (audit.strayAsteriskCount > 0) problems.push(`Stray '*' characters in rendered PDF text: ${audit.strayAsteriskCount}`);
  if (pdfPages !== expectedTotal || pdfPages % 2 !== 0) {
    problems.push(`pdf-lib check failed: ${pdfPages} (expected ${expectedTotal}, %2===0)`);
  }
  if (problems.length) {
    throw new Error(`[${unitId}] HARD GATE FAILED:\n- ${problems.join('\n- ')}`);
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const units = args.all ? Object.keys(UNIT_CARD_META) : args.units;
  if (!units.length) {
    console.error('Usage: node scripts/generate_rapid_revision_cards.mjs --all | --unit=<id> [--preview=<dir>]');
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
    console.log('✅ All Double-Sided A5 Revision Card Decks (v2) passed every gate.');
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('❌', err.message || err);
  process.exit(1);
});
