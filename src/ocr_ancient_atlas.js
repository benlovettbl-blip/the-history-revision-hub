/**
 * src/ocr_ancient_atlas.js
 *
 * Interactive Classical World Historical Atlas for Cambridge OCR GCSE (9–1) Ancient History (J198).
 * Uses 100% self-hosted Natural Earth 50m physical coastline data + curated Classical hydrography,
 * relief, ancient region overlays, directional campaign routes, and collision-aware labeling —
 * zero modern border clutter, zero external CDN or tile-server pings.
 */

import { resolveAudioUrl } from './engine/assets.js';

let landDataPromise = null;
let activeAtlasCleanup = null;
const tourDataCache = new Map();

function loadOcrAtlasTour(unitId) {
  if (!unitId) return Promise.resolve(null);
  if (tourDataCache.has(unitId)) return tourDataCache.get(unitId);
  const p = fetch(`/data/ocr_atlas_tours/${encodeURIComponent(unitId)}.json`)
    .then((res) => (res.ok ? res.json() : null))
    .catch(() => null);
  tourDataCache.set(unitId, p);
  return p;
}

function escHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function loadOfflineLandData() {
  if (landDataPromise) return landDataPromise;
  landDataPromise = fetch('/data/ocr_atlas_land_50m.json')
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .catch((err) => {
      landDataPromise = null;
      throw err;
    });
  return landDataPromise;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const MAP_VB_W = 1000;
const MAP_VB_H = 620;

function mercY(lat) {
  const rad = (Math.max(-80, Math.min(80, lat)) * Math.PI) / 180;
  return Math.log(Math.tan(Math.PI / 4 + rad / 2));
}

function buildRingPath(ring, project) {
  if (!ring || ring.length < 3) return '';
  let d = '';
  for (let i = 0; i < ring.length; i++) {
    const [x, y] = project(ring[i][1], ring[i][0]);
    d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1);
  }
  return d + 'Z';
}

function buildLinePath(pts, project) {
  if (!pts || pts.length < 2) return '';
  let d = '';
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = project(pts[i][1], pts[i][0]);
    d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1);
  }
  return d;
}

// Shared Classical Sea & Strait labels (lat, lng, text, size, minZoomRatio?)
const SHARED_SEA_LABELS = [
  { text: 'MEDITERRANEAN SEA', lat: 34.8, lng: 18.2, size: 11.5, ls: '1.6' },
  { text: 'AEGEAN SEA', lat: 38.6, lng: 25.0, size: 7.4, ls: '0.8' },
  { text: 'ADRIATIC SEA', lat: 42.7, lng: 15.6, size: 7.2, ls: '0.8' },
  { text: 'TYRRHENIAN SEA', lat: 40.3, lng: 12.1, size: 6.5, ls: '0.6' },
  { text: 'IONIAN SEA', lat: 37.3, lng: 18.5, size: 6.8, ls: '0.7' },
  { text: 'BLACK SEA', lat: 43.3, lng: 34.6, size: 9.5, ls: '1.2' },
  { text: 'CASPIAN SEA', lat: 42.1, lng: 50.8, size: 8.6, ls: '1.0' },
  { text: 'ARAL SEA', lat: 45.1, lng: 60.0, size: 5.8, ls: '0.5' },
  { text: 'RED SEA', lat: 21.8, lng: 37.8, size: 8.4, ls: '1.0', rotate: 58 },
  { text: 'PERSIAN GULF', lat: 27.1, lng: 51.3, size: 6.8, ls: '0.7', rotate: 38 },
  { text: 'ARABIAN SEA', lat: 19.6, lng: 64.0, size: 10.2, ls: '1.4' },
  { text: 'Hellespont', lat: 40.28, lng: 26.25, size: 4.8, ls: '0.2', maxW: 360 },
];

