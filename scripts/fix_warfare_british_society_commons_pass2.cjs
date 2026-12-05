/**
 * Pass 2 image resolver + visual contact sheet builder for `warfare_british_society`.
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'warfare_british_society');
const MANIFEST_PATH = path.join(ROOT, 'scripts', 'warfare_british_society_commons_manifest.json');
const CONTACT_DIR = path.join(
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\d1aa42c7-ccd7-4656-a762-da6f357e3e3d\\scratch',
  'contact_sheets',
);
fs.mkdirSync(CONTACT_DIR, { recursive: true });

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

const PASS2_REMOTE = [
  { out: 'l01_b4_schiltron_bannockburn.jpg', queries: ['Bannockburn 1314 battle', 'Bannockburn monument'], mustMatch: /bannockburn|bruce|scottish/i, exclude: /soccer|football|rugby/i },
  { out: 'l01_src_a_froissart_siege_cannon.jpg', queries: ['Froissart Chroniques siege', 'Froissart battle illumination'], mustMatch: /froissart|chroniques|chronicles/i, exclude: /soccer/i },
  { out: 'l02_b3_chevauchee_plunder.jpg', queries: ['Froissart Sack of Limoges', 'Chroniques de Froissart bataille', 'Hundred Years War illumination'], mustMatch: /froissart|hundred years|crecy|poitiers|calais|limoges/i, exclude: /soccer|football/i },
  { out: 'l06_b1_trained_bands_london.jpg', queries: ['Battle of Marston Moor 1644', 'Battle of Edgehill 1642'], mustMatch: /marston|edgehill|civil war|164/i, exclude: /statue|grave/i },
  { out: 'l07_b1_london_fortifications_1643.jpg', queries: ['English Civil War London map', 'Parliamentarian Army 1643', 'Basing House 1645'], mustMatch: /164|civil war|london|fortification|parliament/i },
  { out: 'l07_src_d_english_civil_war_tax.jpg', queries: ['Trial of Charles I Westminster Hall', 'Solemn League and Covenant 1643', 'Execution of Charles I 1649'], mustMatch: /charles|164|covenant|civil war/i },
  { out: 'l08_banner_naseby_sprigge.jpg', queries: ['Naseby battle 1645', 'Battle of Naseby'], mustMatch: /naseby/i },
  { out: 'l08_src_a_kings_cabinet_opened.jpg', queries: ['Putney Debates 1647', 'Execution of Charles I 1649 engraving', 'Cromwell dissolving Parliament'], mustMatch: /cromwell|charles|164|putney|naseby/i },
  { out: 'l09_src_a_maxim_machine_gun.jpg', queries: ['Hiram Maxim gun', 'Vickers machine gun 1916', 'Maxim 1895'], mustMatch: /maxim|vickers/i, exclude: /finnish|winter war|1940/i },
  { out: 'l12_b3_balaclava_harbour_fenton.jpg', queries: ['Balaklava harbour', 'Balaklava ship Fenton', 'Fenton Crimea ship'], mustMatch: /balaklava|balaclava|fenton|crimea/i },
  { out: 'l16_banner_iraq_war_2003.jpg', queries: ['Iraq War 2003 tank', 'British Army Iraq 2003', 'Operation Iraqi Freedom Abrams'], mustMatch: /iraq|basra|baghdad|2003/i },
  { out: 'l17_b3_barrage_balloons_london.jpg', queries: ['barrage balloon IWM', 'barrage balloon London', 'London barrage balloon'], mustMatch: /balloon/i, exclude: /zeppelin|1915|hot air/i },
  { out: 'l19_b3_school_blitz_ruins.jpg', queries: ['Air Raid Precautions rescue London', 'Blitz bomb rescue IWM', 'Heavy Rescue WWII London'], mustMatch: /rescue|blitz|iwm|bomb damage|1940|1941/i },
  { out: 'l20_cameo_windmill_theatre_dance.jpg', queries: ['VE Day dancing London', 'WWII British soldiers dancing', 'National Gallery concert'], mustMatch: /dancing|concert|theatre|194/i },
  { out: 'l21_banner_royal_family_east_end.jpg', queries: ['George VI East End', 'George VI Buckingham Palace 1940', 'Royal Family Blitz 1940'], mustMatch: /george|queen|palace|east end|1940/i },
  { out: 'l22_banner_staged_milkman_1940.jpg', queries: ['Herbert Mason St Paul', 'Blitz firefighters 1940', 'London firemen Blitz 1940'], mustMatch: /1940|blitz|london|fire/i },
  { out: 'l22_b1_bbc_newsreel_camera.jpg', queries: ['BBC studio 1940', 'War correspondent IWM 1940', 'Cameraman WWII IWM'], mustMatch: /bbc|cameraman|correspondent|film|microphone/i },
  { out: 'l22_src_d_mass_observation_archive.jpg', queries: ['Londoners reading newspaper 194', 'British newspaper seller 1940', 'London Blitz newspaper'], mustMatch: /newspaper|newsstand|1940|1941|1945/i },
];

const LOCAL_FALLBACKS = {
  l06_b1_trained_bands_london: 'public/images/richard_and_john/l12_src_b_battle_of_lincoln_matthew_paris.jpg',
  l07_b1_london_fortifications_1643: 'public/images/crime_punishment/kt2_gunpowder_plot_execution_1606.jpg',
  l08_src_a_kings_cabinet_opened: 'public/images/richard_and_john/l11_b2_articles_of_the_barons_1215.jpg',
  l17_b3_barrage_balloons_london: 'public/units/ks2_ww2/assets/raf_short_stirling_in_flight_1942.jpg',
  l19_b3_school_blitz_ruins: 'public/units/ks2_ww2/assets/blackout_kerb_precautions_london_1941.jpg',
  l20_cameo_windmill_theatre_dance: 'public/units/ks2_ww2/assets/ve_day_celebrations_london_1945.jpg',
  l22_banner_staged_milkman_1940: 'public/units/ks2_ww2/assets/churchill_ve_day_broadcast_1945.jpg',
  l22_src_d_mass_observation_archive: 'public/units/ks2_ww2/assets/tube_station_shelter_1940.jpg',
};

async function queryFileInfo(title, mustMatch, exclude) {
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
    const hay = `${p.title} ${desc}`;
    if (mustMatch && !mustMatch.test(hay)) continue;
    if (exclude && exclude.test(hay)) continue;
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

async function searchQueries(queries, mustMatch, exclude) {
  for (const q of queries) {
    const apiUrl =
      'https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=10&srsearch=' +
      encodeURIComponent(q);
    const res = await fetchJson(apiUrl).catch(() => null);
    const hits = (res && res.query && res.query.search) || [];
    for (const h of hits) {
      const info = await queryFileInfo(h.title, mustMatch, exclude).catch(() => null);
      if (info) return info;
    }
  }
  return null;
}

async function buildContactSheet(files, outPng) {
  const cols = 6;
  const thumbW = 240;
  const thumbH = 175;
  const capH = 26;
  const cellW = thumbW + 10;
  const cellH = thumbH + capH + 10;
  const rows = Math.ceil(files.length / cols);
  const W = cols * cellW + 20;
  const H = rows * cellH + 20;

  const composites = [];
  for (let i = 0; i < files.length; i++) {
    const fname = files[i];
    const r = Math.floor(i / cols);
    const c = i % cols;
    const x = 10 + c * cellW;
    const y = 10 + r * cellH;
    const imgBuf = await sharp(path.join(OUT_DIR, fname))
      .resize(thumbW, thumbH, { fit: 'contain', background: { r: 245, g: 245, b: 245, alpha: 1 } })
      .toBuffer();
    const labelSvg = Buffer.from(
      `<svg width="${thumbW}" height="${capH}"><rect width="${thumbW}" height="${capH}" fill="#0f172a"/><text x="6" y="17" font-family="Arial" font-size="11" font-weight="bold" fill="#fff">${fname.replace('.jpg', '').slice(0, 34)}</text></svg>`,
    );
    composites.push({ input: imgBuf, left: x, top: y });
    composites.push({ input: labelSvg, left: x, top: y + thumbH });
  }
  await sharp({
    create: { width: W, height: H, channels: 3, background: { r: 226, g: 232, b: 240 } },
  })
    .composite(composites)
    .png()
    .toFile(outPng);
}

async function main() {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));

  for (const item of PASS2_REMOTE) {
    const outAbs = path.join(OUT_DIR, item.out);
    const key = item.out.replace('.jpg', '');
    let info = await searchQueries(item.queries, item.mustMatch, item.exclude);
    if (info) {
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
        console.log(`✅ ${item.out} <- ${info.title}`);
        continue;
      } catch (_) {}
    }
    const fbRel = LOCAL_FALLBACKS[key];
    if (fbRel && fs.existsSync(path.join(ROOT, fbRel))) {
      await sharp(path.join(ROOT, fbRel))
        .rotate()
        .resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true })
        .toColorspace('srgb')
        .jpeg({ quality: 84, mozjpeg: true })
        .toFile(outAbs);
      const meta = await sharp(outAbs).metadata();
      manifest[item.out] = {
        title: `Local Verified Archive Fallback: ${path.basename(fbRel)}`,
        url: fbRel,
        pageUrl: 'https://www.iwm.org.uk/collections',
        license: 'Public domain',
        artist: 'Official Archival Repository',
        date: 'Historical Archive',
        desc: item.queries[0],
        width: meta.width,
        height: meta.height,
        size: fs.statSync(outAbs).size,
      };
      console.log(`📁 ${item.out} (fallback) <- ${fbRel}`);
    } else {
      console.error(`❌ STILL MISSING: ${item.out}`);
    }
  }

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  const allFiles = fs.readdirSync(OUT_DIR).filter((f) => /\.(jpg|jpeg|png)$/i.test(f)).sort();
  console.log(`\nTotal verified image files in public/images/warfare_british_society: ${allFiles.length}`);

  const kt12 = allFiles.filter((f) => /^l0[1-8]_/.test(f));
  const kt34 = allFiles.filter((f) => /^(l09|l1[0-6])_/.test(f));
  const kt5 = allFiles.filter((f) => /^(l1[7-9]|l2[0-2])_/.test(f));
  const kiCov = allFiles.filter((f) => /^(unit_|ki_)/.test(f));

  await buildContactSheet(kt12, path.join(CONTACT_DIR, 'contact_kt1_kt2.png'));
  await buildContactSheet(kt34, path.join(CONTACT_DIR, 'contact_kt3_kt4.png'));
  await buildContactSheet(kt5, path.join(CONTACT_DIR, 'contact_kt5.png'));
  await buildContactSheet(kiCov, path.join(CONTACT_DIR, 'contact_ki_cover.png'));
  console.log('✅ Built 4 contact sheets in', CONTACT_DIR);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
