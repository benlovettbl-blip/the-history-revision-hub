#!/usr/bin/env node
/**
 * scripts/fetch_st_pauls_morph_photo.cjs
 *
 * Fetches commercial-cleared wide daylight horizontal candidate photos of
 * St Paul's Cathedral seen from the south / south-west (matching the horizontal
 * massing of Wenceslaus Hollar's 1666 etching `hollar_burning_old_st_pauls_ycba.jpg`).
 * Saves raw candidates to `temp_backups/london_1666_align/` so unreferenced files
 * never pollute `public/images/`.
 */

const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'temp_backups', 'london_1666_align');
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

async function searchCandidates(query, limit = 16) {
  const url =
    'https://commons.wikimedia.org/w/api.php?action=query&format=json' +
    `&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrnamespace=6&gsrlimit=${limit}` +
    '&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1600';
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return Object.values(data?.query?.pages || {})
    .map((p) => {
      const ii = p.imageinfo?.[0];
      if (!ii) return null;
      const meta = ii.extmetadata || {};
      const license = stripHtml(meta.LicenseShortName?.value || meta.License?.value || '');
      const creator = stripHtml(meta.Artist?.value || meta.Credit?.value || 'Wikimedia Commons contributor');
      const date = stripHtml(meta.DateTimeOriginal?.value || meta.DateTime?.value || '');
      const description = stripHtml(meta.ImageDescription?.value || '');
      return {
        title: p.title,
        url: ii.thumburl || ii.url,
        pageUrl: ii.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title)}`,
        mime: ii.mime,
        width: ii.width,
        height: ii.height,
        license,
        creator,
        date,
        description,
        commercial_use_permitted: isCommercialCleared(license),
      };
    })
    .filter(Boolean);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const queries = [
    'St Paul Cathedral London south',
    'St Paul Cathedral London River Thames',
    'St Paul Cathedral London exterior',
    'St Pauls Cathedral Millennium Bridge',
  ];
  const seen = new Set();
  const candidates = [];
  for (const q of queries) {
    const batch = await searchCandidates(q, 20);
    for (const c of batch) {
      if (seen.has(c.title)) continue;
      seen.add(c.title);
      if (
        c.commercial_use_permitted &&
        /image\/jpeg/.test(c.mime) &&
        c.width >= 900 &&
        c.height >= 550 &&
        c.width / c.height >= 1.25 &&
        c.width / c.height <= 2.25 &&
        /paul/i.test(c.title) &&
        !/interior|crypt|dome inside|night|sunset|dusk|black and white|monochrome|18\d\d|19[0-8]\d|blitz|war|painting|engraving|drawing|postcard|sketch|funeral|jubilee|wedding|ceiling|organ|choir|nave|alter|altar/i.test(
          `${c.title} ${c.description}`,
        )
      ) {
        candidates.push(c);
      }
    }
  }

  candidates.sort((a, b) => Math.abs(a.width / a.height - 1.61) - Math.abs(b.width / b.height - 1.61));
  const picks = candidates.slice(0, 6);
  const saved = [];
  for (let i = 0; i < picks.length; i++) {
    const c = picks[i];
    const res = await fetch(c.url, { headers: { 'User-Agent': UA } });
    if (!res.ok) continue;
    const buf = Buffer.from(await res.arrayBuffer());
    const outPath = path.join(OUT_DIR, `st_pauls_cand_${i}.jpg`);
    await sharp(buf).rotate().resize({ width: 1600, height: 1100, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 88 }).toFile(outPath);
    const meta = await sharp(outPath).metadata();
    saved.push({ idx: i, file: `st_pauls_cand_${i}.jpg`, w: meta.width, h: meta.height, ...c });
    console.log(`[${i}] ${c.title} (${meta.width}x${meta.height}, ${c.license}, ${c.date})`);
  }
  fs.writeFileSync(path.join(OUT_DIR, 'st_pauls_candidates.json'), JSON.stringify(saved, null, 2) + '\n', 'utf8');
  console.log(`Saved ${saved.length} candidates to ${OUT_DIR}`);
}

main().catch((err) => {
  console.error('ERROR:', err);
  process.exit(1);
});