export const OCR_ATLAS_CONFIGS = {
  ocr_persian_empire: {
    title: 'Interactive Persian Empire Atlas (559–465 BC)',
    subtitle: 'Trace Achaemenid expansion from highland Persis across Lydia, Babylon, Egypt, and mainland Greece',
    center: [34.5, 41.5],
    zoom: 5,
    eras: [
      { id: 'all', label: 'All Eras (559–465)', color: '#9a3412' },
      { id: 'KT1', label: 'KT1: Cyrus (559–530)', color: '#ea580c' },
      { id: 'KT2', label: 'KT2: Cambyses (530–522)', color: '#d97706' },
      { id: 'KT3', label: 'KT3: Darius I (522–486)', color: '#2563eb' },
      { id: 'KT4', label: 'KT4: Xerxes I (486–465)', color: '#7c3aed' },
    ],
    regionLabels: [
      { text: 'GREECE', lat: 39.2, lng: 21.8, size: 7.5 },
      { text: 'LYDIA', lat: 38.6, lng: 29.0, size: 6.8 },
      { text: 'ASIA MINOR', lat: 39.4, lng: 33.4, size: 8.0 },
      { text: 'SYRIA', lat: 34.8, lng: 37.8, size: 7.4 },
      { text: 'EGYPT', lat: 26.9, lng: 30.0, size: 9.0 },
      { text: 'MESOPOTAMIA', lat: 34.1, lng: 42.6, size: 7.2 },
      { text: 'MEDIA', lat: 35.9, lng: 48.0, size: 7.5 },
      { text: 'PERSIS', lat: 29.4, lng: 53.6, size: 7.8 },
      { text: 'BACTRIA', lat: 36.8, lng: 66.2, size: 7.5 },
      { text: 'HINDUSH', lat: 28.4, lng: 70.6, size: 7.2 },
      { text: 'SCYTHIA', lat: 46.8, lng: 33.0, size: 8.0 },
      { text: 'THRACE', lat: 41.9, lng: 25.4, size: 6.6 },
    ],
    routes: [
      {
        era: 'KT1',
        color: '#ea580c',
        label: 'Cyrus’ Conquests (Anshan → Ecbatana → Sardis → Opis & Babylon → Pasargadae → Massagetae Steppe)',
        coords: [
          [30.01, 52.41],
          [34.8, 48.51],
          [39.88, 34.8],
          [38.49, 28.04],
          [33.18, 44.7],
          [32.54, 44.42],
          [30.19, 53.17],
          [41.5, 61.0],
        ],
      },
      {
        era: 'KT2',
        color: '#d97706',
        label: 'Cambyses II’s Invasion of Egypt & 522 BC Crisis (Susa → Gaza → Pelusium → Memphis → Siwah → Bisitun)',
        coords: [
          [32.19, 48.25],
          [31.5, 34.47],
          [31.04, 32.55],
          [30.96, 30.77],
          [29.85, 31.25],
          [29.2, 25.52],
          [34.39, 47.43],
        ],
      },
      {
        era: 'KT3',
        color: '#2563eb',
        label: 'Darius I’s Royal Road & 490 BC Marathon Expedition',
        coords: [
          [29.93, 52.89],
          [32.19, 48.25],
          [34.39, 47.43],
          [38.49, 28.04],
          [37.53, 27.28],
          [38.15, 23.97],
        ],
      },
      {
        era: 'KT4',
        color: '#7c3aed',
        label: 'Xerxes I’s 480–479 BC Invasion of Greece',
        coords: [
          [38.49, 28.04],
          [40.15, 26.4],
          [38.8, 22.54],
          [37.97, 23.73],
          [37.95, 23.56],
          [38.22, 23.27],
        ],
      },
    ],
    sites: [
      {
        name: 'Anshan (Persis)',
        modern: 'Tall-e Malyan, Southern Iran',
        date: '559 BC',
        era: 'KT1',
        priority: 2,
        lat: 30.01,
        lng: 52.41,
        summary: 'Highland homeland where Cyrus II succeeded as tributary vassal king beneath the Median Empire.',
      },
      {
        name: 'Pasargadae',
        modern: 'Fars Province, Iran',
        date: 'c. 546–530 BC',
        era: 'KT1',
        priority: 1,
        lat: 30.19,
        lng: 53.17,
        summary: 'Cyrus’ monumental garden-palace capital and stepped limestone tomb.',
      },
      {
        name: 'Ecbatana',
        modern: 'Hamadan, Western Iran',
        date: '550 BC',
        era: 'KT1',
        priority: 1,
        lat: 34.8,
        lng: 48.51,
        summary: 'Mountain capital of King Astyages; captured by Cyrus after Astyages’ Median army mutinied (Nabonidus Chronicle).',
      },
      {
        name: 'Pteria & Halys River',
        modern: 'Central Anatolia, Turkey',
        date: 'c. 547 BC',
        era: 'KT1',
        type: 'battle',
        priority: 1,
        lat: 39.88,
        lng: 34.8,
        summary: 'Frontier river crossed by King Croesus after misreading Delphi’s oracle; site of the drawn autumn battle.',
      },
      {
        name: 'Sardis (Lydia)',
        modern: 'Sart, Western Turkey',
        date: 'c. 546 BC',
        era: 'KT1',
        type: 'siege',
        priority: 1,
        lat: 38.49,
        lng: 28.04,
        summary: 'Gold-rich Lydian capital on the Pactolus; fell to Cyrus after his winter march, Thymbra camel stratagem, and 14-day cliff siege.',
      },
      {
        name: 'Opis on the Tigris',
        modern: 'Near Baghdad, Iraq',
        date: 'Autumn 539 BC',
        era: 'KT1',
        type: 'battle',
        priority: 2,
        lat: 33.18,
        lng: 44.7,
        summary: 'Decisive pitched battle on the Tigris where Cyrus crushed King Nabonidus’ Babylonian field army before Ugbaru entered Babylon.',
      },
      {
        name: 'Babylon',
        modern: 'South of Baghdad, Iraq',
        date: '539 BC',
        era: 'KT1',
        priority: 1,
        lat: 32.54,
        lng: 44.42,
        summary: 'Entered without street battle after Opis; home of Marduk’s Esagila shrine, the Cyrus Cylinder, and the 538 BC Jewish Edict of Restoration.',
      },
      {
        name: 'Massagetae Steppe Frontier',
        modern: 'East of the Caspian / Jaxartes, Central Asia',
        date: '530 BC',
        era: 'KT1',
        type: 'battle',
        priority: 1,
        lat: 41.5,
        lng: 61.0,
        summary: 'North-eastern nomadic frontier where Herodotus 1.214 places Cyrus’ fatal battle against Queen Tomyris of the Massagetae.',
      },
      {
        name: 'Pelusium & Sinai Crossing',
        modern: 'Eastern Nile Delta, Egypt',
        date: 'Spring 525 BC',
        era: 'KT2',
        type: 'battle',
        priority: 2,
        lat: 31.04,
        lng: 32.55,
        summary: 'After crossing the waterless Sinai using Arabian camel-skins (advised by Phanes), Cambyses routed Psammetichus III here.',
      },
      {
        name: 'Sais (Temple of Neith)',
        modern: 'Sa el-Hagar, Western Nile Delta',
        date: '525–522 BC',
        era: 'KT2',
        priority: 2,
        lat: 30.96,
        lng: 30.77,
        summary: 'Saite royal city where Admiral Udjahorresnet composed Cambyses’ title "Mesuti-Re" and persuaded him to purify Neith’s temple.',
      },
      {
        name: 'Memphis & Serapeum of Saqqara',
        modern: 'South of Cairo, Egypt',
        date: '525–524 BC',
        era: 'KT2',
        priority: 1,
        lat: 29.85,
        lng: 31.25,
        summary: 'Besieged capital of Egypt; nearby Saqqara’s Year 6 Apis Epitaph Stele proves Cambyses buried the Apis bull in pharaonic state.',
      },
      {
        name: 'Siwah Oasis (Oracle of Amun)',
        modern: 'Western Desert, Egypt',
        date: 'c. 524 BC',
        era: 'KT2',
        priority: 1,
        lat: 29.2,
        lng: 25.52,
        summary: 'Desert sanctuary towards which Herodotus 3.26 claims Cambyses dispatched 50,000 troops who vanished in a sandstorm.',
      },
      {
        name: 'Bisitun Rock',
        modern: 'Kermanshah Province, Iran',
        date: 'c. 520 BC',
        era: 'KT3',
        priority: 2,
        lat: 34.39,
        lng: 47.43,
        summary: 'Trilingual cliff inscription where Darius I justified overthrowing Bardiya/Gaumata and crushing nine rebellions.',
      },
      {
        name: 'Susa & Persepolis',
        modern: 'Khuzestan & Fars, Iran',
        date: 'c. 518–465 BC',
        era: 'KT3',
        priority: 2,
        lat: 29.93,
        lng: 52.89,
        summary: 'Ceremonial and administrative heart of Darius I and Xerxes I’s empire, linked to Sardis by the 1,600-mile Royal Road.',
      },
      {
        name: 'Miletus (Ionia)',
        modern: 'Aegean Coast, Turkey',
        date: '499–494 BC',
        era: 'KT3',
        type: 'siege',
        priority: 2,
        lat: 37.53,
        lng: 27.28,
        summary: 'Epicentre of the Ionian Revolt against Darius I; its sack after Lade triggered Darius’ invasion of Greece.',
      },
      {
        name: 'Marathon',
        modern: 'Attica, Greece',
        date: '490 BC',
        era: 'KT3',
        type: 'battle',
        priority: 1,
        lat: 38.15,
        lng: 23.97,
        summary: 'Athenian and Plataean hoplites defeated Darius I’s amphibious expedition under Datis and Artaphernes.',
      },
      {
        name: 'Hellespont Bridges',
        modern: 'Dardanelles Strait, Turkey',
        date: '480 BC',
        era: 'KT4',
        priority: 1,
        lat: 40.15,
        lng: 26.4,
        summary: 'Pontoon bridges built by Xerxes I to march his vast multi-ethnic army from Asia into Europe.',
      },
      {
        name: 'Egyptian Red Sea Canal',
        modern: 'Wadi Tumilat / Suez Isthmus, Egypt',
        date: 'c. 500–497 BC',
        era: 'KT3',
        priority: 2,
        lat: 30.55,
        lng: 32.25,
        summary: 'Completed by Darius I linking the eastern Nile to the Red Sea so cargo ships sailed directly from Egypt to Persia.',
      },
      {
        name: 'Indus Valley (Hindush)',
        modern: 'Pakistan / NW India',
        date: 'c. 518 BC',
        era: 'KT3',
        priority: 1,
        lat: 28.9,
        lng: 70.5,
        summary: 'Explored by Skylax of Caryanda and annexed by Darius I—paying 360 talents of gold dust annually as Persia’s richest satrapy.',
      },
      {
        name: 'Danube Bridge & Scythian Steppe',
        modern: 'Lower Danube, Romania / Ukraine',
        date: 'c. 513 BC',
        era: 'KT3',
        priority: 1,
        lat: 45.22,
        lng: 28.75,
        summary: 'Guarded by Histiaeus of Miletus while nomadic Scythian scorched-earth tactics forced Darius back after securing Thrace and Macedon.',
      },
      {
        name: 'Naxos, Delos & Eretria',
        modern: 'Cyclades & Euboea, Greece',
        date: '499 & 490 BC',
        era: 'KT3',
        priority: 2,
        lat: 38.39,
        lng: 23.79,
        summary: 'Failed 499 BC Naxos siege sparked the Ionian Revolt; in 490 BC Datis burned Naxos, honoured Delos, and burned Eretria for Sardis.',
      },
      {
        name: 'Mount Athos Canal',
        modern: 'Chalkidiki Peninsula, Northern Greece',
        date: '492 & 483–480 BC',
        era: 'KT4',
        priority: 2,
        lat: 40.37,
        lng: 23.92,
        summary: 'Site of Mardonius’ 300-ship storm wreck in 492 BC; Xerxes cut a 1.2-mile two-trireme canal across its neck for 480 BC.',
      },
      {
        name: 'Thermopylae & Artemisium',
        modern: 'Malis & Northern Euboea, Greece',
        date: 'August 480 BC',
        era: 'KT4',
        type: 'battle',
        priority: 1,
        lat: 38.8,
        lng: 22.54,
        summary: 'Twin land-sea bottleneck held two days by Leonidas until Ephialtes betrayed the Anopaea mountain path on Day 3.',
      },
      {
        name: 'Athens & Straits of Salamis',
        modern: 'Attica & Saronic Gulf, Greece',
        date: 'September 480 BC',
        era: 'KT4',
        type: 'battle',
        priority: 2,
        lat: 37.95,
        lng: 23.56,
        summary: 'Xerxes burned the evacuated Acropolis to avenge Sardis, then lost his jammed fleet in the narrow Straits of Salamis.',
      },
      {
        name: 'Plataea',
        modern: 'Boeotia, Greece',
        date: '479 BC',
        era: 'KT4',
        type: 'battle',
        priority: 2,
        lat: 38.22,
        lng: 23.27,
        summary: 'Decisive Greek hoplite victory under Pausanias killing Mardonius on the same reported day as Mycale.',
      },
      {
        name: 'River Eurymedon',
        modern: 'Köprüçay, Pamphylia, Southern Turkey',
        date: 'c. 469/466 BC',
        era: 'KT4',
        type: 'battle',
        priority: 1,
        lat: 36.83,
        lng: 31.17,
        summary: 'Athenian general Cimon captured 200 Persian ships and routed the land camp on one day—linked to Plutarch’s debated "famous peace".',
      },
    ],
  },

  ocr_alexander: {
    title: 'Interactive Alexander the Great Campaign Atlas (356–323 BC)',
    subtitle: 'Follow Alexander’s 11,000-mile campaign from Pella across Asia Minor, Egypt, Persia, Bactria, and the Indus Valley',
    center: [34.5, 48.0],
    zoom: 4,
    eras: [
      { id: 'all', label: 'Full Campaign (356–323)', color: '#9a3412' },
      { id: 'KT1', label: 'KT1: Macedon (356–334)', color: '#d97706' },
      { id: 'KT2', label: 'KT2: Persia & Egypt (334–330)', color: '#dc2626' },
      { id: 'KT3', label: 'KT3: Bactria & India (330–325)', color: '#4f46e5' },
      { id: 'KT4', label: 'KT4: Return (325–323)', color: '#0d9488' },
    ],
    regionLabels: [
      { text: 'MACEDON', lat: 41.35, lng: 21.8, size: 6.4 },
      { text: 'THRACE', lat: 41.65, lng: 25.4, size: 6.4 },
      { text: 'ASIA MINOR', lat: 39.2, lng: 31.8, size: 8.2 },
      { text: 'SYRIA', lat: 35.1, lng: 37.9, size: 7.2 },
      { text: 'PHOENICIA', lat: 33.9, lng: 35.6, size: 5.0 },
      { text: 'EGYPT', lat: 26.8, lng: 30.1, size: 8.8 },
      { text: 'MESOPOTAMIA', lat: 34.0, lng: 42.6, size: 7.0 },
      { text: 'MEDIA', lat: 35.8, lng: 48.2, size: 7.4 },
      { text: 'PERSIS', lat: 29.3, lng: 53.5, size: 7.8 },
      { text: 'PARTHIA', lat: 36.6, lng: 56.5, size: 7.0 },
      { text: 'ARIA', lat: 34.1, lng: 61.8, size: 6.6 },
      { text: 'DRANGIANA', lat: 31.7, lng: 61.8, size: 6.0 },
      { text: 'ARACHOSIA', lat: 31.4, lng: 65.8, size: 6.2 },
      { text: 'BACTRIA', lat: 36.6, lng: 66.8, size: 7.6 },
      { text: 'SOGDIANA', lat: 40.3, lng: 66.2, size: 7.6 },
      { text: 'GANDHARA', lat: 34.1, lng: 71.7, size: 5.8 },
      { text: 'PUNJAB', lat: 31.1, lng: 73.6, size: 6.6 },
      { text: 'GEDROSIA', lat: 26.3, lng: 62.6, size: 6.8 },
      { text: 'CARMANIA', lat: 28.4, lng: 57.6, size: 6.4 },
    ],
    routes: [
      {
        era: 'KT1',
        color: '#d97706',
        label: 'Youth, Accession & Crossing to Asia (356–334 BC)',
        coords: [
          [40.76, 22.52], // Pella
          [40.48, 22.32], // Aegae
          [38.49, 22.84], // Chaeronea
          [38.32, 23.32], // Thebes
          [39.6, 22.42], // Thessaly
          [40.76, 22.52], // Pella
          [40.82, 23.85], // Thracian coast
          [40.85, 25.6], // Thrace
          [40.2, 26.4], // Sestos / Hellespont
          [39.96, 26.24], // Troy
        ],
      },
      {
        era: 'KT2',
        color: '#dc2626',
        label: 'Conquest of Asia Minor, Egypt & Persia (334–330 BC)',
        coords: [
          [39.96, 26.24], // Troy
          [40.23, 27.24], // Granicus
          [38.49, 28.04], // Sardis
          [37.53, 27.28], // Miletus
          [37.04, 27.43], // Halicarnassus
          [36.88, 30.7], // Lycia / Pamphylia coast
          [39.65, 31.99], // Gordium
          [37.28, 34.78], // Cilician Gates
          [36.84, 36.16], // Issus
          [33.56, 35.37], // Sidon
          [33.27, 35.2], // Tyre
          [31.5, 34.47], // Gaza
          [31.04, 32.55], // Pelusium
          [29.85, 31.25], // Memphis
          [31.2, 29.92], // Alexandria
          [31.35, 27.24], // Paraetonium
          [29.2, 25.52], // Siwah Oasis
          [29.85, 31.25], // Memphis
          [31.04, 32.55], // Pelusium
          [33.27, 35.2], // Tyre
          [35.9, 38.95], // Thapsacus (Euphrates)
          [36.36, 43.25], // Gaugamela
          [32.54, 44.42], // Babylon
          [32.19, 48.25], // Susa
          [30.67, 51.59], // Persian Gates
          [29.93, 52.89], // Persepolis
        ],
      },
      {
        era: 'KT3',
        color: '#4f46e5',
        label: 'Eastern Campaigns: Persia to Bactria, Sogdiana & India (330–325 BC)',
        coords: [
          [29.93, 52.89], // Persepolis
          [34.8, 48.51], // Ecbatana
          [35.3, 52.2], // Caspian Gates
          [35.95, 54.35], // Hecatompylus
          [34.34, 62.2], // Herat / Aria
          [32.37, 62.11], // Phrada / Drangiana
          [31.62, 65.71], // Arachosia
          [34.53, 69.17], // Hindu Kush / Kabul
          [36.76, 66.89], // Bactra
          [37.25, 67.28], // Oxus Crossing
          [39.65, 66.97], // Maracanda
          [36.76, 66.89], // Bactra
          [34.53, 69.17], // Kabul
          [34.77, 72.76], // Rock of Aornus
          [33.75, 72.8], // Taxila
          [32.93, 73.73], // Hydaspes
          [31.5, 75.0], // Hyphasis
          [32.93, 73.73], // Hydaspes fleet
          [30.2, 71.47], // Mallian Citadel
          [25.0, 68.3], // Pattala / Indus Delta
        ],
      },
      {
        era: 'KT4',
        color: '#0d9488',
        label: 'Gedrosian Desert Return, Susa, Opis, Ecbatana & Babylon (325–323 BC)',
        coords: [
          [25.0, 68.3], // Pattala
          [25.6, 64.0], // Gedrosian Desert
          [27.3, 60.5], // Carmania
          [27.9, 56.8], // Hormuz inland
          [30.19, 53.17], // Pasargadae
          [32.19, 48.25], // Susa
          [33.18, 44.7], // Opis
          [34.8, 48.51], // Ecbatana
          [32.54, 44.42], // Babylon
        ],
      },
      {
        era: 'KT4',
        color: '#0284c7',
        style: 'sea',
        label: 'Nearchus’ Coastal Return Fleet (Indus Delta → Persian Gulf → Susa, 325–324 BC)',
        coords: [
          [25.0, 68.3], // Pattala
          [24.85, 65.0], // Makran sea
          [24.95, 61.5], // Makran sea
          [26.35, 56.4], // Strait of Hormuz
          [28.1, 51.6], // Persian Gulf
          [29.95, 48.6], // Head of Gulf
          [32.19, 48.25], // Susa
        ],
      },
    ],
    sites: [
      {
        name: 'Pella & Mieza',
        modern: 'Central Macedonia, Greece',
        date: '356–340 BC',
        era: 'KT1',
        priority: 1,
        lessonId: 'lesson_1_1',
        lat: 40.76,
        lng: 22.52,
        sources: ['Plutarch 2–3, 6–9'],
        summary: 'Royal capital where Alexander was born to Philip II and Olympias, tamed Bucephalas, and studied Homer and medicine under Aristotle at nearby Mieza.',
      },
      {
        name: 'Aegae (Vergina)',
        modern: 'Imathia, Northern Greece',
        date: 'October 336 BC',
        era: 'KT1',
        priority: 1,
        lessonId: 'lesson_1_2',
        lat: 40.48,
        lng: 22.32,
        sources: ['Diodorus 16.91–94', 'Plutarch 9–10'],
        summary: 'Ceremonial royal theatre where Pausanias assassinated Philip II during his daughter’s wedding, triggering rival interpretations of Olympias’ and Alexander’s role.',
      },
      {
        name: 'Chaeronea',
        modern: 'Boeotia, Central Greece',
        date: 'August 338 BC',
        era: 'KT1',
        type: 'battle',
        priority: 1,
        lessonId: 'lesson_1_1',
        lat: 38.49,
        lng: 22.84,
        sources: ['Plutarch 9'],
        summary: 'Eighteen-year-old Alexander led the Companion cavalry charge that broke the Theban Sacred Band and secured Macedonian control of Greece.',
      },
      {
        name: 'Thebes',
        modern: 'Boeotia, Central Greece',
        date: 'Autumn 335 BC',
        era: 'KT1',
        type: 'siege',
        priority: 2,
        lessonId: 'lesson_1_2',
        lat: 38.32,
        lng: 23.32,
        summary: 'Stormed and razed by Alexander after rebelling on false rumours of his death, enslaving 30,000 citizens and cementing League of Corinth obedience.',
      },
      {
        name: 'Hellespont & Troy',
        modern: 'Dardanelles & Hisarlık, NW Turkey',
        date: 'Spring 334 BC',
        era: 'KT1',
        priority: 1,
        lessonId: 'lesson_1_3',
        lat: 39.96,
        lng: 26.24,
        sources: ['Arrian 1.11–12'],
        summary: 'Leaving veteran Antipater as regent of Europe, Alexander hurled his spear into Asian soil and crowned Achilles’ tomb while Hephaestion honoured Patroclus.',
      },
      {
        name: 'River Granicus',
        modern: 'Biga Çayı, NW Turkey',
        date: 'May 334 BC',
        era: 'KT2',
        type: 'battle',
        priority: 1,
        lessonId: 'lesson_2_1',
        lat: 40.23,
        lng: 27.24,
        sources: ['Arrian 1.13–16'],
        summary: 'First pitched victory over Persian satraps; Alexander charged diagonally across the river while Cleitus the Black saved him from Spithridates’ sword.',
      },
      {
        name: 'Sardis',
        modern: 'Sart, Western Turkey',
        date: 'Summer 334 BC',
        era: 'KT2',
        priority: 2,
        lessonId: 'lesson_2_1',
        lat: 38.49,
        lng: 28.04,
        summary: 'Wealthy Lydian citadel surrendered without a fight after Granicus, opening western Asia Minor, Ionia, Miletus, and Halicarnassus.',
      },
      {
        name: 'Gordium',
        modern: 'Yassıhöyük, Central Turkey',
        date: 'Spring 333 BC',
        era: 'KT2',
        priority: 1,
        lessonId: 'lesson_2_1',
        lat: 39.65,
        lng: 31.99,
        sources: ['Arrian 2.3'],
        summary: 'Alexander solved the prophecy of Midas’ Gordian Knot (sliced with his sword or released by pulling the pole-pin according to Aristobulus).',
      },
      {
        name: 'Battle of Issus',
        modern: 'Hatay, Southern Turkey',
        date: 'November 333 BC',
        era: 'KT2',
        type: 'battle',
        priority: 1,
        lessonId: 'lesson_2_2',
        lat: 36.84,
        lng: 36.16,
        sources: ['Pompeii Mosaic', 'Alexander Sarcophagus'],
        summary: 'First clash against Darius III in person. Shown in the Pompeii Mosaic and Alexander Sarcophagus (carved for King Abdalonymus of Sidon, never Alexander’s tomb).',
      },
      {
        name: 'Siege of Tyre',
        modern: 'Sur, Southern Lebanon',
        date: 'Jan–July 332 BC',
        era: 'KT2',
        type: 'siege',
        priority: 1,
        lessonId: 'lesson_2_2',
        lat: 33.27,
        lng: 35.2,
        sources: ['Arrian 2.24'],
        summary: 'Seven-month island siege building a half-mile mole and using Phoenician fleets; followed southward by a two-month siege of Gaza.',
      },
      {
        name: 'Alexandria',
        modern: 'Mediterranean Coast, Egypt',
        date: 'Spring 331 BC',
        era: 'KT2',
        priority: 1,
        lessonId: 'lesson_2_2',
        lat: 31.2,
        lng: 29.92,
        summary: 'After sacrificing to Memphis’ sacred Apis bull, Alexander traced Alexandria’s walls in barley meal—flagship of roughly 20 genuine foundation cities.',
      },
      {
        name: 'Oracle of Siwah Oasis',
        modern: 'Western Desert, Egypt',
        date: 'Early 331 BC',
        era: 'KT2',
        priority: 1,
        lessonId: 'lesson_2_2',
        lat: 29.2,
        lng: 25.52,
        sources: ['Lysimachus Tetradrachm'],
        summary: 'Priests of Zeus Ammon greeted Alexander as "son of Zeus", reinforcing Olympias’ birth myths and Lysimachus’ ram’s-horn silver tetradrachm.',
      },
      {
        name: 'Battle of Gaugamela',
        modern: 'Near Erbil, Northern Iraq',
        date: '1 October 331 BC',
        era: 'KT2',
        type: 'battle',
        priority: 1,
        lessonId: 'lesson_2_3',
        lat: 36.36,
        lng: 43.25,
        sources: ['Plutarch 31–33', 'Arrian 3.9–15', 'Babylonian Astronomical Diary'],
        summary: 'Decisive defeat of Darius III’s scythed chariots and vast army; corroborated by the contemporary Babylonian Astronomical Diary (BM 36761).',
      },
      {
        name: 'Persian Gates',
        modern: 'Zagros Mountains, Fars, Iran',
        date: 'January 330 BC',
        era: 'KT2',
        type: 'battle',
        priority: 2,
        lessonId: 'lesson_2_3',
        lat: 30.67,
        lng: 51.59,
        sources: ['Arrian 3.18'],
        summary: 'Narrow snowy pass fortified by satrap Ariobarzanes; Alexander left Craterus burning decoy campfires and outflanked defenders overnight.',
      },
      {
        name: 'Persepolis',
        modern: 'Fars Province, Iran',
        date: 'Jan–May 330 BC',
        era: 'KT2',
        priority: 1,
        lessonId: 'lesson_2_3',
        lat: 29.93,
        lng: 52.89,
        sources: ['Arrian 3.18', 'Plutarch 38'],
        summary: 'Ceremonial Persian capital seized with 120,000 talents of treasure; burned as deliberate League revenge (Arrian) or drunken Thais torch (Plutarch).',
      },
      {
        name: 'Hecatompylus & Caspian Gates',
        modern: 'Semnan Province, Northern Iran',
        date: 'Summer 330 BC',
        era: 'KT3',
        priority: 2,
        lessonId: 'lesson_3_1',
        lat: 35.95,
        lng: 54.35,
        summary: 'Relentless cavalry pursuit through the Caspian Gates where Bessus’ conspirators murdered Darius III, allowing Alexander to claim royal vengeance.',
      },
      {
        name: 'Phrada (Drangiana)',
        modern: 'Farah, Western Afghanistan',
        date: 'Autumn 330 BC',
        era: 'KT3',
        priority: 2,
        lessonId: 'lesson_3_1',
        lat: 32.37,
        lng: 62.11,
        summary: 'Dimnus plot led to Philotas’ trial, torture, and execution; Alexander dispatched fast camel riders to assassinate Parmenio at Ecbatana.',
      },
      {
        name: 'Bactra (Zariaspa)',
        modern: 'Balkh, Northern Afghanistan',
        date: '329–327 BC',
        era: 'KT3',
        priority: 1,
        lessonId: 'lesson_3_2',
        lat: 36.76,
        lng: 66.89,
        sources: ['Arrian 4.9–12'],
        summary: 'Winter headquarters beyond the Hindu Kush where hybrid Persian dress, proskynesis, Callisthenes’ goblet-kiss refusal, and the Pages’ plot erupted.',
      },
      {
        name: 'Maracanda (Samarkand)',
        modern: 'Samarkand, Uzbekistan',
        date: 'Autumn 328 BC',
        era: 'KT3',
        priority: 1,
        lessonId: 'lesson_3_1',
        lat: 39.65,
        lng: 66.97,
        sources: ['Plutarch 50–51', 'Arrian 4.8–9'],
        summary: 'After crossing the Oxus and crushing Spitamenes’ Sogdian revolt, a drunken banquet ended with Alexander spearing Cleitus the Black (nearby Sogdian Rock saw his marriage to Roxane).',
      },
      {
        name: 'Rock of Aornus',
        modern: 'Pir Sar, Swat / Indus, Pakistan',
        date: 'Spring 326 BC',
        era: 'KT3',
        type: 'siege',
        priority: 1,
        lessonId: 'lesson_3_3',
        lat: 34.77,
        lng: 72.76,
        sources: ['Arrian 4.28–30'],
        summary: 'Sheer "birdless" plateau legend said even Heracles failed to take; Alexander built a giant timber ravine ramp and climbed first with 700 hypaspists.',
      },
      {
        name: 'River Hydaspes',
        modern: 'Jhelum River, Punjab, Pakistan',
        date: 'May 326 BC',
        era: 'KT3',
        type: 'battle',
        priority: 1,
        lessonId: 'lesson_3_3',
        lat: 32.93,
        lng: 73.73,
        sources: ['Ptolemy I Tetradrachm'],
        summary: 'Night thunderstorm crossing defeating King Porus’ 200 war elephants; Bucephala founded here. Celebrated on Ptolemy I’s elephant-scalp coin (BM 1987,0649.508).',
      },
      {
        name: 'River Hyphasis',
        modern: 'Beas River, Punjab, India',
        date: 'Summer 326 BC',
        era: 'KT3',
        priority: 1,
        lessonId: 'lesson_3_3',
        lat: 31.5,
        lng: 75.0,
        summary: 'After 70 days of monsoon rain, exhausted veterans mutinied against marching toward the Ganges; Alexander cited omens, built 12 stone altars, and turned back.',
      },
      {
        name: 'Mallian Citadel',
        modern: 'Multan Region, Southern Punjab',
        date: 'Early 325 BC',
        era: 'KT3',
        type: 'siege',
        priority: 2,
        lessonId: 'lesson_3_3',
        lat: 30.2,
        lng: 71.47,
        summary: 'Fighting down the Indus with a 1,000-ship fleet, Alexander leaped inside the wall alone and survived a three-foot arrow through his lung.',
      },
      {
        name: 'Gedrosian Desert',
        modern: 'Makran Coast, Southern Pakistan / Iran',
        date: 'Autumn 325 BC',
        era: 'KT4',
        priority: 1,
        lessonId: 'lesson_4_1',
        lat: 25.6,
        lng: 64.0,
        summary: 'After departing Pattala (with Nearchus’ coastal fleet offshore), blistering heat and flash floods killed thousands; Alexander famously poured out a helmet of water.',
      },
      {
        name: 'Susa',
        modern: 'Shush, Khuzestan, Iran',
        date: 'Spring 324 BC',
        era: 'KT4',
        priority: 1,
        lessonId: 'lesson_4_1',
        lat: 32.19,
        lng: 48.25,
        sources: ['Arrian 7.4'],
        summary: 'Five-day mass Persian-Macedonian weddings uniting royal houses, paired with 10,000 veteran wedding gifts and 20,000 talents of soldier debt relief.',
      },
      {
        name: 'Opis on the Tigris',
        modern: 'Near Baghdad, Iraq',
        date: 'Summer 324 BC',
        era: 'KT4',
        priority: 2,
        lessonId: 'lesson_4_1',
        lat: 33.18,
        lng: 44.7,
        sources: ['Arrian 7.8–11'],
        summary: 'Veterans jeered Alexander’s retirement offer and Asian epigoni troops; after a blistering rebuke, tearful reconciliation culminated in a 9,000-man feast.',
      },
      {
        name: 'Ecbatana',
        modern: 'Hamadan, Western Iran',
        date: 'Autumn 324 BC',
        era: 'KT4',
        alsoInEras: ['KT3'],
        priority: 1,
        lessonId: 'lesson_4_2',
        lat: 34.8,
        lng: 48.51,
        sources: ['Arrian 7.14', 'Plutarch 47, 72'],
        eraDetails: {
          KT3: {
            date: 'Autumn 330 BC',
            sources: ['Arrian 3.26'],
            summary: 'Rear treasury headquarters where royal agents raced on fast camels to assassinate seventy-year-old Parmenio before news of Philotas’ execution arrived.',
          },
          KT4: {
            date: 'Autumn 324 BC',
            sources: ['Arrian 7.14', 'Plutarch 47, 72'],
            summary: 'Hephaestion collapsed with fever after grand festivals and died; Alexander staged Achilles-style mourning, fasting three days and refusing another Chiliarch.',
          },
        },
        summary: 'Hephaestion collapsed with fever after grand festivals and died; Alexander staged Achilles-style mourning, fasting three days and refusing another Chiliarch.',
      },
      {
        name: 'Babylon',
        modern: 'South of Baghdad, Iraq',
        date: '10–11 June 323 BC',
        era: 'KT4',
        alsoInEras: ['KT2'],
        priority: 1,
        lessonId: 'lesson_4_3',
        lat: 32.54,
        lng: 44.42,
        sources: ['Plutarch 73–77', 'Arrian 7.24–26, 7.28–30'],
        eraDetails: {
          KT2: {
            date: 'October 331 BC',
            sources: ['Babylonian Astronomical Diary'],
            summary: 'Entered peacefully after Gaugamela; Alexander honoured Marduk’s shrines and appointed Persian noble Mazaeus as satrap of Babylon.',
          },
          KT4: {
            date: '10–11 June 323 BC',
            sources: ['Plutarch 73–77', 'Arrian 7.24–26, 7.28–30'],
            summary: 'Chaldean omens preceded Alexander’s 12-day fever recorded in the Royal Journals; rivals debated fever vs Antipater poison rumours as he died aged 32.',
          },
        },
        summary: 'Chaldean omens preceded Alexander’s 12-day fever recorded in the Royal Journals; rivals debated fever vs Antipater poison rumours as he died aged 32.',
      },
    ],
  },

  ocr_foundations_of_rome: {
    title: 'Interactive Foundations of Rome Atlas (753–440 BC)',
    subtitle: 'Explore Rome’s Seven Hills, Tiber crossing, Etruscan neighbours, and early Republican battlegrounds of Latium',
    center: [41.95, 12.45],
    zoom: 8,
    eras: [
      { id: 'all', label: 'All Sites (753–440)', color: '#b91c1c' },
      { id: 'KT1', label: 'KT1: Kings (753–616)', color: '#ea580c' },
      { id: 'KT2', label: 'KT2: Etruscans (616–509)', color: '#b91c1c' },
      { id: 'KT3', label: 'KT3: Republic (509–494)', color: '#2563eb' },
      { id: 'KT4', label: 'KT4: Orders (494–440)', color: '#059669' },
    ],
    regionLabels: [
      { text: 'ETRURIA', lat: 42.65, lng: 11.45, size: 7.2 },
      { text: 'SABINUM', lat: 42.26, lng: 13.18, size: 6.4 },
      { text: 'LATIUM', lat: 41.68, lng: 12.95, size: 7.0 },
      { text: 'CAMPANIA', lat: 41.15, lng: 14.1, size: 7.4 },
      { text: 'UMBRIA', lat: 43.1, lng: 12.6, size: 6.6 },
    ],
    routes: [
      {
        era: 'KT1',
        color: '#ea580c',
        label: 'Early Roman Expansion along Latium & Tiber (Alba Longa → Palatine Rome → Fidenae/Veii → Ostia)',
        coords: [
          [41.75, 12.65],
          [41.89, 12.48],
          [41.98, 12.51],
          [42.02, 12.4],
          [41.89, 12.48],
          [41.76, 12.29],
        ],
      },
      {
        era: 'KT2',
        color: '#b91c1c',
        label: 'Etruscan Corridor into Latium (Vulci & Tarquinii → Caere/Pyrgi → Capitoline Rome → Gabii & Suessa Pometia)',
        coords: [
          [42.42, 11.63],
          [42.25, 11.76],
          [42.0, 12.1],
          [41.89, 12.48],
          [41.89, 12.72],
          [41.6, 12.88],
        ],
      },
      {
        era: 'KT3',
        color: '#2563eb',
        label: 'Wars to Defend the Infant Republic (Clusium → Janiculum & Silva Arsia → Rome → Lake Regillus)',
        coords: [
          [43.01, 11.95],
          [41.89, 12.46],
          [41.89, 12.48],
          [41.83, 12.7],
          [41.52, 12.78],
        ],
      },
      {
        era: 'KT4',
        color: '#059669',
        label: 'Plebeian Secessions & Frontier Campaigns (Forum Romanum ↔ Mons Sacer & Aventine → Algidus Pass)',
        coords: [
          [41.89, 12.48],
          [41.94, 12.53],
          [41.88, 12.48],
          [41.74, 12.8],
        ],
      },
    ],
    sites: [
      { name: 'Palatine Hill (Romulean Huts)', modern: 'Central Rome, Italy', date: '8th Century BC', era: 'KT1', priority: 1, lat: 41.889, lng: 12.487, summary: 'Site of Romulus’ legendary furrow and excavated 8th-century BC Iron Age wattle-and-daub hut post-holes.' },
      { name: 'Alba Longa', modern: 'Castel Gandolfo / Lake Albano', date: 'c. 673–642 BC', era: 'KT1', priority: 1, lat: 41.75, lng: 12.65, summary: 'Latin mother-city founded in myth by Ascanius; destroyed by Tullus Hostilius after the Horatii–Curiatii duel.' },
      { name: 'Quirinal Hill & Sabine Settlements', modern: 'Northern Central Rome', date: '8th Century BC', era: 'KT1', priority: 2, lat: 41.901, lng: 12.486, summary: 'Tradition linked the Quirinal to Titus Tatius’ Sabines uniting with Romulus’ Palatine community.' },
      { name: 'Temple of Vesta & Regia (Forum)', modern: 'Forum Romanum, Rome', date: 'c. 715–673 BC', era: 'KT1', priority: 2, lat: 41.891, lng: 12.486, summary: 'Sacred hearth of Numa Pompilius’ Vestal Virgins, Pontiffs, and Lapis Niger archaic royal inscription.' },
      { name: 'Ostia & Tiber Mouth Salt-Pans', modern: 'Ostia Antica, Lazio', date: 'c. 640–616 BC', era: 'KT1', priority: 1, lat: 41.76, lng: 12.29, summary: 'Strategic river-mouth port and coastal salt-pans linked by Livy to Ancus Marcius’ expansion.' },
      { name: 'Tarquinii & Vulci (François Tomb)', modern: 'Tarquinia & Vulci, Etruria', date: '616–535 BC', era: 'KT2', priority: 1, lat: 42.25, lng: 11.76, summary: 'Etruscan home of Lucumo (Tarquinius Priscus); Vulci’s François Tomb depicts Mastarna (Servius Tullius) and Caelius Vibenna.' },
      { name: 'Cloaca Maxima & Circus Maximus', modern: 'Velabrum & Palatine Valley, Rome', date: '6th Century BC', era: 'KT2', priority: 2, lat: 41.888, lng: 12.481, summary: 'Monumental drainage channel turning marshland into a paved civic Forum alongside Rome’s chariot-racing valley.' },
      { name: 'Servian Walls & Aventine Temple of Diana', modern: 'Esquiline & Aventine Hills, Rome', date: 'c. 578–535 BC', era: 'KT2', priority: 2, lat: 41.901, lng: 12.502, summary: 'Tufa defensive circuit and pan-Latin Aventine sanctuary ascribed to reformer king Servius Tullius.' },
      { name: 'Temple of Jupiter Optimus Maximus', modern: 'Capitoline Hill, Rome', date: 'c. 534–509 BC', era: 'KT2', priority: 2, lat: 41.893, lng: 12.482, summary: 'Colossal Etrusco-Italic temple built using war spoils and forced plebeian labour under Tarquinius Superbus.' },
      { name: 'Gabii & Pyrgi Sanctuary', modern: 'East of Rome & Santa Severa Coast', date: 'c. 520–500 BC', era: 'KT2', priority: 1, lat: 42.015, lng: 11.96, summary: 'Gabii fell to Sextus Tarquinius’ ruse; coastal Pyrgi yielded gold Etruscan-Phoenician tablets naming ruler Thefarie Velianas.' },
      { name: 'Collatia & Ardea', modern: 'Latium (East & South of Rome)', date: '509 BC', era: 'KT3', priority: 2, lat: 41.61, lng: 12.55, summary: 'Sextus Tarquinius’ assault on Lucretia at Collatia while the army besieged Ardea sparked Brutus’ 509 BC Republican revolution.' },
      { name: 'Silva Arsia & Janiculum Hill', modern: 'West Bank of the Tiber, Rome', date: '509–508 BC', era: 'KT3', type: 'battle', priority: 2, lat: 41.891, lng: 12.461, summary: 'Consul Brutus and Arruns Tarquinius killed each other at Silva Arsia before Lars Porsena occupied the Janiculum.' },
      { name: 'Clusium', modern: 'Chiusi, Tuscany', date: '508 BC', era: 'KT3', priority: 1, lat: 43.01, lng: 11.95, summary: 'Powerful Etruscan city of King Lars Porsena, whose siege of Rome inspired the legends of Horatius Cocles, Scaevola, and Cloelia.' },
      { name: 'Lake Regillus', modern: 'Near Frascati, Latium', date: 'c. 499 / 496 BC', era: 'KT3', type: 'battle', priority: 1, lat: 41.83, lng: 12.7, summary: 'Dictator Aulus Postumius defeated the Latin League and exiled Tarquins, prompting the Forum Temple of Castor and Pollux.' },
      { name: 'Satricum (Lapis Satricanus)', modern: 'Borgo Le Ferriere, Latina', date: 'c. 500 BC', era: 'KT3', priority: 1, lat: 41.52, lng: 12.78, summary: 'Yielded the Lapis Satricanus stone naming the armed suodales of Poplios Valesios (Publius Valerius Publicola).' },
      { name: 'Mons Sacer (Sacred Mount)', modern: 'Confluence of Anio & Tiber, NE Rome', date: '494 & 449 BC', era: 'KT4', priority: 1, lat: 41.94, lng: 12.53, summary: 'Lucius Sicinius led plebeian soldiers here in 494 BC to win sacrosanct Tribunes of the Plebs, and again in 449 BC against the Decemvirs.' },
      { name: 'Comitium & Rostra (Twelve Tables)', modern: 'NW Roman Forum, Rome', date: '471 & 451–449 BC', era: 'KT4', priority: 2, lat: 41.892, lng: 12.484, summary: 'Arena of Volero Publilius’ 471 BC Tribal Assembly reform, the bronze Twelve Tables display, and the 449 BC Valerio-Horatian Laws.' },
      { name: 'Mount Algidus (Aequi & Volsci Frontier)', modern: 'Alban Hills, Lazio', date: '494–440 BC', era: 'KT4', type: 'battle', priority: 2, lat: 41.74, lng: 12.8, summary: 'Recurring frontier battleground where patrician consuls depended on plebeian hoplite conscripts, giving soldiers political leverage.' },
    ],
  },

  ocr_cleopatra: {
    title: 'Interactive Cleopatra: Rome & Egypt Atlas (69–30 BC)',
    subtitle: 'Follow the Mediterranean power struggle linking Alexandria, Dendera, Rome, Tarsus, Antioch, and Actium',
    center: [35.5, 25.5],
    zoom: 5,
    eras: [
      { id: 'all', label: 'All Sites (69–30)', color: '#7c3aed' },
      { id: 'KT1', label: 'KT1: Caesar (69–47)', color: '#d97706' },
      { id: 'KT2', label: 'KT2: Isis & Rome (47–44)', color: '#dc2626' },
      { id: 'KT3', label: 'KT3: Antony (44–32)', color: '#7c3aed' },
      { id: 'KT4', label: 'KT4: Actium (32–30)', color: '#0284c7' },
    ],
    regionLabels: [
      { text: 'ITALIA', lat: 43.2, lng: 12.5, size: 7.8 },
      { text: 'GREECE', lat: 39.2, lng: 21.8, size: 7.0 },
      { text: 'ASIA MINOR', lat: 39.1, lng: 31.8, size: 8.2 },
      { text: 'SYRIA', lat: 34.4, lng: 37.8, size: 7.0 },
      { text: 'EGYPT', lat: 26.8, lng: 29.6, size: 9.0 },
      { text: 'ARMENIA', lat: 39.5, lng: 42.2, size: 7.0 },
      { text: 'CYRENAICA', lat: 31.2, lng: 21.5, size: 6.4 },
    ],
    routes: [
      {
        era: 'KT1',
        color: '#d97706',
        label: 'Ptolemaic Exile & Alexandrian War (Alexandria → Pelusium → Alexandria → Upper Nile)',
        coords: [
          [31.2, 29.92],
          [31.04, 32.55],
          [31.2, 29.92],
          [26.14, 32.67],
        ],
      },
      {
        era: 'KT2',
        color: '#dc2626',
        style: 'sea',
        label: 'Cleopatra’s Royal Journey to Julius Caesar’s Rome (Alexandria → Cyprus → Rome → Alexandria)',
        coords: [
          [31.2, 29.92],
          [34.77, 32.42],
          [36.1, 20.5],
          [38.3, 15.6],
          [41.89, 12.48],
          [38.3, 15.6],
          [35.2, 22.0],
          [31.2, 29.92],
        ],
      },
      {
        era: 'KT3',
        color: '#7c3aed',
        label: 'Cleopatra & Mark Antony’s Eastern Empire (Alexandria → Tarsus → Antioch → Artaxata → Alexandria)',
        coords: [
          [31.2, 29.92],
          [34.7, 33.8],
          [36.92, 34.89],
          [36.2, 36.16],
          [39.93, 44.58],
          [36.2, 36.16],
          [31.2, 29.92],
        ],
      },
      {
        era: 'KT4',
        color: '#0284c7',
        style: 'sea',
        label: 'The Actium Campaign & Fall of Egypt (Ephesus → Athens → Actium → Alexandria)',
        coords: [
          [37.94, 27.34],
          [37.97, 23.73],
          [36.82, 21.7],
          [38.95, 20.77],
          [35.4, 21.2],
          [31.2, 29.92],
        ],
      },
    ],
    sites: [
      { name: 'Alexandria (Royal Quarter & Pharos)', modern: 'Northern Mediterranean Coast, Egypt', date: '69–30 BC', era: 'KT1', priority: 1, lat: 31.2, lng: 29.92, summary: 'Macedonian-Greek capital housing the Great Library, Pharos Lighthouse, Caesar’s 48–47 BC siege, 34 BC Donations, and Cleopatra’s 30 BC mausoleum.' },
      { name: 'Pelusium', modern: 'Eastern Nile Delta, Egypt', date: '55 & 48 BC', era: 'KT1', priority: 1, lat: 31.04, lng: 32.55, summary: 'Frontier fortress where Gabinius restored Ptolemy XII (55 BC) and Ptolemy XIII’s advisers murdered Pompey the Great before Cleopatra’s camp (48 BC).' },
      { name: 'Memphis & Hermonthis (Armant)', modern: 'Lower & Upper Nile Valley, Egypt', date: '51–47 BC', era: 'KT2', priority: 1, lat: 29.85, lng: 31.25, summary: 'Sacred Egyptian centres where Cleopatra honoured the Buchis and Apis bulls in Egyptian speech, winning native priestly loyalty.' },
      { name: 'Temple of Hathor at Dendera', modern: 'Qena Governorate, Upper Egypt', date: 'c. 47–30 BC', era: 'KT2', priority: 1, lat: 26.14, lng: 32.67, summary: 'Prescribed monumental stone relief showing Cleopatra as Isis-Hathor standing behind her son Pharaoh Ptolemy XV Caesarion.' },
      { name: 'Cyprus (Paphos & Salamis)', modern: 'Eastern Mediterranean', date: '58, 47 & 37 BC', era: 'KT2', priority: 1, lat: 34.77, lng: 32.42, summary: 'Annexed by Rome in 58 BC, restored to Egypt by Caesar and Antony; minted the prescribed bronze coin of Cleopatra as Isis nursing Caesarion.' },
      { name: 'Rome (Horti Caesaris & Forum Iulium)', modern: 'Central Rome & Trastevere, Italy', date: '46–44 BC', era: 'KT2', priority: 1, lat: 41.89, lng: 12.48, summary: 'Cleopatra stayed at Caesar’s Tiber villa while her golden statue stood beside Venus Genetrix until Caesar’s Ides of March assassination.' },
      { name: 'Tarsus (River Cydnus)', modern: 'Mersin Province, Southern Turkey', date: '41 BC', era: 'KT3', priority: 1, lat: 36.92, lng: 34.89, summary: 'Cleopatra sailed up the Cydnus in her gilded purple-sailed barge as Aphrodite meeting Dionysus to win Mark Antony’s alliance (Plutarch Antony 25–27).' },
      { name: 'Antioch & Coele-Syria / Jericho', modern: 'Antakya, Turkey & Levant', date: '37–36 BC', era: 'KT3', priority: 2, lat: 36.2, lng: 36.16, summary: 'Antony reunited with Cleopatra here, granting her Cilician ship-timber, Phoenician ports, and lucrative Jericho balsam groves.' },
      { name: 'Brundisium & Tarentum', modern: 'Southern Italy', date: '40 & 37 BC', era: 'KT3', priority: 1, lat: 40.63, lng: 17.94, summary: 'Italian treaty ports where Antony married Octavian’s sister Octavia to prevent civil war before returning east to Cleopatra.' },
      { name: 'Artaxata (Armenia)', modern: 'Ararat Valley, Armenia', date: '34 BC', era: 'KT3', priority: 1, lat: 39.93, lng: 44.58, summary: 'Conquered by Antony in 34 BC, celebrated in an Alexandrian triumph and on the prescribed 32 BC ANTONI ARMENIA DEVICTA silver denarius.' },
      { name: 'Ephesus, Samos & Athens', modern: 'Aegean Coast & Attica', date: '32 BC', era: 'KT4', priority: 1, lat: 37.94, lng: 27.34, summary: 'Allied naval mustering bases where Cleopatra contributed 200 warships and 20,000 talents while Antony sent Octavia divorce papers.' },
      { name: 'Methone (Peloponnese)', modern: 'Messenia, SW Greece', date: 'Spring 31 BC', era: 'KT4', priority: 2, lat: 36.82, lng: 21.7, summary: 'Captured early in 31 BC by Octavian’s admiral Agrippa, severing Antony and Cleopatra’s Egyptian grain convoys.' },
      { name: 'Gulf of Actium', modern: 'Preveza / Ambracian Gulf, Western Greece', date: '2 Sept 31 BC', era: 'KT4', type: 'battle', priority: 1, lat: 38.95, lng: 20.77, summary: 'Decisive naval battle where Cleopatra’s 60 Egyptian ships broke through Agrippa’s blockade with the war chest, followed by Antony.' },
    ],
  },
};

