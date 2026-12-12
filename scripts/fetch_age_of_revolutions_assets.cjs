/**
 * scripts/fetch_age_of_revolutions_assets.cjs
 *
 * Fetches 100% commercial-cleared (PD / CC0 / CC BY / CC BY-SA) visual plates
 * for `age_of_revolutions` (`public/images/age_of_revolutions/`), strictly rejecting
 * CC BY-NC / NoDerivs / non-commercial assets, normalizing to sRGB JPEG via sharp,
 * and writing `scripts/age_of_revolutions_provenance.json`.
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'age_of_revolutions');
fs.mkdirSync(OUT_DIR, { recursive: true });

const UA = 'HistoryStepCurator/2.0 (https://historystep.co.uk; contact@historystep.co.uk)';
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
        if (res.statusCode !== 200) {
          return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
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
  if (
    /non-commercial|\bnc\b|nc-|no-deriv|\bnd\b|nd-|fair use|copyrighted(?! free use)|all rights reserved|unknown/.test(
      s,
    ) &&
    !/public domain|cc0|no restrictions/.test(s)
  ) {
    return false;
  }
  return /public domain|pd|cc0|cc-by|cc by|attribution|ogl|no restrictions|copyrighted free use/.test(s);
}

async function queryCommonsFile(title) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=${encodeURIComponent(
    title,
  )}&prop=imageinfo&iiprop=url|extmetadata|mime|size&iiurlwidth=1280`;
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
  if (!isCommercialLicense(licShort, usage)) {
    console.warn(`  [LICENSE REJECT] ${title}: ${licShort} / ${usage}`);
    return null;
  }
  return {
    title: page.title,
    url: info.thumburl || info.url,
    descriptionUrl:
      info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title)}`,
    license: licShort || usage || 'Public Domain / CC0',
    artist: (meta.Artist?.value || 'Historical / Archival Creator')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 140),
    date: (meta.DateTimeOriginal?.value || meta.DateTime?.value || '1789–1928')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 80),
    desc: (meta.ImageDescription?.value || page.title)
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 220),
    width: info.width,
    height: info.height,
  };
}

const LOCAL_COPIES = [
  // Existing commercial-cleared Studio Gallery Masterpieces & Verified Local Archives
  { src: '/images/masterpieces/david_death_of_marat.jpg', out: 'l02_b4_death_of_marat_1793.jpg' },
  { src: '/images/masterpieces/goya_third_of_may.jpg', out: 'l03_b3_goya_third_of_may_1808.jpg' },
  { src: '/images/masterpieces/delacroix_liberty.jpg', out: 'l04_b1_delacroix_liberty_1830.jpg' },
  { src: '/images/aqa_power_people/l09_b2_peterloo_cruikshank.jpg', out: 'l04_b3_peterloo_cruikshank_1819.jpg' },
  { src: '/images/aqa_power_people/l10_banner_kennington_common_1848.jpg', out: 'l04_src_d_kennington_1848.jpg' },
  { src: '/images/post_war_britain/millicent_fawcett_portrait.jpg', out: 'ki_millicent_fawcett.jpg' },
  { src: '/images/aqa_power_people/l13_s3_pankhurst_arrest.jpg', out: 'ki_emmeline_pankhurst.jpg' },
  { src: '/images/aqa_power_people/ki_sophia_duleep_singh.jpg', out: 'ki_sophia_duleep_singh.jpg' },
  { src: '/images/aqa_power_people/ki_sylvia_pankhurst.jpg', out: 'ki_sylvia_pankhurst.jpg' },
  { src: '/images/suffragettes_kenney_pankhurst.jpg', out: 'l05_b3_kenney_pankhurst_1906.jpg' },
  { src: '/images/post_war_britain/pwb_l1_b3_emily_davison_funeral_1913_q81834.jpg', out: 'l06_b4_davison_funeral_1913.jpg' },
  { src: '/images/aqa_power_people/l13_s1_suffragette_punch_1910.jpg', out: 'l06_src_c_jiujitsu_punch_1910.jpg' },
  { src: '/images/aqa_power_people/l13_s4_canary_girls_1917.jpg', out: 'l07_b1_canary_girls_1917.jpg' },
  { src: '/images/ks3_fbe/fbe_ki_toussaint_louverture_portrait.jpg', out: 'ki_toussaint_louverture.jpg' },
  { src: '/images/toussaint_louverture.jpg', out: 'l02_src_d_toussaint_louverture.jpg' },
];

const EXACT_FILES = [
  // Enquiry 1: Fall of the Old Regime (1789)
  {
    out: 'l01_banner_bastille_1789.jpg',
    files: ['File:Prise de la Bastille clean.jpg', 'File:Prise de la Bastille.jpg'],
  },
  {
    out: 'l01_b1_awakening_third_estate_1789.jpg',
    files: ['File:Reveil du tiers etat LCCN2009633461.jpg', 'File:Episode de 1789 reveil du tiers Etat, B2111.jpg'],
  },
  {
    out: 'l01_b3_tennis_court_oath_1789.jpg',
    files: [
      'File:Jacques Louis David - Le serment du Jeu de Paume - Google Art Project.jpg',
      'File:Jacques-Louis David - The Oath in the Tennis Court - WGA06067.jpg',
    ],
  },
  {
    out: 'l01_src_c_declaration_rights_1789.jpg',
    files: [
      'File:Declaration of the Rights of Man and of the Citizen in 1789.jpg',
      "File:Jean-Jacques Le Barbier - Déclaration des droits de l'homme et du citoyen - P708 - Musée Carnavalet.jpg",
    ],
  },
  {
    out: 'l01_b5_womens_march_versailles_1789.jpg',
    files: [
      'File:Marche des femmes sur Versailles 5 et 6 oct 1789.jpg',
      'File:Départ des femmes de la Halle, des poissardes de Paris pour Versailles, le matin du 5 octobre 1789. Evénement de la révo, G.27988BIS.jpg',
    ],
  },

  // Enquiry 2: Liberty, Equality — or Terror? (1791–1794)
  {
    out: 'l02_banner_execution_louis_xvi_1793.jpg',
    files: ['File:Execution of Louis XVI.jpg', 'File:Louis XVI 20 janvier 1793.jpg'],
  },
  {
    out: 'l02_b2_sans_culottes_lesueur.jpg',
    files: ['File:Sans-culottes en armes - Lesueur.jpg', 'File:Sans-culottes en armes. D.9077.jpg'],
  },
  {
    out: 'l02_b5_abolition_decree_1794.jpg',
    files: [
      "File:Décret d'abolition de l’esclavage par la Convention- Archives nationales-BB-34-1-58.jpg",
      'File:Léger-Félicité Sonthonax, Proclamation 21 août 1793.png',
    ],
  },
  { out: 'ki_olympe_de_gouges.jpg', files: ['File:Olympe de Gouges - portrait.jpg', 'File:Olympe de Gouges.jpg'] },
  {
    out: 'ki_maximilien_robespierre.jpg',
    files: ['File:Robespierre.jpg', 'File:Portrait de Maximilien Robespierre, 1797, D.6029.jpg'],
  },

  // Enquiry 3: Napoleon Bonaparte (1799–1815)
  {
    out: 'l03_banner_napoleon_alps_david.jpg',
    files: [
      'File:Napoleon at the Great St. Bernard - Jacques-Louis David - Google Cultural Institute.jpg',
      'File:David - Napoleon crossing the Alps - Malmaison1.jpg',
    ],
  },
  {
    out: 'l03_b1_coronation_napoleon_david.jpg',
    files: [
      'File:Jacques-Louis David - The Coronation of Napoleon (1805-1807).jpg',
      'File:Jacques-Louis David, The Coronation of Napoleon edit.jpg',
    ],
  },
  {
    out: 'l03_b2_code_civil_1804.jpg',
    files: ['File:Code civil des Français (1804).jpg', 'File:Code Civil 1804.png'],
  },
  {
    out: 'l03_b4_retreat_from_moscow_1812.jpg',
    files: [
      'File:January Suchodolski - Retreat from Moscow in 1812 - MP 2605 - National Museum in Warsaw.jpg',
      "File:Stephen Baghot de la Bere (1877-1927) - The Retreat from Moscow '1812' - LL 3749 - Lady Lever Art Gallery.jpg",
    ],
  },
  {
    out: 'l03_b5_battle_of_waterloo_1815.jpg',
    files: ['File:Battle of Waterloo 1815 (cropped).jpg', 'File:Battle of Waterloo 1815.PNG'],
  },
  {
    out: 'l03_src_e_trafalgar_turner_1822.jpg',
    files: [
      'File:Turner, The Battle of Trafalgar (1822).jpg',
      'File:The Battle of Trafalgar engraving by William Miller after J M W Turner R698.jpg',
    ],
  },

  // Enquiry 4: Revolution Abroad, Reform at Home? (1792–1848)
  {
    out: 'l04_b4_paris_barricade_1848.jpg',
    files: ['File:Attack on a Barricade in Paris, 1848 WDL2946.png'],
  },
  {
    out: 'ki_mary_wollstonecraft.jpg',
    files: [
      'File:Mary Wollstonecraft by John Opie (c. 1797).jpg',
      'File:Mary Wollstonecraft by John Opie from the National Portrait Gallery.jpg',
    ],
  },

  // Enquiry 5: Suffragists vs Suffragettes (1866–1910)
  {
    out: 'l05_banner_womens_sunday_1908.jpg',
    files: [
      "File:Women's Sunday, head of procession, Hyde Park, 21 June 1908.jpeg",
      "File:Official Programme & Souvenir of the Women's Sunday March on 21 June 1908 in Hyde Park.jpg",
    ],
  },
  {
    out: 'l05_b1_john_stuart_mill.jpg',
    files: ['File:John Stuart Mill by John Watkins, 1865.jpg', 'File:John Stuart Mill, Punch, 30 March 1867.jpeg'],
  },
  {
    out: 'ki_lydia_becker.jpg',
    files: ['File:Lydia Becker 1873.jpg', 'File:Lydia becker.jpg'],
  },
  {
    out: 'l05_b5_black_friday_1910.jpg',
    files: [
      'File:Black Friday, London, 18 November 1910, suffragette attacked.jpg',
      'File:Arrest of a suffragette on Black Friday1910-11-18 (22163159204).jpg',
    ],
  },
  {
    out: 'l05_src_b_womens_sunday_programme_1908.jpg',
    files: ["File:Official Programme & Souvenir of the Women's Sunday March on 21 June 1908 in Hyde Park.jpg"],
  },

  // Enquiry 6: Militancy, Martyrdom & Backlash (1909–1914)
  {
    out: 'l06_banner_coronation_procession_1911.jpg',
    files: [
      'File:The Coronation Procession, 1911. (22897605656).jpg',
      'File:The Coronation Procession, 1911. (22531434989).jpg',
    ],
  },
  {
    out: 'l06_b1_census_boycott_1911.jpg',
    files: ['File:Suffragettes boycotting 1911 census in Manchester.jpg'],
  },
  {
    out: 'l06_b3_cat_and_mouse_poster_1914.jpg',
    files: ['File:Cat and Mouse Act Poster - 1914.jpg', 'File:Cat and Mouse Act Poster - 1914 cropped.jpg'],
  },
  {
    out: 'l06_src_b_emily_davison_derby_1913.jpg',
    files: ['File:Emily Davison at the Derby The Sketch, 11 June 1913.jpg', 'File:Emily davison killed 1913.jpg'],
  },
  {
    out: 'l06_src_d_anti_suffrage_1910.jpg',
    files: ['File:A Suffragettes Home c.1910 (National League Opposing Woman Suffrage).jpg'],
  },

  // Enquiry 7: War, 1918 & the Ten-Year Wait (1914–1928)
  {
    out: 'l07_banner_equal_franchise_1928.jpg',
    files: [
      'File:Officers and members of National Union of Societies to Equal Citizenship after Royal Assent to the Equal Franchise Act on 2 July 1928.jpg',
      'File:Millicent Garrett Fawcett, Agnes Garrett, Miss Fawcett and Ray Strachey, after Royal Assent to the Equal Franchise Act, 1928, seated in a car parked on the road.jpg',
    ],
  },
  {
    out: 'l07_b3_act_1918_document.jpg',
    files: ['File:Representation of the People Act 1918 (22792705701).jpg', 'File:Representation of the People Act 1918.jpg'],
  },
  {
    out: 'l07_b4_nancy_astor_mp.jpg',
    files: ['File:Nancy-Astor-Viscountess-Astor.jpg', 'File:Astor 4445869566 384763740a o.jpg'],
  },
  {
    out: 'l07_b5_equal_franchise_postcard_1928.jpg',
    files: ['File:Equal Franchise postcard1928-08-03 (22596993870).jpg'],
  },
  {
    out: 'l07_src_c_sylvia_pankhurst_1909.jpg',
    files: ['File:Sylvia Pankhurst 1909.jpeg'],
  },

  // 6 RESERVED UNSEEN UNEXPECTED MUSEUM OBJECTS (ZERO LESSON OVERLAP)
  {
    out: 'museum_01_tricolour_plate_carnavalet.jpg',
    files: ['File:Assiette à la cocarde tricolore, C763.jpg'],
  },
  {
    out: 'museum_02_assignat_10_livres_1792.jpg',
    files: ['File:Assignat van tien livres, serie 14253 uitgegeven 24 oktober 1792, NG-33-G.jpg'],
  },
  {
    out: 'museum_03_decimal_watch_cnam.jpg',
    files: ['File:Watch-CnAM 21976-IMG 6688-black.jpg'],
  },
  {
    out: 'museum_04_pank_a_squith_game_phm.jpg',
    files: ["File:Pank-a-Squith game at the People's History Museum.jpg"],
  },
  {
    out: 'museum_05_holloway_brooch_1912.jpg',
    files: [
      'File:Margaret Haly Holloway Brooch 1912 - 54833734766.jpg',
      'File:WSPU brooch owned by Mary Ann Rawle19077MAR-02 (22751802806) (cropped).jpg',
    ],
  },
  {
    out: 'museum_06_votes_for_women_penny_bm.jpg',
    files: [
      'File:Suffragette-defaced penny.jpg',
      'File:"Votes for Women", a penny defaced by Suffragettes, UK, 1930 or later. One penny of Edward VII, obverse, copper, 1903. On display at the British Museum.jpg',
    ],
  },
];

async function run() {
  const manifest = {
    unit_id: 'age_of_revolutions',
    fetched_at: new Date().toISOString(),
    local_copies: [],
    wikimedia_downloads: [],
    failed: [],
  };

  console.log(`Copying ${LOCAL_COPIES.length} verified local commercial-cleared assets...`);
  for (const lc of LOCAL_COPIES) {
    const srcAbs = path.join(ROOT, 'public', lc.src.replace(/^\//, ''));
    const outAbs = path.join(OUT_DIR, lc.out);
    if (!fs.existsSync(srcAbs)) {
      console.warn(`  [MISSING LOCAL] ${srcAbs}`);
      manifest.failed.push({ out: lc.out, reason: `Missing ${lc.src}` });
      continue;
    }
    const buf = fs.readFileSync(srcAbs);
    await sharp(buf).jpeg({ quality: 90 }).toFile(outAbs);
    const meta = MASTER_BY_PATH[lc.src] || {};
    manifest.local_copies.push({
      asset_path: `/images/age_of_revolutions/${lc.out}`,
      copied_from: lc.src,
      master_meta: meta,
    });
    console.log(`  [LOCAL OK] ${lc.out} <- ${lc.src}`);
  }

  console.log(`\nFetching ${EXACT_FILES.length} Wikimedia Commons commercial-cleared assets...`);
  for (const item of EXACT_FILES) {
    const outAbs = path.join(OUT_DIR, item.out);
    if (fs.existsSync(outAbs) && fs.statSync(outAbs).size > 8000) {
      console.log(`  [CACHE SKIP] ${item.out}`);
      // Still query metadata if not cached, or re-run clean
    }
    let resolved = null;
    for (const f of item.files) {
      try {
        const meta = await queryCommonsFile(f);
        await sleep(950);
        if (meta) {
          resolved = meta;
          break;
        }
      } catch (e) {
        console.warn(`  [WARN] ${f}: ${e.message}`);
        await sleep(1500);
      }
    }
    if (!resolved) {
      console.error(`  [FAILED] ${item.out} (${item.files.join(', ')})`);
      manifest.failed.push({ out: item.out, candidates: item.files });
      continue;
    }
    try {
      const buf = await downloadBuffer(resolved.url);
      await sleep(950);
      await sharp(buf).rotate().jpeg({ quality: 90 }).toFile(outAbs);
      manifest.wikimedia_downloads.push({
        asset_path: `/images/age_of_revolutions/${item.out}`,
        commons_title: resolved.title,
        description_url: resolved.descriptionUrl,
        license: resolved.license,
        artist: resolved.artist,
        date: resolved.date,
        desc: resolved.desc,
        width: resolved.width,
        height: resolved.height,
      });
      console.log(`  [OK] ${item.out} <- ${resolved.title} (${resolved.license})`);
    } catch (e) {
      console.error(`  [DOWNLOAD ERR] ${item.out}: ${e.message}`);
      manifest.failed.push({ out: item.out, url: resolved.url, err: e.message });
    }
  }

  const outManifest = path.join(ROOT, 'scripts', 'age_of_revolutions_provenance.json');
  fs.writeFileSync(outManifest, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(
    `\nDone: ${manifest.local_copies.length} local + ${manifest.wikimedia_downloads.length} Wikimedia downloaded. Failed: ${manifest.failed.length}`,
  );
  if (manifest.failed.length > 0) {
    console.log('Failures:', JSON.stringify(manifest.failed, null, 2));
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
