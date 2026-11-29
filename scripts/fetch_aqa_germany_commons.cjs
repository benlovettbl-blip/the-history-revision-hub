/**
 * scripts/fetch_aqa_germany_commons.cjs
 *
 * Fetches commercial-cleared (PD / CC0 / CC BY / CC BY-SA) archival plates from Wikimedia Commons
 * for AQA Germany 1890–1945 topics not already on disk, normalizes via Sharp to sRGB JPEG,
 * and saves exact provenance metadata to temp_aqa_commons_meta.json (deleted after embedding).
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'aqa_germany');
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
  {
    out: 'l01_banner_imperial_reichstag_1900.jpg',
    candidates: [
      'File:Reichstag_building_Berlin_c1900.jpg',
      'File:Berlin,_Reichstagsgebäude,_um_1900.jpg',
      'File:Reichstagsgebäude_1894-1900.jpg',
      'File:Berlin_Reichstag_c1900.jpg',
    ],
    searchFallback: 'Reichstagsgebäude Berlin 1900 postcard',
  },
  {
    out: 'l01_b2_krupp_steelworks_essen_1900.jpg',
    candidates: [
      'File:Krupp_Werke_Essen_1890.jpg',
      'File:Essen_Krupp_1900.jpg',
      'File:Krupp_Gussstahlfabrik_Essen_1900.jpg',
    ],
    searchFallback: 'Krupp Essen factory 1900 OR 1912',
  },
  {
    out: 'ki_august_bebel_spd.jpg',
    candidates: [
      'File:August_Bebel_1898.jpg',
      'File:August_Bebel.jpg',
      'File:Bebel_August.jpg',
    ],
    searchFallback: 'August Bebel portrait',
  },
  {
    out: 'l09_b5_allied_bombing_cologne_1945.jpg',
    candidates: [
      'File:Cologne_1945_ruins.jpg',
      'File:Köln_1945.jpg',
      'File:Cologne_Cathedral_and_ruins_1945.jpg',
      'File:Destroyed_Cologne_1945.jpg',
    ],
    searchFallback: 'Cologne 1945 ruins USAAF OR Signal Corps',
  },
  {
    out: 'l09_src_d_german_ration_card_ww2.jpg',
    candidates: [
      'File:Lebensmittelkarte_1944.jpg',
      'File:Reichsfleischkarte_1944.jpg',
      'File:Lebensmittelmarken_1940.jpg',
    ],
    searchFallback: 'Reichsfleischkarte OR Lebensmittelkarte 1940 1944',
  },
  {
    out: 'l11_b4_wannsee_conference_villa.jpg',
    candidates: [
      'File:Haus_der_Wannsee-Konferenz_2015.jpg',
      'File:Haus_der_Wannsee-Konferenz.jpg',
      'File:Wannsee_Villa.jpg',
    ],
    searchFallback: 'Haus der Wannsee-Konferenz Berlin',
  },
  {
    out: 'ki_claus_von_stauffenberg.jpg',
    candidates: [
      'File:Bundesarchiv_Bild_146-1984-079-02,_Claus_Schenk_Graf_von_Stauffenberg.jpg',
      'File:Claus_von_Stauffenberg_portrait_(1944).jpg',
      'File:Claus_Schenk_Graf_von_Stauffenberg.jpg',
    ],
    searchFallback: 'Claus Schenk Graf von Stauffenberg Bundesarchiv',
  },
  {
    out: 'l12_b5_july_bomb_plot_1944_wolfs_lair.jpg',
    candidates: [
      'File:Bundesarchiv_Bild_146-1972-025-12,_Wolfsschanze,_Lagebaracke_nach_Attentat.jpg',
      'File:Wolfsschanze_20_Juli_1944.jpg',
      'File:Lagebaracke_Wolfsschanze_1944.jpg',
    ],
    searchFallback: 'Wolfsschanze 20 Juli 1944 Bundesarchiv',
  },
  {
    out: 'ki_hjalmar_schacht.jpg',
    candidates: [
      'File:Bundesarchiv_Bild_183-H25194,_Hjalmar_Schacht.jpg',
      'File:Hjalmar_Schacht_1931.jpg',
      'File:Hjalmar_Schacht.jpg',
    ],
    searchFallback: 'Hjalmar Schacht Bundesarchiv OR portrait',
  },
];

async function queryFileInfo(title) {
  const apiUrl =
    'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata|mime|size&iiurlwidth=1400&titles=' +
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
      /(public domain|cc0|cc-by|cc by)/i.test(licShort + ' ' + licUrl) &&
      !/(nc|nd|non-commercial|noderivs|fair use|copyrighted)/i.test(licShort + ' ' + licUrl);
    if (!isOk) continue;
    if (!/^image\/(jpeg|png|tiff|webp)/i.test(ii.mime || '')) continue;
    return {
      title: p.title,
      url: ii.thumburl || ii.url,
      pageUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, '_'))}`,
      license: licShort,
      artist: ((meta.Artist && meta.Artist.value) || 'Archival record').replace(/<[^>]+>/g, '').trim(),
      date: ((meta.DateTimeOriginal && meta.DateTimeOriginal.value) || '').replace(/<[^>]+>/g, '').trim(),
      desc: ((meta.ImageDescription && meta.ImageDescription.value) || '').replace(/<[^>]+>/g, '').trim().slice(0, 220),
    };
  }
  return null;
}

async function searchCommons(query) {
  const apiUrl =
    'https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=6&srsearch=' +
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
  const results = {};
  for (const t of TARGETS) {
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
      continue;
    }
    try {
      const buf = await downloadBuffer(info.url);
      const outPath = path.join(OUT_DIR, t.out);
      await sharp(buf)
        .rotate()
        .resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true })
        .toColorspace('srgb')
        .jpeg({ quality: 86, mozjpeg: true })
        .toFile(outPath);
      const meta = await sharp(outPath).metadata();
      results[t.out] = {
        ...info,
        width: meta.width,
        height: meta.height,
        size: fs.statSync(outPath).size,
      };
      console.log(`✅ ${t.out} (${meta.width}x${meta.height}, ${info.license}) <- ${info.title}`);
    } catch (e) {
      console.error(`❌ Failed downloading/processing ${t.out}: ${e.message}`);
    }
  }
  fs.writeFileSync(
    path.join(ROOT, 'scripts', 'aqa_germany_commons_manifest.json'),
    JSON.stringify(results, null, 2) + '\n',
    'utf8',
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
