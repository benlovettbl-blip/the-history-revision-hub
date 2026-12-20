/**
 * scripts/ks1_media_helper.cjs
 *
 * Shared Wikimedia Commons / Open-Access commercial-safe search & download helper for KS1 units.
 *  - Polite User-Agent + throttle to avoid 429s
 *  - Strict commercial licence filter (PD, CC0, CC BY, CC BY-SA, OGL v3.0)
 *  - Hard-rejects CC BY-NC, ND, IWM non-commercial, Science Museum Group NC, Getty, Royal Collection
 *  - Saves resized JPEGs (<= 1400px) to public/units/<unit_id>/assets/ AND units/<unit_id>/assets/
 */

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const UA = 'HistoryStepBot/1.0 (https://historystep.co.uk; contact@historystep.co.uk)';

const BANNED_LICENSE_RE = /\b(nc|non-commercial|noncommercial|by-nc|nc-sa|nc-nd|no\s*derivatives|nd|iwm non-commercial|royal collection|getty|alamy|shutterstock|istock|restricted)\b/i;
const SAFE_LICENSE_RE = /\b(public domain|pd-|pd\b|cc0|cc-zero|cc by 2|cc by 3|cc by 4|cc-by|cc by-sa|cc-by-sa|ogl|open government licence|no known copyright|no restrictions)\b/i;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function stripHtml(s) {
  return String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function isCommercialSafeLicense(lic, usage, desc) {
  const licBlob = `${lic || ''} ${usage || ''}`.trim();
  if (!licBlob) return false;
  if (BANNED_LICENSE_RE.test(licBlob)) return false;
  if (/science museum group|imperial war museum/i.test(desc || '') && !/\b(cc0|public domain)\b/i.test(licBlob)) {
    return false;
  }
  return SAFE_LICENSE_RE.test(licBlob);
}

async function fetchJson(url, retries = 4) {
  for (let i = 0; i < retries; i++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.status === 429 || res.status >= 500) {
      await sleep(1200 * (i + 1));
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return res.json();
  }
  throw new Error(`Exhausted retries for ${url}`);
}

async function searchCommons(query, limit = 8) {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    generator: 'search',
    gsrnamespace: '6',
    gsrlimit: String(limit),
    gsrsearch: `${query}`,
    prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata',
    iiurlwidth: '1280',
  });
  const data = await fetchJson(`https://commons.wikimedia.org/w/api.php?${params.toString()}`);
  const pages = Object.values(data?.query?.pages || {});
  const results = [];
  for (const p of pages) {
    const ii = p.imageinfo?.[0];
    if (!ii || !/^image\/(jpeg|png|webp)$/i.test(ii.mime || '')) continue;
    const em = ii.extmetadata || {};
    const lic = stripHtml(em.LicenseShortName?.value);
    const usage = stripHtml(em.UsageTerms?.value);
    const desc = stripHtml(em.ImageDescription?.value).slice(0, 320);
    const date = stripHtml(em.DateTimeOriginal?.value).slice(0, 120);
    const artist = stripHtml(em.Artist?.value).slice(0, 160);
    const credit = stripHtml(em.Credit?.value).slice(0, 180);
    const safe = isCommercialSafeLicense(lic, usage, `${desc} ${credit}`);
    const w = ii.width || 0;
    const h = ii.height || 0;
    const ratio = w && h ? Number((w / h).toFixed(2)) : 0;
    results.push({
      title: p.title,
      url: ii.thumburl || ii.url,
      full_url: ii.url,
      descriptionurl: ii.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, '_'))}`,
      width: w,
      height: h,
      ratio,
      license: lic || usage,
      usage,
      safe,
      artist,
      date,
      credit,
      desc,
    });
  }
  return results.filter((r) => r.safe && r.width >= 500 && r.height >= 350 && r.ratio >= 0.4 && r.ratio <= 3.1);
}

async function getCommonsFileInfo(fileTitle) {
  const title = fileTitle.startsWith('File:') ? fileTitle : `File:${fileTitle}`;
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    titles: title,
    prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata',
    iiurlwidth: '1280',
  });
  const data = await fetchJson(`https://commons.wikimedia.org/w/api.php?${params.toString()}`);
  const p = Object.values(data?.query?.pages || {})[0];
  const ii = p?.imageinfo?.[0];
  if (!ii) return null;
  const em = ii.extmetadata || {};
  const lic = stripHtml(em.LicenseShortName?.value);
  const usage = stripHtml(em.UsageTerms?.value);
  const desc = stripHtml(em.ImageDescription?.value).slice(0, 400);
  const credit = stripHtml(em.Credit?.value).slice(0, 220);
  const artist = stripHtml(em.Artist?.value).slice(0, 180);
  const date = stripHtml(em.DateTimeOriginal?.value).slice(0, 120);
  return {
    title: p.title,
    url: ii.thumburl || ii.url,
    full_url: ii.url,
    descriptionurl: ii.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, '_'))}`,
    width: ii.width || 0,
    height: ii.height || 0,
    ratio: ii.width && ii.height ? Number((ii.width / ii.height).toFixed(2)) : 0,
    license: lic || usage,
    usage,
    safe: isCommercialSafeLicense(lic, usage, `${desc} ${credit}`),
    artist,
    date,
    credit,
    desc,
  };
}

async function downloadAndSave(info, unitId, outFilename, { maxDim = 1280, quality = 84 } = {}) {
  if (!info || !info.safe) throw new Error(`Refusing unsafe/missing image: ${outFilename}`);
  const url = info.url || info.full_url;
  let buf = null;
  for (let i = 0; i < 4; i++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.status === 429 || res.status >= 500) {
      await sleep(1500 * (i + 1));
      continue;
    }
    if (!res.ok) throw new Error(`Download HTTP ${res.status} for ${outFilename}: ${url}`);
    buf = Buffer.from(await res.arrayBuffer());
    break;
  }
  if (!buf || buf.length < 2000) throw new Error(`Tiny/empty download for ${outFilename}`);

  const pubDir = path.join(ROOT, 'public', 'units', unitId, 'assets');
  const srcDir = path.join(ROOT, 'units', unitId, 'assets');
  fs.mkdirSync(pubDir, { recursive: true });
  fs.mkdirSync(srcDir, { recursive: true });

  const outBuf = await sharp(buf)
    .rotate()
    .resize({ width: maxDim, height: maxDim, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality, mozjpeg: true })
    .toBuffer();

  const meta = await sharp(outBuf).metadata();
  fs.writeFileSync(path.join(pubDir, outFilename), outBuf);
  fs.writeFileSync(path.join(srcDir, outFilename), outBuf);

  return {
    file: outFilename,
    asset_path: `/units/${unitId}/assets/${outFilename}`,
    wikimedia_title: info.title,
    source_title: info.title.replace(/^File:/, '').replace(/\.[^.]+$/, '').replace(/_/g, ' '),
    creator: info.artist || 'See archive credit',
    repository: /geograph/i.test(info.credit + ' ' + info.descriptionurl) ? 'Geograph Britain & Ireland / Wikimedia Commons' : 'Wikimedia Commons',
    license: info.license,
    commercial_use_permitted: true,
    source_url: info.descriptionurl,
    description: info.desc,
    raw_date: info.date,
    width: meta.width,
    height: meta.height,
    ratio: Number((meta.width / meta.height).toFixed(2)),
    bytes: outBuf.length,
  };
}

async function listCategoryFiles(categoryTitle, limit = 20) {
  const cat = categoryTitle.startsWith('Category:') ? categoryTitle : `Category:${categoryTitle}`;
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    list: 'categorymembers',
    cmtitle: cat,
    cmtype: 'file',
    cmlimit: String(limit),
  });
  const data = await fetchJson(`https://commons.wikimedia.org/w/api.php?${params.toString()}`);
  return (data?.query?.categorymembers || []).map((x) => x.title);
}

