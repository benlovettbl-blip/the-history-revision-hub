const fs = require('fs');
const path = require('path');
const https = require('https');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'interwar_ww2');
const UA = 'TheHistoryRevisionHub/2.0 (https://historystep.co.uk; educational archival curation)';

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
            reject(e);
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
  const page = Object.values(data?.query?.pages || {})[0];
  if (!page || page.missing || !page.imageinfo || !page.imageinfo[0]) return null;
  const info = page.imageinfo[0];
  if (!/^image\/(jpeg|png|webp|tiff|gif)/i.test(info.mime || '')) return null;
  if ((info.width || 0) < 350) return null;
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

async function searchCommons(queries, rejectRegex) {
  for (const query of queries) {
    const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=12&srsearch=${encodeURIComponent(query)}`;
    const data = await fetchJson(api);
    for (const hit of data?.query?.search || []) {
      if (/\.(svg|pdf|djvu|ogv|webm|ogg|tif)$/i.test(hit.title)) continue;
      if (rejectRegex && rejectRegex.test(hit.title)) continue;
      const res = await queryCommonsFile(hit.title);
      if (res) return res;
    }
  }
  return null;
}

const TARGETS = [
  {
    out: 'l06_b3_hiroshima_aftermath_1945.jpg',
    queries: ['Hiroshima aftermath 1945 NARA', 'Hiroshima ruins October 1945', 'Hiroshima 1945 atomic bomb damage'],
    reject: /201\d|202\d|200\d|museum|statue|memorial|peace park|map/i,
  },
  {
    out: 'l03_b5_bletchley_park_bombe.jpg',
    queries: ['Colossus.jpg', 'Bletchley Park Colossus', 'Wrens Colossus Bletchley', 'Bletchley Park Mansion 194'],
    reject: /replica|museum|201\d|202\d|200\d|reconstruction/i,
  },
  {
    out: 'l05_b3_caribbean_raf_volunteers_1944.jpg',
    queries: ['West Indians in the Royal Air Force', 'Jamaican RAF airmen', 'British West Indies', 'Royal Air Force personnel from the West Indies', 'Caribbean RAF Second World War'],
    reject: /201\d|202\d|map|flag|badge/i,
  },
  {
    out: 'l04_b3_atlantic_convoy_photo_1942.jpg',
    queries: ['Atlantic convoy aircraft carrier', 'Convoy Battle of the Atlantic IWM', 'Royal Navy convoy escort Atlantic 1942'],
    reject: /map|diagram|chart|201\d|202\d/i,
  },
];

async function main() {
  const provPath = path.join(ROOT, 'scripts', 'interwar_ww2_provenance.json');
  const prov = JSON.parse(fs.readFileSync(provPath, 'utf8'));

  // Rename convoy map if present
  const oldMap = path.join(OUT_DIR, 'l04_b3_atlantic_convoy_1942.jpg');
  const newMap = path.join(OUT_DIR, 'l04_src_b_arctic_convoy_map_1942.jpg');
  if (fs.existsSync(oldMap)) {
    fs.renameSync(oldMap, newMap);
    prov.wikimedia_downloads.forEach((d) => {
      if (d.asset_path.endsWith('l04_b3_atlantic_convoy_1942.jpg')) {
        d.asset_path = '/images/interwar_ww2/l04_src_b_arctic_convoy_map_1942.jpg';
      }
    });
  }

  for (const t of TARGETS) {
    const hit = await searchCommons(t.queries, t.reject);
    if (!hit) {
      console.warn(`⚠️ Still no hit for ${t.out}`);
      continue;
    }
    const buf = await downloadBuffer(hit.url);
    const outAbs = path.join(OUT_DIR, t.out);
    await sharp(buf)
      .rotate()
      .resize({ width: 1280, withoutEnlargement: true })
      .toColorspace('srgb')
      .jpeg({ quality: 88, mozjpeg: true })
      .toFile(outAbs);
    const stat = fs.statSync(outAbs);
    prov.wikimedia_downloads = prov.wikimedia_downloads.filter(
      (d) => d.asset_path !== `/images/interwar_ww2/${t.out}`,
    );
    prov.wikimedia_downloads.push({
      asset_path: `/images/interwar_ww2/${t.out}`,
      commons_title: hit.title,
      description_url: hit.descriptionUrl,
      license: hit.license,
      artist: hit.artist,
      date: hit.date,
      desc: hit.desc,
      bytes: stat.size,
    });
    prov.failures = (prov.failures || []).filter((f) => f.out !== t.out);
    console.log(`✅ ${t.out}: ${hit.title} (${hit.license})`);
  }

  fs.writeFileSync(provPath, JSON.stringify(prov, null, 2) + '\n', 'utf8');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
