/**
 * scripts/fetch_us_civil_rights_assets.cjs
 *
 * Downloads 7 verified commercial-cleared (CC0 / PD / CC BY 2.0 / CC BY-SA 4.0)
 * archival photographs and artefacts for `us_civil_rights` into
 * `public/images/us_civil_rights/` and records exact metadata in
 * `scripts/us_civil_rights_provenance.json`.
 *
 * Includes the 6 UNSEEN Unexpected Museum objects (0 overlap with lesson JSON)
 * + Alice Irby's Jan 1966 Selma Poll Tax Receipt for Lesson 5 Source E.
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'us_civil_rights');
fs.mkdirSync(OUT_DIR, { recursive: true });

const UA = 'HistoryStep-Archive/1.0 (https://historystep.co.uk; contact@historystep.co.uk)';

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
        const ct = String(res.headers['content-type'] || '');
        if (!/^image\//i.test(ct)) {
          return reject(new Error(`Non-image Content-Type (${ct}) for ${url}`));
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
  if (!page || page.missing || !page.imageinfo || !page.imageinfo[0]) {
    throw new Error(`Missing Commons file: ${title}`);
  }
  const info = page.imageinfo[0];
  const meta = info.extmetadata || {};
  const licShort = meta.LicenseShortName?.value || '';
  const usage = meta.UsageTerms?.value || '';
  if (!isCommercialLicense(licShort, usage)) {
    throw new Error(`Non-commercial or unclear license for ${title}: ${licShort} / ${usage}`);
  }
  const targetUrl = info.thumburl || info.url;
  return {
    title: page.title,
    url: targetUrl,
    descriptionUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title)}`,
    license: licShort || usage || 'Public Domain / CC0',
    artist: (meta.Artist?.value || 'Archival Creator').replace(/<[^>]+>/g, '').trim().slice(0, 140),
    date: (meta.DateTimeOriginal?.value || meta.DateTime?.value || '').replace(/<[^>]+>/g, '').trim().slice(0, 80),
    desc: (meta.ImageDescription?.value || page.title).replace(/<[^>]+>/g, '').trim().slice(0, 260),
    width: info.width,
    height: info.height,
  };
}

const TARGETS = [
  {
    out: 'museum_01_green_book_1954.jpg',
    file: "File:The Negro Travelers' Green Book 1954.pdf",
    role: 'museum_1',
  },
  {
    out: 'museum_02_montgomery_bus_2857_henry_ford.jpg',
    file: 'File:Rosa Parks Bus - The Henry Ford Museum (53624306174).jpg',
    role: 'museum_2',
  },
  {
    out: 'museum_03_woolworth_lunch_counter_nmah.jpg',
    file: 'File:Greensboro Lunch Counter at American History Museum (4848853380).jpg',
    role: 'museum_3',
  },
  {
    out: 'museum_04_march_on_washington_program_1963.jpg',
    file: 'File:March on Washington for Jobs and Freedom - Lincoln Memorial Program 1.jpg',
    role: 'museum_4',
  },
  {
    out: 'museum_05_lbj_voting_rights_pen_1965.jpg',
    file: 'File:Ceremonial Pen Used By President Lyndon Johnson To Sign The Voting Rights Act.jpg',
    role: 'museum_5',
  },
  {
    out: 'museum_06_bristol_omnibus_setright_ticket_1960.jpg',
    file: 'File:Setright ticket BOC 1960.jpg',
    role: 'museum_6',
  },
  {
    out: 'uscr_l5_s5_alice_irby_poll_tax_receipt_1966.jpg',
    file: 'File:Poll tax receipt for Alice Irby in Selma, Alabama, January 29, 1966.jpg',
    role: 'lesson_5_source_e',
  },
];

async function main() {
  const provenance = [];
  for (const item of TARGETS) {
    const meta = await queryCommonsFile(item.file);
    const buf = await downloadBuffer(meta.url);
    const outPath = path.join(OUT_DIR, item.out);
    await sharp(buf)
      .rotate()
      .toColorspace('srgb')
      .jpeg({ quality: 90, mozjpeg: true })
      .toFile(outPath);
    const st = fs.statSync(outPath);
    if (st.size < 15360) {
      throw new Error(`Downloaded image too small (${st.size} bytes): ${item.out}`);
    }
    const imgMeta = await sharp(outPath).metadata();
    console.log(`[OK] ${item.out} (${imgMeta.width}x${imgMeta.height}, ${Math.round(st.size / 1024)} KB) | ${meta.license}`);
    provenance.push({
      asset_path: `/images/us_civil_rights/${item.out}`,
      role: item.role,
      commons_title: meta.title,
      source_url: meta.descriptionUrl,
      license: meta.license,
      artist: meta.artist,
      date: meta.date,
      description: meta.desc,
      width: imgMeta.width,
      height: imgMeta.height,
    });
    await new Promise((r) => setTimeout(r, 350));
  }
  const provPath = path.join(ROOT, 'scripts', 'us_civil_rights_provenance.json');
  fs.writeFileSync(provPath, JSON.stringify(provenance, null, 2) + '\n', 'utf8');
  console.log(`[DONE] Saved ${provenance.length} verified assets + ${provPath}`);
}

main().catch((err) => {
  console.error('[FATAL]', err);
  process.exit(1);
});
