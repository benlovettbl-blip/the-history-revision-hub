const fs = require('fs');
const path = require('path');
const https = require('https');
const crypto = require('crypto');
const sharp = require('sharp');

const UNIT_ID = 'ks1_great_fire_of_london';
const PUB_DIR = path.resolve('public/units', UNIT_ID, 'assets');
const UNIT_DIR = path.resolve('units', UNIT_ID, 'assets');
const UA = 'HistoryStep/1.0 (https://historystep.co.uk; contact@historystep.co.uk)';
const BANNED = /\b(non-?commercial|by-nc|by-nd|nc-sa|fair use|non-free|iwm|science museum group|sspl|getty|alamy)\b/i;
const ALLOWED = /\b(public domain|pd-|pd\b|cc0|zero|cc[- ]by(?![- ]?n[cd])|cc-by-sa|open government|ogl)\b/i;

const getJson = (u) =>
  new Promise((res, rej) => {
    https.get(u, { headers: { 'User-Agent': UA } }, (r) => {
      if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) return res(getJson(r.headers.location));
      if (r.statusCode !== 200) { r.resume(); return rej(new Error(String(r.statusCode))); }
      const c = []; r.on('data', (d) => c.push(d)); r.on('end', () => res(JSON.parse(Buffer.concat(c).toString())));
    }).on('error', rej);
  });
const getBuf = (u) =>
  new Promise((res, rej) => {
    https.get(u, { headers: { 'User-Agent': UA } }, (r) => {
      if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) return res(getBuf(r.headers.location));
      if (r.statusCode !== 200) { r.resume(); return rej(new Error(String(r.statusCode))); }
      const c = []; r.on('data', (d) => c.push(d)); r.on('end', () => res(Buffer.concat(c)));
    }).on('error', rej);
  });
const strip = (s) => String(s || '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Remove wrong files first
for (const bad of ['quill_inkwell_leather_diary.jpg', 'pudding_lane_street_sign.jpg', 'brick_houses_london_historic.jpg']) {
  for (const dir of [PUB_DIR, UNIT_DIR]) {
    const f = path.join(dir, bad);
    if (fs.existsSync(f)) fs.unlinkSync(f);
  }
}

const SWAPS = [
  ['brick_houses_london_historic.jpg', ['Bedford Row London brick', 'Queen Annes Gate London', 'Fournier Street Spitalfields'], 700, false],
  ['john_evelyn_portrait.jpg', ['File:John Evelyn by Godfrey Kneller.jpg', 'File:John Evelyn by Robert Walker.jpg', 'John Evelyn diarist 1648'], 400, false],
  ['quill_inkwell_leather_diary.jpg', ['File:Pepys diary.jpg', 'Samuel Pepys Library Magdalene', 'feather quill pen ink bottle photo'], 500, false],
];

async function main() {
  const regPath = path.resolve('scripts/ks1_great_fire_verified_assets.json');
  const reg = JSON.parse(fs.readFileSync(regPath, 'utf8'));
  const byFile = new Map(reg.assets.map((a) => [a.file, a]));
  byFile.delete('quill_inkwell_leather_diary.jpg');
  byFile.delete('pudding_lane_street_sign.jpg');
  byFile.delete('brick_houses_london_historic.jpg');

  const usedTitles = new Set([...byFile.values()].map((a) => a.wikimedia_title).filter(Boolean));
  const usedHashes = new Set([...byFile.values()].map((a) => a.sha256));

  for (const [file, qs, minW, land] of SWAPS) {
    let ok = false;
    for (const q of qs) {
      await sleep(300);
      const api = q.startsWith('File:')
        ? 'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1400&titles=' + encodeURIComponent(q)
        : 'https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=10&gsrsearch=' + encodeURIComponent(q) + '&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1400';
      let data; try { data = await getJson(api); } catch { continue; }
      const pages = Object.values(data.query?.pages || {}).filter((p) => p.imageinfo?.[0]).sort((a, b) => (a.index || 99) - (b.index || 99));
      for (const p of pages) {
        if (usedTitles.has(p.title) || /stamp|sharjah|churchill/i.test(p.title)) continue;
        const ii = p.imageinfo[0];
        if (!/^image\/(jpeg|png|webp|tiff)$/.test(ii.mime || '')) continue;
        if ((ii.width || 0) < minW) continue;
        if (land && ii.width < ii.height * 1.05) continue;
        const m = ii.extmetadata || {};
        const lic = strip(m.LicenseShortName?.value || m.UsageTerms?.value || '');
        const cred = strip(m.Credit?.value || '');
        const rest = strip(m.Restrictions?.value || '');
        const comb = lic + '|' + strip(m.UsageTerms?.value || '') + '|' + rest;
        if (BANNED.test(comb)) continue;
        if (BANNED.test(cred) && !/\b(pd-old|public domain|cc0)\b/i.test(comb)) continue;
        if (!ALLOWED.test(comb)) continue;
        try {
          await sleep(250);
          const raw = await getBuf(ii.thumburl || ii.url);
          if (raw.length < 10000) continue;
          const out = await sharp(raw).rotate().resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
          const hash = crypto.createHash('sha256').update(out).digest('hex');
          if (usedHashes.has(hash)) continue;
          const meta = await sharp(out).metadata();
          fs.writeFileSync(path.join(PUB_DIR, file), out);
          fs.writeFileSync(path.join(UNIT_DIR, file), out);
          usedTitles.add(p.title); usedHashes.add(hash);
          byFile.set(file, {
            file, asset_path: '/units/' + UNIT_ID + '/assets/' + file,
            wikimedia_title: p.title,
            source_url: ii.descriptionurl || 'https://commons.wikimedia.org/wiki/' + encodeURIComponent(p.title),
            creator: strip(m.Artist?.value || '') || 'Unknown creator',
            date: strip(m.DateTimeOriginal?.value || m.DateTime?.value || '').slice(0, 40),
            credit: cred.slice(0, 220),
            description: strip(m.ImageDescription?.value || '').slice(0, 280),
            license: lic,
            commercial_use_permitted: true,
            repository: /geograph/i.test(cred + p.title) ? 'Geograph Britain & Ireland / Wikimedia Commons' : 'Wikimedia Commons',
            width: meta.width, height: meta.height, bytes: out.length, sha256: hash,
          });
          console.log('OK', file, '<-', p.title, '[' + lic + ']', meta.width + 'x' + meta.height);
          ok = true; break;
        } catch {}
      }
      if (ok) break;
    }
    if (!ok) console.log('MISS', file);
  }
  const assets = [...byFile.values()];
  fs.writeFileSync(regPath, JSON.stringify({ unit_id: UNIT_ID, fetched_at: new Date().toISOString(), count: assets.length, assets }, null, 2) + '\n');
  console.log('FINAL CLEAN ASSET COUNT:', assets.length);
}
main().catch((e) => { console.error(e); process.exit(1); });
