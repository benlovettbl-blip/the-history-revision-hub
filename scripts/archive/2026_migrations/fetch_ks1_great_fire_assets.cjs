/**
 * scripts/fetch_ks1_great_fire_assets.cjs
 *
 * Downloads ~23 verified, commercially cleared (Public Domain / CC0 / CC BY / CC BY-SA)
 * Great Fire of London (1666) assets from Wikimedia Commons API (incl. Met CC0, Yale Center
 * for British Art Open Access PD, Wellcome PDM/CC BY, and Geograph UK CC BY-SA), plus generates
 * 2 crisp in-house Hub-IP vector diagrams (`great_fire_spread_diagram.png` &
 * `london_1666_four_day_strip.png`).
 *
 * STRICTLY rejects CC BY-NC, CC BY-ND, Science Museum Group NC, IWM NC, or fair-use files.
 * Saves to public/units/ks1_great_fire_of_london/assets/ and units/ks1_great_fire_of_london/assets/
 * and writes scripts/ks1_great_fire_verified_assets.json.
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const crypto = require('crypto');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'ks1_great_fire_of_london';
const PUB_DIR = path.join(ROOT, 'public', 'units', UNIT_ID, 'assets');
const UNIT_DIR = path.join(ROOT, 'units', UNIT_ID, 'assets');
fs.mkdirSync(PUB_DIR, { recursive: true });
fs.mkdirSync(UNIT_DIR, { recursive: true });

const UA = 'HistoryStep/1.0 (https://historystep.co.uk; contact@historystep.co.uk)';

const SEARCH_PLAN = [
  // [targetFile, queries[], minWidth, mustBeLandscape]
  ['cover_great_fire_london.jpg', ['File:Great Fire London.jpg', 'Great Fire of London painting Tower Wharf 1675'], 800, true],
  ['hollar_before_after_1666_met.jpg', ['File:London Before and After the Fire MET DP827201.jpg', 'Wenceslas Hollar London before and after the fire'], 800, true],
  ['ycba_great_fire_ludgate_st_pauls.jpg', ['Great Fire of London Ludgate Old St Paul Yale Center', 'Great Fire of London 1670 Ludgate'], 700, true],
  ['hollar_burning_old_st_pauls_ycba.jpg', ["File:Wenceslaus Hollar - Burning of old St Paul's Cathedral in the Fire of London - B1977.14.17818 - Yale Center for British Art.jpg", "Hollar Burning of old St Paul's Cathedral"], 700, false],
  ['hollar_map_london_gutted_1666.jpg', ['File:Map.London.gutted.1666.jpg', 'Wenceslaus Hollar exact surveigh 1667'], 800, true],
  ['hollar_long_view_london_1647.jpg', ['Wenceslaus Hollar Long View of London Bankside', 'Hollar London panorama 1647'], 800, true],
  ['old_london_bridge_1600s.jpg', ['Old London Bridge Claude de Jongh', 'View of Old London Bridge 17th century painting'], 700, true],
  ['timber_street_tudor_england.jpg', ['The Shambles York historic street', 'Tudor timber framed houses street England'], 700, false],
  ['modern_london_skyline_thames.jpg', ['London River Thames skyline St Pauls bridge', 'Thames London skyline sunny day'], 800, true],
  ['bakery_oven_historical.jpg', ['traditional wood fired bread oven baking', 'old brick bread oven baker'], 600, false],
  ['samuel_pepys_portrait_1666.jpg', ['File:Samuel Pepys.jpg', 'Samuel Pepys John Hayls 1666'], 600, false],
  ['pepys_diary_shorthand_page.jpg', ['Samuel Pepys diary shorthand page', 'Thomas Shelton shorthand Pepys diary'], 600, false],
  ['john_evelyn_portrait.jpg', ['John Evelyn portrait Godfrey Kneller', 'John Evelyn diarist portrait'], 500, false],
  ['quill_inkwell_leather_diary.jpg', ['feather quill inkwell old book', 'antique quill pen notebook'], 600, false],
  ['fire_squirt_17th_century.jpg', ['Great Fire of London fire squirt engine engraving', '17th century fire pump syringe London Wellcome'], 500, false],
  ['leather_fire_bucket_historic.jpg', ['leather fire bucket antique', 'leather bucket firefighting historical'], 500, false],
  ['fire_hooks_1666_engraving.jpg', ['Great Fire of London broadsheet woodcut 1666', 'fire hook Great Fire of London 1666'], 500, false],
  ['modern_uk_fire_engine.jpg', ['London Fire Brigade fire engine appliance', 'UK red fire engine London'], 700, true],
  ['king_charles_ii_portrait.jpg', ['Charles II of England portrait John Michael Wright', 'King Charles II portrait Peter Lely'], 550, false],
  ['christopher_wren_portrait.jpg', ['Christopher Wren portrait Godfrey Kneller', 'Sir Christopher Wren Kneller 1711'], 550, false],
  ['st_pauls_cathedral_modern.jpg', ["St Paul's Cathedral London facade dome", "St Paul's Cathedral from Millennium Bridge"], 700, true],
  ['brick_houses_london_historic.jpg', ['Georgian brick terraced houses London street', 'historic red brick street London'], 700, false],
  ['monument_great_fire_london.jpg', ['Monument to the Great Fire of London column', 'The Monument Fish Street Hill London'], 600, false],
  ['pudding_lane_street_sign.jpg', ['Pudding Lane street sign London', 'Pudding Lane London sign'], 600, false],
];

const BANNED_LICENSE_RE = /\b(non-?commercial|by-nc|by-nd|nc-sa|fair use|non-free|copyrighted|all rights reserved|iwm|imperial war museum|science museum group|sspl|getty|alamy|heritage images)\b/i;
const ALLOWED_LICENSE_RE = /\b(public domain|pd-|pd\b|cc0|zero|cc[- ]by(?![- ]?n[cd])|cc-by-sa|open government|ogl)\b/i;

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { 'User-Agent': UA } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return resolve(httpGetJson(res.headers.location));
      }
      if (res.statusCode !== 200) {
        res.resume();
        return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
      }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        try {
          resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on('error', reject);
    req.setTimeout(25000, () => req.destroy(new Error(`Timeout ${url}`)));
  });
}

function downloadBuffer(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { 'User-Agent': UA } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return resolve(downloadBuffer(res.headers.location));
      }
      if (res.statusCode !== 200) {
        res.resume();
        return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
      }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    });
    req.on('error', reject);
    req.setTimeout(35000, () => req.destroy(new Error(`Timeout ${url}`)));
  });
}

function stripTags(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function queryFileByTitle(title) {
  const api =
    'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo' +
    '&iiprop=url|size|mime|extmetadata&iiurlwidth=1400&titles=' +
    encodeURIComponent(title);
  const data = await httpGetJson(api);
  const pages = Object.values(data.query?.pages || {});
  return pages.filter((p) => p.imageinfo && p.imageinfo[0]);
}

async function searchCommons(q) {
  const api =
    'https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search' +
    '&gsrnamespace=6&gsrlimit=12&gsrsearch=' +
    encodeURIComponent(q) +
    '&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1400';
  const data = await httpGetJson(api);
  const pages = Object.values(data.query?.pages || {});
  return pages
    .filter((p) => p.imageinfo && p.imageinfo[0])
    .sort((a, b) => (a.index || 999) - (b.index || 999));
}

function checkLicense(ii) {
  const meta = ii.extmetadata || {};
  const shortName = stripTags(meta.LicenseShortName?.value || '');
  const usageTerms = stripTags(meta.UsageTerms?.value || '');
  const license = stripTags(meta.License?.value || '');
  const credit = stripTags(meta.Credit?.value || '');
  const restrictions = stripTags(meta.Restrictions?.value || '');
  const combined = `${shortName} | ${usageTerms} | ${license} | ${restrictions}`;
  if (BANNED_LICENSE_RE.test(combined)) return { ok: false, reason: `banned license: ${shortName}` };
  if (BANNED_LICENSE_RE.test(credit) && !/\b(pd-old|public domain|cc0)\b/i.test(combined)) {
    return { ok: false, reason: `banned credit: ${credit.slice(0, 60)}` };
  }
  if (!ALLOWED_LICENSE_RE.test(combined)) return { ok: false, reason: `unclear license: ${shortName}` };
  return {
    ok: true,
    licenseShort: shortName || usageTerms || license,
    usageTerms,
    artist: stripTags(meta.Artist?.value || '') || 'Unknown creator',
    credit: credit.slice(0, 220),
    date: stripTags(meta.DateTimeOriginal?.value || meta.DateTime?.value || '').slice(0, 40),
    desc: stripTags(meta.ImageDescription?.value || '').slice(0, 280),
  };
}

async function generateCustomDiagrams() {
  const spreadSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <rect width="1280" height="720" fill="#FDF8EE"/>
  <rect x="28" y="28" width="1224" height="664" rx="22" fill="#FFFFFF" stroke="#D6C7B2" stroke-width="4"/>
  <text x="640" y="92" text-anchor="middle" font-family="Arial, sans-serif" font-size="38" font-weight="700" fill="#1E293B">Why Did the Great Fire Spread So Fast?</text>
  <text x="640" y="132" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#64748B">September 1666 • Three Big Causes Working Together</text>

  <!-- Card 1 -->
  <rect x="64" y="176" width="356" height="390" rx="18" fill="#FEF3C7" stroke="#D97706" stroke-width="4"/>
  <circle cx="242" cy="248" r="44" fill="#D97706"/>
  <text x="242" y="261" text-anchor="middle" font-family="Arial, sans-serif" font-size="40" font-weight="700" fill="#FFFFFF">1</text>
  <text x="242" y="340" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" font-weight="700" fill="#78350F">Dry Wood</text>
  <text x="242" y="378" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#451A03">Houses were built of</text>
  <text x="242" y="408" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#451A03">timber and straw.</text>
  <text x="242" y="458" text-anchor="middle" font-family="Arial, sans-serif" font-size="21" font-weight="700" fill="#92400E">A hot, dry summer</text>
  <text x="242" y="488" text-anchor="middle" font-family="Arial, sans-serif" font-size="21" font-weight="700" fill="#92400E">dried every roof.</text>
  <!-- House icon -->
  <polygon points="184,540 242,498 300,540" fill="#92400E"/>
  <rect x="196" y="540" width="92" height="16" fill="#78350F"/>

  <!-- Arrow 1 -->
  <polygon points="428,358 454,372 428,386" fill="#B45309"/>

  <!-- Card 2 -->
  <rect x="462" y="176" width="356" height="390" rx="18" fill="#FFEDD5" stroke="#EA580C" stroke-width="4"/>
  <circle cx="640" cy="248" r="44" fill="#EA580C"/>
  <text x="640" y="261" text-anchor="middle" font-family="Arial, sans-serif" font-size="40" font-weight="700" fill="#FFFFFF">2</text>
  <text x="640" y="340" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" font-weight="700" fill="#7C2D12">Close Houses</text>
  <text x="640" y="378" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#431407">Streets were very</text>
  <text x="640" y="408" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#431407">narrow and crowded.</text>
  <text x="640" y="458" text-anchor="middle" font-family="Arial, sans-serif" font-size="21" font-weight="700" fill="#9A3412">Top floors leaned</text>
  <text x="640" y="488" text-anchor="middle" font-family="Arial, sans-serif" font-size="21" font-weight="700" fill="#9A3412">almost touching!</text>
  <!-- Two leaning roofs -->
  <rect x="572" y="514" width="54" height="40" fill="#9A3412"/>
  <rect x="654" y="514" width="54" height="40" fill="#9A3412"/>
  <rect x="562" y="502" width="66" height="14" fill="#EA580C"/>
  <rect x="652" y="502" width="66" height="14" fill="#EA580C"/>

  <!-- Arrow 2 -->
  <polygon points="826,358 852,372 826,386" fill="#C2410C"/>

  <!-- Card 3 -->
  <rect x="860" y="176" width="356" height="390" rx="18" fill="#FEE2E2" stroke="#DC2626" stroke-width="4"/>
  <circle cx="1038" cy="248" r="44" fill="#DC2626"/>
  <text x="1038" y="261" text-anchor="middle" font-family="Arial, sans-serif" font-size="40" font-weight="700" fill="#FFFFFF">3</text>
  <text x="1038" y="340" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" font-weight="700" fill="#7F1D1D">Strong Wind</text>
  <text x="1038" y="378" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#450A0A">An east wind blew</text>
  <text x="1038" y="408" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#450A0A">sparks from roof to roof.</text>
  <text x="1038" y="458" text-anchor="middle" font-family="Arial, sans-serif" font-size="21" font-weight="700" fill="#B91C1C">When the wind stopped</text>
  <text x="1038" y="488" text-anchor="middle" font-family="Arial, sans-serif" font-size="21" font-weight="700" fill="#B91C1C">the fire slowed down!</text>
  <!-- Wind lines -->
  <path d="M950 520 H1090 M965 540 H1120 M985 556 H1075" stroke="#DC2626" stroke-width="7" stroke-linecap="round"/>

  <!-- Bottom Result Bar -->
  <rect x="64" y="592" width="1152" height="74" rx="14" fill="#1E293B"/>
  <text x="640" y="638" text-anchor="middle" font-family="Arial, sans-serif" font-size="26" font-weight="700" fill="#FEF3C7">Plus NO fire engines &amp; NO 999 phones — only buckets, hooks, and firebreaks!</text>
</svg>`;

  const timelineSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="420" viewBox="0 0 1280 420">
  <rect width="1280" height="420" fill="#FDF8EE"/>
  <text x="640" y="54" text-anchor="middle" font-family="Arial, sans-serif" font-size="32" font-weight="700" fill="#1E293B">Four Days of the Great Fire (September 1666)</text>
  <line x1="120" y1="138" x2="1160" y2="138" stroke="#92400E" stroke-width="8" stroke-linecap="round"/>

  <!-- Sunday -->
  <circle cx="170" cy="138" r="24" fill="#EA580C" stroke="#FFFFFF" stroke-width="5"/>
  <rect x="46" y="182" width="248" height="202" rx="16" fill="#FFFFFF" stroke="#EA580C" stroke-width="4"/>
  <text x="170" y="220" text-anchor="middle" font-family="Arial, sans-serif" font-size="23" font-weight="700" fill="#C2410C">Sunday 2 Sept</text>
  <text x="170" y="258" text-anchor="middle" font-family="Arial, sans-serif" font-size="19" fill="#1E293B">Fire starts after</text>
  <text x="170" y="284" text-anchor="middle" font-family="Arial, sans-serif" font-size="19" fill="#1E293B">midnight in Thomas</text>
  <text x="170" y="310" text-anchor="middle" font-family="Arial, sans-serif" font-size="19" fill="#1E293B">Farriner's bakery on</text>
  <text x="170" y="340" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="700" fill="#9A3412">Pudding Lane.</text>

  <!-- Monday -->
  <circle cx="484" cy="138" r="24" fill="#DC2626" stroke="#FFFFFF" stroke-width="5"/>
  <rect x="360" y="182" width="248" height="202" rx="16" fill="#FFFFFF" stroke="#DC2626" stroke-width="4"/>
  <text x="484" y="220" text-anchor="middle" font-family="Arial, sans-serif" font-size="23" font-weight="700" fill="#B91C1C">Monday 3 Sept</text>
  <text x="484" y="258" text-anchor="middle" font-family="Arial, sans-serif" font-size="19" fill="#1E293B">Strong wind pushes</text>
  <text x="484" y="284" text-anchor="middle" font-family="Arial, sans-serif" font-size="19" fill="#1E293B">flames along streets.</text>
  <text x="484" y="310" text-anchor="middle" font-family="Arial, sans-serif" font-size="19" fill="#1E293B">Families escape by</text>
  <text x="484" y="340" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="700" fill="#991B1B">boat on the Thames.</text>

  <!-- Tuesday -->
  <circle cx="798" cy="138" r="24" fill="#991B1B" stroke="#FFFFFF" stroke-width="5"/>
  <rect x="674" y="182" width="248" height="202" rx="16" fill="#FFFFFF" stroke="#991B1B" stroke-width="4"/>
  <text x="798" y="220" text-anchor="middle" font-family="Arial, sans-serif" font-size="23" font-weight="700" fill="#7F1D1D">Tuesday 4 Sept</text>
  <text x="798" y="258" text-anchor="middle" font-family="Arial, sans-serif" font-size="19" fill="#1E293B">Old St Paul's burns.</text>
  <text x="798" y="284" text-anchor="middle" font-family="Arial, sans-serif" font-size="19" fill="#1E293B">Men pull down houses</text>
  <text x="798" y="310" text-anchor="middle" font-family="Arial, sans-serif" font-size="19" fill="#1E293B">to make wide</text>
  <text x="798" y="340" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="700" fill="#7F1D1D">firebreaks.</text>

  <!-- Wednesday -->
  <circle cx="1110" cy="138" r="24" fill="#0F766E" stroke="#FFFFFF" stroke-width="5"/>
  <rect x="986" y="182" width="248" height="202" rx="16" fill="#FFFFFF" stroke="#0F766E" stroke-width="4"/>
  <text x="1110" y="220" text-anchor="middle" font-family="Arial, sans-serif" font-size="23" font-weight="700" fill="#0F766E">Wednesday 5 Sept</text>
  <text x="1110" y="258" text-anchor="middle" font-family="Arial, sans-serif" font-size="19" fill="#1E293B">The wind drops!</text>
  <text x="1110" y="284" text-anchor="middle" font-family="Arial, sans-serif" font-size="19" fill="#1E293B">Firebreaks work and</text>
  <text x="1110" y="310" text-anchor="middle" font-family="Arial, sans-serif" font-size="19" fill="#1E293B">the big flames are</text>
  <text x="1110" y="340" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="700" fill="#0F766E">nearly out.</text>
</svg>`;

  const outputs = [];
  for (const [name, svg] of [
    ['great_fire_spread_diagram.png', spreadSvg],
    ['london_1666_four_day_strip.png', timelineSvg],
  ]) {
    const buf = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
    fs.writeFileSync(path.join(PUB_DIR, name), buf);
    fs.writeFileSync(path.join(UNIT_DIR, name), buf);
    outputs.push({
      file: name,
      asset_path: `/units/${UNIT_ID}/assets/${name}`,
      source_title: `HistoryStep Diagram: ${name}`,
      creator: 'HistoryStep',
      repository: 'HistoryStep Original Curriculum Graphics',
      license: 'HistoryStep Original IP (Commercial Use Permitted)',
      commercial_use_permitted: true,
      source_url: 'https://historystep.co.uk',
      sha256: crypto.createHash('sha256').update(buf).digest('hex'),
      bytes: buf.length,
    });
    console.log(`✅ Generated Hub-IP graphic: ${name} (${buf.length} bytes)`);
  }
  return outputs;
}

async function main() {
  const verified = await generateCustomDiagrams();
  const usedTitles = new Set();
  const usedHashes = new Set(verified.map((v) => v.sha256));

  for (const [targetFile, queries, minWidth, mustBeLandscape] of SEARCH_PLAN) {
    let found = null;
    for (const q of queries) {
      await sleep(350);
      let candidates = [];
      try {
        candidates = q.startsWith('File:') ? await queryFileByTitle(q) : await searchCommons(q);
      } catch (e) {
        console.warn(`  ⚠️ Query failed for "${q}": ${e.message}`);
        continue;
      }
      for (const page of candidates) {
        if (usedTitles.has(page.title)) continue;
        const ii = page.imageinfo[0];
        if (!ii) continue;
        const mime = String(ii.mime || '');
        if (!/^image\/(jpeg|png|webp|tiff)$/.test(mime)) continue;
        if ((ii.width || 0) < minWidth) continue;
        if (mustBeLandscape && ii.width < ii.height * 1.08) continue;
        if (/icon|logo|flag|coat_of_arms|signature|book_cover_blank/i.test(page.title)) continue;
        const lic = checkLicense(ii);
        if (!lic.ok) continue;

        const dlUrl = ii.thumburl || ii.url;
        if (!dlUrl) continue;
        try {
          await sleep(250);
          const rawBuf = await downloadBuffer(dlUrl);
          if (rawBuf.length < 10000) continue;
          const outBuf = await sharp(rawBuf)
            .rotate()
            .resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true })
            .jpeg({ quality: 86, mozjpeg: true })
            .toBuffer();
          const hash = crypto.createHash('sha256').update(outBuf).digest('hex');
          if (usedHashes.has(hash)) continue;
          const meta = await sharp(outBuf).metadata();
          fs.writeFileSync(path.join(PUB_DIR, targetFile), outBuf);
          fs.writeFileSync(path.join(UNIT_DIR, targetFile), outBuf);
          usedTitles.add(page.title);
          usedHashes.add(hash);
          found = {
            file: targetFile,
            asset_path: `/units/${UNIT_ID}/assets/${targetFile}`,
            wikimedia_title: page.title,
            source_url: ii.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title)}`,
            creator: lic.artist,
            date: lic.date,
            credit: lic.credit,
            description: lic.desc,
            license: lic.licenseShort,
            commercial_use_permitted: true,
            repository: /yale center/i.test(lic.credit + page.title)
              ? 'Yale Center for British Art / Wikimedia Commons'
              : /metropolitan museum|\bMET\b/i.test(lic.credit + page.title)
                ? 'The Metropolitan Museum of Art / Wikimedia Commons'
                : /wellcome/i.test(lic.credit + page.title)
                  ? 'Wellcome Collection / Wikimedia Commons'
                  : /geograph/i.test(lic.credit + page.title)
                    ? 'Geograph Britain & Ireland / Wikimedia Commons'
                    : 'Wikimedia Commons',
            width: meta.width,
            height: meta.height,
            bytes: outBuf.length,
            sha256: hash,
          };
          console.log(`✅ ${targetFile} <- ${page.title} [${lic.licenseShort}] (${meta.width}x${meta.height}, ${Math.round(outBuf.length / 1024)} KB)`);
          break;
        } catch (e) {
          console.warn(`  ⚠️ Download/process failed for ${page.title}: ${e.message}`);
        }
      }
      if (found) break;
    }
    if (!found) {
      console.warn(`❌ MISSING: ${targetFile}`);
    } else {
      verified.push(found);
    }
  }

  const outPath = path.join(ROOT, 'scripts', 'ks1_great_fire_verified_assets.json');
  fs.writeFileSync(outPath, JSON.stringify({ unit_id: UNIT_ID, fetched_at: new Date().toISOString(), count: verified.length, assets: verified }, null, 2) + '\n', 'utf8');
  console.log(`\n📦 Saved ${verified.length} verified assets -> scripts/ks1_great_fire_verified_assets.json`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
