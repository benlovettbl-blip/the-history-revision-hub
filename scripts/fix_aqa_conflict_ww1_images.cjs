const fs = require('fs');
const path = require('path');
const https = require('https');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'aqa_conflict_ww1');
const PROV_PATH = path.join(ROOT, 'scripts', 'aqa_conflict_ww1_provenance.json');
const AQA_GERMANY_PROV = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'aqa_germany_provenance.json'), 'utf8'));
const UA = 'TheHistoryRevisionHub/2.0 (https://historyrevisionhub.co.uk; educational archival curation)';

function get(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': UA } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) return resolve(get(res.headers.location));
      if (res.statusCode !== 200) return reject(new Error('HTTP ' + res.statusCode));
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    }).on('error', reject);
  });
}

async function main() {
  const prov = JSON.parse(fs.readFileSync(PROV_PATH, 'utf8'));
  const badPath = path.join(OUT_DIR, 'l12_b1_berlin_turnip_winter_1917.jpg');
  if (fs.existsSync(badPath)) fs.unlinkSync(badPath);
  delete prov['/images/aqa_conflict_ww1/l12_b1_berlin_turnip_winter_1917.jpg'];

  const copies = [
    ['/images/aqa_germany/l02_b2_kiel_mutiny_1918.jpg', 'l12_banner_kiel_mutiny_1918.jpg'],
    ['/images/aqa_germany/l02_banner_berlin_revolution_1918.jpg', 'l12_b1_berlin_revolution_1918.jpg'],
    ['/images/aqa_germany/l01_src_d_naval_race_cartoon_1909.jpg', 'l02_src_c_naval_race_cartoon_1909.jpg'],
    ['/images/aqa_germany/l02_src_a_abdication_decree_1918.jpg', 'l12_src_b_abdication_decree_1918.jpg'],
  ];
  for (const [srcRel, outName] of copies) {
    const srcAbs = path.join(ROOT, 'public', srcRel.slice(1));
    const dstAbs = path.join(OUT_DIR, outName);
    await sharp(srcAbs).rotate().toColorspace('srgb').jpeg({ quality: 86, mozjpeg: true }).toFile(dstAbs);
    prov['/images/aqa_conflict_ww1/' + outName] = AQA_GERMANY_PROV[srcRel];
    console.log('  ✔ Copied', outName);
  }

  const searchApi = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=12&srsearch=' + encodeURIComponent('Second Battle of the Marne 1918');
  const sJson = JSON.parse((await get(searchApi)).toString());
  let picked = null;
  for (const h of sJson.query?.search || []) {
    if (/\.(svg|pdf|djvu|ogv|webm|ogg|tif)$/i.test(h.title) || /Grave|Funeral|Memorial|Tomb/i.test(h.title)) continue;
    const fApi = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=' + encodeURIComponent(h.title) + '&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=1280';
    const d = JSON.parse((await get(fApi)).toString());
    const p = Object.values(d.query.pages)[0];
    const inf = p?.imageinfo?.[0];
    if (!inf || !/^image\//.test(inf.mime)) continue;
    const lic = inf.extmetadata?.LicenseShortName?.value || '';
    if (!/public domain|cc0|cc-by|cc by/i.test(lic)) continue;
    picked = {
      title: p.title,
      url: inf.thumburl || inf.url,
      descUrl: inf.descriptionurl,
      lic,
      artist: (inf.extmetadata?.Artist?.value || 'Archival Creator').replace(/<[^>]+>/g, '').trim().slice(0, 120),
      date: (inf.extmetadata?.DateTimeOriginal?.value || '1918').replace(/<[^>]+>/g, '').trim().slice(0, 60),
      desc: (inf.extmetadata?.ImageDescription?.value || p.title).replace(/<[^>]+>/g, '').trim().slice(0, 220),
    };
    break;
  }
  if (picked) {
    const imgBuf = await get(picked.url);
    await sharp(imgBuf).rotate().resize({ width: 1280, height: 1280, fit: 'inside', withoutEnlargement: true }).toColorspace('srgb').jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(OUT_DIR, 'l10_b4_second_marne_1918.jpg'));
    prov['/images/aqa_conflict_ww1/l10_b4_second_marne_1918.jpg'] = {
      artifact_title: picked.desc || picked.title,
      date: picked.date,
      creator: picked.artist,
      repository: 'Wikimedia Commons',
      accession_id: picked.title,
      rights_status: picked.lic + ' (Commercial Use Permitted)',
      source_url: picked.descUrl,
    };
    console.log('  ✔ Replaced l10_b4_second_marne_1918.jpg <=', picked.title);
  }

  fs.writeFileSync(PROV_PATH, JSON.stringify(prov, null, 2) + '\n', 'utf8');
  console.log('✅ Total assets in provenance:', Object.keys(prov).length);
}

main().catch((e) => { console.error(e); process.exit(1); });
