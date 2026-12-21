/**
 * src/ocr_ancient_atlas.js
 *
 * Interactive Classical World Historical Atlas for Cambridge OCR GCSE (9–1) Ancient History (J198).
 * Uses 100% self-hosted Natural Earth 50m physical coastline data (`/data/ocr_atlas_land_50m.json`)
 * rendered as an interactive SVG map — zero modern border clutter, zero external CDN or tile-server pings.
 */

let landDataPromise = null;
let activeAtlasCleanup = null;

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

export const OCR_ATLAS_CONFIGS = {
  ocr_persian_empire: {
    title: 'Interactive Persian Empire Atlas (559–465 BC)',
    subtitle: 'Trace Achaemenid expansion from highland Persis across Lydia, Babylon, Egypt, and mainland Greece',
    center: [34.5, 41.5],
    zoom: 5,
    eras: [
      { id: 'all', label: 'All Eras (559–465 BC)', color: '#9a3412' },
      { id: 'KT1', label: 'KT1: Cyrus (559–530 BC)', color: '#ea580c' },
      { id: 'KT2', label: 'KT2: Cambyses (530–522 BC)', color: '#d97706' },
      { id: 'KT3', label: 'KT3: Darius I (522–486 BC)', color: '#2563eb' },
      { id: 'KT4', label: 'KT4: Xerxes I (486–465 BC)', color: '#7c3aed' },
    ],
    routes: [
      {
        era: 'KT1',
        color: '#ea580c',
        label: 'Cyrus’ Conquests (Anshan → Ecbatana → Sardis → Opis & Babylon → Pasargadae → Massagetae Steppe)',
        coords: [
          [30.01, 52.41], // Anshan
          [34.80, 48.51], // Ecbatana
          [39.88, 34.80], // Pteria / Halys
          [38.49, 28.04], // Sardis
          [33.18, 44.70], // Opis
          [32.54, 44.42], // Babylon
          [30.19, 53.17], // Pasargadae
          [41.50, 61.00], // Jaxartes / Massagetae Steppe
        ],
      },
      {
        era: 'KT2',
        color: '#d97706',
        label: 'Cambyses II’s Invasion of Egypt & 522 BC Crisis (Gaza → Pelusium → Sais & Memphis → Siwa → Bisitun)',
        coords: [
          [32.19, 48.25], // Susa
          [31.50, 34.47], // Gaza
          [31.04, 32.55], // Pelusium
          [30.96, 30.77], // Sais
          [29.85, 31.25], // Memphis & Saqqara
          [29.20, 25.52], // Siwa Oasis
          [34.39, 47.43], // Bisitun / Sikayauvati
        ],
      },
      {
        era: 'KT3',
        color: '#2563eb',
        label: 'Darius I’s Royal Road & 490 BC Marathon Expedition',
        coords: [
          [29.93, 52.89], // Persepolis
          [32.19, 48.25], // Susa
          [34.39, 47.43], // Bisitun
          [38.49, 28.04], // Sardis
          [37.53, 27.28], // Miletus
          [38.15, 23.97], // Marathon
        ],
      },
      {
        era: 'KT4',
        color: '#7c3aed',
        label: 'Xerxes I’s 480–479 BC Invasion of Greece',
        coords: [
          [38.49, 28.04], // Sardis
          [40.15, 26.40], // Hellespont
          [38.80, 22.54], // Thermopylae
          [37.97, 23.73], // Athens
          [37.95, 23.56], // Salamis
          [38.22, 23.27], // Plataea
        ],
      },
    ],
    sites: [
      {
        name: 'Anshan (Persis)',
        modern: 'Tall-e Malyan, Southern Iran',
        date: '559 BC',
        era: 'KT1',
        lat: 30.01,
        lng: 52.41,
        summary: 'Highland homeland where Cyrus II succeeded as tributary vassal king beneath the Median Empire.',
      },
      {
        name: 'Pasargadae',
        modern: 'Fars Province, Iran',
        date: 'c. 546–530 BC',
        era: 'KT1',
        lat: 30.19,
        lng: 53.17,
        summary: 'Cyrus’ monumental garden-palace capital and stepped limestone tomb.',
      },
      {
        name: 'Ecbatana',
        modern: 'Hamadan, Western Iran',
        date: '550 BC',
        era: 'KT1',
        lat: 34.80,
        lng: 48.51,
        summary: 'Mountain capital of King Astyages; captured by Cyrus after Astyages’ Median army mutinied (Nabonidus Chronicle).',
      },
      {
        name: 'Pteria & Halys River',
        modern: 'Central Anatolia, Turkey',
        date: 'c. 547 BC',
        era: 'KT1',
        lat: 39.88,
        lng: 34.80,
        summary: 'Frontier river crossed by King Croesus after misreading Delphi’s oracle; site of the drawn autumn battle.',
      },
      {
        name: 'Sardis (Lydia)',
        modern: 'Sart, Western Turkey',
        date: 'c. 546 BC',
        era: 'KT1',
        lat: 38.49,
        lng: 28.04,
        summary: 'Gold-rich Lydian capital on the Pactolus; fell to Cyrus after his winter march, Thymbra camel stratagem, and 14-day cliff siege.',
      },
      {
        name: 'Opis on the Tigris',
        modern: 'Near Baghdad, Iraq',
        date: 'Autumn 539 BC',
        era: 'KT1',
        lat: 33.18,
        lng: 44.70,
        summary: 'Decisive pitched battle on the Tigris where Cyrus crushed King Nabonidus’ Babylonian field army before Ugbaru entered Babylon.',
      },
      {
        name: 'Babylon',
        modern: 'South of Baghdad, Iraq',
        date: '539 BC',
        era: 'KT1',
        lat: 32.54,
        lng: 44.42,
        summary: 'Entered without street battle after Opis; home of Marduk’s Esagila shrine, the Cyrus Cylinder, and the 538 BC Jewish Edict of Restoration.',
      },
      {
        name: 'Massagetae Steppe Frontier',
        modern: 'East of the Caspian / Jaxartes, Central Asia',
        date: '530 BC',
        era: 'KT1',
        lat: 41.50,
        lng: 61.00,
        summary: 'North-eastern nomadic frontier where Herodotus 1.214 places Cyrus’ fatal battle against Queen Tomyris of the Massagetae.',
      },
      {
        name: 'Pelusium & Sinai Crossing',
        modern: 'Eastern Nile Delta, Egypt',
        date: 'Spring 525 BC',
        era: 'KT2',
        lat: 31.04,
        lng: 32.55,
        summary: 'After crossing the waterless Sinai using Arabian camel-skins (advised by Phanes), Cambyses routed Psammetichus III here.',
      },
      {
        name: 'Sais (Temple of Neith)',
        modern: 'Sa el-Hagar, Western Nile Delta',
        date: '525–522 BC',
        era: 'KT2',
        lat: 30.96,
        lng: 30.77,
        summary: 'Saite royal city where Admiral Udjahorresnet composed Cambyses’ title "Mesuti-Re" and persuaded him to purify Neith’s temple.',
      },
      {
        name: 'Memphis & Serapeum of Saqqara',
        modern: 'South of Cairo, Egypt',
        date: '525–524 BC',
        era: 'KT2',
        lat: 29.85,
        lng: 31.25,
        summary: 'Besieged capital of Egypt; nearby Saqqara’s Year 6 Apis Epitaph Stele proves Cambyses buried the Apis bull in pharaonic state.',
      },
      {
        name: 'Siwa Oasis (Oracle of Amun)',
        modern: 'Western Desert, Egypt',
        date: 'c. 524 BC',
        era: 'KT2',
        lat: 29.20,
        lng: 25.52,
        summary: 'Desert sanctuary towards which Herodotus 3.26 claims Cambyses dispatched 50,000 troops who vanished in a sandstorm.',
      },
      {
        name: 'Bisitun Rock',
        modern: 'Kermanshah Province, Iran',
        date: 'c. 520 BC',
        era: 'KT3',
        lat: 34.39,
        lng: 47.43,
        summary: 'Trilingual cliff inscription where Darius I justified overthrowing Bardiya/Gaumata and crushing nine rebellions.',
      },
      {
        name: 'Susa & Persepolis',
        modern: 'Khuzestan & Fars, Iran',
        date: 'c. 518–465 BC',
        era: 'KT3',
        lat: 29.93,
        lng: 52.89,
        summary: 'Ceremonial and administrative heart of Darius I and Xerxes I’s empire, linked to Sardis by the 1,600-mile Royal Road.',
      },
      {
        name: 'Miletus (Ionia)',
        modern: 'Aegean Coast, Turkey',
        date: '499–494 BC',
        era: 'KT3',
        lat: 37.53,
        lng: 27.28,
        summary: 'Epicentre of the Ionian Revolt against Darius I; its sack after Lade triggered Darius’ invasion of Greece.',
      },
      {
        name: 'Marathon',
        modern: 'Attica, Greece',
        date: '490 BC',
        era: 'KT3',
        lat: 38.15,
        lng: 23.97,
        summary: 'Athenian and Plataean hoplites defeated Darius I’s amphibious expedition under Datis and Artaphernes.',
      },
      {
        name: 'Hellespont Bridges',
        modern: 'Dardanelles Strait, Turkey',
        date: '480 BC',
        era: 'KT4',
        lat: 40.15,
        lng: 26.40,
        summary: 'Pontoon bridges built by Xerxes I to march his vast multi-ethnic army from Asia into Europe.',
      },
      {
        name: 'Egyptian Red Sea Canal',
        modern: 'Wadi Tumilat / Suez Isthmus, Egypt',
        date: 'c. 500–497 BC',
        era: 'KT3',
        lat: 30.55,
        lng: 32.25,
        summary: 'Completed by Darius I linking the eastern Nile to the Red Sea so cargo ships sailed directly from Egypt to Persia.',
      },
      {
        name: 'Indus Valley (Hindush)',
        modern: 'Pakistan / NW India',
        date: 'c. 518 BC',
        era: 'KT3',
        lat: 28.90,
        lng: 70.50,
        summary: 'Explored by Skylax of Caryanda and annexed by Darius I—paying 360 talents of gold dust annually as Persia’s richest satrapy.',
      },
      {
        name: 'Danube Bridge & Scythian Steppe',
        modern: 'Lower Danube, Romania / Ukraine',
        date: 'c. 513 BC',
        era: 'KT3',
        lat: 45.22,
        lng: 28.75,
        summary: 'Guarded by Histiaeus of Miletus while nomadic Scythian scorched-earth tactics forced Darius back after securing Thrace and Macedon.',
      },
      {
        name: 'Naxos, Delos & Eretria',
        modern: 'Cyclades & Euboea, Greece',
        date: '499 & 490 BC',
        era: 'KT3',
        lat: 38.39,
        lng: 23.79,
        summary: 'Failed 499 BC Naxos siege sparked the Ionian Revolt; in 490 BC Datis burned Naxos, honoured Delos, and burned Eretria for Sardis.',
      },
      {
        name: 'Mount Athos Canal',
        modern: 'Chalkidiki Peninsula, Northern Greece',
        date: '492 & 483–480 BC',
        era: 'KT4',
        lat: 40.37,
        lng: 23.92,
        summary: 'Site of Mardonius’ 300-ship storm wreck in 492 BC; Xerxes cut a 1.2-mile two-trireme canal across its neck for 480 BC.',
      },
      {
        name: 'Thermopylae & Artemisium',
        modern: 'Malis & Northern Euboea, Greece',
        date: 'August 480 BC',
        era: 'KT4',
        lat: 38.80,
        lng: 22.54,
        summary: 'Twin land-sea bottleneck held two days by Leonidas until Ephialtes betrayed the Anopaea mountain path on Day 3.',
      },
      {
        name: 'Athens & Straits of Salamis',
        modern: 'Attica & Saronic Gulf, Greece',
        date: 'September 480 BC',
        era: 'KT4',
        lat: 37.95,
        lng: 23.56,
        summary: 'Xerxes burned the evacuated Acropolis to avenge Sardis, then lost his jammed fleet in the narrow Straits of Salamis.',
      },
      {
        name: 'Plataea',
        modern: 'Boeotia, Greece',
        date: '479 BC',
        era: 'KT4',
        lat: 38.22,
        lng: 23.27,
        summary: 'Decisive Greek hoplite victory under Pausanias killing Mardonius on the same reported day as Mycale.',
      },
      {
        name: 'River Eurymedon',
        modern: 'Köprüçay, Pamphylia, Southern Turkey',
        date: 'c. 469/466 BC',
        era: 'KT4',
        lat: 36.83,
        lng: 31.17,
        summary: 'Athenian general Cimon captured 200 Persian ships and routed the land camp on one day—linked to Plutarch’s debated "famous peace".',
      },
    ],
  },

  ocr_alexander: {
    title: 'Interactive Alexander the Great Campaign Atlas (356–323 BC)',
    subtitle: 'Follow Alexander’s 3,000-mile march from Pella across Asia Minor, Egypt, Persia, Bactria, and India',
    center: [34.5, 44.0],
    zoom: 4,
    eras: [
      { id: 'all', label: 'Full Campaign (356–323 BC)', color: '#9a3412' },
      { id: 'KT1', label: 'KT1: Macedon & Greece (356–334 BC)', color: '#d97706' },
      { id: 'KT2', label: 'KT2: Persia & Egypt (334–330 BC)', color: '#dc2626' },
      { id: 'KT3', label: 'KT3: Bactria & India (330–325 BC)', color: '#4f46e5' },
      { id: 'KT4', label: 'KT4: Return & Babylon (325–323 BC)', color: '#0d9488' },
    ],
    routes: [
      {
        era: 'KT1',
        color: '#d97706',
        label: 'Youth, Mieza & Chaeronea (356–336 BC)',
        coords: [
          [40.76, 22.52], // Pella
          [40.64, 22.12], // Mieza
          [38.49, 22.84], // Chaeronea
        ],
      },
      {
        era: 'KT2',
        color: '#dc2626',
        label: 'Conquest of Asia Minor, Egypt & Persia (334–330 BC)',
        coords: [
          [40.76, 22.52], // Pella
          [40.23, 27.24], // Granicus
          [39.65, 31.99], // Gordium
          [36.84, 36.16], // Issus
          [33.27, 35.20], // Tyre
          [29.20, 25.52], // Siwah Oasis
          [36.36, 43.25], // Gaugamela
          [32.54, 44.42], // Babylon
          [29.93, 52.89], // Persepolis
        ],
      },
      {
        era: 'KT3',
        color: '#4f46e5',
        label: 'Eastern Campaigns: Maracanda to River Hyphasis (330–325 BC)',
        coords: [
          [29.93, 52.89], // Persepolis
          [39.65, 66.97], // Maracanda
          [34.77, 72.76], // Rock of Aornus
          [31.50, 75.00], // River Hyphasis
        ],
      },
      {
        era: 'KT4',
        color: '#0d9488',
        label: 'Gedrosian Desert Return, Susa & Babylon (325–323 BC)',
        coords: [
          [31.50, 75.00], // Hyphasis
          [25.60, 64.00], // Gedrosian Desert
          [32.19, 48.25], // Susa
          [32.54, 44.42], // Babylon
        ],
      },
    ],
    sites: [
      {
        name: 'Pella & Mieza',
        modern: 'Central Macedonia, Greece',
        date: '356–340 BC',
        era: 'KT1',
        lat: 40.76,
        lng: 22.52,
        summary: 'Royal capital where Alexander was born to Philip II and Olympias, tamed Bucephalas, and studied under Aristotle at Mieza.',
      },
      {
        name: 'Chaeronea',
        modern: 'Boeotia, Greece',
        date: '338 BC',
        era: 'KT1',
        lat: 38.49,
        lng: 22.84,
        summary: 'Eighteen-year-old Alexander led the Companion cavalry charge breaking the Theban Sacred Band.',
      },
      {
        name: 'River Granicus',
        modern: 'Biga Çayı, NW Turkey',
        date: '334 BC',
        era: 'KT2',
        lat: 40.23,
        lng: 27.24,
        summary: 'First victory over Persian satraps; Cleitus the Black saved Alexander’s life in the river melee (Arrian 1.14–16).',
      },
      {
        name: 'Gordium',
        modern: 'Yassıhöyük, Central Turkey',
        date: '333 BC',
        era: 'KT2',
        lat: 39.65,
        lng: 31.99,
        summary: 'Alexander solved the prophecy of the Gordian Knot—promising lordship over Asia (Arrian 2.3).',
      },
      {
        name: 'Battle of Issus',
        modern: 'Hatay, Southern Turkey',
        date: '333 BC',
        era: 'KT2',
        lat: 36.84,
        lng: 36.16,
        summary: 'First clash against King Darius III in person; immortalised in the Pompeii Mosaic and Alexander Sarcophagus.',
      },
      {
        name: 'Siege of Tyre',
        modern: 'Sur, Southern Lebanon',
        date: '332 BC',
        era: 'KT2',
        lat: 33.27,
        lng: 35.20,
        summary: 'Seven-month siege building a half-mile mole across the sea to storm the Phoenician island fortress (Arrian 2.24).',
      },
      {
        name: 'Oracle of Siwah Oasis',
        modern: 'Western Desert, Egypt',
        date: '331 BC',
        era: 'KT2',
        lat: 29.20,
        lng: 25.52,
        summary: 'Priests of Zeus Ammon greeted Alexander as "son of Zeus", reinforcing Olympias’ birth myths and Lysimachus’ ram’s-horn coinage.',
      },
      {
        name: 'Battle of Gaugamela',
        modern: 'Near Erbil, Northern Iraq',
        date: '331 BC',
        era: 'KT2',
        lat: 36.36,
        lng: 43.25,
        summary: 'Decisive defeat of Darius III’s empire recorded on the Babylonian Astronomical Diary (Plutarch 31–33; Arrian 3.9–15).',
      },
      {
        name: 'Persepolis',
        modern: 'Fars Province, Iran',
        date: '330 BC',
        era: 'KT2',
        lat: 29.93,
        lng: 52.89,
        summary: 'Ceremonial Persian capital burned after a drunken banquet—revenge for Athens or Thais’ torch (Plutarch 38; Arrian 3.18).',
      },
      {
        name: 'Maracanda (Samarkand)',
        modern: 'Uzbekistan',
        date: '328 BC',
        era: 'KT3',
        lat: 39.65,
        lng: 66.97,
        summary: 'Site of the drunken banquet where Alexander speared his friend Cleitus the Black after tensions over Persian customs.',
      },
      {
        name: 'Rock of Aornus & River Hyphasis',
        modern: 'Northern Pakistan / Punjab',
        date: '327–326 BC',
        era: 'KT3',
        lat: 34.77,
        lng: 72.76,
        summary: 'Alexander stormed Aornus to surpass Heracles (Arrian 4.28–30) before his exhausted army mutinied at the River Hyphasis.',
      },
      {
        name: 'Gedrosian Desert',
        modern: 'Makran Coast, Southern Pakistan/Iran',
        date: '325 BC',
        era: 'KT4',
        lat: 25.60,
        lng: 64.00,
        summary: 'Catastrophic desert return march costing thousands of camp followers and soldiers.',
      },
      {
        name: 'Susa & Babylon',
        modern: 'Iran & Iraq',
        date: '324–323 BC',
        era: 'KT4',
        lat: 32.54,
        lng: 44.42,
        summary: 'Mass Persian-Macedonian weddings at Susa (Arrian 7.4), Opis mutiny, and Alexander’s death in Babylon aged 32 (June 323 BC).',
      },
    ],
  },

  ocr_foundations_of_rome: {
    title: 'Interactive Foundations of Rome Atlas (753–440 BC)',
    subtitle: 'Explore Rome’s Seven Hills, Tiber crossing, Etruscan neighbours, and early Republican battlegrounds of Latium',
    center: [41.95, 12.45],
    zoom: 8,
    eras: [
      { id: 'all', label: 'All Sites (753–440 BC)', color: '#b91c1c' },
      { id: 'KT1', label: 'KT1: Legendary Kings (753–616 BC)', color: '#ea580c' },
      { id: 'KT2', label: 'KT2: Etruscan Kings (616–509 BC)', color: '#b91c1c' },
      { id: 'KT3', label: 'KT3: Early Republic (509–494 BC)', color: '#2563eb' },
      { id: 'KT4', label: 'KT4: Struggle of Orders (494–440 BC)', color: '#059669' },
    ],
    routes: [
      {
        era: 'KT1',
        color: '#ea580c',
        label: 'Early Roman Expansion along Latium & Tiber (Alba Longa → Palatine Rome → Fidenae/Veii → Ostia)',
        coords: [
          [41.75, 12.65], // Alba Longa
          [41.89, 12.48], // Palatine Rome
          [41.98, 12.51], // Fidenae
          [42.02, 12.40], // Veii
          [41.89, 12.48], // Rome
          [41.76, 12.29], // Ostia
        ],
      },
      {
        era: 'KT2',
        color: '#b91c1c',
        label: 'Etruscan Corridor into Latium (Vulci & Tarquinii → Caere/Pyrgi → Capitoline Rome → Gabii & Suessa Pometia)',
        coords: [
          [42.42, 11.63], // Vulci (Mastarna)
          [42.25, 11.76], // Tarquinii
          [42.00, 12.10], // Caere / Pyrgi
          [41.89, 12.48], // Rome
          [41.89, 12.72], // Gabii
          [41.60, 12.88], // Suessa Pometia / Pomptine Plain
        ],
      },
      {
        era: 'KT3',
        color: '#2563eb',
        label: 'Wars to Defend the Infant Republic (Clusium → Janiculum & Silva Arsia → Rome → Lake Regillus)',
        coords: [
          [43.01, 11.95], // Clusium (Lars Porsena)
          [41.89, 12.46], // Janiculum & Silva Arsia
          [41.89, 12.48], // Rome
          [41.83, 12.70], // Lake Regillus
          [41.52, 12.78], // Satricum
        ],
      },
      {
        era: 'KT4',
        color: '#059669',
        label: 'Plebeian Secessions & Frontier Campaigns (Forum Romanum ↔ Mons Sacer & Aventine → Algidus Pass / Volscian Frontier)',
        coords: [
          [41.89, 12.48], // Forum Romanum
          [41.94, 12.53], // Mons Sacer
          [41.88, 12.48], // Aventine Hill
          [41.74, 12.80], // Mount Algidus (Aequi/Volsci frontier)
        ],
      },
    ],
    sites: [
      { name: 'Palatine Hill (Romulean Huts)', modern: 'Central Rome, Italy', date: '8th Century BC', era: 'KT1', lat: 41.889, lng: 12.487, summary: 'Site of Romulus’ legendary furrow and excavated 8th-century BC Iron Age wattle-and-daub hut post-holes.' },
      { name: 'Alba Longa', modern: 'Castel Gandolfo / Lake Albano', date: 'c. 673–642 BC', era: 'KT1', lat: 41.75, lng: 12.65, summary: 'Latin mother-city founded in myth by Ascanius; destroyed by Tullus Hostilius after the Horatii–Curiatii duel.' },
      { name: 'Quirinal Hill & Sabine Settlements', modern: 'Northern Central Rome', date: '8th Century BC', era: 'KT1', lat: 41.901, lng: 12.486, summary: 'Tradition linked the Quirinal to Titus Tatius’ Sabines uniting with Romulus’ Palatine community.' },
      { name: 'Temple of Vesta & Regia (Forum)', modern: 'Forum Romanum, Rome', date: 'c. 715–673 BC', era: 'KT1', lat: 41.891, lng: 12.486, summary: 'Sacred hearth of Numa Pompilius’ Vestal Virgins, Pontiffs, and Lapis Niger archaic royal inscription.' },
      { name: 'Ostia & Tiber Mouth Salt-Pans', modern: 'Ostia Antica, Lazio', date: 'c. 640–616 BC', era: 'KT1', lat: 41.76, lng: 12.29, summary: 'Strategic river-mouth port and coastal salt-pans linked by Livy to Ancus Marcius’ expansion.' },
      { name: 'Tarquinii & Vulci (François Tomb)', modern: 'Tarquinia & Vulci, Etruria', date: '616–535 BC', era: 'KT2', lat: 42.25, lng: 11.76, summary: 'Etruscan home of Lucumo (Tarquinius Priscus); Vulci’s François Tomb depicts Mastarna (Servius Tullius) and Caelius Vibenna.' },
      { name: 'Cloaca Maxima & Circus Maximus', modern: 'Velabrum & Palatine Valley, Rome', date: '6th Century BC', era: 'KT2', lat: 41.888, lng: 12.481, summary: 'Monumental drainage channel turning marshland into a paved civic Forum alongside Rome’s chariot-racing valley.' },
      { name: 'Servian Walls & Aventine Temple of Diana', modern: 'Esquiline & Aventine Hills, Rome', date: 'c. 578–535 BC', era: 'KT2', lat: 41.901, lng: 12.502, summary: 'Tufa defensive circuit and pan-Latin Aventine sanctuary ascribed to reformer king Servius Tullius.' },
      { name: 'Temple of Jupiter Optimus Maximus', modern: 'Capitoline Hill, Rome', date: 'c. 534–509 BC', era: 'KT2', lat: 41.893, lng: 12.482, summary: 'Colossal Etrusco-Italic temple built using war spoils and forced plebeian labour under Tarquinius Superbus.' },
      { name: 'Gabii & Pyrgi Sanctuary', modern: 'East of Rome & Santa Severa Coast', date: 'c. 520–500 BC', era: 'KT2', lat: 42.015, lng: 11.96, summary: 'Gabii fell to Sextus Tarquinius’ ruse; coastal Pyrgi yielded gold Etruscan-Phoenician tablets naming ruler Thefarie Velianas.' },
      { name: 'Collatia & Ardea', modern: 'Latium (East & South of Rome)', date: '509 BC', era: 'KT3', lat: 41.61, lng: 12.55, summary: 'Sextus Tarquinius’ assault on Lucretia at Collatia while the army besieged Ardea sparked Brutus’ 509 BC Republican revolution.' },
      { name: 'Silva Arsia & Janiculum Hill', modern: 'West Bank of the Tiber, Rome', date: '509–508 BC', era: 'KT3', lat: 41.891, lng: 12.461, summary: 'Consul Brutus and Arruns Tarquinius killed each other at Silva Arsia before Lars Porsena occupied the Janiculum.' },
      { name: 'Clusium', modern: 'Chiusi, Tuscany', date: '508 BC', era: 'KT3', lat: 43.01, lng: 11.95, summary: 'Powerful Etruscan city of King Lars Porsena, whose siege of Rome inspired the legends of Horatius Cocles, Scaevola, and Cloelia.' },
      { name: 'Lake Regillus', modern: 'Near Frascati, Latium', date: 'c. 499 / 496 BC', era: 'KT3', lat: 41.83, lng: 12.70, summary: 'Dictator Aulus Postumius defeated the Latin League and exiled Tarquins, prompting the Forum Temple of Castor and Pollux.' },
      { name: 'Satricum (Lapis Satricanus)', modern: 'Borgo Le Ferriere, Latina', date: 'c. 500 BC', era: 'KT3', lat: 41.52, lng: 12.78, summary: 'Yielded the Lapis Satricanus stone naming the armed suodales of Poplios Valesios (Publius Valerius Publicola).' },
      { name: 'Mons Sacer (Sacred Mount)', modern: 'Confluence of Anio & Tiber, NE Rome', date: '494 & 449 BC', era: 'KT4', lat: 41.94, lng: 12.53, summary: 'Lucius Sicinius led plebeian soldiers here in 494 BC to win sacrosanct Tribunes of the Plebs, and again in 449 BC against the Decemvirs.' },
      { name: 'Comitium & Rostra (Twelve Tables)', modern: 'NW Roman Forum, Rome', date: '471 & 451–449 BC', era: 'KT4', lat: 41.892, lng: 12.484, summary: 'Arena of Volero Publilius’ 471 BC Tribal Assembly reform, the bronze Twelve Tables display, and the 449 BC Valerio-Horatian Laws.' },
      { name: 'Mount Algidus (Aequi & Volsci Frontier)', modern: 'Alban Hills, Lazio', date: '494–440 BC', era: 'KT4', lat: 41.74, lng: 12.80, summary: 'Recurring frontier battleground where patrician consuls depended on plebeian hoplite conscripts, giving soldiers political leverage.' },
    ],
  },

  ocr_cleopatra: {
    title: 'Interactive Cleopatra: Rome & Egypt Atlas (69–30 BC)',
    subtitle: 'Follow the Mediterranean power struggle linking Alexandria, Dendera, Rome, Tarsus, Antioch, and Actium',
    center: [35.5, 25.5],
    zoom: 5,
    eras: [
      { id: 'all', label: 'All Sites (69–30 BC)', color: '#7c3aed' },
      { id: 'KT1', label: 'KT1: Alexandria & Caesar (69–47 BC)', color: '#d97706' },
      { id: 'KT2', label: 'KT2: Isis Queen & Rome (47–44 BC)', color: '#dc2626' },
      { id: 'KT3', label: 'KT3: Antony & Donations (44–32 BC)', color: '#7c3aed' },
      { id: 'KT4', label: 'KT4: Actium & Suicide (32–30 BC)', color: '#0284c7' },
    ],
    routes: [
      {
        era: 'KT1',
        color: '#d97706',
        label: 'Ptolemaic Exile & Alexandrian War (Alexandria → Pelusium → Alexandria → Upper Nile Cruise)',
        coords: [
          [31.20, 29.92], // Alexandria
          [31.04, 32.55], // Pelusium
          [31.20, 29.92], // Alexandria
          [26.14, 32.67], // Dendera / Upper Nile
        ],
      },
      {
        era: 'KT2',
        color: '#dc2626',
        label: 'Cleopatra’s Royal Journey to Julius Caesar’s Rome (Alexandria → Cyprus → Rome → Alexandria)',
        coords: [
          [31.20, 29.92], // Alexandria
          [34.77, 32.42], // Cyprus
          [41.89, 12.48], // Rome
          [31.20, 29.92], // Alexandria
        ],
      },
      {
        era: 'KT3',
        color: '#7c3aed',
        label: 'Cleopatra & Mark Antony’s Eastern Empire (Alexandria → Tarsus → Antioch → Armenia Frontier → Alexandria)',
        coords: [
          [31.20, 29.92], // Alexandria
          [36.92, 34.89], // Tarsus
          [36.20, 36.16], // Antioch
          [39.93, 44.58], // Artaxata (Armenia)
          [31.20, 29.92], // Alexandria (Donations 34 BC)
        ],
      },
      {
        era: 'KT4',
        color: '#0284c7',
        label: 'The Actium Campaign & Fall of Egypt (Ephesus & Samos → Athens → Actium → Alexandria)',
        coords: [
          [37.94, 27.34], // Ephesus
          [37.97, 23.73], // Athens
          [38.95, 20.77], // Actium
          [31.20, 29.92], // Alexandria
        ],
      },
    ],
    sites: [
      { name: 'Alexandria (Royal Quarter & Pharos)', modern: 'Northern Mediterranean Coast, Egypt', date: '69–30 BC', era: 'KT1', lat: 31.20, lng: 29.92, summary: 'Macedonian-Greek capital housing the Great Library, Pharos Lighthouse, Caesar’s 48–47 BC siege, 34 BC Donations, and Cleopatra’s 30 BC mausoleum.' },
      { name: 'Pelusium', modern: 'Eastern Nile Delta, Egypt', date: '55 & 48 BC', era: 'KT1', lat: 31.04, lng: 32.55, summary: 'Frontier fortress where Gabinius restored Ptolemy XII (55 BC) and Ptolemy XIII’s advisers murdered Pompey the Great before Cleopatra’s camp (48 BC).' },
      { name: 'Memphis & Hermonthis (Armant)', modern: 'Lower & Upper Nile Valley, Egypt', date: '51–47 BC', era: 'KT2', lat: 29.85, lng: 31.25, summary: 'Sacred Egyptian centres where Cleopatra honoured the Buchis and Apis bulls in Egyptian speech, winning native priestly loyalty.' },
      { name: 'Temple of Hathor at Dendera', modern: 'Qena Governorate, Upper Egypt', date: 'c. 47–30 BC', era: 'KT2', lat: 26.14, lng: 32.67, summary: 'Prescribed monumental stone relief showing Cleopatra as Isis-Hathor standing behind her son Pharaoh Ptolemy XV Caesarion.' },
      { name: 'Cyprus (Paphos & Salamis)', modern: 'Eastern Mediterranean', date: '58, 47 & 37 BC', era: 'KT2', lat: 34.77, lng: 32.42, summary: 'Annexed by Rome in 58 BC, restored to Egypt by Caesar and Antony; minted the prescribed bronze coin of Cleopatra as Isis nursing Caesarion.' },
      { name: 'Rome (Horti Caesaris & Forum Iulium)', modern: 'Central Rome & Trastevere, Italy', date: '46–44 BC', era: 'KT2', lat: 41.89, lng: 12.48, summary: 'Cleopatra stayed at Caesar’s Tiber villa while her golden statue stood beside Venus Genetrix until Caesar’s Ides of March assassination.' },
      { name: 'Tarsus (River Cydnus)', modern: 'Mersin Province, Southern Turkey', date: '41 BC', era: 'KT3', lat: 36.92, lng: 34.89, summary: 'Cleopatra sailed up the Cydnus in her gilded purple-sailed barge as Aphrodite meeting Dionysus to win Mark Antony’s alliance (Plutarch Antony 25–27).' },
      { name: 'Antioch & Coele-Syria / Jericho', modern: 'Antakya, Turkey & Levant', date: '37–36 BC', era: 'KT3', lat: 36.20, lng: 36.16, summary: 'Antony reunited with Cleopatra here, granting her Cilician ship-timber, Phoenician ports, and lucrative Jericho balsam groves.' },
      { name: 'Brundisium & Tarentum', modern: 'Southern Italy', date: '40 & 37 BC', era: 'KT3', lat: 40.63, lng: 17.94, summary: 'Italian treaty ports where Antony married Octavian’s sister Octavia to prevent civil war before returning east to Cleopatra.' },
      { name: 'Artaxata (Armenia)', modern: 'Ararat Valley, Armenia', date: '34 BC', era: 'KT3', lat: 39.93, lng: 44.58, summary: 'Conquered by Antony in 34 BC, celebrated in an Alexandrian triumph and on the prescribed 32 BC ANTONI ARMENIA DEVICTA silver denarius.' },
      { name: 'Ephesus, Samos & Athens', modern: 'Aegean Coast & Attica', date: '32 BC', era: 'KT4', lat: 37.94, lng: 27.34, summary: 'Allied naval mustering bases where Cleopatra contributed 200 warships and 20,000 talents while Antony sent Octavia divorce papers.' },
      { name: 'Methone (Peloponnese)', modern: 'Messenia, SW Greece', date: 'Spring 31 BC', era: 'KT4', lat: 36.82, lng: 21.70, summary: 'Captured early in 31 BC by Octavian’s admiral Agrippa, severing Antony and Cleopatra’s Egyptian grain convoys.' },
      { name: 'Gulf of Actium', modern: 'Preveza / Ambracian Gulf, Western Greece', date: '2 Sept 31 BC', era: 'KT4', lat: 38.95, lng: 20.77, summary: 'Decisive naval battle where Cleopatra’s 60 Egyptian ships broke through Agrippa’s blockade with the war chest, followed by Antony.' },
    ],
  },
};