// Dedicated 100% offline urban topography plan for Foundations of Rome (4.0 km × 2.7 km = 200 SVG units/km)
const ROME_CITY_PLAN = {
  vbW: 800,
  vbH: 540,
  unitsPerKm: 200,
  sites: {
    'Palatine Hill (Romulean Huts)': {
      x: 394,
      y: 324,
      lx: 410,
      ly: 336,
      align: 'start',
      short: 'Palatine Hill (Huts)',
      cam: { x: 405, y: 300, w: 520 },
    },
    'Quirinal Hill & Sabine Settlements': {
      x: 494,
      y: 132,
      lx: 510,
      ly: 136,
      align: 'start',
      short: 'Quirinal Hill (Sabines)',
      cam: { x: 470, y: 195, w: 540 },
    },
    'Temple of Vesta & Regia (Forum)': {
      x: 438,
      y: 268,
      lx: 454,
      ly: 274,
      align: 'start',
      short: 'Temple of Vesta & Regia',
      cam: { x: 420, y: 270, w: 500 },
    },
    'Cloaca Maxima & Circus Maximus': {
      x: 376,
      y: 386,
      lx: 392,
      ly: 379,
      align: 'start',
      short: 'Circus Maximus',
      cam: { x: 405, y: 348, w: 540 },
    },
    'Servian Walls & Aventine Temple of Diana': {
      x: 364,
      y: 456,
      lx: 382,
      ly: 460,
      align: 'start',
      short: 'Aventine Temple of Diana',
      cam: { x: 440, y: 340, w: 660 },
    },
    'Temple of Jupiter Optimus Maximus': {
      x: 326,
      y: 250,
      lx: 312,
      ly: 244,
      align: 'end',
      short: 'Temple of Jupiter',
      cam: { x: 375, y: 265, w: 520 },
    },
    'Silva Arsia & Janiculum Hill': {
      x: 130,
      y: 286,
      lx: 130,
      ly: 264,
      align: 'middle',
      short: 'Janiculum Hill',
      cam: { x: 280, y: 285, w: 560 },
    },
    'Comitium & Rostra (Twelve Tables)': {
      x: 382,
      y: 240,
      lx: 396,
      ly: 222,
      align: 'start',
      short: 'Comitium & Twelve Tables',
      cam: { x: 405, y: 270, w: 560 },
    },
  },
  hills: [
    {
      name: 'JANICULUM',
      outer: 'M 72,188 C 118,176 156,214 166,274 C 174,334 162,388 124,412 C 84,418 58,368 56,296 C 54,234 54,198 72,188 Z',
      inner: 'M 94,218 C 122,216 142,248 144,294 C 146,340 132,374 108,378 C 86,374 78,334 78,292 C 78,250 82,222 94,218 Z',
      lx: 108,
      ly: 342,
      rot: -90,
    },
    {
      name: 'CAPITOLINE',
      outer: 'M 304,200 C 334,190 364,204 366,232 C 368,262 350,278 320,276 C 296,272 288,248 292,224 C 294,210 298,204 304,200 Z',
      inner: 'M 314,214 C 334,210 350,220 350,238 C 350,256 338,264 320,262 C 306,258 304,242 306,226 Z',
      lx: 328,
      ly: 214,
      rot: 0,
    },
    {
      name: 'PALATINE',
      outer: 'M 362,286 C 402,272 456,282 470,314 C 482,344 462,374 416,372 C 374,370 348,348 348,318 C 348,302 354,292 362,286 Z',
      inner: 'M 378,300 C 406,292 444,298 452,320 C 458,340 442,358 412,356 C 384,354 368,338 370,318 Z',
      lx: 422,
      ly: 306,
      rot: 0,
    },
    {
      name: 'QUIRINAL',
      outer: 'M 426,104 C 470,84 544,90 562,124 C 574,152 544,182 486,184 C 436,184 402,162 406,134 C 408,118 416,110 426,104 Z',
      inner: 'M 444,118 C 476,106 528,110 538,132 C 544,150 520,168 480,168 C 446,166 426,152 430,134 Z',
      lx: 484,
      ly: 162,
      rot: -6,
    },
    {
      name: 'VIMINAL',
      outer: 'M 526,174 C 562,162 612,174 618,200 C 622,224 590,238 548,236 C 514,232 500,214 506,194 C 510,182 518,178 526,174 Z',
      inner: 'M 538,186 C 564,178 598,186 600,202 C 602,216 580,224 550,222 C 528,220 520,208 524,196 Z',
      lx: 562,
      ly: 204,
      rot: -4,
    },
    {
      name: 'ESQUILINE',
      outer: 'M 556,246 C 608,236 664,252 670,288 C 676,324 646,348 592,344 C 546,340 524,316 526,282 C 528,262 540,252 556,246 Z',
      inner: 'M 572,262 C 608,256 646,268 648,292 C 650,316 628,330 590,326 C 560,324 548,306 550,284 Z',
      lx: 604,
      ly: 294,
      rot: 0,
    },
    {
      name: 'CAELIAN',
      outer: 'M 518,358 C 566,346 624,358 630,388 C 634,420 598,438 548,434 C 504,430 484,408 490,382 C 494,368 504,362 518,358 Z',
      inner: 'M 534,372 C 566,366 606,374 608,392 C 610,410 584,420 550,418 C 522,414 510,400 514,384 Z',
      lx: 564,
      ly: 412,
      rot: 0,
    },
    {
      name: 'AVENTINE',
      outer: 'M 304,420 C 344,406 402,414 422,444 C 436,472 414,494 364,496 C 316,496 286,476 286,448 C 286,434 294,426 304,420 Z',
      inner: 'M 320,434 C 350,424 392,430 402,450 C 408,468 390,480 358,480 C 326,480 306,466 308,448 Z',
      lx: 356,
      ly: 434,
      rot: 0,
    },
  ],
};

function buildRomeCityPlanSvg(unitCfg, eraColorMap) {
  const { vbW, vbH, hills, sites } = ROME_CITY_PLAN;
  const hillsHtml = hills
    .map(
      (h) => `
      <g class="ocr-city-hill">
        <path d="${h.outer}" fill="#e6d6b5" stroke="#bfa577" stroke-width="1.2" vector-effect="non-scaling-stroke"/>
        <path d="${h.inner}" fill="#dbc69e" stroke="#b59766" stroke-width="0.9" stroke-dasharray="3 2" vector-effect="non-scaling-stroke"/>
        <text x="${h.lx}" y="${h.ly}" text-anchor="middle" font-family="Georgia, 'Lora', serif" font-size="10.5" font-weight="700" letter-spacing="1.8" fill="#7c633b" fill-opacity="0.78"${h.rot ? ` transform="rotate(${h.rot} ${h.lx} ${h.ly})"` : ''} style="pointer-events:none;">${escHtml(h.name)}</text>
      </g>`,
    )
    .join('');

  const pinsHtml = (unitCfg.sites || [])
    .map((s) => {
      const pos = sites[s.name];
      if (!pos) return '';
      const col = eraColorMap[s.era] || '#9a3412';
      const isBattle = s.type === 'battle';
      const r = 7;
      let shapeHtml;
      if (isBattle) {
        const d = r * 1.18;
        shapeHtml = `<polygon class="ocr-city-pin-shape" points="${pos.x},${(pos.y - d).toFixed(1)} ${(pos.x + d).toFixed(1)},${pos.y} ${pos.x},${(pos.y + d).toFixed(1)} ${(pos.x - d).toFixed(1)},${pos.y}" fill="${col}" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
      } else {
        shapeHtml = `<circle class="ocr-city-pin-shape" cx="${pos.x}" cy="${pos.y}" r="${r}" fill="${col}" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
      }
      return `
        <g class="ocr-city-site-g" data-city-site="${escHtml(s.name)}" style="cursor:pointer;">
          <title>${escHtml(s.name)} (${escHtml(s.date)})</title>
          ${shapeHtml}
          <text class="ocr-city-site-label" data-city-label="${escHtml(s.name)}" x="${pos.lx}" y="${pos.ly}" text-anchor="${pos.align}" font-family="Inter, sans-serif" font-size="11.5" font-weight="700" fill="#1e293b" stroke="rgba(255,255,255,0.95)" stroke-width="3.4" paint-order="stroke" style="pointer-events:none;">${escHtml(pos.short)}</text>
        </g>`;
    })
    .join('');

  return `
    <svg id="ocr-atlas-city-svg" class="ocr-atlas-city-svg" viewBox="0 0 ${vbW} ${vbH}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Plan of Early Rome showing the Seven Hills, Tiber River, Forum Romanum, Cloaca Maxima, Circus Maximus, and Servian Walls">
      <defs>
        <pattern id="ocr-city-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="#c8b48c" stroke-opacity="0.22" stroke-width="1"/>
        </pattern>
      </defs>
      <!-- Parchment ground -->
      <rect x="0" y="0" width="${vbW}" height="${vbH}" fill="#f1e8d4"/>
      <rect x="0" y="0" width="${vbW}" height="${vbH}" fill="url(#ocr-city-hatch)"/>

      <!-- Ancient approach roads -->
      <g fill="none" stroke="#c5ad80" stroke-width="2" stroke-dasharray="6 4" stroke-opacity="0.65" vector-effect="non-scaling-stroke">
        <path d="M 38,32 C 120,76 220,120 318,176"/>
        <path d="M 465,86 C 535,54 615,34 738,16"/>
        <path d="M 276,368 C 204,424 128,476 38,522"/>
        <path d="M 556,436 C 632,468 696,496 764,522"/>
      </g>

      <!-- Tiber River S-bend (accurate west-central channel) -->
      <path d="M 248,-10 C 260,52 212,102 188,154 C 166,204 226,226 266,274 C 296,310 286,358 242,406 C 204,448 184,492 174,552" fill="none" stroke="#8fb7cf" stroke-width="46" stroke-linecap="round" stroke-opacity="0.45"/>
      <path d="M 248,-10 C 260,52 212,102 188,154 C 166,204 226,226 266,274 C 296,310 286,358 242,406 C 204,448 184,492 174,552" fill="none" stroke="#b9d8ea" stroke-width="38" stroke-linecap="round"/>
      <path d="M 248,-10 C 260,52 212,102 188,154 C 166,204 226,226 266,274 C 296,310 286,358 242,406 C 204,448 184,492 174,552" fill="none" stroke="#d5e9f5" stroke-width="18" stroke-linecap="round" stroke-opacity="0.65"/>

      <!-- Tiber Island (Insula Tiberina) -->
      <ellipse cx="268" cy="296" rx="7" ry="18" transform="rotate(-14 268 296)" fill="#eadbc0" stroke="#9e8458" stroke-width="1.1"/>
      <text x="242" y="294" text-anchor="end" font-family="Inter, sans-serif" font-style="italic" font-size="9.2" font-weight="600" fill="#4f748d">Tiber Island</text>

      <!-- Pons Sublicius (early timber bridge across Tiber) -->
      <g stroke="#7c5032" stroke-width="2.4" vector-effect="non-scaling-stroke">
        <line x1="256" y1="340" x2="294" y2="344"/>
        <line x1="256" y1="346" x2="294" y2="350"/>
      </g>
      <text x="248" y="352" text-anchor="end" font-family="Inter, sans-serif" font-style="italic" font-size="8.8" font-weight="600" fill="#6b442a">Pons Sublicius</text>

      <!-- River & open-field labels -->
      <text x="200" y="138" text-anchor="middle" font-family="Georgia, 'Lora', serif" font-style="italic" font-size="11.5" font-weight="600" fill="#3f6a86" transform="rotate(-64 200 138)">Tiber River</text>
      <text x="202" y="458" text-anchor="middle" font-family="Georgia, 'Lora', serif" font-style="italic" font-size="10.5" font-weight="600" fill="#3f6a86" transform="rotate(-52 202 458)">Tiber</text>
      <text x="314" y="128" text-anchor="middle" font-family="Georgia, 'Lora', serif" font-style="italic" font-size="10" font-weight="600" letter-spacing="0.8" fill="#8b734a" fill-opacity="0.72">Campus Martius</text>

      <!-- Seven Hills + Janiculum topographic contours -->
      <g id="ocr-city-hills">${hillsHtml}</g>

      <!-- Forum Romanum civic valley -->
      <g id="ocr-city-forum">
        <polygon points="366,232 452,226 456,282 372,286" fill="#f7f0df" stroke="#b9a072" stroke-width="1.1" stroke-dasharray="2.5 2"/>
        <text x="412" y="246" text-anchor="middle" font-family="Inter, sans-serif" font-size="7.4" font-weight="800" letter-spacing="1.0" fill="#8b6f40" stroke="rgba(247,240,223,0.92)" stroke-width="2.6" paint-order="stroke">FORUM</text>
        <text x="412" y="255" text-anchor="middle" font-family="Inter, sans-serif" font-size="7.4" font-weight="800" letter-spacing="1.0" fill="#8b6f40" stroke="rgba(247,240,223,0.92)" stroke-width="2.6" paint-order="stroke">ROMANUM</text>
      </g>

      <!-- KT2+ Etruscan Urban Transformations (softly ghosted in KT1, vivid from KT2+) -->
      <g id="ocr-city-kt2-overlays" data-city-era="KT2" style="transition:opacity 0.45s ease;">
        <!-- Servian Walls (6th century BC tufa circuit) -->
        <path d="M 294,196 L 340,164 L 408,108 L 466,82 L 548,88 L 622,126 L 672,188 L 688,266 L 680,336 L 642,404 L 584,442 L 496,456 L 444,484 L 378,504 L 302,482 L 274,432 L 276,368"
          fill="none" stroke="#b45309" stroke-width="3.6" stroke-dasharray="9 3.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
        <text x="646" y="138" text-anchor="middle" font-family="Inter, sans-serif" font-size="9.5" font-weight="800" fill="#9a3412" stroke="rgba(255,255,255,0.9)" stroke-width="2.5" paint-order="stroke" transform="rotate(30 646 138)">Servian Walls (6th c. BC)</text>

        <!-- Cloaca Maxima drainage channel -->
        <path d="M 456,232 L 422,266 L 374,286 L 336,304 L 292,316"
          fill="none" stroke="#0369a1" stroke-width="2.8" stroke-dasharray="5 3" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
        <text x="330" y="324" text-anchor="end" font-family="Inter, sans-serif" font-style="italic" font-size="8.8" font-weight="700" fill="#075985" stroke="rgba(255,255,255,0.92)" stroke-width="2.5" paint-order="stroke">Cloaca Maxima</text>

        <!-- Circus Maximus valley arena -->
        <g transform="rotate(14 422 406)">
          <rect x="352" y="390" width="142" height="32" rx="16" fill="#e9d8b5" stroke="#9a3412" stroke-width="1.6" vector-effect="non-scaling-stroke"/>
          <line x1="376" y1="406" x2="470" y2="406" stroke="#b45309" stroke-width="1.2" stroke-dasharray="4 3"/>
          <text x="423" y="410" text-anchor="middle" font-family="Inter, sans-serif" font-size="7.4" font-weight="800" letter-spacing="0.9" fill="#7c2d12">CIRCUS MAXIMUS</text>
        </g>
      </g>

      <!-- Directional edge waypoints linking to the Latium & Etruria regional map -->
      <g font-family="Inter, sans-serif" font-size="9.5" font-weight="700" fill="#64748b" fill-opacity="0.9" style="pointer-events:none;">
        <text x="82" y="28">↖ Clusium &amp; Tarquinii</text>
        <text x="784" y="68" text-anchor="end">↗ Mons Sacer (5 km)</text>
        <text x="16" y="528">↙ Ostia (25 km)</text>
        <text x="784" y="528" text-anchor="end">↘ Alba Longa &amp; Algidus</text>
      </g>

      <!-- Layer for tour pulse ring + interactive urban pins -->
      <g id="ocr-city-pulse-layer"></g>
      <g id="ocr-city-markers">${pinsHtml}</g>
    </svg>
  `;
}

