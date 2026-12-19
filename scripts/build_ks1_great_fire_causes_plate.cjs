/**
 * scripts/build_ks1_great_fire_causes_plate.cjs
 *
 * Refines two clean archival crops (`hollar_old_st_pauls_detail.jpg` & `red_clay_bricks_london.jpg`)
 * and renders the museum-grade Lesson 2 editorial plate:
 *   `great_fire_three_causes_plate.png` (1280x720)
 * using self-hosted Lexend font + real verified museum crops (ZERO clip-art shapes, ZERO Arial,
 * ZERO sequence `>` arrows — 3 simultaneous causes!).
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const puppeteer = require('puppeteer');

const ROOT = path.resolve(__dirname, '..');
const PUB_DIR = path.join(ROOT, 'public', 'units', 'ks1_great_fire_of_london', 'assets');
const SRC_DIR = path.join(ROOT, 'units', 'ks1_great_fire_of_london', 'assets');

function findChrome() {
  for (const c of [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ]) {
    if (fs.existsSync(c)) return c;
  }
  return undefined;
}

async function toDataUri(filePath, w = 800) {
  const buf = await sharp(filePath).resize({ width: w, withoutEnlargement: true }).jpeg({ quality: 88 }).toBuffer();
  return `data:image/jpeg;base64,${buf.toString('base64')}`;
}

async function run() {
  // 1. Tighten Hollar Old St Paul's detail crop (remove clipped "LO" top-right and "THE RIV" bottom-right)
  await sharp(path.join(PUB_DIR, 'hollar_before_after_1666_met.jpg'))
    .extract({ left: 270, top: 44, width: 325, height: 145 })
    .resize({ width: 1040, kernel: 'lanczos3' })
    .jpeg({ quality: 90 })
    .toFile(path.join(PUB_DIR, 'hollar_old_st_pauls_detail.jpg'));
  fs.copyFileSync(
    path.join(PUB_DIR, 'hollar_old_st_pauls_detail.jpg'),
    path.join(SRC_DIR, 'hollar_old_st_pauls_detail.jpg'),
  );

  // 2. Crop red_clay_bricks_london.jpg tightly to the pure warm red clay bricks (lower third, zero dead ivy roots!)
  const tmpBrick = path.join(PUB_DIR, '_tmp_brick_crop.jpg');
  const bMeta = await sharp(path.join(PUB_DIR, 'red_clay_bricks_london.jpg')).metadata();
  const topY = Math.round(bMeta.height * 0.67);
  await sharp(path.join(PUB_DIR, 'red_clay_bricks_london.jpg'))
    .extract({ left: 0, top: topY, width: Math.min(bMeta.width, 960), height: bMeta.height - topY })
    .resize({ width: 1000, kernel: 'lanczos3' })
    .jpeg({ quality: 90 })
    .toFile(tmpBrick);
  fs.renameSync(tmpBrick, path.join(PUB_DIR, 'red_clay_bricks_london.jpg'));
  fs.copyFileSync(
    path.join(PUB_DIR, 'red_clay_bricks_london.jpg'),
    path.join(SRC_DIR, 'red_clay_bricks_london.jpg'),
  );

  // 3. Load self-hosted Lexend font
  const lexLat = fs.readFileSync(path.join(ROOT, 'public', 'fonts', 'lexend-normal-latin-doq2_v-6QU.woff2')).toString('base64');
  const lexExt = fs.readFileSync(path.join(ROOT, 'public', 'fonts', 'lexend-normal-latin-ext-2_v9aQU4Wc.woff2')).toString('base64');

  // 4. Prepare 3 real archival image crops for the 3 simultaneous causes
  const cropTimber = await sharp(path.join(PUB_DIR, 'timber_street_tudor_england.jpg'))
    .extract({ left: 40, top: 220, width: 688, height: 460 })
    .jpeg({ quality: 88 })
    .toBuffer();
  const imgTimber = `data:image/jpeg;base64,${cropTimber.toString('base64')}`;
  const imgLanes = await toDataUri(path.join(PUB_DIR, 'old_london_bridge_1600s.jpg'), 820);
  const imgWind = await toDataUri(path.join(PUB_DIR, 'hollar_burning_old_st_pauls_ycba.jpg'), 820);

  const html = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
  @font-face { font-family: 'Lexend'; font-style: normal; font-weight: 400 700; src: url('data:font/woff2;base64,${lexLat}') format('woff2'); }
  @font-face { font-family: 'Lexend'; font-style: normal; font-weight: 400 700; src: url('data:font/woff2;base64,${lexExt}') format('woff2'); unicode-range: U+0100-02AF, U+0304, U+0308, U+0329, U+1E00-1E9F, U+20AB; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 0; width: 1280px; height: 720px; background: #FDF8EE; font-family: 'Lexend', sans-serif; color: #1e293b; overflow: hidden; }
  .frame { width: 1280px; height: 720px; padding: 28px 34px 26px 34px; display: flex; flex-direction: column; justify-content: space-between; border: 6px solid #e2d6c3; background: #FDF8EE; }
  .hdr { text-align: center; }
  .eyebrow { display: inline-block; background: #c2410c; color: #fff; font-size: 14px; font-weight: 700; letter-spacing: 0.04em; padding: 4px 16px; border-radius: 999px; margin-bottom: 8px; }
  h1 { margin: 0; font-size: 38px; line-height: 1.15; font-weight: 700; color: #7c2d12; }
  .sub { margin: 6px 0 0 0; font-size: 18px; color: #57534e; font-weight: 500; }
  .cards { display: grid; grid-template-columns: 1fr auto 1fr auto 1fr; gap: 14px; align-items: stretch; margin: 18px 0; flex: 1; }
  .plus { display: flex; align-items: center; justify-content: center; font-size: 40px; font-weight: 700; color: #c2410c; width: 32px; }
  .card { background: #fff; border: 2.5px solid #d6c7b2; border-radius: 16px; overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 4px 14px rgba(124,45,18,0.08); }
  .photo-wrap { position: relative; height: 248px; background: #1e293b; overflow: hidden; border-bottom: 3px solid #c2410c; }
  .photo-wrap img { width: 100%; height: 100%; object-fit: cover; object-position: center; display: block; }
  .badge { position: absolute; top: 12px; left: 12px; width: 42px; height: 42px; border-radius: 999px; background: #c2410c; color: #fff; font-size: 22px; font-weight: 700; display: flex; align-items: center; justify-content: center; border: 3px solid #fff; box-shadow: 0 2px 8px rgba(0,0,0,0.28); }
  .card-body { padding: 16px 18px 14px 18px; flex: 1; display: flex; flex-direction: column; justify-content: flex-start; text-align: center; }
  .card h2 { margin: 0 0 8px 0; font-size: 23px; font-weight: 700; color: #7c2d12; line-height: 1.2; }
  .card p { margin: 0; font-size: 16.5px; line-height: 1.48; color: #334155; }
  .credit { margin-top: auto; padding-top: 8px; font-size: 11px; color: #64748b; }
  .bar { background: #1e293b; color: #fef3c7; border-radius: 12px; padding: 13px 22px; text-align: center; font-size: 18px; font-weight: 600; letter-spacing: 0.01em; }
  </style></head><body>
  <div class="frame">
    <div class="hdr">
      <div class="eyebrow">September 1666 • Three Causes Working Together</div>
      <h1>Why Did the Great Fire Spread So Fast?</h1>
      <div class="sub">No single spark did this alone — three dangers joined together!</div>
    </div>

    <div class="cards">
      <div class="card">
        <div class="photo-wrap">
          <img src="${imgTimber}" alt="Timber-framed wooden street" />
          <div class="badge" style="background:#b45309;">1</div>
        </div>
        <div class="card-body">
          <h2>Dry Timber &amp; Fuel</h2>
          <p>Houses had wooden frames and tarred roofs. A hot, dry summer left wood and hay ready to burn.</p>
          <div class="credit">Source: The Shambles, York (CC BY-SA 2.0)</div>
        </div>
      </div>

      <div class="plus">+</div>

      <div class="card">
        <div class="photo-wrap" style="border-bottom-color:#c2410c;">
          <img src="${imgLanes}" alt="Crowded Old London Bridge houses" />
          <div class="badge" style="background:#c2410c;">2</div>
        </div>
        <div class="card-body">
          <h2>Crowded Narrow Lanes</h2>
          <p>Packed streets leaned close together so glowing flames hopped straight from house to house.</p>
          <div class="credit">Source: C. de Jongh, c. 1650 (Public Domain)</div>
        </div>
      </div>

      <div class="plus">+</div>

      <div class="card">
        <div class="photo-wrap" style="border-bottom-color:#b91c1c;">
          <img src="${imgWind}" alt="Wenceslaus Hollar 1666 burning Old St Paul's" />
          <div class="badge" style="background:#b91c1c;">3</div>
        </div>
        <div class="card-body">
          <h2>Strong East Wind</h2>
          <p>A fierce east wind blew sparks across roofs for days. When the wind stopped, the fire slowed!</p>
          <div class="credit">Source: W. Hollar, 1666 (YCBA CC0)</div>
        </div>
      </div>
    </div>

    <div class="bar">No fire engines and no 999 phones — Londoners fought flames with buckets, squirts, hooks, and firebreaks.</div>
  </div>
  </body></html>`;

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: findChrome(),
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluateHandle('document.fonts.ready');
    await new Promise((r) => setTimeout(r, 200));
    const outPath = path.join(PUB_DIR, 'great_fire_three_causes_plate.png');
    await page.screenshot({ path: outPath, type: 'png' });
    fs.copyFileSync(outPath, path.join(SRC_DIR, 'great_fire_three_causes_plate.png'));
    console.log(`✅ Built great_fire_three_causes_plate.png (${Math.round(fs.statSync(outPath).size / 1024)} KB)`);
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
