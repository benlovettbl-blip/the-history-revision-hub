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
    https
      .get(u, { headers: { 'User-Agent': UA } }, (r) => {
        if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) return res(getJson(r.headers.location));
        if (r.statusCode !== 200) {
          r.resume();
          return rej(new Error(String(r.statusCode)));
        }
        const c = [];
        r.on('data', (d) => c.push(d));
        r.on('end', () => res(JSON.parse(Buffer.concat(c).toString())));
      })
      .on('error', rej);
  });

const getBuf = (u) =>
  new Promise((res, rej) => {
    https
      .get(u, { headers: { 'User-Agent': UA } }, (r) => {
        if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) return res(getBuf(r.headers.location));
        if (r.statusCode !== 200) {
          r.resume();
          return rej(new Error(String(r.statusCode)));
        }
        const c = [];
        r.on('data', (d) => c.push(d));
        r.on('end', () => res(Buffer.concat(c)));
      })
      .on('error', rej);
  });

const strip = (s) =>
  String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const EXTRA = [
  ['ycba_great_fire_ludgate_st_pauls.jpg', ['Ludgate Old St Paul fire 1670', 'Great Fire of London with Ludgate'], 600, false],
  ['hollar_long_view_london_1647.jpg', ['Long View of London from Bankside', 'Wenceslaus Hollar London 1647'], 700, true],
  ['old_london_bridge_1600s.jpg', ['Claude de Jongh Old London Bridge', 'View of London Bridge 1632'], 600, true],
  ['timber_street_tudor_england.jpg', ['Shambles York', 'York Shambles street'], 700, false],
  ['modern_london_skyline_thames.jpg', ['City of London Thames view', 'London skyline Thames'], 800, true],
  ['bakery_oven_historical.jpg', ['brick bread oven', 'traditional bread oven wood'], 600, false],
  ['john_evelyn_portrait.jpg', ['John Evelyn', 'Portrait of John Evelyn'], 500, false],
  ['quill_inkwell_leather_diary.jpg', ['Quill inkwell', 'Quill pen ink'], 600, false],
  ['fire_squirt_17th_century.jpg', ['fire engine 1666', 'fire squirt', 'manual fire pump antique'], 450, false],
  ['leather_fire_bucket_historic.jpg', ['leather fire bucket', 'fire bucket museum'], 500, false],
  ['fire_hooks_1666_engraving.jpg', ['Great Fire of London woodcut', 'Great Fire of London engraving'], 500, false],
  ['modern_uk_fire_engine.jpg', ['London Fire Brigade appliance', 'London Fire Brigade pump', 'Mercedes London Fire Brigade'], 700, true],
  ['brick_houses_london_historic.jpg', ['Georgian terraced houses London', 'Bedford Square London'], 700, false],
  ['pudding_lane_street_sign.jpg', ['Pudding Lane sign', 'Pudding Lane London'], 600, false],
  ['london_fire_plaque_pudding_lane.jpg', ['Pudding Lane plaque', 'Great Fire plaque London'], 500, false],
  ['fire_engine_17th_engraving.jpg', ['Newsham fire engine', 'manual fire engine engraving'], 500, false],
];

async function main() {
  const regPath = path.resolve('scripts/ks1_great_fire_verified_assets.json');
  const reg = JSON.parse(fs.readFileSync(regPath, 'utf8'));
  const byFile = new Map(reg.assets.map((a) => [a.file, a]));
  const usedTitles = new Set(reg.assets.map((a) => a.wikimedia_title).filter(Boolean));
  const usedHashes = new Set(reg.assets.map((a) => a.sha256));

  for (const [file, qs, minW, land] of EXTRA) {
    let ok = false;
    for (const q of qs) {
      await sleep(300);
      const api =
        'https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=12&gsrsearch=' +
        encodeURIComponent(q) +
        '&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1400';
      let data;
      try {
        data = await getJson(api);
      } catch {
        continue;
      }
      const pages = Object.values(data.query?.pages || {})
        .filter((p) => p.imageinfo?.[0])
        .sort((a, b) => (a.index || 99) - (b.index || 99));
      for (const p of pages) {
        if (usedTitles.has(p.title)) continue;
        if (/\b(icon|logo|coat_of_arms|signature|gilbert|svg)\b/i.test(p.title)) continue;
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
          const out = await sharp(raw)
            .rotate()
            .resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true })
            .jpeg({ quality: 86, mozjpeg: true })
            .toBuffer();
          const hash = crypto.createHash('sha256').update(out).digest('hex');
          if (usedHashes.has(hash)) continue;
          const meta = await sharp(out).metadata();
          fs.writeFileSync(path.join(PUB_DIR, file), out);
          fs.writeFileSync(path.join(UNIT_DIR, file), out);
          usedTitles.add(p.title);
          usedHashes.add(hash);
          byFile.set(file, {
            file,
            asset_path: '/units/' + UNIT_ID + '/assets/' + file,
            wikimedia_title: p.title,
            source_url: ii.descriptionurl || 'https://commons.wikimedia.org/wiki/' + encodeURIComponent(p.title),
            creator: strip(m.Artist?.value || '') || 'Unknown creator',
            date: strip(m.DateTimeOriginal?.value || m.DateTime?.value || '').slice(0, 40),
            credit: cred.slice(0, 220),
            description: strip(m.ImageDescription?.value || '').slice(0, 280),
            license: lic,
            commercial_use_permitted: true,
            repository: /yale/i.test(cred + p.title)
              ? 'Yale Center for British Art / Wikimedia Commons'
              : /metropolitan|\bMET\b/i.test(cred + p.title)
                ? 'The Metropolitan Museum of Art / Wikimedia Commons'
                : /wellcome/i.test(cred + p.title)
                  ? 'Wellcome Collection / Wikimedia Commons'
                  : /geograph/i.test(cred + p.title)
                    ? 'Geograph Britain & Ireland / Wikimedia Commons'
                    : 'Wikimedia Commons',
            width: meta.width,
            height: meta.height,
            bytes: out.length,
            sha256: hash,
          });
          console.log('OK', file, '<-', p.title, '[' + lic + ']', meta.width + 'x' + meta.height);
          ok = true;
          break;
        } catch {}
      }
      if (ok) break;
    }
    if (!ok) console.log('MISS', file);
  }
  const assets = [...byFile.values()];
  fs.writeFileSync(
    regPath,
    JSON.stringify({ unit_id: UNIT_ID, fetched_at: new Date().toISOString(), count: assets.length, assets }, null, 2) + '\n',
  );
  console.log('TOTAL ASSETS:', assets.length);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