function getEffectiveSiteDetails(site, eraId) {
  if (eraId && eraId !== 'all' && site.eraDetails && site.eraDetails[eraId]) {
    const ed = site.eraDetails[eraId];
    return {
      date: ed.date || site.date,
      summary: ed.summary || site.summary,
      sources: ed.sources || site.sources || [],
    };
  }
  return {
    date: site.date,
    summary: site.summary,
    sources: site.sources || [],
  };
}

function siteVisibleInEra(site, eraId) {
  if (eraId === 'all') return true;
  if (site.era === eraId) return true;
  return Array.isArray(site.alsoInEras) && site.alsoInEras.includes(eraId);
}

function createPinShape(type, x, y, r, col) {
  if (type === 'battle') {
    const d = r * 1.18;
    const poly = document.createElementNS(SVG_NS, 'polygon');
    poly.setAttribute(
      'points',
      `${x.toFixed(1)},${(y - d).toFixed(1)} ${(x + d).toFixed(1)},${y.toFixed(1)} ${x.toFixed(1)},${(y + d).toFixed(1)} ${(x - d).toFixed(1)},${y.toFixed(1)}`,
    );
    poly.setAttribute('fill', col);
    poly.setAttribute('stroke', '#ffffff');
    poly.setAttribute('stroke-width', '1.8');
    poly.setAttribute('vector-effect', 'non-scaling-stroke');
    poly.setAttribute('class', 'ocr-atlas-site-dot ocr-atlas-pin-battle');
    return poly;
  }
  if (type === 'siege') {
    const s = r * 1.72;
    const rect = document.createElementNS(SVG_NS, 'rect');
    rect.setAttribute('x', (x - s / 2).toFixed(1));
    rect.setAttribute('y', (y - s / 2).toFixed(1));
    rect.setAttribute('width', s.toFixed(1));
    rect.setAttribute('height', s.toFixed(1));
    rect.setAttribute('rx', (r * 0.25).toFixed(1));
    rect.setAttribute('fill', col);
    rect.setAttribute('stroke', '#ffffff');
    rect.setAttribute('stroke-width', '1.8');
    rect.setAttribute('vector-effect', 'non-scaling-stroke');
    rect.setAttribute('class', 'ocr-atlas-site-dot ocr-atlas-pin-siege');
    return rect;
  }
  const c = document.createElementNS(SVG_NS, 'circle');
  c.setAttribute('cx', x.toFixed(1));
  c.setAttribute('cy', y.toFixed(1));
  c.setAttribute('r', r.toFixed(2));
  c.setAttribute('fill', col);
  c.setAttribute('stroke', '#ffffff');
  c.setAttribute('stroke-width', '1.8');
  c.setAttribute('vector-effect', 'non-scaling-stroke');
  c.setAttribute('class', 'ocr-atlas-site-dot ocr-atlas-pin-city');
  return c;
}

function boxesOverlap(a, b, pad = 1.2) {
  return !(
    a.x + a.w + pad <= b.x ||
    b.x + b.w + pad <= a.x ||
    a.y + a.h + pad <= b.y ||
    b.y + b.h + pad <= a.y
  );
}

function formatNiceDistance(rawKm) {
  const steps = [10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000];
  let best = steps[0];
  for (const s of steps) {
    if (s <= rawKm * 1.15) best = s;
  }
  return best;
}

function injectAtlasStyles() {
  if (document.getElementById('ocr-ancient-atlas-styles')) return;
  const atlasStyle = document.createElement('style');
  atlasStyle.id = 'ocr-ancient-atlas-styles';
  atlasStyle.textContent = `
    @property --ocr-fade-start {
      syntax: "<length>";
      inherits: false;
      initial-value: 0px;
    }
    @property --ocr-fade-end {
      syntax: "<length>";
      inherits: false;
      initial-value: 0px;
    }
    dialog.ocr-atlas-dialog {
      border: none;
      padding: 0;
      background: transparent;
      max-width: none;
      max-height: none;
      overflow: visible;
    }
    dialog.ocr-atlas-dialog[open] {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100vw;
      height: 100dvh;
      margin: 0;
      padding: 16px;
      box-sizing: border-box;
    }
    dialog.ocr-atlas-dialog:modal {
      overscroll-behavior: contain;
    }
    dialog.ocr-atlas-dialog::backdrop {
      background: rgba(15, 23, 42, 0.78);
      backdrop-filter: blur(4px);
      overflow: hidden;
      overscroll-behavior: contain;
    }
    .ocr-atlas-shell {
      position: relative;
      background: #ffffff;
      border-radius: 16px;
      width: 100%;
      max-width: 1200px;
      height: min(92dvh, 880px);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 25px 60px rgba(0, 0, 0, 0.48);
      border: 1.5px solid #cbd5e1;
      font-family: 'Inter', sans-serif;
    }
    .ocr-atlas-header {
      background: linear-gradient(135deg, #431407 0%, #7c2d12 55%, #9a3412 100%);
      color: #ffffff;
      padding: 12px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: nowrap;
      flex-shrink: 0;
    }
    .ocr-atlas-eyebrow {
      font-size: 0.67rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #fed7aa;
    }
    .ocr-atlas-title {
      margin: 2px 0 0 0;
      font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);
      font-size: 1.18rem;
      line-height: 1.2;
      color: #ffffff;
      font-weight: 800;
    }
    .ocr-atlas-subtitle {
      margin: 2px 0 0 0;
      font-size: 0.74rem;
      color: #ffedd5;
      opacity: 0.92;
      line-height: 1.25;
    }
    .ocr-atlas-close-btn {
      flex: none;
      background: rgba(255, 255, 255, 0.16);
      border: 1px solid rgba(255, 255, 255, 0.38);
      color: #ffffff;
      padding: 7px 13px;
      border-radius: 8px;
      font-weight: 800;
      font-size: 0.82rem;
      cursor: pointer;
      white-space: nowrap;
    }
    .ocr-atlas-close-btn:hover { background: rgba(255, 255, 255, 0.25); }
    .ocr-atlas-close-btn:focus-visible { outline: 2px solid #ffffff; outline-offset: 2px; }
    .ocr-atlas-tour-launch-btn {
      flex: none;
      background: linear-gradient(135deg, #b45309 0%, #92400e 100%);
      border: 1.5px solid #fbbf24;
      color: #fffbeb;
      padding: 6px 13px;
      border-radius: 8px;
      font-weight: 800;
      font-size: 0.8rem;
      cursor: pointer;
      white-space: nowrap;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.25);
      transition: filter 0.14s ease, transform 0.14s ease;
    }
    .ocr-atlas-tour-launch-btn:hover { filter: brightness(1.08); }
    .ocr-atlas-tour-launch-btn:focus-visible { outline: 2px solid #fde68a; outline-offset: 2px; }
    .ocr-atlas-tour-launch-btn[hidden] { display: none; }
    .ocr-atlas-shell.is-tour-active .ocr-atlas-tour-launch-btn { display: none; }
    .ocr-atlas-shell.is-tour-active .ocr-atlas-toolbar { display: none; }
    .ocr-atlas-shell.is-tour-active .ocr-atlas-site-pane {
      background: #0f172a;
      border-left: 1.5px solid #334155;
      color: #f1f5f9;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .ocr-atlas-shell.is-export-mode {
      max-width: 100vw;
      width: 100vw;
      height: 100vh;
      border-radius: 0;
      border: none;
      box-shadow: none;
    }
    dialog.ocr-atlas-dialog.is-export-mode {
      padding: 0;
      margin: 0;
      max-width: 100vw;
      max-height: 100vh;
      width: 100vw;
      height: 100vh;
    }
    .ocr-atlas-shell.is-export-mode #ocr-atlas-close,
    .ocr-atlas-shell.is-export-mode .ocr-atlas-zoom-controls,
    .ocr-atlas-shell.is-export-mode .ocr-tour-controls {
      display: none !important;
    }
    .ocr-atlas-shell.is-export-mode .ocr-tour-caption-strip {
      padding: 12px 24px;
      font-size: 1.08rem;
      min-height: 52px;
      justify-content: center;
    }
    .ocr-atlas-shell.is-export-mode .ocr-tour-speaker-badge {
      font-size: 0.78rem;
      padding: 3px 10px;
    }
    .ocr-atlas-shell.is-export-mode .ocr-tour-plate-img-wrap { max-height: 290px; }
    .ocr-atlas-shell.is-export-mode .ocr-tour-plate-img-wrap img { max-height: 270px; }
    .ocr-atlas-shell.is-export-mode .ocr-tour-plate-title { font-size: 1.18rem; }
    .ocr-atlas-shell.is-export-mode .ocr-tour-plate-quote { font-size: 1.04rem; }
    .ocr-atlas-shell.is-export-mode .ocr-tour-plate-note { font-size: 0.9rem; }
    .ocr-atlas-shell.is-export-mode .ocr-atlas-body-grid {
      grid-template-columns: minmax(0, 1.75fr) minmax(420px, 490px);
    }
    @keyframes ocr-plate-enter {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .ocr-tour-plate {
      background: linear-gradient(180deg, #162033 0%, #0b1220 100%);
      border: 1px solid rgba(251, 191, 36, 0.34);
      border-top: 3px solid #d97706;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 10px 26px rgba(0, 0, 0, 0.35);
      flex-shrink: 0;
      animation: ocr-plate-enter 0.28s ease-out both;
    }
    @media (prefers-reduced-motion: reduce) {
      .ocr-tour-plate { animation: none; }
    }
    .ocr-tour-discuss-box {
      margin-top: 10px;
      padding: 10px 11px;
      background: rgba(180, 83, 9, 0.16);
      border: 1px solid rgba(251, 191, 36, 0.5);
      border-left: 3px solid #fbbf24;
      border-radius: 8px;
      animation: ocr-plate-enter 0.24s ease-out both;
    }
    .ocr-tour-discuss-eyebrow {
      font-size: 0.62rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #fde68a;
      margin-bottom: 4px;
    }
    .ocr-tour-discuss-prompt {
      font-size: 0.78rem;
      line-height: 1.44;
      color: #fef3c7;
      margin-bottom: 8px;
    }
    .ocr-tour-discuss-continue {
      background: #d97706;
      border: 1px solid #fbbf24;
      color: #ffffff;
      border-radius: 6px;
      padding: 5px 11px;
      font-size: 0.72rem;
      font-weight: 800;
      cursor: pointer;
    }
    .ocr-tour-discuss-continue:hover { filter: brightness(1.08); }
    .ocr-tour-plate.is-witness {
      border-top-color: #fbbf24;
    }
    .ocr-tour-plate-img-wrap {
      background: #020617;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 8px;
      max-height: 195px;
      overflow: hidden;
      border-bottom: 1px solid rgba(148, 163, 184, 0.18);
    }
    .ocr-tour-plate-img-wrap img {
      max-width: 100%;
      max-height: 179px;
      object-fit: contain;
      display: block;
      border-radius: 4px;
    }
    .ocr-tour-plate-body {
      padding: 12px 14px;
    }
    .ocr-tour-plate-eyebrow {
      font-size: 0.62rem;
      font-weight: 800;
      letter-spacing: 0.09em;
      text-transform: uppercase;
      color: #fbbf24;
      margin-bottom: 3px;
    }
    .ocr-tour-plate-title {
      font-family: Georgia, 'Times New Roman', serif;
      font-size: 0.96rem;
      font-weight: 700;
      color: #f8fafc;
      line-height: 1.25;
      margin: 0 0 2px 0;
    }
    .ocr-tour-plate-locus {
      font-size: 0.69rem;
      color: #94a3b8;
      margin-bottom: 7px;
      font-weight: 600;
    }
    .ocr-tour-plate-quote {
      margin: 0 0 6px 0;
      padding: 7px 0 7px 11px;
      border-left: 2.5px solid #fbbf24;
      font-family: Georgia, 'Times New Roman', serif;
      font-style: italic;
      font-size: 0.88rem;
      line-height: 1.5;
      color: #fef3c7;
    }
    .ocr-tour-qphrase {
      transition: opacity 0.24s ease, color 0.24s ease, text-shadow 0.24s ease;
    }
    .ocr-tour-plate-quote.is-karaoke .ocr-tour-qphrase {
      opacity: 0.44;
    }
    .ocr-tour-plate-quote.is-karaoke .ocr-tour-qphrase.is-spoken {
      opacity: 0.84;
    }
    .ocr-tour-plate-quote.is-karaoke .ocr-tour-qphrase.is-current {
      opacity: 1;
      color: #fffbeb;
      text-shadow: 0 0 12px rgba(251, 191, 36, 0.28);
    }
    .ocr-tour-plate-speaker {
      font-size: 0.68rem;
      font-weight: 700;
      color: #cbd5e1;
      margin-bottom: 4px;
    }
    .ocr-tour-plate-note {
      font-size: 0.77rem;
      line-height: 1.45;
      color: #cbd5e1;
    }
    .ocr-tour-plate-credit {
      margin-top: 6px;
      padding-top: 6px;
      border-top: 1px solid rgba(148, 163, 184, 0.16);
      font-size: 0.64rem;
      color: #94a3b8;
    }
    .ocr-tour-beat-list {
      display: flex;
      flex-direction: column;
      gap: 5px;
      min-height: 0;
    }
    .ocr-tour-beat-btn {
      width: 100%;
      text-align: left;
      background: rgba(30, 41, 59, 0.72);
      border: 1px solid rgba(148, 163, 184, 0.2);
      border-radius: 8px;
      padding: 7px 10px;
      color: #cbd5e1;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 0.74rem;
      transition: background 0.12s ease, border-color 0.12s ease;
    }
    .ocr-tour-beat-btn:hover { background: rgba(51, 65, 85, 0.82); color: #f8fafc; }
    .ocr-tour-beat-btn.is-active {
      background: rgba(180, 83, 9, 0.26);
      border-color: #fbbf24;
      color: #fef3c7;
      font-weight: 700;
    }
    .ocr-tour-dock {
      flex-shrink: 0;
      background: #0b1220;
      color: #f1f5f9;
      border-top: 1px solid rgba(251, 191, 36, 0.35);
      display: flex;
      flex-direction: column;
    }
    .ocr-tour-dock[hidden] { display: none; }
    .ocr-tour-caption-strip {
      padding: 7px 16px;
      background: #070c16;
      border-bottom: 1px solid rgba(148, 163, 184, 0.18);
      display: flex;
      align-items: baseline;
      gap: 10px;
      font-size: 0.8rem;
      line-height: 1.4;
      color: #f1f5f9;
      min-height: 36px;
    }
    .ocr-tour-caption-strip[hidden] { display: none; }
    .ocr-tour-speaker-badge {
      flex: none;
      font-size: 0.64rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      padding: 2px 7px;
      border-radius: 999px;
      background: rgba(251, 191, 36, 0.16);
      color: #fbbf24;
      border: 1px solid rgba(251, 191, 36, 0.45);
      white-space: nowrap;
    }
    .ocr-tour-speaker-badge.is-literary {
      background: rgba(253, 230, 138, 0.15);
      color: #fde68a;
      border-color: rgba(253, 230, 138, 0.45);
    }
    .ocr-tour-speaker-badge.is-epigraphic {
      background: rgba(125, 211, 252, 0.16);
      color: #7dd3fc;
      border-color: rgba(125, 211, 252, 0.45);
    }
    .ocr-tour-progress-track {
      height: 5px;
      background: rgba(148, 163, 184, 0.22);
      width: 100%;
      overflow: hidden;
      cursor: pointer;
      transition: height 0.12s ease, background 0.12s ease;
    }
    .ocr-tour-progress-track:hover {
      height: 7px;
      background: rgba(148, 163, 184, 0.34);
    }
    .ocr-tour-progress-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #d97706, #fbbf24);
      transition: width 0.18s linear;
    }
    .ocr-tour-controls {
      padding: 8px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .ocr-tour-group {
      display: flex;
      align-items: center;
      gap: 5px;
      flex-wrap: nowrap;
    }
    .ocr-tour-ch-btn,
    .ocr-tour-ctrl-btn {
      background: #1e293b;
      border: 1px solid #334155;
      color: #e2e8f0;
      border-radius: 6px;
      padding: 5px 9px;
      font-size: 0.72rem;
      font-weight: 800;
      cursor: pointer;
      white-space: nowrap;
    }
    .ocr-tour-ch-btn:hover,
    .ocr-tour-ctrl-btn:hover { background: #334155; }
    .ocr-tour-ch-btn.is-active {
      background: var(--ch-col, #d97706);
      border-color: var(--ch-col, #d97706);
      color: #ffffff;
    }
    .ocr-tour-ctrl-btn.is-primary {
      background: #d97706;
      border-color: #fbbf24;
      color: #ffffff;
      padding: 5px 13px;
    }
    .ocr-tour-ctrl-btn.is-active {
      background: rgba(251, 191, 36, 0.22);
      border-color: #fbbf24;
      color: #fde68a;
    }
    .ocr-tour-meta {
      font-size: 0.71rem;
      color: #94a3b8;
      font-weight: 600;
      white-space: nowrap;
    }
    .ocr-atlas-toolbar {
      background: #f8fafc;
      border-bottom: 1.5px solid #e2e8f0;
      padding: 8px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-shrink: 0;
      min-width: 0;
    }
    .ocr-atlas-era-bar {
      display: flex;
      flex-wrap: nowrap;
      overflow-x: auto;
      gap: 6px;
      scroll-snap-type: inline proximity;
      scrollbar-width: none;
      padding: 2px 1px;
      min-width: 0;
      flex: 1 1 auto;
      --ocr-fade-size: 2rem;
      scroll-padding-inline: var(--ocr-fade-size);
      mask:
        linear-gradient(black, black) no-clip subtract,
        linear-gradient(to right, black, transparent) 0 0 / var(--ocr-fade-start) 100% no-repeat no-clip,
        linear-gradient(to right, transparent, black) 100% 0 / var(--ocr-fade-end) 100% no-repeat no-clip;
      animation: ocr-reveal-fade-start linear both, ocr-hide-fade-end linear both;
      animation-timeline: scroll(self inline);
      animation-range: 0 var(--ocr-fade-size), calc(100% - var(--ocr-fade-size)) 100%;
    }
    .ocr-atlas-era-bar::-webkit-scrollbar { display: none; }
    .ocr-atlas-era-bar.more-start { --ocr-fade-start: var(--ocr-fade-size); }
    .ocr-atlas-era-bar.more-end { --ocr-fade-end: var(--ocr-fade-size); }
    @keyframes ocr-reveal-fade-start { to { --ocr-fade-start: var(--ocr-fade-size); } }
    @keyframes ocr-hide-fade-end { from { --ocr-fade-end: var(--ocr-fade-size); } }
    .ocr-atlas-era-btn {
      flex: none;
      white-space: nowrap;
      scroll-snap-align: start;
      padding: 5px 10px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 800;
      cursor: pointer;
      border: 1.5px solid #cbd5e1;
      border-bottom-width: 2.5px;
      background: #ffffff;
      color: #334155;
      transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease;
    }
    .ocr-atlas-era-btn:hover { background: #f1f5f9; }
    .ocr-atlas-era-btn[aria-pressed="true"] {
      color: #ffffff;
      background: var(--era-col, #9a3412);
      border-color: var(--era-col, #9a3412);
      border-bottom-color: #0f172a;
    }
    .ocr-atlas-hint {
      flex: none;
      font-size: 0.72rem;
      font-weight: 600;
      color: #64748b;
      white-space: nowrap;
    }
    .ocr-atlas-body-grid {
      position: relative;
      display: grid;
      grid-template-columns: minmax(0, 1.65fr) minmax(290px, 370px);
      flex: 1;
      min-height: 0;
      overflow: hidden;
    }
    .ocr-atlas-canvas {
      width: 100%;
      height: 100%;
      background: #d2e6f3;
      position: relative;
      overflow: hidden;
      cursor: grab;
      user-select: none;
      touch-action: none;
    }
    .ocr-atlas-canvas.is-dragging { cursor: grabbing; }
    .ocr-atlas-site-pane {
      background: #f8fafc;
      border-left: 1.5px solid #e2e8f0;
      overflow-y: auto;
      padding: 10px 12px 18px;
      overscroll-behavior: contain;
    }
    .ocr-atlas-site-dot { cursor: pointer; }
    .ocr-atlas-site-dot:hover { filter: brightness(1.12); }
    .ocr-atlas-pin-pulse {
      fill: none;
      stroke-width: 2;
      animation: ocr-pin-pulse 1.8s ease-out infinite;
    }
    @keyframes ocr-pin-pulse {
      0% { stroke-opacity: 0.9; }
      100% { stroke-opacity: 0.12; }
    }
    .ocr-atlas-zoom-controls {
      position: absolute;
      top: 10px;
      left: 10px;
      z-index: 5;
      display: flex;
      flex-direction: column;
      gap: 4px;
      background: rgba(255, 255, 255, 0.94);
      border: 1.5px solid #cbd5e1;
      border-radius: 10px;
      padding: 4px;
      box-shadow: 0 4px 14px rgba(15, 23, 42, 0.12);
    }
    .ocr-atlas-zoom-controls button {
      width: 28px;
      height: 28px;
      border: 1px solid #cbd5e1;
      background: #ffffff;
      color: #1e293b;
      border-radius: 6px;
      font-weight: 800;
      font-size: 0.92rem;
      cursor: pointer;
      line-height: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .ocr-atlas-zoom-controls button:hover { background: #f1f5f9; }
    .ocr-atlas-compass-scale {
      position: absolute;
      top: 10px;
      right: 10px;
      z-index: 5;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 5px;
      pointer-events: none;
    }
    .ocr-atlas-compass {
      width: 30px;
      height: 30px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.9);
      border: 1px solid #cbd5e1;
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.1);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .ocr-atlas-scale-box {
      background: rgba(255, 255, 255, 0.88);
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 3px 7px;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
      font-size: 0.63rem;
      font-weight: 700;
      color: #334155;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
    }
    .ocr-atlas-scale-line {
      height: 4px;
      border: 1.5px solid #334155;
      border-top: none;
      box-sizing: border-box;
    }
    .ocr-atlas-legend-strip {
      position: absolute;
      left: 10px;
      bottom: 6px;
      z-index: 4;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      background: rgba(255, 255, 255, 0.88);
      border: 1px solid rgba(203, 213, 225, 0.9);
      padding: 2px 8px;
      border-radius: 5px;
      font-size: 0.63rem;
      font-weight: 700;
      color: #334155;
      pointer-events: none;
    }
    .ocr-atlas-legend-item {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .ocr-atlas-attrib {
      position: absolute;
      right: 8px;
      bottom: 6px;
      z-index: 4;
      font-size: 0.63rem;
      color: #334155;
      background: rgba(255, 255, 255, 0.86);
      padding: 2px 7px;
      border-radius: 5px;
      white-space: nowrap;
      pointer-events: none;
    }
    .ocr-attrib-short { display: none; }
    .ocr-atlas-popup-slot {
      position: absolute;
      left: 12px;
      bottom: 34px;
      z-index: 15;
      max-width: min(330px, calc(100% - 400px));
      pointer-events: none;
    }
    .ocr-atlas-popup {
      pointer-events: auto;
      background: rgba(255, 255, 255, 0.97);
      border: 1.5px solid #cbd5e1;
      border-radius: 12px;
      padding: 11px 13px;
      box-shadow: 0 10px 28px rgba(15, 23, 42, 0.22);
      font-family: 'Inter', sans-serif;
    }
    .ocr-atlas-src-pill {
      display: inline-block;
      font-size: 0.64rem;
      font-weight: 700;
      color: #7c2d12;
      background: #ffedd5;
      border: 1px solid #fed7aa;
      border-radius: 4px;
      padding: 1px 5px;
    }
    .ocr-atlas-lesson-pill {
      display: inline-block;
      font-size: 0.62rem;
      font-weight: 800;
      color: #075985;
      background: #e0f2fe;
      border: 1px solid #7dd3fc;
      border-radius: 4px;
      padding: 1px 5px;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }
    .ocr-atlas-site-card {
      width: 100%;
      text-align: left;
      background: #ffffff;
      border: 1.5px solid #e2e8f0;
      border-radius: 10px;
      padding: 9px 11px;
      margin-bottom: 8px;
      cursor: pointer;
      display: block;
      transition: background 0.12s ease, border-color 0.12s ease;
    }
    .ocr-atlas-site-card:hover { background: #f8fafc; border-color: #cbd5e1; }
    .ocr-atlas-site-card.is-active { background: #fff7ed; border-color: #fdba74; }
    .ocr-atlas-city-svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      background: #f1e8d4;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.36s ease;
      z-index: 2;
      display: block;
    }
    .ocr-atlas-canvas.is-city-scale .ocr-atlas-city-svg {
      opacity: 1;
      pointer-events: auto;
    }
    .ocr-atlas-scale-switcher {
      position: absolute;
      top: 10px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 12;
      display: inline-flex;
      gap: 2px;
      padding: 3px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.86);
      backdrop-filter: blur(6px);
      border: 1px solid rgba(255, 255, 255, 0.22);
      box-shadow: 0 6px 18px rgba(15, 23, 42, 0.26);
    }
    .ocr-atlas-scale-btn {
      border: none;
      background: transparent;
      color: #e2e8f0;
      font-family: 'Inter', sans-serif;
      font-size: 0.7rem;
      font-weight: 800;
      letter-spacing: 0.02em;
      padding: 4px 10px;
      border-radius: 999px;
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.16s ease, color 0.16s ease;
    }
    .ocr-atlas-scale-btn:hover { color: #ffffff; background: rgba(255, 255, 255, 0.12); }
    .ocr-atlas-scale-btn[aria-pressed="true"] {
      background: #ea580c;
      color: #ffffff;
    }
    @media (prefers-reduced-motion: reduce) {
      .ocr-atlas-city-svg,
      #ocr-city-kt2-overlays { transition: none !important; }
    }
    @media (max-width: 1180px) {
      .ocr-atlas-hint { display: none; }
    }
    @media (max-width: 820px) {
      dialog.ocr-atlas-dialog[open] { padding: 0; }
      .ocr-atlas-shell {
        max-width: 100%;
        height: 100dvh;
        border-radius: 0;
        border: none;
      }
      .ocr-atlas-header {
        padding: 9px 12px;
      }
      .ocr-atlas-title { font-size: 0.96rem; }
      .ocr-atlas-subtitle { display: none; }
      .ocr-atlas-toolbar { padding: 6px 10px; }
      .ocr-atlas-body-grid {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: minmax(250px, 44%) minmax(0, 1fr);
      }
      .ocr-atlas-site-pane {
        border-left: none;
        border-top: 1.5px solid #e2e8f0;
        padding: 8px 10px 18px;
      }
      .ocr-atlas-zoom-controls button { width: 26px; height: 26px; font-size: 0.85rem; }
      .ocr-atlas-legend-strip { display: none; }
      .ocr-atlas-attrib {
        right: 6px;
        bottom: 5px;
        font-size: 0.6rem;
        padding: 1px 6px;
      }
      .ocr-atlas-popup-slot {
        left: 8px;
        right: 8px;
        bottom: 8px;
        max-width: none;
      }
      .ocr-atlas-popup {
        padding: 10px 12px;
        box-shadow: 0 -4px 20px rgba(15, 23, 42, 0.22);
      }
      .ocr-atlas-site-pane.has-popup {
        padding-bottom: 168px;
      }
      .ocr-atlas-shell.is-tour-active .ocr-atlas-body-grid {
        grid-template-rows: minmax(215px, 40%) minmax(0, 1fr);
      }
      .ocr-atlas-shell.is-tour-active .ocr-atlas-site-pane {
        border-left: none;
        border-top: 1.5px solid #334155;
        padding: 8px 10px 12px;
      }
      .ocr-tour-plate-img-wrap { max-height: 120px; }
      .ocr-tour-plate-img-wrap img { max-height: 104px; }
      .ocr-tour-plate-body { padding: 9px 11px; }
      .ocr-tour-caption-strip { padding: 6px 10px; font-size: 0.71rem; flex-wrap: wrap; gap: 4px; max-height: 68px; overflow-y: auto; }
      .ocr-tour-controls { padding: 6px 8px; gap: 4px; }
      .ocr-tour-ch-btn,
      .ocr-tour-ctrl-btn { padding: 4px 6px; font-size: 0.67rem; }
      .ocr-tour-ctrl-btn.is-primary { padding: 4px 9px; }
      .ocr-tour-group { gap: 3px; }
      .ocr-tour-meta { display: none; }
    }
    @media (max-width: 560px) {
      .ocr-atlas-eyebrow { display: none; }
      .ocr-attrib-full { display: none; }
      .ocr-attrib-short { display: inline; }
      .ocr-atlas-scale-switcher { top: 8px; padding: 2px; }
      .ocr-atlas-scale-btn { font-size: 0.63rem; padding: 3px 7px; }
    }
  `;
  document.head.appendChild(atlasStyle);
}