async function buildAssetContactSheets(assets, outDir, prefix = 'assets_sheet', perSheet = 8) {
  fs.mkdirSync(outDir, { recursive: true });
  const cols = 4;
  const cellW = 420;
  const cellH = 340;
  const headerH = 56;
  const pad = 12;
  const sheets = [];

  for (let start = 0; start < assets.length; start += perSheet) {
    const chunk = assets.slice(start, start + perSheet);
    const rows = Math.ceil(chunk.length / cols);
    const W = cols * cellW + (cols + 1) * pad;
    const H = rows * (cellH + headerH) + (rows + 1) * pad;
    const composites = [];
    for (let i = 0; i < chunk.length; i++) {
      const a = chunk[i];
      const r = Math.floor(i / cols);
      const c = i % cols;
      const x = pad + c * (cellW + pad);
      const y = pad + r * (cellH + headerH + pad);
      const fullPath = path.join(ROOT, 'public', String(a.asset_path).replace(/^\/+/, ''));
      const imgBuf = await sharp(fullPath)
        .resize({ width: cellW - 8, height: cellH - 8, fit: 'contain', background: { r: 253, g: 248, b: 238, alpha: 1 } })
        .png()
        .toBuffer();
      const label = `${a.file}`.slice(0, 42);
      const sub = `${a.license} | ${a.width}x${a.height} r=${a.ratio || (a.width / a.height).toFixed(2)}`.slice(0, 48);
      const svg = Buffer.from(
        `<svg width="${cellW}" height="${headerH}">
          <rect width="${cellW}" height="${headerH}" fill="#1e293b" rx="6"/>
          <text x="10" y="23" font-family="Arial,sans-serif" font-size="14" font-weight="bold" fill="#ffffff">${label.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>
          <text x="10" y="44" font-family="Arial,sans-serif" font-size="12" fill="#fed7aa">${sub.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>
        </svg>`,
      );
      composites.push({ input: svg, left: x, top: y });
      composites.push({ input: imgBuf, left: x + 4, top: y + headerH + 4 });
    }
    const sheetPath = path.join(outDir, `${prefix}_${Math.floor(start / perSheet) + 1}.png`);
    await sharp({ create: { width: W, height: H, channels: 4, background: '#cbd5e1' } })
      .composite(composites)
      .png()
      .toFile(sheetPath);
    sheets.push(sheetPath);
  }
  return sheets;
}

module.exports = { searchCommons, getCommonsFileInfo, listCategoryFiles, downloadAndSave, buildAssetContactSheets, sleep, isCommercialSafeLicense };
