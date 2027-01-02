#!/usr/bin/env node
/**
 * scripts/fetch_step_into_london_1666_assets.cjs
 *
 * Fetches 3 commercial-cleared Wikimedia Commons photographs for `Step Into: 1666 London`:
 *   1. monument_golden_flame_today.jpg  — Full-height Monument showing the gilded urn of fire
 *   2. london_bridge_today.jpg          — Bright daylight modern London Bridge across the River Thames
 *   3. rebuilt_city_street_today.jpg    — Wide modern City of London brick/stone street
 *
 * Strictly rejects non-commercial / ND / restricted licences.
 * Saves verified metadata to `scripts/step_into_london_1666_verified_assets.json`.
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'step_into', 'london_1666');
const MANIFEST_PATH = path.join(__dirname, 'step_into_london_1666_verified_assets.json');
const UA = 'HistoryStepEducationalBot/1.0 (https://historystep.co.uk; contact@historystep.co.uk)';

function stripHtml(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function isCommercialCleared(licenseStr) {
  const lic = String(licenseStr || '').trim().toLowerCase();
  if (!lic) return false;
  if (/\bnc\b|non-commercial|noncommercial|\bnd\b|no-deriv|noderiv|restricted|fair use|copyrighted/i.test(lic)) {
    return false;
  }
  return /^(public domain|pd|cc0|cc-zero|cc by|cc-by)/i.test(lic);
}

async function apiJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function searchCandidates(query, limit = 12) {
  const url =
    'https://commons.wikimedia.org/w/api.php?action=query&format=json' +
    `&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrnamespace=6&gsrlimit=${limit}` +
    '&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1600';
  const data = await apiJson(url);
  const pages = Object.values(data?.query?.pages || {});
  return pages
    .map((p) => {
      const ii = p.imageinfo?.[0];
      if (!ii) return null;
      const meta = ii.extmetadata || {};
      const license = stripHtml(meta.LicenseShortName?.value || meta.License?.value || '');
      const creator = stripHtml(meta.Artist?.value || meta.Credit?.value || 'Wikimedia Commons contributor');
      const date = stripHtml(meta.DateTimeOriginal?.value || meta.DateTime?.value || '');
      const description = stripHtml(meta.ImageDescription?.value || '');
      const categories = stripHtml(meta.Categories?.value || '');
      return {
        title: p.title,
        url: ii.thumburl || ii.url,
        origUrl: ii.url,
        pageUrl: ii.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title)}`,
        mime: ii.mime,
        width: ii.width,
        height: ii.height,
        license,
        creator,
        date,
        description,
        categories,
        commercial_use_permitted: isCommercialCleared(license),
      };
    })
    .filter(Boolean);
}

async function downloadAndNormalize(candidate, outPath, { maxW = 1600, maxH = 1200 } = {}) {
  const res = await fetch(candidate.url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`Download failed HTTP ${res.status}: ${candidate.url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  let img = sharp(buf).rotate();
  const meta = await img.metadata();
  if ((meta.width || 0) > maxW || (meta.height || 0) > maxH) {
    img = img.resize({ width: maxW, height: maxH, fit: 'inside', withoutEnlargement: true });
  }
  await img.jpeg({ quality: 86, mozjpeg: true }).toFile(outPath);
  const finalBuf = fs.readFileSync(outPath);
  const finalMeta = await sharp(finalBuf).metadata();
  return {
    width: finalMeta.width,
    height: finalMeta.height,
    bytes: finalBuf.length,
    sha256: crypto.createHash('sha256').update(finalBuf).digest('hex'),
  };
}

const SLOTS = [
  {
    file: 'monument_golden_flame_today.jpg',
    queries: [
      'Monument to the Great Fire of London',
      'intitle:Monument "Great Fire" London',
      'Monument Fish Street Hill London',
    ],
    filter: (c) =>
      c.commercial_use_permitted &&
      /image\/jpeg/.test(c.mime) &&
      c.width >= 600 &&
      c.height >= 700 &&
      c.width / c.height >= 0.55 &&
      c.width / c.height <= 1.75 &&
      /monument/i.test(c.title) &&
      !/plaque|interior|stairs|spiral|ticket|station|underneath|relief|inscription|night|dark|sketch|engraving|drawing|map|view from|from the monument|looking down|city from|london from/i.test(
        `${c.title} ${c.description}`,
      ),
    preferLandscape: false,
  },
  {
    file: 'london_bridge_today.jpg',
    queries: [
      'London Bridge River Thames',
      'intitle:"London Bridge" Thames',
      'London Bridge Southwark',
    ],
    filter: (c) =>
      c.commercial_use_permitted &&
      /image\/jpeg/.test(c.mime) &&
      c.width >= 900 &&
      c.height >= 500 &&
      c.width / c.height >= 1.25 &&
      c.width / c.height <= 2.3 &&
      /london bridge/i.test(c.title) &&
      !/tower bridge|old london bridge|18\d\d|17\d\d|16\d\d|19[0-8]\d|painting|engraving|drawing|station|night|sunset|dusk|black and white|monochrome|under construction|aerial|plaque/i.test(
        `${c.title} ${c.description}`,
      ),
    preferLandscape: true,
  },
  {
    file: 'rebuilt_city_street_today.jpg',
    queries: [
      'Cheapside London',
      'Queen Victoria Street London',
      'King William Street London',
      'Threadneedle Street London',
    ],
    filter: (c) =>
      c.commercial_use_permitted &&
      /image\/jpeg/.test(c.mime) &&
      c.width >= 900 &&
      c.height >= 550 &&
      c.width / c.height >= 1.2 &&
      c.width / c.height <= 2.15 &&
      !/postcard|night|rain|fog|black and white|monochrome|18\d\d|19[0-8]\d|painting|engraving|drawing|interior|station|tube|plaque|construction|fire|geograph.*map/i.test(
        `${c.title} ${c.description}`,
      ),
    preferLandscape: true,
  },
];

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const results = [];
  const candidateDump = {};

  for (const slot of SLOTS) {
    console.log(`\n=== Searching for ${slot.file} ===`);
    const seen = new Set();
    const candidates = [];
    for (const q of slot.queries) {
      const batch = await searchCandidates(q, 14);
      for (const c of batch) {
        if (seen.has(c.title)) continue;
        seen.add(c.title);
        if (slot.filter(c)) candidates.push(c);
      }
      if (candidates.length >= 6) break;
    }

    // Rank slightly towards crisp 4:3 / 16:10 daylight images
    candidates.sort((a, b) => {
      const arA = a.width / a.height;
      const arB = b.width / b.height;
      const target = slot.preferLandscape ? 1.55 : 1.05;
      return Math.abs(arA - target) - Math.abs(arB - target);
    });

    candidateDump[slot.file] = candidates.slice(0, 6).map((c) => ({
      title: c.title,
      w: c.width,
      h: c.height,
      license: c.license,
      date: c.date,
      desc: c.description.slice(0, 120),
      pageUrl: c.pageUrl,
    }));

    console.log(`Found ${candidates.length} commercial-cleared candidates:`);
    candidates.slice(0, 5).forEach((c, i) => {
      console.log(`  [${i}] ${c.title} (${c.width}x${c.height}, ${c.license}, ${c.date})`);
    });

    if (!candidates.length) {
      throw new Error(`No suitable commercial-cleared candidates found for ${slot.file}`);
    }

    const pickIdx = Number(process.env[`PICK_${slot.file.replace(/[^a-z0-9]/gi, '_').toUpperCase()}`] || 0);
    const chosen = candidates[pickIdx] || candidates[0];
    const outPath = path.join(OUT_DIR, slot.file);
    const stats = await downloadAndNormalize(chosen, outPath);
    console.log(`✓ Saved ${slot.file} from "${chosen.title}" (${stats.width}x${stats.height}, ${Math.round(stats.bytes / 1024)} KB, ${chosen.license})`);
    results.push({
      file: slot.file,
      asset_path: `/images/step_into/london_1666/${slot.file}`,
      wikimedia_title: chosen.title,
      source_title: chosen.title.replace(/^File:/i, '').replace(/\.[a-z]+$/i, ''),
      creator: chosen.creator,
      date: chosen.date,
      license: chosen.license,
      repository: 'Wikimedia Commons',
      source_url: chosen.pageUrl,
      description: chosen.description,
      commercial_use_permitted: true,
      ...stats,
    });
  }

  fs.writeFileSync(
    MANIFEST_PATH,
    JSON.stringify({ unit_id: 'step_into_london_1666', fetched_at: new Date().toISOString(), assets: results, alternates: candidateDump }, null, 2) + '\n',
    'utf8',
  );
  console.log(`\n📝 Wrote manifest: ${path.relative(ROOT, MANIFEST_PATH)}`);
}

main().catch((err) => {
  console.error('ERROR:', err);
  process.exit(1);
});