export async function openOcrAncientAtlasModal(unitId, initialEra = 'all', focusLessonId = '') {
  if (typeof document === 'undefined') return;
  const cfg = OCR_ATLAS_CONFIGS[unitId] || OCR_ATLAS_CONFIGS.ocr_persian_empire;
  const startEra = cfg.eras.some((e) => e.id === initialEra) ? initialEra : 'all';

  const existing = document.getElementById('ocr-ancient-atlas-modal');
  if (existing) {
    try {
      existing.close?.();
    } catch (_) {}
    existing.remove();
  }
  if (activeAtlasCleanup) {
    try {
      activeAtlasCleanup();
    } catch (_) {}
    activeAtlasCleanup = null;
  }

  injectAtlasStyles();

  const modal = document.createElement('dialog');
  modal.id = 'ocr-ancient-atlas-modal';
  modal.className = 'ocr-atlas-dialog';
  modal.setAttribute('closedby', 'any');
  modal.setAttribute('aria-labelledby', 'ocr-atlas-title');

  modal.innerHTML = `
    <div class="ocr-atlas-shell">
      <div class="ocr-atlas-header">
        <div style="min-width:0;">
          <div class="ocr-atlas-eyebrow">Interactive Classical World Atlas • Offline Natural Earth (No Modern Borders)</div>
          <h1 id="ocr-atlas-title" class="ocr-atlas-title">${escHtml(cfg.title)}</h1>
          <div class="ocr-atlas-subtitle">${escHtml(cfg.subtitle || '')}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex:none;">
          <button type="button" id="ocr-atlas-tour-launch" class="ocr-atlas-tour-launch-btn" hidden aria-label="Play Guided Campaign Tour">▶ Guided Tour</button>
          <button type="button" id="ocr-atlas-close" class="ocr-atlas-close-btn" aria-label="Close atlas">✕ Close</button>
        </div>
      </div>

      <div class="ocr-atlas-toolbar">
        <div class="ocr-atlas-era-bar" id="ocr-atlas-era-bar" role="group" aria-label="Filter by Key Topic">
          ${cfg.eras
            .map(
              (e) => `
            <button type="button" class="ocr-atlas-era-btn" data-era="${escHtml(e.id)}" aria-pressed="${e.id === startEra ? 'true' : 'false'}" style="--era-col:${escHtml(e.color)};">
              ${escHtml(e.label)}
            </button>
          `,
            )
            .join('')}
        </div>
        <span class="ocr-atlas-hint">Drag/pinch to pan • Click pin</span>
      </div>

      <div class="ocr-atlas-body-grid">
        <div id="ocr-atlas-map-canvas" class="ocr-atlas-canvas">
          <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:700;color:#334155;">Loading Classical Terrain Atlas…</div>
        </div>
        <div id="ocr-atlas-site-list" class="ocr-atlas-site-pane"></div>
        <div id="ocr-atlas-popup-slot" class="ocr-atlas-popup-slot"></div>
      </div>

      <div id="ocr-tour-dock" class="ocr-tour-dock" hidden>
        <div id="ocr-tour-caption-strip" class="ocr-tour-caption-strip"></div>
        <div class="ocr-tour-progress-track"><div id="ocr-tour-progress-fill" class="ocr-tour-progress-fill"></div></div>
        <div class="ocr-tour-controls">
          <div class="ocr-tour-group" id="ocr-tour-chapter-bar"></div>
          <div class="ocr-tour-group">
            <button type="button" id="ocr-tour-prev" class="ocr-tour-ctrl-btn" title="Previous beat" aria-label="Previous beat">⏮</button>
            <button type="button" id="ocr-tour-play" class="ocr-tour-ctrl-btn is-primary" title="Play or pause narration" aria-label="Play or pause">▶ Play</button>
            <button type="button" id="ocr-tour-next" class="ocr-tour-ctrl-btn" title="Next beat" aria-label="Next beat">⏭</button>
            <button type="button" id="ocr-tour-cc" class="ocr-tour-ctrl-btn is-active" title="Toggle captions" aria-pressed="true">CC</button>
            <button type="button" id="ocr-tour-full" class="ocr-tour-ctrl-btn is-active" title="Auto-advance across all chapters" aria-pressed="true">Full</button>
            <button type="button" id="ocr-tour-pause-witness" class="ocr-tour-ctrl-btn" title="Auto-pause after each Ancient Witness for Class Discussion" aria-pressed="false">Witness ⏸</button>
          </div>
          <div class="ocr-tour-group">
            <span id="ocr-tour-meta" class="ocr-tour-meta">Beat 1 / 1</span>
            <button type="button" id="ocr-tour-exit" class="ocr-tour-ctrl-btn" aria-label="Exit guided tour">✕ Exit</button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  if (typeof modal.showModal === 'function') modal.showModal();
  else modal.setAttribute('open', '');

  let eraObserver = null;
  let windowCleanup = null;

  modal.addEventListener('close', () => {
    if (eraObserver) {
      eraObserver.disconnect();
      eraObserver = null;
    }
    if (windowCleanup) {
      windowCleanup();
      windowCleanup = null;
    }
    if (activeAtlasCleanup) {
      activeAtlasCleanup = null;
    }
    modal.remove();
  });

  // Safari fallback for closedby="any" light dismiss
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const shellEl = modal.querySelector('.ocr-atlas-shell');
    const isOutside = (e) => {
      if (!shellEl) return false;
      const r = shellEl.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    modal.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e);
    });
    modal.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e)) modal.close();
      pressedOutside = false;
    });
  }

  modal.querySelector('#ocr-atlas-close')?.addEventListener('click', () => {
    if (typeof modal.close === 'function') modal.close();
    else modal.remove();
  });

  // IntersectionObserver fallback for horizontal era-bar edge fades
  const eraBarEl = modal.querySelector('#ocr-atlas-era-bar');
  if (eraBarEl && !CSS.supports('animation-timeline', 'scroll()')) {
    const firstBtn = eraBarEl.firstElementChild;
    const lastBtn = eraBarEl.lastElementChild;
    if (firstBtn && lastBtn && typeof IntersectionObserver !== 'undefined') {
      eraObserver = new IntersectionObserver(
        (entries) => {
          for (const { target, intersectionRatio } of entries) {
            eraBarEl.classList.toggle(target === firstBtn ? 'more-start' : 'more-end', intersectionRatio < 1);
          }
        },
        { root: eraBarEl, threshold: 1, rootMargin: '1px' },
      );
      eraObserver.observe(firstBtn);
      eraObserver.observe(lastBtn);
    }
  }

  try {
    const landData = await loadOfflineLandData();
    if (!modal.isConnected) return;
    const mapEl = modal.querySelector('#ocr-atlas-map-canvas');
    const listEl = modal.querySelector('#ocr-atlas-site-list');
    const popupSlot = modal.querySelector('#ocr-atlas-popup-slot');
    if (!mapEl) return;

    const eraColorMap = Object.fromEntries(cfg.eras.map((e) => [e.id, e.color]));
    const bbox = landData.bbox || { minLng: -14, maxLng: 96, minLat: 10, maxLat: 56 };
    const DEG2RAD = Math.PI / 180;
    const xMin = bbox.minLng * DEG2RAD;
    const xSpan = (bbox.maxLng - bbox.minLng) * DEG2RAD;
    const yMinMerc = mercY(bbox.minLat);
    const yMaxMerc = mercY(bbox.maxLat);
    const ySpanMerc = yMaxMerc - yMinMerc;
    const scale = Math.min(MAP_VB_W / xSpan, MAP_VB_H / ySpanMerc);
    const offsetX = (MAP_VB_W - xSpan * scale) / 2;
    const offsetY = (MAP_VB_H - ySpanMerc * scale) / 2;
    const mapContentLeft = offsetX;
    const mapContentRight = MAP_VB_W - offsetX;
    const mapContentTop = offsetY;
    const mapContentBottom = MAP_VB_H - offsetY;

    const project = (lat, lng) => [
      offsetX + (lng * DEG2RAD - xMin) * scale,
      offsetY + (yMaxMerc - mercY(lat)) * scale,
    ];

    const landPathD = (landData.land || [])
      .map((ring) => buildRingPath(ring, project))
      .filter(Boolean)
      .join(' ');
    const holePathD = (landData.waterHoles || [])
      .map((ring) => buildRingPath(ring, project))
      .filter(Boolean)
      .join(' ');
    const inlandSeaPaths = (landData.inlandSeas || [])
      .map((s) => `<path d="${buildRingPath(s.pts, project)}" fill="#d2e6f3" stroke="#9c8559" stroke-width="0.9" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`)
      .join('');

    const desertPaths = (landData.deserts || [])
      .map((d) => {
        const pathD = buildRingPath(d.poly, project);
        const [lx, ly] = project(d.labelAt[1], d.labelAt[0]);
        return `
          <path d="${pathD}" fill="#e3cfa6" fill-opacity="0.48" stroke="none"/>
          <text class="ocr-phys-label" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" data-base-size="4.6" text-anchor="middle" font-family="Inter, sans-serif" font-style="italic" font-weight="600" fill="#9a7d4c" fill-opacity="0.62" letter-spacing="0.4" style="pointer-events:none;">${escHtml(d.name)}</text>
        `;
      })
      .join('');

    const mountainPaths = (landData.mountains || [])
      .map((m) => {
        const pathD = buildLinePath(m.ridge, project);
        let ticks = '';
        for (let i = 0; i < m.ridge.length - 1; i++) {
          const [x1, y1] = project(m.ridge[i][1], m.ridge[i][0]);
          const [x2, y2] = project(m.ridge[i + 1][1], m.ridge[i + 1][0]);
          const mx = (x1 + x2) / 2;
          const my = (y1 + y2) / 2;
          ticks += `<path d="M${(mx - 2.6).toFixed(1)} ${(my + 1.4).toFixed(1)}L${mx.toFixed(1)} ${(my - 2.0).toFixed(1)}L${(mx + 2.6).toFixed(1)} ${(my + 1.4).toFixed(1)}" fill="none" stroke="#9e8458" stroke-opacity="0.52" stroke-width="0.9" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
        }
        const [lx, ly] = project(m.labelAt[1], m.labelAt[0]);
        return `
          <path d="${pathD}" fill="none" stroke="#b8a178" stroke-opacity="0.42" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
          ${ticks}
          <text class="ocr-phys-label" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" data-base-size="4.4" text-anchor="middle" font-family="Inter, sans-serif" font-weight="700" fill="#7c633b" fill-opacity="0.62" letter-spacing="0.3" style="pointer-events:none;">${escHtml(m.name)}</text>
        `;
      })
      .join('');

    const riverPaths = (landData.rivers || [])
      .map((r) => {
        const sw = r.tier === 1 ? '1.5' : '1.0';
        const op = r.tier === 1 ? '0.88' : '0.72';
        const pathD = buildLinePath(r.pts, project);
        const labelHtml =
          r.name && r.labelAt
            ? (() => {
                const [lx, ly] = project(r.labelAt[1], r.labelAt[0]);
                return `<text class="ocr-river-label" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" data-base-size="4.5" text-anchor="middle" font-family="Inter, sans-serif" font-style="italic" font-weight="700" fill="#2d6890" fill-opacity="0.82" stroke="rgba(239,229,207,0.75)" stroke-width="1.5" paint-order="stroke" style="pointer-events:none;">${escHtml(r.name)}</text>`;
              })()
            : '';
        return `<path d="${pathD}" fill="none" stroke="#6aa3c8" stroke-opacity="${op}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>${labelHtml}`;
      })
      .join('');

    const seaLabelsHtml = SHARED_SEA_LABELS.map((sl) => {
      const [x, y] = project(sl.lat, sl.lng);
      const rot = sl.rotate ? ` transform="rotate(${sl.rotate} ${x.toFixed(1)} ${y.toFixed(1)})"` : '';
      const maxWAttr = sl.maxW ? ` data-max-w="${sl.maxW}"` : '';
      return `<text class="ocr-sea-label" x="${x.toFixed(1)}" y="${y.toFixed(1)}" data-base-size="${sl.size}"${maxWAttr}${rot} text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-weight="600" fill="#356689" fill-opacity="0.72" letter-spacing="${sl.ls}" style="pointer-events:none;">${escHtml(sl.text)}</text>`;
    }).join('');

    const regionLabelsHtml = (cfg.regionLabels || [])
      .map((rl) => {
        const [x, y] = project(rl.lat, rl.lng);
        return `<text class="ocr-region-label" x="${x.toFixed(1)}" y="${y.toFixed(1)}" data-base-size="${rl.size}" text-anchor="middle" font-family="Inter, sans-serif" font-weight="800" fill="#7c6745" fill-opacity="0.52" letter-spacing="1.0" style="pointer-events:none;">${escHtml(rl.text)}</text>`;
      })
      .join('');

    const graticuleLines = [];
    for (let lng = -10; lng <= 90; lng += 10) {
      const [x1, y1] = project(bbox.minLat, lng);
      const [x2, y2] = project(bbox.maxLat, lng);
      graticuleLines.push(
        `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#b8d5e8" stroke-width="0.6" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/>`,
      );
    }
    for (let lat = 10; lat <= 55; lat += 10) {
      if (lat < bbox.minLat || lat > bbox.maxLat) continue;
      const [x1, y1] = project(lat, bbox.minLng);
      const [x2, y2] = project(lat, bbox.maxLng);
      graticuleLines.push(
        `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#b8d5e8" stroke-width="0.6" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/>`,
      );
    }

    mapEl.innerHTML = `
      ${
        unitId === 'ocr_foundations_of_rome'
          ? `<div class="ocr-atlas-scale-switcher" id="ocr-atlas-scale-toggle" role="group" aria-label="Map scale">
               <button type="button" class="ocr-atlas-scale-btn" data-map-scale="regional" aria-pressed="true">🗺 Latium &amp; Etruria</button>
               <button type="button" class="ocr-atlas-scale-btn" data-map-scale="city" aria-pressed="false">🏛 City of Rome</button>
             </div>`
          : ''
      }
      <div class="ocr-atlas-zoom-controls" role="group" aria-label="Map zoom controls">
        <button type="button" id="ocr-atlas-zoom-in" title="Zoom in" aria-label="Zoom in">+</button>
        <button type="button" id="ocr-atlas-zoom-out" title="Zoom out" aria-label="Zoom out">−</button>
        <button type="button" id="ocr-atlas-zoom-reset" title="Fit active era" aria-label="Fit active era" style="font-size:0.78rem;">↺</button>
      </div>
      <div class="ocr-atlas-compass-scale" aria-hidden="true">
        <div class="ocr-atlas-compass">
          <svg width="20" height="20" viewBox="0 0 24 24">
            <polygon points="12,2 15.5,12 12,10.5 8.5,12" fill="#9a3412"/>
            <polygon points="12,22 15.5,12 12,13.5 8.5,12" fill="#64748b"/>
            <text x="12" y="12.2" text-anchor="middle" dominant-baseline="middle" font-size="0" fill="none">N</text>
          </svg>
        </div>
        <div class="ocr-atlas-scale-box">
          <span id="ocr-atlas-scale-label">500 km / 311 mi</span>
          <div id="ocr-atlas-scale-bar" class="ocr-atlas-scale-line" style="width:64px;"></div>
        </div>
      </div>
      <div class="ocr-atlas-legend-strip" aria-hidden="true">
        <span class="ocr-atlas-legend-item"><svg width="10" height="10" viewBox="0 0 10 10"><polygon points="5,1 9,5 5,9 1,5" fill="#475569"/></svg>Battle</span>
        <span class="ocr-atlas-legend-item"><svg width="10" height="10" viewBox="0 0 10 10"><rect x="1.5" y="1.5" width="7" height="7" rx="1.5" fill="#475569"/></svg>Siege</span>
        <span class="ocr-atlas-legend-item"><svg width="10" height="10" viewBox="0 0 10 10"><circle cx="5" cy="5" r="3.5" fill="#475569"/></svg>Site</span>
        <span class="ocr-atlas-legend-item"><svg width="18" height="8" viewBox="0 0 18 8"><line x1="1" y1="4" x2="17" y2="4" stroke="#0284c7" stroke-width="2" stroke-dasharray="2.5 2.5"/></svg>Fleet</span>
      </div>
      <div class="ocr-atlas-attrib">
        <span class="ocr-attrib-full">Physical coastlines: Natural Earth (PD) • Classical overlays: HistoryStep</span>
        <span class="ocr-attrib-short">Natural Earth (PD) • HistoryStep</span>
      </div>
    `;

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${MAP_VB_W} ${MAP_VB_H}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.style.cssText = 'width:100%;height:100%;display:block;';
    svg.innerHTML = `
      <rect x="-400" y="-400" width="1800" height="1420" fill="#d2e6f3"/>
      <g id="ocr-atlas-viewport">
        <g id="ocr-atlas-graticule">${graticuleLines.join('')}</g>
        <path d="${landPathD}" fill="#efe5cf" stroke="#9c8559" stroke-width="1.05" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
        ${holePathD ? `<path d="${holePathD}" fill="#d2e6f3" stroke="#9c8559" stroke-width="0.95" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>` : ''}
        ${inlandSeaPaths}
        <g id="ocr-atlas-deserts">${desertPaths}</g>
        <g id="ocr-atlas-mountains">${mountainPaths}</g>
        <g id="ocr-atlas-rivers">${riverPaths}</g>
        <g id="ocr-atlas-sea-labels">${seaLabelsHtml}</g>
        <g id="ocr-atlas-region-labels">${regionLabelsHtml}</g>
        <g id="ocr-atlas-routes"></g>
        <g id="ocr-atlas-leaders"></g>
        <g id="ocr-atlas-markers"></g>
        <g id="ocr-atlas-labels"></g>
      </g>
    `;
    mapEl.insertBefore(svg, mapEl.firstChild);

    // Mount dedicated 100% offline City of Rome (Seven Hills & Forum) vector layer for Foundations of Rome
    const hasCityPlan = unitId === 'ocr_foundations_of_rome';
    let citySvg = null;
    let mapScale = 'regional';
    let cityViewBox = { x: 0, y: 0, w: ROME_CITY_PLAN.vbW, h: ROME_CITY_PLAN.vbH };
    let cityRafCamera = 0;

    if (hasCityPlan) {
      mapEl.insertAdjacentHTML('beforeend', buildRomeCityPlanSvg(cfg, eraColorMap));
      citySvg = mapEl.querySelector('#ocr-atlas-city-svg');
    }

    const clampCityViewBox = (vb) => {
      const aspect = ROME_CITY_PLAN.vbW / ROME_CITY_PLAN.vbH;
      const w = Math.max(260, Math.min(ROME_CITY_PLAN.vbW, vb.w));
      const h = w / aspect;
      const maxX = Math.max(0, ROME_CITY_PLAN.vbW - w);
      const maxY = Math.max(0, ROME_CITY_PLAN.vbH - h);
      return {
        x: Math.max(0, Math.min(maxX, vb.x)),
        y: Math.max(0, Math.min(maxY, vb.y)),
        w,
        h,
      };
    };

    const updateCityScaleBar = () => {
      if (!citySvg) return;
      const barEl = mapEl.querySelector('#ocr-atlas-scale-bar');
      const lblEl = mapEl.querySelector('#ocr-atlas-scale-label');
      if (!barEl || !lblEl) return;
      const rect = citySvg.getBoundingClientRect();
      if (!rect.width) return;
      const pxPerSvg = rect.width / cityViewBox.w;
      const rawM = (cityViewBox.w * 0.16) / ROME_CITY_PLAN.unitsPerKm * 1000;
      const niceM = rawM >= 750 ? 1000 : rawM >= 350 ? 500 : 250;
      const barSvgW = (niceM / 1000) * ROME_CITY_PLAN.unitsPerKm;
      barEl.style.width = `${Math.max(36, Math.min(115, Math.round(barSvgW * pxPerSvg)))}px`;
      lblEl.textContent = niceM === 1000 ? '1 km / 0.6 mi' : niceM === 500 ? '500 m / 0.3 mi' : '250 m / 0.15 mi';
    };

    const applyCityViewBox = () => {
      if (!citySvg) return;
      cityViewBox = clampCityViewBox(cityViewBox);
      citySvg.setAttribute(
        'viewBox',
        `${cityViewBox.x.toFixed(1)} ${cityViewBox.y.toFixed(1)} ${cityViewBox.w.toFixed(1)} ${cityViewBox.h.toFixed(1)}`,
      );
      if (mapScale === 'city') updateCityScaleBar();
    };

    const updateCityEraOverlays = (eraId) => {
      if (!citySvg) return;
      const kt2 = citySvg.querySelector('#ocr-city-kt2-overlays');
      if (kt2) {
        kt2.style.opacity = eraId === 'KT1' ? '0.15' : '0.94';
      }
    };

    const animateCityCameraTo = (targetCam, durationMs = 950) => {
      if (!citySvg) return;
      if (cityRafCamera) { cancelAnimationFrame(cityRafCamera); cityRafCamera = 0; }
      const cam = targetCam || { x: ROME_CITY_PLAN.vbW / 2, y: ROME_CITY_PLAN.vbH / 2, w: ROME_CITY_PLAN.vbW };
      const w = Math.max(260, Math.min(ROME_CITY_PLAN.vbW, cam.w || ROME_CITY_PLAN.vbW));
      const h = w * (ROME_CITY_PLAN.vbH / ROME_CITY_PLAN.vbW);
      const endVB = clampCityViewBox({ x: cam.x - w / 2, y: cam.y - h / 2, w, h });
      const startVB = { ...cityViewBox };
      const t0 = performance.now();
      const step = (now) => {
        if (!modal.isConnected) return;
        const raw = Math.min(1, (now - t0) / durationMs);
        const ease = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
        cityViewBox = {
          x: startVB.x + (endVB.x - startVB.x) * ease,
          y: startVB.y + (endVB.y - startVB.y) * ease,
          w: startVB.w + (endVB.w - startVB.w) * ease,
          h: startVB.h + (endVB.h - startVB.h) * ease,
        };
        applyCityViewBox();
        if (raw < 1) cityRafCamera = requestAnimationFrame(step);
        else cityRafCamera = 0;
      };
      cityRafCamera = requestAnimationFrame(step);
    };

    const resetCityPins = () => {
      if (!citySvg) return;
      const pulseLayer = citySvg.querySelector('#ocr-city-pulse-layer');
      if (pulseLayer) pulseLayer.innerHTML = '';
      citySvg.querySelectorAll('.ocr-city-site-g').forEach((g) => {
        g.style.opacity = '1';
      });
      citySvg.querySelectorAll('.ocr-city-site-label').forEach((lbl) => {
        lbl.setAttribute('fill', '#1e293b');
        lbl.setAttribute('font-weight', '700');
      });
    };

    const highlightCityPin = (siteName) => {
      if (!citySvg) return;
      const pos = ROME_CITY_PLAN.sites[siteName];
      const pulseLayer = citySvg.querySelector('#ocr-city-pulse-layer');
      if (pulseLayer) pulseLayer.innerHTML = '';
      citySvg.querySelectorAll('.ocr-city-site-g').forEach((g) => {
        const name = g.getAttribute('data-city-site');
        g.style.opacity = name === siteName ? '1' : '0.52';
      });
      citySvg.querySelectorAll('.ocr-city-site-label').forEach((lbl) => {
        const isHit = lbl.getAttribute('data-city-label') === siteName;
        lbl.setAttribute('fill', isHit ? '#7c2d12' : '#1e293b');
        lbl.setAttribute('font-weight', isHit ? '800' : '700');
      });
      if (pos && pulseLayer) {
        const sObj = (cfg.sites || []).find((x) => x.name === siteName);
        const ring = document.createElementNS(SVG_NS, 'circle');
        ring.setAttribute('class', 'ocr-atlas-pin-pulse');
        ring.setAttribute('cx', String(pos.x));
        ring.setAttribute('cy', String(pos.y));
        ring.setAttribute('r', '15');
        ring.setAttribute('stroke', eraColorMap[sObj?.era] || '#9a3412');
        ring.setAttribute('vector-effect', 'non-scaling-stroke');
        ring.style.pointerEvents = 'none';
        pulseLayer.appendChild(ring);
      }
    };

    const setMapScale = (nextMode) => {
      if (!hasCityPlan || !citySvg) return;
      mapScale = nextMode === 'city' ? 'city' : 'regional';
      mapEl.classList.toggle('is-city-scale', mapScale === 'city');
      modal.querySelectorAll('#ocr-atlas-scale-toggle .ocr-atlas-scale-btn').forEach((btn) => {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-map-scale') === mapScale ? 'true' : 'false');
      });
      if (mapScale === 'city') {
        updateCityScaleBar();
      } else {
        if (cityRafCamera) { cancelAnimationFrame(cityRafCamera); cityRafCamera = 0; }
        updateScaleBar();
      }
    };

    if (hasCityPlan && citySvg) {
      modal.querySelectorAll('#ocr-atlas-scale-toggle .ocr-atlas-scale-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = btn.getAttribute('data-map-scale') || 'regional';
          setMapScale(target);
          if (target === 'city') {
            animateCityCameraTo({ x: ROME_CITY_PLAN.vbW / 2, y: ROME_CITY_PLAN.vbH / 2, w: ROME_CITY_PLAN.vbW }, 420);
          }
        });
      });

      citySvg.querySelectorAll('.ocr-city-site-g').forEach((g) => {
        g.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const name = g.getAttribute('data-city-site');
          if (!name) return;
          let idx = currentSites.findIndex((s) => s.name === name);
          if (idx < 0 && currentEra !== 'all') {
            renderEra('all');
            modal.querySelectorAll('.ocr-atlas-era-btn').forEach((b) => {
              b.setAttribute('aria-pressed', b.getAttribute('data-era') === 'all' ? 'true' : 'false');
            });
            idx = currentSites.findIndex((s) => s.name === name);
          }
          if (idx >= 0) {
            showPopup(currentSites[idx], idx);
            highlightCityPin(name);
          }
        });
      });
      updateCityEraOverlays(startEra);
    }

    let viewBox = { x: 0, y: 0, w: MAP_VB_W, h: MAP_VB_H };
    let currentEra = startEra;
    let currentSites = [];
    let currentRoutes = [];
    let activeSiteIdx = -1;
    let lastLayoutW = -1;

    const clampViewBox = (vb) => {
      const aspect = MAP_VB_W / MAP_VB_H;
      const maxW = Math.min(MAP_VB_W, mapContentRight - mapContentLeft);
      const maxH = Math.min(MAP_VB_H, mapContentBottom - mapContentTop);
      const safeMaxW = Math.min(maxW, maxH * aspect);
      const w = Math.max(18, Math.min(safeMaxW, vb.w));
      const h = w / aspect;
      const minX = mapContentLeft;
      const maxX = Math.max(minX, mapContentRight - w);
      const minY = mapContentTop;
      const maxY = Math.max(minY, mapContentBottom - h);
      return {
        x: Math.max(minX, Math.min(maxX, vb.x)),
        y: Math.max(minY, Math.min(maxY, vb.y)),
        w,
        h,
      };
    };

    const updateScaleBar = () => {
      if (mapScale === 'city') return;
      const barEl = mapEl.querySelector('#ocr-atlas-scale-bar');
      const lblEl = mapEl.querySelector('#ocr-atlas-scale-label');
      if (!barEl || !lblEl) return;
      const rect = svg.getBoundingClientRect();
      if (!rect.width) return;
      const centerY = viewBox.y + viewBox.h / 2;
      // Invert mercY to estimate latitude at center of viewport
      const mercCenter = yMaxMerc - (centerY - offsetY) / scale;
      const latRad = 2 * Math.atan(Math.exp(mercCenter)) - Math.PI / 2;
      const kmPerRad = 6371 * Math.max(0.25, Math.cos(latRad));
      const svgUnitsPerKm = (scale / kmPerRad);
      const targetSvgUnits = viewBox.w * 0.14;
      const rawKm = targetSvgUnits / svgUnitsPerKm;
      const niceKm = formatNiceDistance(rawKm);
      const niceMi = Math.round(niceKm * 0.621371);
      const barSvgW = niceKm * svgUnitsPerKm;
      const pxPerSvg = rect.width / viewBox.w;
      const pxW = Math.max(30, Math.min(110, Math.round(barSvgW * pxPerSvg)));
      barEl.style.width = `${pxW}px`;
      lblEl.textContent = `${niceKm} km / ${niceMi} mi`;
    };

    const applyAmbientLabelScale = () => {
      const z = viewBox.w / MAP_VB_W;
      const scaleFactor = Math.max(0.06, Math.min(1.05, Math.pow(z, 0.72)));
      svg.querySelectorAll('.ocr-sea-label').forEach((el) => {
        const base = Number(el.dataset.baseSize || 8);
        const maxW = Number(el.dataset.maxW || 0);
        el.style.display = maxW && viewBox.w > maxW ? 'none' : '';
        el.setAttribute('font-size', (base * scaleFactor).toFixed(2));
      });
      svg.querySelectorAll('.ocr-region-label').forEach((el) => {
        const base = Number(el.dataset.baseSize || 7);
        el.setAttribute('font-size', (base * scaleFactor).toFixed(2));
      });
      svg.querySelectorAll('.ocr-phys-label, .ocr-river-label').forEach((el) => {
        const base = Number(el.dataset.baseSize || 4.5);
        el.setAttribute('font-size', (base * Math.max(0.07, Math.min(1.0, Math.pow(z, 0.68)))).toFixed(2));
      });
    };

    const relayoutLabels = () => {
      const leadersG = svg.querySelector('#ocr-atlas-leaders');
      const labelsG = svg.querySelector('#ocr-atlas-labels');
      if (!leadersG || !labelsG) return;
      leadersG.innerHTML = '';
      labelsG.innerHTML = '';
      lastLayoutW = viewBox.w;

      const z = viewBox.w / MAP_VB_W;
      const pinR = Math.max(0.22, Math.min(6.4, Math.min(7.6 * Math.pow(z, 0.78), viewBox.w * 0.0115)));
      const fontSize = Math.max(0.32, Math.min(9.2, Math.min(10.6 * Math.pow(z, 0.76), viewBox.w * 0.0165)));
      const haloW = Math.max(0.08, Math.min(2.4, fontSize * 0.28));
      const padX = pinR + Math.max(0.18, fontSize * 0.26);
      const labelH = fontSize * 1.24;
      const overlapPadPin = Math.max(0.12, fontSize * 0.2);
      const overlapPadLabel = Math.max(0.12, fontSize * 0.25);

      // Update pin radii to match current zoom smoothly
      svg.querySelectorAll('.ocr-atlas-site-dot').forEach((el) => {
        const sx = Number(el.dataset.sx);
        const sy = Number(el.dataset.sy);
        if (el.tagName === 'circle') {
          el.setAttribute('r', pinR.toFixed(2));
        } else if (el.tagName === 'polygon') {
          const d = pinR * 1.18;
          el.setAttribute(
            'points',
            `${sx.toFixed(1)},${(sy - d).toFixed(1)} ${(sx + d).toFixed(1)},${sy.toFixed(1)} ${sx.toFixed(1)},${(sy + d).toFixed(1)} ${(sx - d).toFixed(1)},${sy.toFixed(1)}`,
          );
        } else if (el.tagName === 'rect') {
          const s = pinR * 1.72;
          el.setAttribute('x', (sx - s / 2).toFixed(1));
          el.setAttribute('y', (sy - s / 2).toFixed(1));
          el.setAttribute('width', s.toFixed(1));
          el.setAttribute('height', s.toFixed(1));
          el.setAttribute('rx', (pinR * 0.25).toFixed(1));
        }
      });
      svg.querySelectorAll('.ocr-atlas-pin-pulse').forEach((el) => {
        el.setAttribute('r', (pinR * 1.95).toFixed(2));
      });

      // Register ALL pin bounding boxes FIRST so no label can ever collide with ANY dot
      const occupied = currentSites.map((s) => {
        const [x, y] = project(s.lat, s.lng);
        const boxPad = pinR + Math.max(0.15, z * 1.8);
        return { x: x - boxPad, y: y - boxPad, w: boxPad * 2, h: boxPad * 2 };
      });

      const indices = currentSites.map((_, idx) => idx);
      indices.sort((a, b) => {
        if (a === activeSiteIdx) return -1;
        if (b === activeSiteIdx) return 1;
        const pa = currentSites[a].priority || 2;
        const pb = currentSites[b].priority || 2;
        if (pa !== pb) return pa - pb;
        return a - b;
      });

      const nearAnchors = [
        { dx: 1, dy: 0, align: 'start' },
        { dx: -1, dy: 0, align: 'end' },
        { dx: 0, dy: -1, align: 'middle' },
        { dx: 0, dy: 1, align: 'middle' },
        { dx: 0.78, dy: -0.78, align: 'start' },
        { dx: 0.78, dy: 0.78, align: 'start' },
        { dx: -0.78, dy: -0.78, align: 'end' },
        { dx: -0.78, dy: 0.78, align: 'end' },
      ];

      const makeBox = (sx, sy, estW, a, distMul) => {
        const dist = padX * distMul;
        const ax = sx + a.dx * dist;
        const ay = sy + a.dy * dist;
        let bx = ax;
        if (a.align === 'end') bx = ax - estW;
        else if (a.align === 'middle') bx = ax - estW / 2;
        const by = a.dy < -0.5 ? ay - labelH * 0.85 : a.dy > 0.5 ? ay - labelH * 0.1 : ay - labelH * 0.52;
        const textY = by + labelH * 0.78;
        return { x: bx, y: by, w: estW, h: labelH, tx: ax, ty: textY, align: a.align, ax, ay };
      };

      const vbPad = Math.max(0.25, Math.min(2, viewBox.w * 0.008));
      const vbBounds = {
        left: viewBox.x + vbPad,
        right: viewBox.x + viewBox.w - vbPad,
        top: viewBox.y + vbPad,
        bottom: viewBox.y + viewBox.h - vbPad,
      };

      const placed = [];
      for (const idx of indices) {
        const s = currentSites[idx];
        const [sx, sy] = project(s.lat, s.lng);
        const shortName = s.name.split('(')[0].trim();
        const estW = Math.max(fontSize * 1.8, shortName.length * fontSize * 0.55);

        let chosen = null;
        let usedLeader = false;

        // Pass 1: 8 near anchors (skip own pin's inflated pad so uncrowded labels hug naturally without leader lines)
        for (const a of nearAnchors) {
          const box = makeBox(sx, sy, estW, a, 1.0);
          if (box.x < vbBounds.left || box.x + box.w > vbBounds.right || box.y < vbBounds.top || box.y + box.h > vbBounds.bottom) continue;
          const hitsOtherPin = occupied.some((o, oi) => oi !== idx && boxesOverlap(box, o, overlapPadPin));
          if (!hitsOtherPin && !placed.some((p) => boxesOverlap(box, p, overlapPadLabel))) {
            chosen = box;
            break;
          }
        }

        // Pass 2: extended radial anchors with crisp leader line when crowded
        if (!chosen) {
          for (const mult of [2.15, 3.15]) {
            for (const a of nearAnchors) {
              const box = makeBox(sx, sy, estW, a, mult);
              if (box.x < vbBounds.left || box.x + box.w > vbBounds.right || box.y < vbBounds.top || box.y + box.h > vbBounds.bottom) continue;
              const hitsOtherPin = occupied.some((o, oi) => oi !== idx && boxesOverlap(box, o, overlapPadPin));
              if (!hitsOtherPin && !placed.some((p) => boxesOverlap(box, p, overlapPadLabel))) {
                chosen = box;
                usedLeader = true;
                break;
              }
            }
            if (chosen) break;
          }
        }

        // Active site always gets its label even in extreme zoom
        if (!chosen && idx === activeSiteIdx) {
          chosen = makeBox(sx, sy, estW, nearAnchors[0], 1.1);
        }

        if (!chosen) continue;
        placed.push(chosen);

        if (usedLeader) {
          const leaderGap = Math.max(0.2, fontSize * 0.35);
          const lx = chosen.align === 'start' ? chosen.x - leaderGap : chosen.align === 'end' ? chosen.x + chosen.w + leaderGap : chosen.x + chosen.w / 2;
          const ly = chosen.y + chosen.h * 0.55;
          const line = document.createElementNS(SVG_NS, 'line');
          line.setAttribute('x1', sx.toFixed(1));
          line.setAttribute('y1', sy.toFixed(1));
          line.setAttribute('x2', lx.toFixed(1));
          line.setAttribute('y2', ly.toFixed(1));
          line.setAttribute('stroke', '#64748b');
          line.setAttribute('stroke-width', '0.9');
          line.setAttribute('stroke-opacity', '0.78');
          line.setAttribute('vector-effect', 'non-scaling-stroke');
          leadersG.appendChild(line);
        }

        const txt = document.createElementNS(SVG_NS, 'text');
        txt.setAttribute('class', 'ocr-atlas-site-label');
        txt.setAttribute('data-site-idx', String(idx));
        txt.setAttribute('x', chosen.tx.toFixed(1));
        txt.setAttribute('y', chosen.ty.toFixed(1));
        txt.setAttribute('text-anchor', chosen.align);
        txt.setAttribute('font-size', fontSize.toFixed(2));
        txt.setAttribute('font-weight', idx === activeSiteIdx ? '800' : '700');
        txt.setAttribute('font-family', 'Inter, sans-serif');
        txt.setAttribute('fill', idx === activeSiteIdx ? '#7c2d12' : '#1e293b');
        txt.setAttribute('stroke', 'rgba(255,255,255,0.92)');
        txt.setAttribute('stroke-width', haloW.toFixed(2));
        txt.setAttribute('paint-order', 'stroke');
        txt.style.pointerEvents = 'none';
        txt.textContent = shortName;
        labelsG.appendChild(txt);
      }
    };

    const applyViewBox = (forceRelayout = false) => {
      viewBox = clampViewBox(viewBox);
      svg.setAttribute('viewBox', `${viewBox.x.toFixed(1)} ${viewBox.y.toFixed(1)} ${viewBox.w.toFixed(1)} ${viewBox.h.toFixed(1)}`);
      applyAmbientLabelScale();
      updateScaleBar();
      if (forceRelayout || lastLayoutW < 0 || Math.abs(viewBox.w - lastLayoutW) / lastLayoutW > 0.16) {
        relayoutLabels();
      }
    };

    const fitSites = (sites, routes) => {
      const pts = [];
      (sites || []).forEach((s) => pts.push(project(s.lat, s.lng)));
      (routes || []).forEach((r) => (r.coords || []).forEach(([lat, lng]) => pts.push(project(lat, lng))));
      if (pts.length === 0) {
        viewBox = clampViewBox({ x: 0, y: 0, w: MAP_VB_W, h: MAP_VB_H });
        applyViewBox(true);
        return;
      }
      let minX = Infinity,
        maxX = -Infinity,
        minY = Infinity,
        maxY = -Infinity;
      for (const [x, y] of pts) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
      const spanX = Math.max(40, maxX - minX);
      const spanY = Math.max(30, maxY - minY);
      const padX = Math.max(34, spanX * 0.14);
      const padY = Math.max(32, spanY * 0.18);
      let w = spanX + padX * 2;
      let h = spanY + padY * 2;
      const aspect = MAP_VB_W / MAP_VB_H;
      if (w / h > aspect) h = w / aspect;
      else w = h * aspect;
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;
      viewBox = clampViewBox({ x: cx - w / 2, y: cy - h / 2, w, h });
      applyViewBox(true);
    };

    const zoomAround = (factor, anchorSvgX, anchorSvgY) => {
      if (mapScale === 'city' && citySvg) {
        const cx = anchorSvgX ?? cityViewBox.x + cityViewBox.w / 2;
        const cy = anchorSvgY ?? cityViewBox.y + cityViewBox.h / 2;
        const nextW = Math.max(260, Math.min(ROME_CITY_PLAN.vbW, cityViewBox.w * factor));
        const nextH = nextW * (ROME_CITY_PLAN.vbH / ROME_CITY_PLAN.vbW);
        const rx = (cx - cityViewBox.x) / cityViewBox.w;
        const ry = (cy - cityViewBox.y) / cityViewBox.h;
        cityViewBox = clampCityViewBox({ x: cx - rx * nextW, y: cy - ry * nextH, w: nextW, h: nextH });
        applyCityViewBox();
        return;
      }
      const cx = anchorSvgX ?? viewBox.x + viewBox.w / 2;
      const cy = anchorSvgY ?? viewBox.y + viewBox.h / 2;
      const nextW = Math.max(18, Math.min(MAP_VB_W, viewBox.w * factor));
      const nextH = nextW * (MAP_VB_H / MAP_VB_W);
      const rx = (cx - viewBox.x) / viewBox.w;
      const ry = (cy - viewBox.y) / viewBox.h;
      viewBox = clampViewBox({
        x: cx - rx * nextW,
        y: cy - ry * nextH,
        w: nextW,
        h: nextH,
      });
      applyViewBox();
    };

    const closePopup = () => {
      activeSiteIdx = -1;
      if (popupSlot) popupSlot.innerHTML = '';
      listEl?.classList.remove('has-popup');
      listEl?.querySelectorAll('[data-site-idx]').forEach((b) => b.classList.remove('is-active'));
      svg.querySelectorAll('.ocr-atlas-pin-pulse').forEach((el) => el.remove());
      resetCityPins();
      relayoutLabels();
    };

    const highlightActivePin = (idx) => {
      svg.querySelectorAll('.ocr-atlas-pin-pulse').forEach((el) => el.remove());
      const s = currentSites[idx];
      if (!s) return;
      const [sx, sy] = project(s.lat, s.lng);
      const markersG = svg.querySelector('#ocr-atlas-markers');
      if (!markersG) return;
      const z = viewBox.w / MAP_VB_W;
      const pinR = Math.max(1.8, Math.min(6.4, 7.6 * Math.pow(z, 0.78)));
      const ring = document.createElementNS(SVG_NS, 'circle');
      ring.setAttribute('class', 'ocr-atlas-pin-pulse');
      ring.setAttribute('cx', sx.toFixed(1));
      ring.setAttribute('cy', sy.toFixed(1));
      ring.setAttribute('r', (pinR * 1.95).toFixed(2));
      ring.setAttribute('stroke', eraColorMap[s.era] || '#9a3412');
      ring.setAttribute('vector-effect', 'non-scaling-stroke');
      ring.style.pointerEvents = 'none';
      markersG.insertBefore(ring, markersG.firstChild);
    };

    const showPopup = (s, idx) => {
      if (!popupSlot || !s) return;
      activeSiteIdx = idx;
      const detail = getEffectiveSiteDetails(s, currentEra);
      const col = (currentEra !== 'all' && s.alsoInEras?.includes(currentEra) ? eraColorMap[currentEra] : eraColorMap[s.era]) || '#9a3412';
      const isLesson = focusLessonId && s.lessonId === focusLessonId;
      const srcHtml = detail.sources?.length
        ? `<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:7px;">${detail.sources.map((src) => `<span class="ocr-atlas-src-pill">${escHtml(src)}</span>`).join('')}</div>`
        : '';
      popupSlot.innerHTML = `
        <div class="ocr-atlas-popup" aria-label="${escHtml(s.name)}">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:2px;">
            <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
              <span style="font-size:0.68rem;font-weight:800;color:${col};text-transform:uppercase;letter-spacing:0.04em;">${escHtml(currentEra !== 'all' ? currentEra : s.era)} • ${escHtml(detail.date)}</span>
              ${isLesson ? '<span class="ocr-atlas-lesson-pill">This Lesson</span>' : ''}
            </div>
            <button type="button" id="ocr-atlas-popup-close" aria-label="Close site details" style="border:none;background:transparent;color:#64748b;font-weight:900;font-size:1.05rem;cursor:pointer;line-height:1;padding:0 2px;">×</button>
          </div>
          <div style="font-size:0.96rem;font-weight:800;color:#0f172a;margin:2px 0;">${escHtml(s.name)}</div>
          <div style="font-size:0.72rem;color:#64748b;margin-bottom:4px;">${escHtml(s.modern)}</div>
          <div style="font-size:0.8rem;line-height:1.45;color:#1e293b;">${escHtml(detail.summary)}</div>
          ${srcHtml}
        </div>
      `;
      listEl?.classList.add('has-popup');
      popupSlot.querySelector('#ocr-atlas-popup-close')?.addEventListener('click', closePopup);
      listEl?.querySelectorAll('[data-site-idx]').forEach((b) => {
        const match = Number(b.getAttribute('data-site-idx')) === idx;
        b.classList.toggle('is-active', match);
        if (match) b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });
      highlightActivePin(idx);
      relayoutLabels();
    };

    const drawRouteChevrons = (routesG, coords, color, isSea, routeKey = '') => {
      const segLens = [];
      let totalLen = 0;
      for (let i = 0; i < coords.length - 1; i++) {
        const [x1, y1] = project(coords[i][0], coords[i][1]);
        const [x2, y2] = project(coords[i + 1][0], coords[i + 1][1]);
        const l = Math.hypot(x2 - x1, y2 - y1);
        segLens.push(l);
        totalLen += l;
      }
      let accum = 0;
      for (let i = 0; i < coords.length - 1; i++) {
        const [x1, y1] = project(coords[i][0], coords[i][1]);
        const [x2, y2] = project(coords[i + 1][0], coords[i + 1][1]);
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = segLens[i];
        if (len >= 22) {
          const ux = dx / len;
          const uy = dy / len;
          const count = Math.max(1, Math.min(3, Math.floor(len / 58)));
          for (let k = 1; k <= count; k++) {
            const t = k / (count + 1);
            const mx = x1 + dx * t;
            const my = y1 + dy * t;
            const size = isSea ? 3.2 : 3.6;
            const px = -uy;
            const py = ux;
            const tipX = mx + ux * size * 1.15;
            const tipY = my + uy * size * 1.15;
            const lX = mx - ux * size * 0.7 + px * size * 0.75;
            const lY = my - uy * size * 0.7 + py * size * 0.75;
            const rX = mx - ux * size * 0.7 - px * size * 0.75;
            const rY = my - uy * size * 0.7 - py * size * 0.75;
            const tri = document.createElementNS(SVG_NS, 'polygon');
            tri.setAttribute('points', `${tipX.toFixed(1)},${tipY.toFixed(1)} ${lX.toFixed(1)},${lY.toFixed(1)} ${rX.toFixed(1)},${rY.toFixed(1)}`);
            tri.setAttribute('fill', color);
            tri.setAttribute('fill-opacity', isSea ? '0.82' : '0.92');
            if (routeKey) {
              tri.setAttribute('data-route-chevron', routeKey);
              tri.setAttribute('data-route-frac', (totalLen > 0 ? (accum + len * t) / totalLen : 1).toFixed(4));
            }
            tri.style.pointerEvents = 'none';
            routesG.appendChild(tri);
          }
        }
        accum += len;
      }
    };

    const sliceProjectedPolyline = (coords, frac) => {
      if (!coords || coords.length < 2 || frac <= 0) return '';
      const pts = coords.map(([lat, lng]) => project(lat, lng));
      if (frac >= 0.999) {
        return pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
      }
      const segLens = [];
      let total = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
        segLens.push(l);
        total += l;
      }
      const target = total * frac;
      let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
      let accum = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = segLens[i];
        if (accum + l <= target) {
          d += ` L${pts[i + 1][0].toFixed(1)} ${pts[i + 1][1].toFixed(1)}`;
          accum += l;
        } else {
          const rem = Math.max(0, target - accum);
          const t = l > 0 ? rem / l : 0;
          const ex = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t;
          const ey = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t;
          d += ` L${ex.toFixed(1)} ${ey.toFixed(1)}`;
          break;
        }
      }
      return d;
    };

    const renderEra = (eraId) => {
      currentEra = eraId;
      activeSiteIdx = -1;
      if (popupSlot) popupSlot.innerHTML = '';
      listEl?.classList.remove('has-popup');
      if (hasCityPlan) {
        updateCityEraOverlays(eraId);
        resetCityPins();
      }

      const routesG = svg.querySelector('#ocr-atlas-routes');
      const markersG = svg.querySelector('#ocr-atlas-markers');
      if (!routesG || !markersG) return;
      routesG.innerHTML = '';
      markersG.innerHTML = '';

      currentRoutes = (cfg.routes || []).filter((r) => eraId === 'all' || r.era === eraId);
      currentRoutes.forEach((r) => {
        const isSea = r.style === 'sea';
        const routeKey = isSea ? `${r.era}_SEA` : r.era;
        const d = r.coords
          .map(([lat, lng], i) => {
            const [x, y] = project(lat, lng);
            return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
          })
          .join(' ');
        const col = r.color || '#9a3412';
        const p = document.createElementNS(SVG_NS, 'path');
        p.setAttribute('d', d);
        p.setAttribute('data-route-key', routeKey);
        p.setAttribute('fill', 'none');
        p.setAttribute('stroke', col);
        p.setAttribute('stroke-width', isSea ? '2.1' : '2.6');
        p.setAttribute('stroke-opacity', isSea ? '0.78' : '0.85');
        p.setAttribute('stroke-dasharray', isSea ? '3 4' : '7 5');
        p.setAttribute('stroke-linecap', 'round');
        p.setAttribute('stroke-linejoin', 'round');
        p.setAttribute('vector-effect', 'non-scaling-stroke');
        const t = document.createElementNS(SVG_NS, 'title');
        t.textContent = r.label;
        p.appendChild(t);
        routesG.appendChild(p);
        drawRouteChevrons(routesG, r.coords, col, isSea, routeKey);
      });

      currentSites = (cfg.sites || []).filter((s) => siteVisibleInEra(s, eraId));
      currentSites.forEach((s, idx) => {
        const col = (eraId !== 'all' && s.alsoInEras?.includes(eraId) ? eraColorMap[eraId] : eraColorMap[s.era]) || '#9a3412';
        const [x, y] = project(s.lat, s.lng);
        const detail = getEffectiveSiteDetails(s, eraId);
        const g = document.createElementNS(SVG_NS, 'g');
        const pin = createPinShape(s.type || 'city', x, y, 5.5, col);
        pin.dataset.sx = x.toFixed(1);
        pin.dataset.sy = y.toFixed(1);
        const titleEl = document.createElementNS(SVG_NS, 'title');
        titleEl.textContent = `${s.name} (${detail.date})`;
        pin.appendChild(titleEl);
        g.appendChild(pin);

        g.addEventListener('click', (ev) => {
          ev.stopPropagation();
          showPopup(s, idx);
        });
        markersG.appendChild(g);
      });

      if (listEl) {
        listEl.innerHTML = currentSites
          .map((s, idx) => {
            const col = (eraId !== 'all' && s.alsoInEras?.includes(eraId) ? eraColorMap[eraId] : eraColorMap[s.era]) || '#9a3412';
            const detail = getEffectiveSiteDetails(s, eraId);
            const isLesson = focusLessonId && s.lessonId === focusLessonId;
            const srcHtml = detail.sources?.length
              ? `<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px;">${detail.sources.map((src) => `<span class="ocr-atlas-src-pill">${escHtml(src)}</span>`).join('')}</div>`
              : '';
            return `
              <button type="button" class="ocr-atlas-site-card" data-site-idx="${idx}" style="border-left:4px solid ${col};">
                <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:6px;margin-bottom:2px;">
                  <strong style="font-size:0.88rem;color:#0f172a;line-height:1.25;">${escHtml(s.name)}</strong>
                  <span style="font-size:0.69rem;font-weight:800;color:${col};white-space:nowrap;">${escHtml(detail.date)}</span>
                </div>
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:3px;">
                  <span style="font-size:0.73rem;color:#64748b;">${escHtml(s.modern)}</span>
                  ${isLesson ? '<span class="ocr-atlas-lesson-pill">This Lesson</span>' : ''}
                </div>
                <div style="font-size:0.79rem;line-height:1.42;color:#334155;">${escHtml(detail.summary)}</div>
                ${srcHtml}
              </button>
            `;
          })
          .join('');

        listEl.querySelectorAll('[data-site-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const i = Number(btn.getAttribute('data-site-idx'));
            const s = currentSites[i];
            if (!s) return;
            if (hasCityPlan && ROME_CITY_PLAN.sites[s.name]) {
              setMapScale('city');
              showPopup(s, i);
              highlightCityPin(s.name);
              animateCityCameraTo(ROME_CITY_PLAN.sites[s.name].cam, 550);
              return;
            }
            if (hasCityPlan) setMapScale('regional');
            const [sx, sy] = project(s.lat, s.lng);
            const focusW = Math.min(viewBox.w, unitId === 'ocr_foundations_of_rome' ? 95 : 270);
            const focusH = focusW * (MAP_VB_H / MAP_VB_W);
            // Offset slightly left/down so the bottom-left popup & top-left zoom buttons never obscure the target pin
            viewBox = clampViewBox({
              x: sx - focusW * 0.56,
              y: sy - focusH * 0.42,
              w: focusW,
              h: focusH,
            });
            showPopup(s, i);
            applyViewBox(true);
          });
        });
      }

      fitSites(currentSites, currentRoutes);

      // Scroll first matching lesson card into view when launched from a lesson
      if (focusLessonId && listEl) {
        const matchIdx = currentSites.findIndex((s) => s.lessonId === focusLessonId);
        if (matchIdx >= 0) {
          const card = listEl.querySelector(`[data-site-idx="${matchIdx}"]`);
          card?.scrollIntoView({ block: 'nearest' });
        }
      }
    };

    // Drag-to-pan, wheel zoom & two-pointer pinch-to-zoom
    const activePointers = new Map();
    let dragging = false;
    let startClient = null;
    let startVB = null;
    let pinchStartDist = 0;
    let pinchStartVB = null;
    let pinchMidSvg = null;

    const getSvgPoint = (clientX, clientY) => {
      if (mapScale === 'city' && citySvg) {
        const rect = citySvg.getBoundingClientRect();
        return [
          cityViewBox.x + ((clientX - rect.left) / Math.max(1, rect.width)) * cityViewBox.w,
          cityViewBox.y + ((clientY - rect.top) / Math.max(1, rect.height)) * cityViewBox.h,
        ];
      }
      const rect = svg.getBoundingClientRect();
      return [
        viewBox.x + ((clientX - rect.left) / Math.max(1, rect.width)) * viewBox.w,
        viewBox.y + ((clientY - rect.top) / Math.max(1, rect.height)) * viewBox.h,
      ];
    };

    const onPointerDown = (e) => {
      if (e.target.closest('button, .ocr-atlas-popup, .ocr-atlas-zoom-controls')) return;
      if (tourRafCamera) { cancelAnimationFrame(tourRafCamera); tourRafCamera = 0; }
      if (cityRafCamera) { cancelAnimationFrame(cityRafCamera); cityRafCamera = 0; }
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size === 2) {
        dragging = false;
        const pts = [...activePointers.values()];
        pinchStartDist = Math.max(1, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
        pinchStartVB = { ...viewBox };
        pinchMidSvg = getSvgPoint((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2);
      } else if (activePointers.size === 1) {
        dragging = true;
        startClient = { x: e.clientX, y: e.clientY };
        startVB = mapScale === 'city' && citySvg ? { ...cityViewBox } : { ...viewBox };
        mapEl.classList.add('is-dragging');
      }
    };

    const onPointerMove = (e) => {
      if (!activePointers.has(e.pointerId)) return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size === 2 && pinchStartVB && pinchStartDist > 0) {
        const pts = [...activePointers.values()];
        const dist = Math.max(1, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
        const factor = pinchStartDist / dist;
        const nextW = Math.max(18, Math.min(MAP_VB_W, pinchStartVB.w * factor));
        const nextH = nextW * (MAP_VB_H / MAP_VB_W);
        const rx = (pinchMidSvg[0] - pinchStartVB.x) / pinchStartVB.w;
        const ry = (pinchMidSvg[1] - pinchStartVB.y) / pinchStartVB.h;
        viewBox = clampViewBox({ x: pinchMidSvg[0] - rx * nextW, y: pinchMidSvg[1] - ry * nextH, w: nextW, h: nextH });
        applyViewBox();
        return;
      }
      if (!dragging || !startClient || !startVB) return;
      if (mapScale === 'city' && citySvg) {
        const rect = citySvg.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const dx = ((e.clientX - startClient.x) / rect.width) * startVB.w;
        const dy = ((e.clientY - startClient.y) / rect.height) * startVB.h;
        cityViewBox = clampCityViewBox({ ...startVB, x: startVB.x - dx, y: startVB.y - dy });
        applyCityViewBox();
        return;
      }
      const rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dx = ((e.clientX - startClient.x) / rect.width) * startVB.w;
      const dy = ((e.clientY - startClient.y) / rect.height) * startVB.h;
      viewBox = clampViewBox({ ...startVB, x: startVB.x - dx, y: startVB.y - dy });
      applyViewBox();
    };

    const onPointerUp = (e) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) {
        pinchStartDist = 0;
        pinchStartVB = null;
      }
      if (activePointers.size === 0) {
        dragging = false;
        mapEl.classList.remove('is-dragging');
      }
    };

    const onWheel = (e) => {
      e.preventDefault();
      const [ax, ay] = getSvgPoint(e.clientX, e.clientY);
      zoomAround(e.deltaY > 0 ? 1.18 : 0.84, ax, ay);
    };

    mapEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    mapEl.addEventListener('wheel', onWheel, { passive: false });
    mapEl.querySelector('#ocr-atlas-zoom-in')?.addEventListener('click', () => zoomAround(0.76));
    mapEl.querySelector('#ocr-atlas-zoom-out')?.addEventListener('click', () => zoomAround(1.3));
    mapEl.querySelector('#ocr-atlas-zoom-reset')?.addEventListener('click', () => {
      if (mapScale === 'city' && citySvg) {
        animateCityCameraTo({ x: ROME_CITY_PLAN.vbW / 2, y: ROME_CITY_PLAN.vbH / 2, w: ROME_CITY_PLAN.vbW }, 380);
      } else {
        fitSites(currentSites, currentRoutes);
      }
    });

    // Guided Classical Documentary Tour Controller (lazy-loaded only when unit has a tour JSON)
    const shellEl = modal.querySelector('.ocr-atlas-shell');
    const tourLaunchBtn = modal.querySelector('#ocr-atlas-tour-launch');
    const tourDockEl = modal.querySelector('#ocr-tour-dock');
    const tourCapEl = modal.querySelector('#ocr-tour-caption-strip');
    const tourProgTrackEl = modal.querySelector('.ocr-tour-progress-track');
    const tourProgEl = modal.querySelector('#ocr-tour-progress-fill');
    const tourChBar = modal.querySelector('#ocr-tour-chapter-bar');
    const tourPlayBtn = modal.querySelector('#ocr-tour-play');
    const tourPrevBtn = modal.querySelector('#ocr-tour-prev');
    const tourNextBtn = modal.querySelector('#ocr-tour-next');
    const tourCcBtn = modal.querySelector('#ocr-tour-cc');
    const tourFullBtn = modal.querySelector('#ocr-tour-full');
    const tourPauseWitnessBtn = modal.querySelector('#ocr-tour-pause-witness');
    const tourMetaEl = modal.querySelector('#ocr-tour-meta');
    const tourExitBtn = modal.querySelector('#ocr-tour-exit');

    let tourData = null;
    let tourActive = false;
    let tourChIdx = 0;
    let tourBeatIdx = 0;
    let tourPlaying = false;
    let tourShowCC = true;
    let tourContinuous = true;
    let tourPauseOnWitness = false;
    let tourPausedForDiscussion = false;
    let tourRafCamera = 0;
    let tourRafRoute = 0;
    let tourRafSync = 0;
    let tourAdvanceTimer = 0;
    let tourAudio = null;
    let tourPrevProgress = {};
    let tourAutoplayNotice = false;
    let tourFiredCues = new Set();
    let tourActiveCaptionIdx = -1;
    let tourActiveQuoteIdx = -1;
    let tourPlaySeq = 0;

    const cancelTourTimers = () => {
      if (tourRafCamera) { cancelAnimationFrame(tourRafCamera); tourRafCamera = 0; }
      if (cityRafCamera) { cancelAnimationFrame(cityRafCamera); cityRafCamera = 0; }
      if (tourRafRoute) { cancelAnimationFrame(tourRafRoute); tourRafRoute = 0; }
      if (tourRafSync) { cancelAnimationFrame(tourRafSync); tourRafSync = 0; }
      if (tourAdvanceTimer) { clearTimeout(tourAdvanceTimer); tourAdvanceTimer = 0; }
    };

    const stopTourAudio = () => {
      if (tourAudio) {
        try {
          tourAudio.pause();
          tourAudio.removeAttribute('src');
          tourAudio.load();
        } catch (_) {}
      }
      if (tourProgEl) tourProgEl.style.width = '0%';
    };

    const animateCameraTo = (targetCam, durationMs = 1050) => {
      if (tourRafCamera) { cancelAnimationFrame(tourRafCamera); tourRafCamera = 0; }
      if (!targetCam) return;
      const [cx, cy] = project(targetCam.lat, targetCam.lng);
      const w = targetCam.w || 220;
      const h = w * (MAP_VB_H / MAP_VB_W);
      const endVB = clampViewBox({ x: cx - w / 2, y: cy - h / 2, w, h });
      const startVB = { ...viewBox };
      const t0 = performance.now();
      const step = (now) => {
        if (!modal.isConnected || !tourActive) return;
        const raw = Math.min(1, (now - t0) / durationMs);
        const ease = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
        viewBox = {
          x: startVB.x + (endVB.x - startVB.x) * ease,
          y: startVB.y + (endVB.y - startVB.y) * ease,
          w: startVB.w + (endVB.w - startVB.w) * ease,
          h: startVB.h + (endVB.h - startVB.h) * ease,
        };
        applyViewBox(raw >= 1);
        if (raw < 1) tourRafCamera = requestAnimationFrame(step);
        else tourRafCamera = 0;
      };
      tourRafCamera = requestAnimationFrame(step);
    };

    const applyTourRoutes = (activeChapterId, beat, animMs = 1400) => {
      if (tourRafRoute) { cancelAnimationFrame(tourRafRoute); tourRafRoute = 0; }
      const chOrder = (tourData?.chapters || []).map((c) => c.id);
      const activeOrderIdx = chOrder.indexOf(activeChapterId);
      const paths = [...svg.querySelectorAll('#ocr-atlas-routes path[data-route-key]')];
      const chevs = [...svg.querySelectorAll('#ocr-atlas-routes polygon[data-route-chevron]')];
      const animated = [];

      paths.forEach((p) => {
        const key = p.getAttribute('data-route-key') || '';
        const baseEra = key.replace(/_SEA$/, '');
        const eraOrderIdx = chOrder.indexOf(baseEra);
        if (eraOrderIdx < 0) return;
        const routeObj = currentRoutes.find((r) => (r.style === 'sea' ? `${r.era}_SEA` : r.era) === key);
        const coords = routeObj?.coords || [];

        if (eraOrderIdx < activeOrderIdx) {
          p.style.display = '';
          p.setAttribute('d', sliceProjectedPolyline(coords, 1));
          p.setAttribute('stroke-opacity', '0.32');
          p.setAttribute('stroke-width', key.endsWith('_SEA') ? '1.8' : '2.2');
          p.setAttribute('stroke-dasharray', key.endsWith('_SEA') ? '3 4' : '7 5');
          p.removeAttribute('stroke-dashoffset');
        } else if (eraOrderIdx > activeOrderIdx) {
          p.style.display = 'none';
        } else {
          p.style.display = '';
          const endFrac = Math.max(0.05, Math.min(1, Number(beat.routeProgress?.[key] ?? 1)));
          const startFrac = Math.max(0, Math.min(endFrac, Number(tourPrevProgress[key] ?? 0)));
          p.setAttribute('stroke-opacity', key.endsWith('_SEA') ? '0.88' : '0.96');
          p.setAttribute('stroke-width', key.endsWith('_SEA') ? '2.4' : '3.2');
          if (key.endsWith('_SEA')) {
            p.setAttribute('stroke-dasharray', '4 4');
          } else {
            p.removeAttribute('stroke-dasharray');
          }
          p.removeAttribute('stroke-dashoffset');
          p.setAttribute('d', sliceProjectedPolyline(coords, startFrac));
          animated.push({ p, key, coords, startFrac, endFrac });
        }
      });

      const updateChevrons = (activeFracs) => {
        chevs.forEach((c) => {
          const key = c.getAttribute('data-route-chevron') || '';
          const frac = Number(c.getAttribute('data-route-frac') ?? 0);
          const baseEra = key.replace(/_SEA$/, '');
          const eraOrderIdx = chOrder.indexOf(baseEra);
          if (eraOrderIdx < activeOrderIdx) {
            c.style.display = '';
            c.setAttribute('fill-opacity', '0.28');
          } else if (eraOrderIdx === activeOrderIdx) {
            const curFrac = activeFracs[key] ?? Number(beat.routeProgress?.[key] ?? 1);
            if (frac <= curFrac + 0.01) {
              c.style.display = '';
              c.setAttribute('fill-opacity', '0.92');
            } else {
              c.style.display = 'none';
            }
          } else {
            c.style.display = 'none';
          }
        });
      };

      const startFracs = Object.fromEntries(animated.map((a) => [a.key, a.startFrac]));
      updateChevrons(startFracs);

      if (animated.length > 0 && animMs > 0) {
        const t0 = performance.now();
        const step = (now) => {
          if (!modal.isConnected || !tourActive) return;
          const raw = Math.min(1, (now - t0) / animMs);
          const ease = 1 - Math.pow(1 - raw, 3);
          const curFracs = {};
          for (const item of animated) {
            const frac = item.startFrac + (item.endFrac - item.startFrac) * ease;
            curFracs[item.key] = frac;
            item.p.setAttribute('d', sliceProjectedPolyline(item.coords, frac));
          }
          updateChevrons(curFracs);
          if (raw < 1) tourRafRoute = requestAnimationFrame(step);
          else tourRafRoute = 0;
        };
        tourRafRoute = requestAnimationFrame(step);
      } else {
        const endFracs = Object.fromEntries(animated.map((a) => [a.key, a.endFrac]));
        updateChevrons(endFracs);
      }

      if (beat.routeProgress) {
        tourPrevProgress = { ...tourPrevProgress, ...beat.routeProgress };
      }
    };

    const speakerBadgeClass = (voiceKey) => {
      if (voiceKey === 'classical_literary_reader') return 'is-literary';
      if (voiceKey === 'classical_epigraphic_reader') return 'is-epigraphic';
      return '';
    };

    const highlightActiveSiteByName = (siteName, activeChapterId = '') => {
      const targetIdx = currentSites.findIndex((s) => s.name === siteName);
      activeSiteIdx = targetIdx;
      svg.querySelectorAll('#ocr-atlas-markers .ocr-atlas-site-dot').forEach((el, i) => {
        el.style.opacity = i === targetIdx ? '1' : '0.45';
      });
      if (targetIdx >= 0) highlightActivePin(targetIdx);

      if (hasCityPlan && citySvg) {
        if (activeChapterId) updateCityEraOverlays(activeChapterId);
        const citySite = ROME_CITY_PLAN.sites[siteName];
        if (citySite) {
          setMapScale('city');
          highlightCityPin(siteName);
          const ch = tourData?.chapters?.[tourChIdx];
          const isFinale = activeChapterId === 'KT4' && ch && tourBeatIdx === ch.beats.length - 1;
          animateCityCameraTo(isFinale ? { x: ROME_CITY_PLAN.vbW / 2, y: ROME_CITY_PLAN.vbH / 2, w: ROME_CITY_PLAN.vbW } : citySite.cam, 950);
        } else {
          setMapScale('regional');
        }
      }
    };

    const setTourCaptionHtml = (beat, textStr, suffixHtml = '') => {
      if (!tourCapEl) return;
      tourCapEl.innerHTML = `<span class="ocr-tour-speaker-badge ${speakerBadgeClass(beat.voiceKey)}">${escHtml(beat.speakerLabel || 'Historian')}</span><span>${escHtml(textStr)}${suffixHtml}</span>`;
    };

    const updateTourPlayUI = () => {
      if (tourPlayBtn) {
        tourPlayBtn.textContent = tourPausedForDiscussion
          ? '▶ Continue'
          : (tourPlaying ? '⏸ Pause' : '▶ Play');
      }
      if (tourCcBtn) {
        tourCcBtn.classList.toggle('is-active', tourShowCC);
        tourCcBtn.setAttribute('aria-pressed', tourShowCC ? 'true' : 'false');
      }
      if (tourFullBtn) {
        tourFullBtn.classList.toggle('is-active', tourContinuous);
        tourFullBtn.setAttribute('aria-pressed', tourContinuous ? 'true' : 'false');
      }
      if (tourPauseWitnessBtn) {
        tourPauseWitnessBtn.classList.toggle('is-active', tourPauseOnWitness);
        tourPauseWitnessBtn.setAttribute('aria-pressed', tourPauseOnWitness ? 'true' : 'false');
      }
      if (tourCapEl) tourCapEl.hidden = !tourShowCC;
    };

    const showWitnessDiscussionPause = (beat) => {
      tourPlaying = false;
      tourPausedForDiscussion = true;
      cancelTourTimers();
      updateTourPlayUI();
      const bodyEl = listEl?.querySelector('.ocr-tour-plate-body');
      if (bodyEl && !bodyEl.querySelector('.ocr-tour-discuss-box')) {
        const promptText =
          beat.discussionPrompt ||
          'How does this primary witness compare with the other ancient accounts in this chapter?';
        const box = document.createElement('div');
        box.className = 'ocr-tour-discuss-box';
        box.innerHTML = `
          <div class="ocr-tour-discuss-eyebrow">Class Discussion • Paused on Witness</div>
          <div class="ocr-tour-discuss-prompt">${escHtml(promptText)}</div>
          <button type="button" class="ocr-tour-discuss-continue">▶ Continue Tour</button>
        `;
        box.querySelector('.ocr-tour-discuss-continue')?.addEventListener('click', () => {
          advanceTourBeat(1, false);
        });
        bodyEl.appendChild(box);
        box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
      if (tourCapEl) {
        setTourCaptionHtml(beat, 'Paused for Class Discussion — press Space or ▶ Continue when ready.', '');
      }
    };

    const handleTourBeatEnded = () => {
      if (tourProgEl) tourProgEl.style.width = '100%';
      const ch = tourData?.chapters?.[tourChIdx];
      const beat = ch?.beats?.[tourBeatIdx];
      if (!tourActive || !beat) return;
      if (tourPauseOnWitness && beat.plate?.kind === 'witness') {
        showWitnessDiscussionPause(beat);
        return;
      }
      if (!tourPlaying) return;
      tourAdvanceTimer = setTimeout(() => {
        advanceTourBeat(1, true);
      }, 550);
    };

    const syncTourPlaybackAt = (sec, isLivePlay = true) => {
      if (!tourActive || !tourData?.chapters?.[tourChIdx]) return;
      const ch = tourData.chapters[tourChIdx];
      const beat = ch.beats[tourBeatIdx];
      if (!beat) return;
      const dur = (tourAudio && Number.isFinite(tourAudio.duration) && tourAudio.duration > 0)
        ? tourAudio.duration
        : (Number(beat.durationSec) || 0);

      if (tourProgEl && dur > 0) {
        tourProgEl.style.width = `${Math.min(100, Math.max(0, (sec / dur) * 100)).toFixed(2)}%`;
      }

      // 1. Fire word-locked mid-beat mapCues[] (camera pan + pin pulse + route draw)
      if (Array.isArray(beat.mapCues) && beat.mapCues.length > 0) {
        beat.mapCues.forEach((cue, idx) => {
          const atSec = Number(cue.atSec ?? Infinity);
          if (sec >= atSec && !tourFiredCues.has(idx)) {
            tourFiredCues.add(idx);
            if (cue.highlightSite) highlightActiveSiteByName(cue.highlightSite, ch.id);
            if (cue.camera) animateCameraTo(cue.camera, 900);
            if (cue.routeProgress) applyTourRoutes(ch.id, { routeProgress: cue.routeProgress }, 1100);
          }
        });
      }

      // 2. Swap crisp single-chunk caption text
      const chunks = Array.isArray(beat.captionChunks) ? beat.captionChunks : [];
      if (chunks.length > 0 && tourCapEl) {
        let cIdx = chunks.findIndex((c) => sec >= c.startSec && sec < c.endSec);
        if (cIdx < 0) cIdx = sec >= chunks[chunks.length - 1].startSec ? chunks.length - 1 : 0;
        if (cIdx !== tourActiveCaptionIdx) {
          tourActiveCaptionIdx = cIdx;
          const notice = tourAutoplayNotice ? ' <strong style="color:#fbbf24;">(Click ▶ Play to hear narration)</strong>' : '';
          setTourCaptionHtml(beat, chunks[cIdx].text, notice);
        }
      }

      // 3. Phrase-by-phrase Witness quote illumination
      const qChunks = Array.isArray(beat.plate?.quoteChunks) ? beat.plate.quoteChunks : [];
      const quoteEl = listEl?.querySelector('.ocr-tour-plate-quote');
      if (quoteEl && qChunks.length > 0) {
        quoteEl.classList.toggle('is-karaoke', isLivePlay);
        if (!isLivePlay) {
          quoteEl.querySelectorAll('.ocr-tour-qphrase').forEach((sp) => {
            sp.classList.remove('is-current', 'is-spoken');
          });
          tourActiveQuoteIdx = -1;
        } else {
          let qIdx = qChunks.findIndex((q) => sec >= q.startSec && sec < q.endSec);
          if (qIdx < 0) qIdx = sec >= qChunks[qChunks.length - 1].startSec ? qChunks.length - 1 : 0;
          if (qIdx !== tourActiveQuoteIdx) {
            tourActiveQuoteIdx = qIdx;
            quoteEl.querySelectorAll('.ocr-tour-qphrase').forEach((sp, i) => {
              sp.classList.toggle('is-current', i === qIdx);
              sp.classList.toggle('is-spoken', i < qIdx);
            });
          }
        }
      }
    };

    const startTourSyncLoop = () => {
      if (tourRafSync) { cancelAnimationFrame(tourRafSync); tourRafSync = 0; }
      const tick = () => {
        if (!modal.isConnected || !tourActive || !tourPlaying) {
          tourRafSync = 0;
          return;
        }
        if (tourAudio && !tourAudio.paused) {
          syncTourPlaybackAt(tourAudio.currentTime || 0, true);
        }
        tourRafSync = requestAnimationFrame(tick);
      };
      tourRafSync = requestAnimationFrame(tick);
    };

    const renderTourBeat = (chIdx, beatIdx, autoPlay = true) => {
      if (!tourData || !tourData.chapters?.length) return;
      cancelTourTimers();
      tourPausedForDiscussion = false;
      tourAutoplayNotice = false;
      tourFiredCues = new Set();
      tourActiveCaptionIdx = -1;
      tourActiveQuoteIdx = -1;
      tourChIdx = Math.max(0, Math.min(tourData.chapters.length - 1, chIdx));
      const ch = tourData.chapters[tourChIdx];
      tourBeatIdx = Math.max(0, Math.min(ch.beats.length - 1, beatIdx));
      const beat = ch.beats[tourBeatIdx];

      // Reset route baseline when starting a new chapter fresh
      if (tourBeatIdx === 0) {
        tourPrevProgress = {};
      }

      // Show full campaign routes/sites silently so prior chapters stay softly visible
      if (currentEra !== 'all') {
        renderEra('all');
      } else if (popupSlot) {
        popupSlot.innerHTML = '';
      }

      // Update chapter pills
      if (tourChBar) {
        tourChBar.innerHTML = tourData.chapters
          .map(
            (c, i) => `
          <button type="button" class="ocr-tour-ch-btn${i === tourChIdx ? ' is-active' : ''}" data-tour-ch="${i}" style="--ch-col:${escHtml(c.color || '#d97706')};">
            ${escHtml(c.id)}
          </button>`,
          )
          .join('');
        tourChBar.querySelectorAll('[data-tour-ch]').forEach((b) => {
          b.addEventListener('click', () => {
            tourPrevProgress = {};
            renderTourBeat(Number(b.getAttribute('data-tour-ch')), 0, true);
          });
        });
      }

      // Highlight active site pin & dim others softly
      highlightActiveSiteByName(beat.highlightSite, ch.id);

      // Update right-hand archival Witness / Artefact Plate + chapter beat index
      if (listEl) {
        const plate = beat.plate || {};
        const isWitness = plate.kind === 'witness';
        const imgHtml = plate.image
          ? `<div class="ocr-tour-plate-img-wrap"><img src="${escHtml(plate.image)}" alt="${escHtml(plate.title || beat.highlightSite)}" loading="eager"/></div>`
          : '';
        const qChunks = Array.isArray(plate.quoteChunks) ? plate.quoteChunks : [];
        const quoteInner = qChunks.length > 0
          ? qChunks.map((q, qi) => `<span class="ocr-tour-qphrase" data-q-idx="${qi}">${escHtml(q.text)}</span>`).join(' ')
          : escHtml(plate.quote || '');
        const quoteHtml = plate.quote
          ? `<blockquote class="ocr-tour-plate-quote">“${quoteInner}”</blockquote>`
          : '';
        const spkHtml = plate.speaker ? `<div class="ocr-tour-plate-speaker">— ${escHtml(plate.speaker)}</div>` : '';
        const noteHtml = plate.note ? `<div class="ocr-tour-plate-note">${escHtml(plate.note)}</div>` : '';
        const credHtml = plate.credit ? `<div class="ocr-tour-plate-credit">${escHtml(plate.credit)}</div>` : '';

        listEl.innerHTML = `
          <div style="font-size:0.68rem;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#fbbf24;display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span>${escHtml(ch.id)}: ${escHtml(ch.title)}</span>
            <span style="color:#94a3b8;">${escHtml(ch.years)}</span>
          </div>
          <div class="ocr-tour-plate${isWitness ? ' is-witness' : ''}">
            ${imgHtml}
            <div class="ocr-tour-plate-body">
              <div class="ocr-tour-plate-eyebrow">${isWitness ? 'Ancient Witness' : 'Archival Plate'}</div>
              <h2 class="ocr-tour-plate-title">${escHtml(plate.title || beat.highlightSite || ch.title)}</h2>
              ${plate.locus ? `<div class="ocr-tour-plate-locus">${escHtml(plate.locus)}</div>` : ''}
              ${quoteHtml}${spkHtml}${noteHtml}${credHtml}
            </div>
          </div>
          <div class="ocr-tour-beat-list">
            ${ch.beats
              .map(
                (bt, bi) => `
              <button type="button" class="ocr-tour-beat-btn${bi === tourBeatIdx ? ' is-active' : ''}" data-tour-beat="${bi}">
                <span>${bi + 1}. ${escHtml(bt.label || bt.highlightSite || bt.plate?.title || bt.id)}</span>
                <span style="font-size:0.66rem;opacity:0.8;">${bt.durationSec ? `${Math.round(bt.durationSec)}s` : ''}</span>
              </button>`,
              )
              .join('')}
          </div>
        `;
        listEl.querySelectorAll('[data-tour-beat]').forEach((b) => {
          b.addEventListener('click', () => renderTourBeat(tourChIdx, Number(b.getAttribute('data-tour-beat')), true));
        });
      }

      // Update caption strip (single-chunk when Whisper captionChunks exist) & beat counter
      const initialCap = Array.isArray(beat.captionChunks) && beat.captionChunks.length > 0
        ? beat.captionChunks[0].text
        : beat.text;
      if (tourCapEl) {
        tourActiveCaptionIdx = 0;
        const notice = tourAutoplayNotice ? ' <span style="color:#fbbf24;font-weight:700;">(Click ▶ Play to hear narration)</span>' : '';
        setTourCaptionHtml(beat, initialCap, notice);
      }
      if (tourMetaEl) {
        const totalBeats = tourData.chapters.reduce((s, c) => s + c.beats.length, 0);
        const flatIdx = tourData.chapters.slice(0, tourChIdx).reduce((s, c) => s + c.beats.length, 0) + tourBeatIdx + 1;
        tourMetaEl.textContent = `${ch.id} • Beat ${flatIdx} / ${totalBeats}`;
      }

      // Animate camera & route drawing
      animateCameraTo(beat.camera, 1050);
      const routeAnimMs = Math.min(Math.max(1200, (beat.durationSec || 6) * 650), 3200);
      applyTourRoutes(ch.id, beat, routeAnimMs);

      // Load & play audio (guard async play() promise against stale beat switches)
      const myPlaySeq = ++tourPlaySeq;
      stopTourAudio();
      tourAutoplayNotice = false;
      if (autoPlay && beat.audioSrc) {
        if (!tourAudio) {
          tourAudio = new Audio();
          tourAudio.preload = 'auto';
          tourAudio.addEventListener('timeupdate', () => {
            if (!tourActive || !tourAudio.duration) return;
            syncTourPlaybackAt(tourAudio.currentTime || 0, !tourAudio.paused);
          });
          tourAudio.addEventListener('ended', handleTourBeatEnded);
        }
        tourAudio.src = resolveAudioUrl(beat.audioSrc);
        tourPlaying = true;
        updateTourPlayUI();
        syncTourPlaybackAt(0, true);
        tourAudio.play().then(() => {
          if (myPlaySeq !== tourPlaySeq) return;
          if (tourActive && tourPlaying) startTourSyncLoop();
        }).catch(() => {
          if (myPlaySeq !== tourPlaySeq || !tourActive) return;
          tourPlaying = false;
          tourAutoplayNotice = true;
          updateTourPlayUI();
          syncTourPlaybackAt(0, false);
          setTourCaptionHtml(beat, initialCap, ' <strong style="color:#fbbf24;">(Click ▶ Play to hear narration)</strong>');
        });
      } else {
        tourPlaying = false;
        updateTourPlayUI();
        syncTourPlaybackAt(0, false);
      }
    };

    const advanceTourBeat = (delta, fromAutoEnd = false) => {
      if (!tourData) return;
      const ch = tourData.chapters[tourChIdx];
      const nextBeat = tourBeatIdx + delta;
      if (nextBeat >= 0 && nextBeat < ch.beats.length) {
        renderTourBeat(tourChIdx, nextBeat, true);
      } else if (delta > 0 && nextBeat >= ch.beats.length) {
        if (fromAutoEnd && !tourContinuous) {
          tourPlaying = false;
          updateTourPlayUI();
          return;
        }
        if (tourChIdx + 1 < tourData.chapters.length) {
          renderTourBeat(tourChIdx + 1, 0, true);
        } else {
          tourPlaying = false;
          updateTourPlayUI();
        }
      } else if (delta < 0 && nextBeat < 0 && tourChIdx > 0) {
        const prevCh = tourData.chapters[tourChIdx - 1];
        renderTourBeat(tourChIdx - 1, prevCh.beats.length - 1, true);
      }
    };

    const exitTourMode = (restoreEra = true) => {
      if (!tourActive) return;
      tourActive = false;
      tourPlaying = false;
      cancelTourTimers();
      if (cityRafCamera) { cancelAnimationFrame(cityRafCamera); cityRafCamera = 0; }
      stopTourAudio();
      shellEl?.classList.remove('is-tour-active');
      if (tourDockEl) tourDockEl.hidden = true;
      if (hasCityPlan) resetCityPins();
      if (restoreEra) {
        const chId = tourData?.chapters?.[tourChIdx]?.id || startEra;
        modal.querySelectorAll('.ocr-atlas-era-btn').forEach((b) => {
          b.setAttribute('aria-pressed', b.getAttribute('data-era') === chId ? 'true' : 'false');
        });
        renderEra(chId);
      }
    };

    const enterTourMode = (startChapterId = '') => {
      if (!tourData || !tourData.chapters?.length) return;
      tourActive = true;
      tourPrevProgress = {};
      const chIdx = Math.max(0, tourData.chapters.findIndex((c) => c.id === (startChapterId || currentEra)));
      shellEl?.classList.add('is-tour-active');
      if (tourDockEl) tourDockEl.hidden = false;
      renderTourBeat(chIdx, 0, true);
    };

    const toggleTourPlay = () => {
      if (!tourActive) return;
      if (tourPausedForDiscussion) {
        advanceTourBeat(1, false);
        return;
      }
      if (tourPlaying) {
        tourPlaying = false;
        cancelTourTimers();
        tourAudio?.pause();
        updateTourPlayUI();
      } else {
        tourPlaying = true;
        tourAutoplayNotice = false;
        updateTourPlayUI();
        if (tourAudio && tourAudio.src) {
          tourAudio.play().then(() => {
            if (tourActive && tourPlaying) startTourSyncLoop();
          }).catch(() => {
            tourPlaying = false;
            updateTourPlayUI();
          });
        } else {
          renderTourBeat(tourChIdx, tourBeatIdx, true);
        }
      }
    };

    tourLaunchBtn?.addEventListener('click', () => enterTourMode(currentEra === 'all' ? '' : currentEra));
    tourExitBtn?.addEventListener('click', () => exitTourMode(true));
    tourPrevBtn?.addEventListener('click', () => advanceTourBeat(-1, false));
    tourNextBtn?.addEventListener('click', () => advanceTourBeat(1, false));
    tourPlayBtn?.addEventListener('click', toggleTourPlay);
    tourCcBtn?.addEventListener('click', () => {
      tourShowCC = !tourShowCC;
      updateTourPlayUI();
    });
    tourFullBtn?.addEventListener('click', () => {
      tourContinuous = !tourContinuous;
      updateTourPlayUI();
    });
    tourPauseWitnessBtn?.addEventListener('click', () => {
      tourPauseOnWitness = !tourPauseOnWitness;
      updateTourPlayUI();
    });

    // Clickable progress-bar scrubbing within the active beat
    tourProgTrackEl?.addEventListener('click', (e) => {
      if (!tourActive || !tourAudio || !Number.isFinite(tourAudio.duration) || tourAudio.duration <= 0) return;
      const rect = tourProgTrackEl.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const newSec = ratio * tourAudio.duration;
      tourFiredCues = new Set();
      tourActiveCaptionIdx = -1;
      tourActiveQuoteIdx = -1;
      tourAudio.currentTime = newSec;
      syncTourPlaybackAt(newSec, true);
    });

    // Keyboard shortcuts while Guided Tour is active
    const onTourKeydown = (e) => {
      if (!tourActive || !modal.isConnected) return;
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        advanceTourBeat(-1, false);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        advanceTourBeat(1, false);
      } else if ((e.key === ' ' || e.code === 'Space') && tag !== 'button' && tag !== 'a') {
        e.preventDefault();
        toggleTourPlay();
      }
    };
    window.addEventListener('keydown', onTourKeydown);

    // Expose tiny dev/QA/export hook on the dialog element without polluting global window
    modal.__ocrAtlasTour = {
      enter: enterTourMode,
      goTo: renderTourBeat,
      exit: exitTourMode,
      setPauseOnWitness: (val) => {
        tourPauseOnWitness = Boolean(val);
        updateTourPlayUI();
      },
      triggerBeatEnd: handleTourBeatEnded,
      setExportMode: (val) => {
        const on = Boolean(val);
        modal.classList.toggle('is-export-mode', on);
        shellEl?.classList.toggle('is-export-mode', on);
      },
      getMapScale: () => mapScale,
      setMapScale,
      simulateTime: (sec) => {
        tourFiredCues = new Set();
        tourActiveCaptionIdx = -1;
        tourActiveQuoteIdx = -1;
        syncTourPlaybackAt(Number(sec) || 0, true);
      },
    };

    loadOcrAtlasTour(unitId).then((t) => {
      if (!modal.isConnected || !t?.chapters?.length) return;
      tourData = t;
      if (tourLaunchBtn) tourLaunchBtn.hidden = false;
    });

    windowCleanup = () => {
      cancelTourTimers();
      if (cityRafCamera) { cancelAnimationFrame(cityRafCamera); cityRafCamera = 0; }
      stopTourAudio();
      window.removeEventListener('keydown', onTourKeydown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
    activeAtlasCleanup = windowCleanup;

    renderEra(startEra);

    modal.querySelectorAll('.ocr-atlas-era-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetEra = btn.getAttribute('data-era') || 'all';
        modal.querySelectorAll('.ocr-atlas-era-btn').forEach((b) => {
          b.setAttribute('aria-pressed', b.getAttribute('data-era') === targetEra ? 'true' : 'false');
        });
        btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        renderEra(targetEra);
      });
    });
  } catch (err) {
    const mapEl = modal.querySelector('#ocr-atlas-map-canvas');
    if (mapEl) {
      mapEl.innerHTML = `<div style="padding:24px;color:#991b1b;">Unable to load offline Natural Earth coastlines (${escHtml(err?.message || 'error')}).</div>`;
    }
  }
}

if (typeof window !== 'undefined') {
  window.openOcrAncientAtlas = openOcrAncientAtlasModal;
}
