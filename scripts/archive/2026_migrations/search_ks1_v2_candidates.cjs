/**
 * scripts/search_ks1_v2_candidates.cjs
 * Queries Wikimedia Commons API with full metadata (license, categories, description, dimensions)
 * so we NEVER download wrong-era/wrong-country/NC images.
 */
const https = require('https');

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      { headers: { 'User-Agent': 'HistoryStep-Curriculum-Research/1.0 (https://historystep.co.uk; contact@historystep.co.uk)' } },
      (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            reject(new Error(`Bad JSON (${res.statusCode}): ${data.slice(0, 200)}`));
          }
        });
      },
    );
    req.on('error', reject);
  });
}

async function search(label, query, limit = 8) {
  const url =
    'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*' +
    '&generator=search&gsrnamespace=6&gsrlimit=' + limit +
    '&gsrsearch=' + encodeURIComponent(query) +
    '&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1200';
  const json = await fetchJson(url);
  const pages = Object.values(json.query?.pages || {});
  console.log(`\n=== ${label} ("${query}") -> ${pages.length} results ===`);
  for (const p of pages) {
    const ii = p.imageinfo?.[0];
    if (!ii) continue;
    const m = ii.extmetadata || {};
    const lic = m.LicenseShortName?.value || '?';
    const desc = (m.ImageDescription?.value || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140);
    const cats = (m.Categories?.value || '').split('|').slice(0, 5).join(', ');
    const dt = (m.DateTimeOriginal?.value || '').replace(/<[^>]+>/g, ' ').trim().slice(0, 40);
    console.log(`- ${p.title} [${ii.width}x${ii.height} ${ii.mime}] | ${lic} | date:${dt}`);
    console.log(`    desc: ${desc}`);
    console.log(`    cats: ${cats}`);
  }
}

(async () => {
  await search('SQUIRT_ENGRAVING', 'fire squirt London OR brass fire syringe 17th century OR "Great Fire" firefighting engraving');
  await search('FIRE_FIGHTING_1666', '"Great Fire of London" engraving 1666 OR 1667 OR "fire engine" 17th century');
  await search('FIRE_HOOK_UK', 'fire hook OR thatch hook church geograph OR England');
  await search('RED_BRICK_WALL', 'red brick wall historic London geograph OR Tudor brick wall');
  await search('PEPYS_DIARY_BOOK', '"Samuel Pepys" diary manuscript OR "Pepys Library" Magdalene');
})();
