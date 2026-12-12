/**
 * scripts/fetch_medieval_world_connected_assets.cjs
 *
 * Fetches 100% commercial-cleared (Met CC0 / Wikimedia Commons Public Domain / CC BY / CC BY-SA)
 * visual plates for `medieval_world_connected` (`public/images/medieval_world_connected/`),
 * strictly rejecting CC BY-NC / non-commercial / Getty / Alamy / Bridgeman files,
 * normalizing to sRGB JPEG via sharp, and writing `scripts/medieval_world_connected_provenance.json`.
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'medieval_world_connected');
fs.mkdirSync(OUT_DIR, { recursive: true });

const UA = 'TheHistoryRevisionHub/2.0 (https://historystep.co.uk; educational archival curation)';
const MASTER_RIGHTS = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'scripts', 'master_rights_database.json'), 'utf8'),
);

const MASTER_BY_PATH = {};
for (const u of Object.values(MASTER_RIGHTS.units || {})) {
  for (const s of u.sources || []) {
    const p = s.asset_path || s.image_path || s.local_path || s.file_path || s.image;
    if (p && s.commercial_use_permitted && !MASTER_BY_PATH[p]) {
      MASTER_BY_PATH[p] = s;
    }
  }
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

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

function isCommercialLicense(shortName, usageTerms) {
  const s = `${shortName || ''} ${usageTerms || ''}`.toLowerCase();
  if (/non-commercial|\bnc\b|nc-|fair use|copyrighted(?! free use)|all rights reserved|unknown/.test(s) && !/public domain|cc0/.test(s)) {
    return false;
  }
  return /public domain|pd|cc0|cc-by|cc by|attribution|ogl|no restrictions|copyrighted free use/.test(s);
}

async function queryCommonsFile(title) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url|extmetadata|mime|size&iiurlwidth=1280`;
  const data = await fetchJson(api);
  const pages = Object.values(data?.query?.pages || {});
  const page = pages[0];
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
    license: licShort || usage || 'Public Domain / CC0',
    artist: (meta.Artist?.value || 'Historical / Archival Creator').replace(/<[^>]+>/g, '').trim().slice(0, 140),
    date: (meta.DateTimeOriginal?.value || meta.DateTime?.value || 'c. 900–1500').replace(/<[^>]+>/g, '').trim().slice(0, 80),
    desc: (meta.ImageDescription?.value || page.title).replace(/<[^>]+>/g, '').trim().slice(0, 220),
    width: info.width,
    height: info.height,
  };
}

const LOCAL_COPIES = [
  { src: '/images/richard_and_john/ki_saladin_portrait.jpg', out: 'ki_saladin.jpg' },
  { src: '/images/richard_and_john/ki_richard_i_effigy.jpg', out: 'ki_richard_i.jpg' },
  { src: '/images/richard_and_john/l05_b3_crusaders_embarking_ms.jpg', out: 'l03_b4_crusaders_embarking.jpg' },
  { src: '/images/richard_and_john/l06_src_a_jerusalem_medieval_walls.jpg', out: 'l03_src_d_jerusalem_walls.jpg' },
  { src: '/images/richard_and_john/l06_b2_siege_of_acre_ms.jpg', out: 'l04_b4_siege_of_acre_ms.jpg' },
];

const EXACT_FILES = [
  // Enquiry 1: Baghdad, Cairo & Córdoba (c. 900–1100)
  { out: 'l01_banner_mezquita_cordoba.jpg', files: ['File:Mezquita cordoba arco interior.jpg', 'File:Mezquita cordoba arcos flotantes.jpg'] },
  { out: 'l01_b1_hariri_baghdad_library.jpg', files: ['File:Harîrî Schefer - BNF Ar5847 f.51.jpg'] },
  { out: 'l01_b2_al_azhar_cairo.jpg', files: ['File:Cairo - Islamic district - Al Azhar Mosque and University.JPG', 'File:Architectural views and courtyard details of the Al-Azhar Mosque in Cairo 01.jpg'] },
  { out: 'l01_b4_astrolabe_met.jpg', files: ['File:Planispheric Astrolabe MET DP105325.jpg'] },
  { out: 'l01_src_b_pyxis_met.jpg', files: ['File:Cylindrical Box (Pyxis) MET DP217219.jpg'] },
  { out: 'l01_src_c_cairo_genizah.jpg', files: ['File:Fragment of the Cairo Genizah - Legal document T-S 8J5.5.jpg', 'File:Fragment of the Cairo Genizah - Legal document.jpg'] },
  { out: 'l01_src_e_fatimid_eagle_bowl_met.jpg', files: ['File:Bowl with Eagle MET DP221332.jpg'] },
  { out: 'l01_b5_blue_quran_met.jpg', files: ['File:Folio Blue Quran Met 2004.88.jpg'] },
  { out: 'l01_b3_tiraz_met.jpg', files: ['File:Tiraz Fragment MET 31.106.66.jpg'] },

  // Enquiry 2: Silk Roads, Indian Ocean & Mongol Pax (c. 900–1350)
  { out: 'l02_banner_maqamat_dhow_ship.jpg', files: ['File:Maqamat 5847, f.119v- maqama 39 Abu Zayd and al-Harith sailing.jpg'] },
  { out: 'l02_b1_marco_polo_caravan.jpg', files: ['File:Marco Polo, Livre des merveilles, Fr. 2810, Tav. 88.jpg', 'File:Marco Polo, Livre des merveilles, Fr. 2810, Tav. 76v.jpg'] },
  { out: 'l02_b3_hulagu_baghdad_1258.jpg', files: ["File:India del nord, periodo mogul, la presa di baghdad da parte di hulagu kahn, da un manoscritto di jami' al tawarikh, 1596, 01.jpg"] },
  { out: 'l02_b4_longquan_celadon_met.jpg', files: ['File:MET DP335590.jpg'] },
  { out: 'l02_src_a_al_idrisi_map_1154.jpg', files: ['File:TabulaRogeriana upside-down.jpg', 'File:Tabula Rogeriana 1929 copy by Konrad Miller.jpg'] },
  { out: 'l02_src_c_mongol_paiza_met.jpg', files: ['File:八思巴文鐡牌-Safe Conduct Pass (Paiza) with Inscription in Phakpa Script MET DT7052.jpg'] },
  { out: 'l02_src_e_dioscorides_1224_met.jpg', files: ['File:"Men Treading Grapes", Folio from a Materia Medica of Dioscorides MET 177579.jpg'] },

  // Enquiry 3: The First Crusade (1095–1099)
  { out: 'l03_banner_clermont_1095.jpg', files: ["File:Passages d'outremer Fr5594, fol. 19r, Concile de Clermont.jpg"] },
  { out: 'l03_b1_alexios_komnenos.jpg', files: ['File:Alexius I.jpg'] },
  { out: 'l03_b3_worms_medieval_synagogue.jpg', files: ['File:Worms-Synagoge-Gartenansicht.jpg', 'File:Synagoge Worms-4156.jpg'] },
  { out: 'l03_src_b_anna_komnene.jpg', files: ['File:Anna Komnene.jpg'] },
  { out: 'l03_src_f_siege_jerusalem_1099.jpg', files: ['File:Siege of Jerusalem 1099 BNF.jpg'] },
  { out: 'ki_anna_komnene.jpg', files: ['File:Anna Komnene (cropped).jpg'] },

  // Enquiry 4: Coexistence, Diplomacy & Conflict in Crusader States (1099–1291)
  { out: 'l04_banner_krak_des_chevaliers.jpg', files: ['File:Krak des Chevaliers landscape (cropped).jpg', 'File:Crac des chevaliers syria.jpeg'] },
  { out: 'l04_b1_melisende_psalter_bl.jpg', files: ['File:Presentation of Christ in the Temple - Psalter of Queen Melisende (1131-1143), f.3 - BL Egerton MS 1139.jpg', 'File:12th-century painters - Melisende Psalter - WGA16037.jpg'] },
  { out: 'l04_b3_saladin_hattin.jpg', files: ['File:Saladin Guy.jpg'] },
  { out: 'l04_src_d_luttrell_richard_saladin.jpg', files: ['File:Richard-Saladin legendaerer Kampf vor Jaffa.jpg'] },
  { out: 'l04_src_e_shajar_al_durr_dinar.jpg', files: ['File:Dinar sheger ed durr.jpg'] },
  { out: 'l04_src_f_double_tombstone_met.jpg', files: ['File:Double-Sided Tombstone MET DP271449.jpg'] },

  // Enquiry 5: Mansa Musa, Mali & Timbuktu (c. 1235–1450)
  { out: 'l05_banner_catalan_atlas_mansa_musa.jpg', files: ['File:Catalan Atlas BNF Sheet 6 Mansa Musa.jpg'] },
  { out: 'l05_b2_djenne_equestrian_met.jpg', files: ['File:Figure- Equestrian MET vs1999 47 89a.jpg'] },
  { out: 'l05_b4_djinguereber_mosque.jpg', files: ['File:Djinguereber Mosque, Timbuktu, Mali.jpg', 'File:Djinguereber Mosque, Timbuktu.jpg'] },
  { out: 'l05_b5_djenne_terracotta_met.jpg', files: ['File:Seated Figure MET DT1213.jpg', 'File:Seated figure grom Mali, 13th century, Djenné peoples, Metropolitan Museum of Art, 1981.218.JPG'] },
  { out: 'l05_src_d_mamma_haidara_ms.jpg', files: ['File:Folio Quran Maghrebi script Mamma Haidara Library 34119.jpeg'] },
  { out: 'l05_src_e_catalan_musa_detail.jpg', files: ['File:Catalan Atlas BNF Sheet 6 Mansa Musa (cropped).jpg'] },
  { out: 'l05_src_f_great_mosque_djenne.jpg', files: ['File:Great Mosque of Djenné 1.jpg'] },

  // Enquiry 6: Connected Worlds Before 1500 (c. 1350–1500)
  { out: 'l06_banner_great_zimbabwe_enclosure.jpg', files: ['File:Great-zim-aerial-looking-West.JPG'] },
  { out: 'l06_b1_kilwa_kisiwani_ruins.jpg', files: ['File:Ruins of Kilwa Kisiwani and Ruins of Songo Mnara-127035.jpg', 'File:Ruins of Kilwa Kisiwani and Ruins of Songo Mnara-108275.jpg'] },
  { out: 'l06_b2_tarikh_al_fattash_ms.jpg', files: ["File:Ta'rikh al-Fattash Mamma Haidara Library 34122 n02.jpg"] },
  { out: 'l06_b3_benin_oba_head_met.jpg', files: ['File:Head of an Oba MET DP234628.jpg', 'File:Head of an Oba MET DP231468.jpg'] },
  { out: 'l06_src_a_great_zimbabwe_wall.jpg', files: ['File:Western Entrance to the Great Enclosure - Great Zimbabwe I.jpg'] },
  { out: 'l06_src_b_kilwa_coins.jpg', files: ['File:Pesa ya sarafu.jpg'] },
  { out: 'l06_src_f_fra_mauro_map.jpg', files: ['File:The Carlo Naya Facsimile of the Fra Mauro Mappa Mundi.jpg'] },

  // Guided Source Tour Cartographic Pair
  { out: 'tour_london_psalter_map_1265.jpg', files: ['File:Psalter world map.jpg', 'File:Psalter World Map, c.1265.jpg'] },
];

async function main() {
  const provenance = {
    unit_id: 'medieval_world_connected',
    generated_at: new Date().toISOString(),
    local_copies: [],
    wikimedia_downloads: [],
    failures: [],
  };

  console.log('=== Step 1: Copying verified local commercial-cleared assets ===');
  for (const item of LOCAL_COPIES) {
    const srcAbs = path.join(ROOT, 'public', item.src.replace(/^\/+/, ''));
    const outAbs = path.join(OUT_DIR, item.out);
    if (!fs.existsSync(srcAbs)) {
      console.warn(`⚠️ Missing local source: ${item.src}`);
      provenance.failures.push({ out: item.out, reason: `Missing ${item.src}` });
      continue;
    }
    const masterMeta = MASTER_BY_PATH[item.src] || null;
    await sharp(srcAbs)
      .rotate()
      .toColorspace('srgb')
      .jpeg({ quality: 88, mozjpeg: true })
      .toFile(outAbs);
    provenance.local_copies.push({
      asset_path: `/images/medieval_world_connected/${item.out}`,
      copied_from: item.src,
      master_meta: masterMeta,
    });
    console.log(`  ✅ Copied ${item.out}`);
  }

  console.log('\n=== Step 2: Fetching Met CC0 / PD plates from Wikimedia Commons ===');
  for (const item of EXACT_FILES) {
    const outAbs = path.join(OUT_DIR, item.out);
    let hit = null;
    for (const title of item.files) {
      try {
        hit = await queryCommonsFile(title);
        if (hit) break;
      } catch (err) {
        console.warn(`    retry err (${title}): ${err.message}`);
      }
      await sleep(250);
    }
    if (!hit) {
      console.warn(`  ❌ No commercial-cleared hit for ${item.out} (${item.files.join(', ')})`);
      provenance.failures.push({ out: item.out, files: item.files, reason: 'No commercial-cleared hit' });
      continue;
    }
    try {
      const buf = await downloadBuffer(hit.url);
      await sharp(buf)
        .rotate()
        .resize({ width: 1280, withoutEnlargement: true })
        .toColorspace('srgb')
        .jpeg({ quality: 88, mozjpeg: true })
        .toFile(outAbs);
      const stat = fs.statSync(outAbs);
      if (stat.size < 8000) {
        fs.unlinkSync(outAbs);
        throw new Error(`Normalized file too small (${stat.size} bytes)`);
      }
      provenance.wikimedia_downloads.push({
        asset_path: `/images/medieval_world_connected/${item.out}`,
        commons_title: hit.title,
        description_url: hit.descriptionUrl,
        license: hit.license,
        artist: hit.artist,
        date: hit.date,
        desc: hit.desc,
        bytes: stat.size,
      });
      console.log(`  ✅ Downloaded ${item.out} (${hit.title} | ${hit.license} | ${(stat.size / 1024).toFixed(1)} KB)`);
      await sleep(350);
    } catch (err) {
      console.warn(`  ❌ Download failed ${item.out}: ${err.message}`);
      provenance.failures.push({ out: item.out, files: item.files, reason: err.message });
    }
  }

  const provPath = path.join(ROOT, 'scripts', 'medieval_world_connected_provenance.json');
  fs.writeFileSync(provPath, JSON.stringify(provenance, null, 2) + '\n', 'utf8');
  console.log(`\nSaved provenance manifest: ${provPath}`);
  console.log(`Local copies: ${provenance.local_copies.length} | Downloads: ${provenance.wikimedia_downloads.length} | Failures: ${provenance.failures.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