export async function openOcrAncientAtlasModal(unitId, initialEra = 'all') {
  if (typeof document === 'undefined') return;
  const cfg = OCR_ATLAS_CONFIGS[unitId] || OCR_ATLAS_CONFIGS.ocr_persian_empire;

  document.getElementById('ocr-ancient-atlas-modal')?.remove();
  if (activeAtlasCleanup) {
    try {
      activeAtlasCleanup();
    } catch (_) {}
    activeAtlasCleanup = null;
  }

  if (!document.getElementById('ocr-ancient-atlas-styles')) {
    const atlasStyle = document.createElement('style');
    atlasStyle.id = 'ocr-ancient-atlas-styles';
    atlasStyle.textContent = `
      .ocr-atlas-body-grid {
        display: grid;
        grid-template-columns: minmax(0, 1.65fr) minmax(280px, 360px);
        flex: 1;
        min-height: 0;
        overflow: hidden;
      }
      .ocr-atlas-site-pane {
        background: #f8fafc;
        border-left: 1.5px solid #e2e8f0;
        overflow-y: auto;
        padding: 12px;
      }
      .ocr-atlas-canvas {
        width: 100%;
        height: 100%;
        background: #cfe4f2;
        position: relative;
        overflow: hidden;
        cursor: grab;
        user-select: none;
        touch-action: none;
      }
      .ocr-atlas-canvas.is-dragging { cursor: grabbing; }
      .ocr-atlas-site-dot { cursor: pointer; transition: r 0.12s ease; }
      .ocr-atlas-site-dot:hover { filter: brightness(1.12); }
      .ocr-atlas-zoom-controls {
        position: absolute;
        top: 12px;
        left: 12px;
        z-index: 5;
        display: flex;
        flex-direction: column;
        gap: 4px;
        background: rgba(255,255,255,0.92);
        border: 1.5px solid #cbd5e1;
        border-radius: 10px;
        padding: 4px;
        box-shadow: 0 4px 14px rgba(15,23,42,0.12);
      }
      .ocr-atlas-zoom-controls button {
        width: 30px;
        height: 30px;
        border: 1px solid #cbd5e1;
        background: #ffffff;
        color: #1e293b;
        border-radius: 6px;
        font-weight: 800;
        font-size: 0.95rem;
        cursor: pointer;
        line-height: 1;
      }
      .ocr-atlas-zoom-controls button:hover { background: #f1f5f9; }
      .ocr-atlas-popup {
        position: absolute;
        left: 12px;
        bottom: 34px;
        z-index: 6;
        max-width: min(310px, calc(100% - 24px));
        background: rgba(255,255,255,0.97);
        border: 1.5px solid #cbd5e1;
        border-radius: 12px;
        padding: 12px 14px;
        box-shadow: 0 10px 28px rgba(15,23,42,0.22);
        font-family: 'Inter', sans-serif;
      }
      .ocr-atlas-attrib {
        position: absolute;
        right: 8px;
        bottom: 6px;
        z-index: 4;
        font-size: 0.66rem;
        color: #334155;
        background: rgba(255,255,255,0.82);
        padding: 2px 7px;
        border-radius: 4px;
        pointer-events: none;
      }
      @media (max-width: 820px) {
        .ocr-atlas-body-grid {
          grid-template-columns: minmax(0, 1fr);
          grid-template-rows: minmax(220px, 46%) minmax(0, 1fr);
        }
        .ocr-atlas-site-pane {
          border-left: none;
          border-top: 1.5px solid #e2e8f0;
        }
      }
    `;
    document.head.appendChild(atlasStyle);
  }

  const modal = document.createElement('div');
  modal.id = 'ocr-ancient-atlas-modal';
  modal.style.cssText =
    'position:fixed;inset:0;z-index:10070;background:rgba(15,23,42,0.78);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;';

  modal.innerHTML = `
    <div style="background:#ffffff;border-radius:16px;width:100%;max-width:1180px;height:90vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 25px 60px rgba(0,0,0,0.48);border:1.5px solid #cbd5e1;">
      <div style="background:linear-gradient(135deg,#431407 0%,#7c2d12 55%,#9a3412 100%);color:#ffffff;padding:14px 22px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;flex-shrink:0;">
        <div>
          <div style="font-size:0.7rem;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;color:#fed7aa;">Interactive Classical World Atlas • Offline Natural Earth (No Modern Borders)</div>
          <h3 style="margin:2px 0 0 0;font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);font-size:1.28rem;color:#ffffff;">${escHtml(cfg.title)}</h3>
        </div>
        <button type="button" id="ocr-atlas-close" style="background:rgba(255,255,255,0.16);border:1px solid rgba(255,255,255,0.35);color:#ffffff;padding:7px 14px;border-radius:8px;font-weight:800;font-size:0.84rem;cursor:pointer;">✕ Close</button>
      </div>

      <!-- Era Filter Strip -->
      <div style="background:#f8fafc;border-bottom:1.5px solid #e2e8f0;padding:10px 20px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;flex-shrink:0;">
        <div style="display:flex;gap:6px;flex-wrap:wrap;" id="ocr-atlas-era-bar">
          ${cfg.eras
            .map(
              (e) => `
            <button type="button" class="ocr-atlas-era-btn" data-era="${escHtml(e.id)}" style="padding:6px 12px;border-radius:999px;font-size:0.78rem;font-weight:800;cursor:pointer;border:1.5px solid ${e.id === initialEra ? e.color : '#cbd5e1'};background:${e.id === initialEra ? e.color : '#ffffff'};color:${e.id === initialEra ? '#ffffff' : '#334155'};">
              ${escHtml(e.label)}
            </button>
          `,
            )
            .join('')}
        </div>
        <span style="font-size:0.78rem;font-weight:600;color:#64748b;">Drag to pan • Scroll to zoom • Click any pin or card</span>
      </div>

      <!-- Split Body: Offline Natural Earth Parchment Map + Site Directory -->
      <div class="ocr-atlas-body-grid">
        <div id="ocr-atlas-map-canvas" class="ocr-atlas-canvas">
          <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:700;color:#334155;">Loading Classical Terrain Atlas…</div>
        </div>
        <div id="ocr-atlas-site-list" class="ocr-atlas-site-pane"></div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  const onEsc = (e) => {
    if (e.key === 'Escape') closeAtlas();
  };
  const closeAtlas = () => {
    document.removeEventListener('keydown', onEsc);
    if (activeAtlasCleanup) {
      try {
        activeAtlasCleanup();
      } catch (_) {}
      activeAtlasCleanup = null;
    }
    modal.remove();
  };
  document.addEventListener('keydown', onEsc);
  modal.querySelector('#ocr-atlas-close')?.addEventListener('click', closeAtlas);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeAtlas();
  });

  try {
    const landData = await loadOfflineLandData();
    if (!modal.isConnected) return;
    const mapEl = document.getElementById('ocr-atlas-map-canvas');
    if (!mapEl) return;

    const eraColorMap = Object.fromEntries(cfg.eras.map((e) => [e.id, e.color]));
    const bbox = landData.bbox || { minLng: -14, maxLng: 84, minLat: 16, maxLat: 54 };
    const DEG2RAD = Math.PI / 180;
    const xMin = bbox.minLng * DEG2RAD;
    const xSpan = (bbox.maxLng - bbox.minLng) * DEG2RAD;
    const yMinMerc = mercY(bbox.minLat);
    const yMaxMerc = mercY(bbox.maxLat);
    const ySpanMerc = yMaxMerc - yMinMerc;
    const scale = Math.min(MAP_VB_W / xSpan, MAP_VB_H / ySpanMerc);
    const offsetX = (MAP_VB_W - xSpan * scale) / 2;
    const offsetY = (MAP_VB_H - ySpanMerc * scale) / 2;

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

    mapEl.innerHTML = `
      <div class="ocr-atlas-zoom-controls" role="group" aria-label="Map zoom controls">
        <button type="button" id="ocr-atlas-zoom-in" title="Zoom in">+</button>
        <button type="button" id="ocr-atlas-zoom-out" title="Zoom out">−</button>
        <button type="button" id="ocr-atlas-zoom-reset" title="Fit active era" style="font-size:0.78rem;">↺</button>
      </div>
      <div id="ocr-atlas-popup-slot"></div>
      <div class="ocr-atlas-attrib">Physical coastlines: Natural Earth (Public Domain) • Classical overlays: HistoryStep</div>
    `;

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${MAP_VB_W} ${MAP_VB_H}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.style.cssText = 'width:100%;height:100%;display:block;';

    const graticuleLines = [];
    for (let lng = -10; lng <= 80; lng += 10) {
      const [x1, y1] = project(bbox.minLat, lng);
      const [x2, y2] = project(bbox.maxLat, lng);
      graticuleLines.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#b8d5e8" stroke-width="0.6" stroke-dasharray="3 4"/>`);
    }
    for (let lat = 20; lat <= 50; lat += 10) {
      const [x1, y1] = project(lat, bbox.minLng);
      const [x2, y2] = project(lat, bbox.maxLng);
      graticuleLines.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#b8d5e8" stroke-width="0.6" stroke-dasharray="3 4"/>`);
    }

    svg.innerHTML = `
      <rect x="-500" y="-500" width="2200" height="1800" fill="#cfe4f2"/>
      <g id="ocr-atlas-viewport">
        <g id="ocr-atlas-graticule">${graticuleLines.join('')}</g>
        <path d="${landPathD}" fill="#ebe2cd" stroke="#a89368" stroke-width="1.1" stroke-linejoin="round"/>
        ${holePathD ? `<path d="${holePathD}" fill="#cfe4f2" stroke="#a89368" stroke-width="1.0" stroke-linejoin="round"/>` : ''}
        <g id="ocr-atlas-routes"></g>
        <g id="ocr-atlas-markers"></g>
      </g>
    `;
    mapEl.insertBefore(svg, mapEl.firstChild);

    let viewBox = { x: 0, y: 0, w: MAP_VB_W, h: MAP_VB_H };
    const applyViewBox = () => {
      svg.setAttribute('viewBox', `${viewBox.x.toFixed(1)} ${viewBox.y.toFixed(1)} ${viewBox.w.toFixed(1)} ${viewBox.h.toFixed(1)}`);
      const z = viewBox.w / MAP_VB_W;
      const dotR = Math.max(2.4, Math.min(7.5, 8.2 * z)).toFixed(2);
      const fontSize = Math.max(3.4, Math.min(9.5, 10.5 * z)).toFixed(2);
      const haloW = Math.max(0.9, Math.min(2.6, 2.8 * z)).toFixed(2);
      const offX = Math.max(3.5, Math.min(9.5, 10.5 * z));
      const offY = Math.max(1.2, Math.min(3.2, 3.4 * z));
      svg.querySelectorAll('.ocr-atlas-site-dot').forEach((el) => {
        el.setAttribute('r', dotR);
      });
      svg.querySelectorAll('.ocr-atlas-site-label').forEach((el) => {
        el.setAttribute('font-size', fontSize);
        el.setAttribute('stroke-width', haloW);
        el.setAttribute('x', (Number(el.dataset.sx) + offX).toFixed(1));
        el.setAttribute('y', (Number(el.dataset.sy) + offY).toFixed(1));
      });
    };

    const fitSites = (sites) => {
      if (!sites || sites.length === 0) {
        viewBox = { x: 0, y: 0, w: MAP_VB_W, h: MAP_VB_H };
        applyViewBox();
        return;
      }
      const pts = sites.map((s) => project(s.lat, s.lng));
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const [x, y] of pts) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
      const padLeft = 70;
      const padRight = 135;
      const padY = 65;
      let w = Math.max(200, maxX - minX + padLeft + padRight);
      let h = Math.max(130, maxY - minY + padY * 2);
      const aspect = MAP_VB_W / MAP_VB_H;
      if (w / h > aspect) h = w / aspect;
      else w = h * aspect;
      const cx = (minX - padLeft + maxX + padRight) / 2;
      const cy = (minY + maxY) / 2;
      viewBox = { x: cx - w / 2, y: cy - h / 2, w, h };
      applyViewBox();
    };

    const zoomAround = (factor) => {
      const cx = viewBox.x + viewBox.w / 2;
      const cy = viewBox.y + viewBox.h / 2;
      const nextW = Math.max(85, Math.min(MAP_VB_W * 1.15, viewBox.w * factor));
      const nextH = nextW * (MAP_VB_H / MAP_VB_W);
      viewBox = { x: cx - nextW / 2, y: cy - nextH / 2, w: nextW, h: nextH };
      applyViewBox();
    };

    const popupSlot = mapEl.querySelector('#ocr-atlas-popup-slot');
    const closePopup = () => {
      if (popupSlot) popupSlot.innerHTML = '';
    };
    const showPopup = (s) => {
      if (!popupSlot || !s) return;
      const col = eraColorMap[s.era] || '#9a3412';
      popupSlot.innerHTML = `
        <div class="ocr-atlas-popup" role="dialog" aria-label="${escHtml(s.name)}">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:2px;">
            <div style="font-size:0.68rem;font-weight:800;color:${col};text-transform:uppercase;letter-spacing:0.04em;">${escHtml(s.era)} • ${escHtml(s.date)}</div>
            <button type="button" id="ocr-atlas-popup-close" aria-label="Close site details" style="border:none;background:transparent;color:#64748b;font-weight:900;font-size:0.95rem;cursor:pointer;line-height:1;padding:0 2px;">×</button>
          </div>
          <div style="font-size:0.98rem;font-weight:800;color:#0f172a;margin:2px 0;">${escHtml(s.name)}</div>
          <div style="font-size:0.74rem;color:#64748b;margin-bottom:5px;">${escHtml(s.modern)}</div>
          <div style="font-size:0.82rem;line-height:1.45;color:#1e293b;">${escHtml(s.summary)}</div>
        </div>
      `;
      popupSlot.querySelector('#ocr-atlas-popup-close')?.addEventListener('click', closePopup);
    };

    let currentSites = [];
    const renderEra = (eraId) => {
      closePopup();
      const routesG = svg.querySelector('#ocr-atlas-routes');
      const markersG = svg.querySelector('#ocr-atlas-markers');
      if (!routesG || !markersG) return;
      routesG.innerHTML = '';
      markersG.innerHTML = '';

      const visibleRoutes = (cfg.routes || []).filter((r) => eraId === 'all' || r.era === eraId);
      visibleRoutes.forEach((r) => {
        const d = r.coords
          .map(([lat, lng], i) => {
            const [x, y] = project(lat, lng);
            return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
          })
          .join(' ');
        const p = document.createElementNS(SVG_NS, 'path');
        p.setAttribute('d', d);
        p.setAttribute('fill', 'none');
        p.setAttribute('stroke', r.color || '#9a3412');
        p.setAttribute('stroke-width', '2.8');
        p.setAttribute('stroke-opacity', '0.82');
        p.setAttribute('stroke-dasharray', '7 5');
        p.setAttribute('vector-effect', 'non-scaling-stroke');
        const t = document.createElementNS(SVG_NS, 'title');
        t.textContent = r.label;
        p.appendChild(t);
        routesG.appendChild(p);
      });

      currentSites = (cfg.sites || []).filter((s) => eraId === 'all' || s.era === eraId);
      const placedLabels = [];
      currentSites.forEach((s, idx) => {
        const col = eraColorMap[s.era] || '#9a3412';
        const [x, y] = project(s.lat, s.lng);
        const g = document.createElementNS(SVG_NS, 'g');
        const c = document.createElementNS(SVG_NS, 'circle');
        c.setAttribute('cx', x.toFixed(1));
        c.setAttribute('cy', y.toFixed(1));
        c.setAttribute('r', '7.5');
        c.setAttribute('fill', col);
        c.setAttribute('stroke', '#ffffff');
        c.setAttribute('stroke-width', '2');
        c.setAttribute('vector-effect', 'non-scaling-stroke');
        c.setAttribute('class', 'ocr-atlas-site-dot');
        const titleEl = document.createElementNS(SVG_NS, 'title');
        titleEl.textContent = `${s.name} (${s.date})`;
        c.appendChild(titleEl);
        g.appendChild(c);

        // Simple collision-aware label placement
        const lx = x + 9;
        const ly = y + 3;
        const shortName = s.name.split('(')[0].trim();
        const estW = shortName.length * 4.8;
        const collides = placedLabels.some((b) => Math.abs(b.x - lx) < Math.max(b.w, estW) * 0.6 && Math.abs(b.y - ly) < 11);
        if (!collides) {
          placedLabels.push({ x: lx, y: ly, w: estW });
          const txt = document.createElementNS(SVG_NS, 'text');
          txt.setAttribute('class', 'ocr-atlas-site-label');
          txt.setAttribute('data-sx', x.toFixed(1));
          txt.setAttribute('data-sy', y.toFixed(1));
          txt.setAttribute('x', lx.toFixed(1));
          txt.setAttribute('y', ly.toFixed(1));
          txt.setAttribute('font-size', '9.5');
          txt.setAttribute('font-weight', '700');
          txt.setAttribute('font-family', 'Inter, sans-serif');
          txt.setAttribute('fill', '#1e293b');
          txt.setAttribute('stroke', 'rgba(255,255,255,0.88)');
          txt.setAttribute('stroke-width', '2.5');
          txt.setAttribute('paint-order', 'stroke');
          txt.style.pointerEvents = 'none';
          txt.textContent = shortName;
          g.appendChild(txt);
        }

        g.addEventListener('click', (ev) => {
          ev.stopPropagation();
          showPopup(s);
          listEl?.querySelectorAll('[data-site-idx]').forEach((b) => {
            b.style.background = Number(b.getAttribute('data-site-idx')) === idx ? '#fff7ed' : '#ffffff';
          });
        });
        markersG.appendChild(g);
      });

      const listEl = document.getElementById('ocr-atlas-site-list');
      if (listEl) {
        listEl.innerHTML = currentSites
          .map((s, idx) => {
            const col = eraColorMap[s.era] || '#9a3412';
            return `
              <button type="button" data-site-idx="${idx}" style="width:100%;text-align:left;background:#ffffff;border:1.5px solid #e2e8f0;border-left:4px solid ${col};border-radius:10px;padding:10px 12px;margin-bottom:8px;cursor:pointer;display:block;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:2px;">
                  <strong style="font-size:0.9rem;color:#0f172a;">${escHtml(s.name)}</strong>
                  <span style="font-size:0.72rem;font-weight:800;color:${col};white-space:nowrap;">${escHtml(s.date)}</span>
                </div>
                <div style="font-size:0.75rem;color:#64748b;margin-bottom:4px;">${escHtml(s.modern)}</div>
                <div style="font-size:0.82rem;line-height:1.45;color:#334155;">${escHtml(s.summary)}</div>
              </button>
            `;
          })
          .join('');

        listEl.querySelectorAll('[data-site-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const i = Number(btn.getAttribute('data-site-idx'));
            const s = currentSites[i];
            if (!s) return;
            const [sx, sy] = project(s.lat, s.lng);
            const focusW = Math.min(viewBox.w, 260);
            const focusH = focusW * (MAP_VB_H / MAP_VB_W);
            viewBox = { x: sx - focusW / 2, y: sy - focusH / 2, w: focusW, h: focusH };
            applyViewBox();
            showPopup(s);
            listEl.querySelectorAll('[data-site-idx]').forEach((b) => {
              b.style.background = Number(b.getAttribute('data-site-idx')) === i ? '#fff7ed' : '#ffffff';
            });
          });
        });
      }

      fitSites(currentSites);
    };

    // Drag-to-pan & wheel zoom
    let dragging = false;
    let startClient = null;
    let startVB = null;
    const onPointerDown = (e) => {
      if (e.target.closest('button, .ocr-atlas-popup, .ocr-atlas-zoom-controls')) return;
      dragging = true;
      startClient = { x: e.clientX, y: e.clientY };
      startVB = { ...viewBox };
      mapEl.classList.add('is-dragging');
    };
    const onPointerMove = (e) => {
      if (!dragging || !startClient || !startVB) return;
      const rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dx = ((e.clientX - startClient.x) / rect.width) * startVB.w;
      const dy = ((e.clientY - startClient.y) / rect.height) * startVB.h;
      viewBox = { ...startVB, x: startVB.x - dx, y: startVB.y - dy };
      applyViewBox();
    };
    const onPointerUp = () => {
      dragging = false;
      mapEl.classList.remove('is-dragging');
    };
    const onWheel = (e) => {
      e.preventDefault();
      zoomAround(e.deltaY > 0 ? 1.18 : 0.85);
    };

    mapEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    mapEl.addEventListener('wheel', onWheel, { passive: false });
    mapEl.querySelector('#ocr-atlas-zoom-in')?.addEventListener('click', () => zoomAround(0.78));
    mapEl.querySelector('#ocr-atlas-zoom-out')?.addEventListener('click', () => zoomAround(1.28));
    mapEl.querySelector('#ocr-atlas-zoom-reset')?.addEventListener('click', () => fitSites(currentSites));

    activeAtlasCleanup = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    renderEra(initialEra);

    modal.querySelectorAll('.ocr-atlas-era-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetEra = btn.getAttribute('data-era') || 'all';
        modal.querySelectorAll('.ocr-atlas-era-btn').forEach((b) => {
          const id = b.getAttribute('data-era');
          const active = id === targetEra;
          const col = eraColorMap[id] || '#9a3412';
          b.style.background = active ? col : '#ffffff';
          b.style.color = active ? '#ffffff' : '#334155';
          b.style.borderColor = active ? col : '#cbd5e1';
        });
        renderEra(targetEra);
      });
    });
  } catch (err) {
    const mapEl = document.getElementById('ocr-atlas-map-canvas');
    if (mapEl) {
      mapEl.innerHTML = `<div style="padding:24px;color:#991b1b;">Unable to load offline Natural Earth coastlines (${escHtml(err?.message || 'error')}).</div>`;
    }
  }
}

if (typeof window !== 'undefined') {
  window.openOcrAncientAtlas = openOcrAncientAtlasModal;
}
