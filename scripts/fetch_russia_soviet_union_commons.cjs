#!/usr/bin/env node
/**
 * Wikimedia Commons Commercial-Cleared Visual Asset Fetcher
 * Unit: russia_soviet_union (Edexcel GCSE Paper 3 Option 30: Russia & Soviet Union, 1917-41)
 *
 * Strictly filters for Public Domain / CC0 / CC BY / CC BY-SA (commercial_use_permitted = true).
 * Rejects Fair Use, Non-free, NC, ND, and low-resolution images (< 420px wide).
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'russia_soviet_union');
const MANIFEST_PATH = path.join(__dirname, 'russia_commons_fetched_manifest.json');

fs.mkdirSync(OUT_DIR, { recursive: true });

const USER_AGENT = 'TheHistoryRevisionHub/1.0 (https://historyrevisionhub.co.uk; curriculum@historyrevisionhub.co.uk)';

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { 'User-Agent': USER_AGENT } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return fetchJson(res.headers.location).then(resolve).catch(reject);
        }
        let body = '';
        res.on('data', (c) => (body += c));
        res.on('end', () => {
          if (res.statusCode !== 200) {
            return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
          }
          try {
            resolve(JSON.parse(body));
          } catch (e) {
            reject(e);
          }
        });
      })
      .on('error', reject);
  });
}

function downloadBinary(url, dest) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { 'User-Agent': USER_AGENT } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return downloadBinary(res.headers.location, dest).then(resolve).catch(reject);
        }
        if (res.statusCode !== 200) {
          return reject(new Error(`HTTP ${res.statusCode} downloading ${url}`));
        }
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const buf = Buffer.concat(chunks);
          if (buf.length < 3500) {
            return reject(new Error(`Downloaded file too small (${buf.length} bytes)`));
          }
          const head = buf.slice(0, 200).toString('utf8');
          if (head.includes('<!DOCTYPE') || head.includes('<html')) {
            return reject(new Error('HTML error page returned instead of image'));
          }
          fs.writeFileSync(dest, buf);
          const hash = crypto.createHash('sha256').update(buf).digest('hex');
          resolve({ size: buf.length, hash });
        });
      })
      .on('error', reject);
  });
}

function stripHtml(s) {
  return String(s || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function isCommercialAllowed(licenseShort, usageTerms) {
  const combined = `${licenseShort} ${usageTerms}`.toLowerCase();
  if (/non-commercial|nc\b|no-derivatives|nd\b|fair use|non-free|copyrighted|all rights reserved/.test(combined)) {
    return false;
  }
  return (
    /public domain|\bpd\b|pd-old|pd-russia|pd-ussr|pd-us|pd-1923|pd-uk|cc0|cc-zero|cc by-sa|cc-by-sa|cc by |cc-by-|open government/.test(
      combined,
    ) || combined.includes('no restrictions')
  );
}

async function getFileInfo(titles) {
  const clean = titles.map((t) => (t.startsWith('File:') ? t : `File:${t}`));
  const url =
    `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*` +
    `&titles=${encodeURIComponent(clean.join('|'))}` +
    `&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1280`;
  const data = await fetchJson(url);
  const pages = Object.values(data.query?.pages || {});
  return pages.filter((p) => p.imageinfo && p.imageinfo[0]);
}

async function searchCommons(query) {
  const url =
    `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*` +
    `&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(query)}&gsrlimit=12` +
    `&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1280`;
  const data = await fetchJson(url);
  const pages = Object.values(data.query?.pages || {});
  return pages.filter((p) => p.imageinfo && p.imageinfo[0]);
}

function evaluateCandidate(page, opts = {}) {
  const info = page.imageinfo[0];
  const meta = info.extmetadata || {};
  const mime = String(info.mime || '');
  if (!/image\/(jpeg|png|webp|tiff)/i.test(mime)) return null;
  if (info.width < (opts.minWidth || 420) || info.height < (opts.minHeight || 280)) return null;
  if (opts.landscape && info.width < info.height * 0.95) return null;
  if (opts.portrait && info.height < info.width * 0.9) return null;

  const licenseShort = stripHtml(meta.LicenseShortName?.value || '');
  const usageTerms = stripHtml(meta.UsageTerms?.value || '');
  if (!isCommercialAllowed(licenseShort, usageTerms)) return null;

  return {
    commonsTitle: page.title,
    url: info.thumburl || info.url,
    origUrl: info.url,
    width: info.thumbwidth || info.width,
    height: info.thumbheight || info.height,
    mime,
    licenseShort: licenseShort || 'Public Domain',
    artist: stripHtml(meta.Artist?.value || 'Archival Contributor').slice(0, 140),
    dateCreated: stripHtml(meta.DateTimeOriginal?.value || meta.DateTime?.value || 'c. 1917–41').slice(0, 80),
    description: stripHtml(meta.ImageDescription?.value || '').slice(0, 260),
    credit: stripHtml(meta.Credit?.value || 'Wikimedia Commons Archival Collection').slice(0, 160),
    pageUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, '_'))}`,
  };
}

// Curated targets across covers, Key Individuals, and all 16 lessons (4 KTs)
const TARGETS = [
  // Covers & Unit Hero
  {
    id: 'unit_cover_russia_wide.jpg',
    slot: 'Unit Cover',
    titles: ['File:Bundesarchiv Bild 183-R92858, Petrograd, Panzerauto.jpg', 'File:2nd Congress of the Comintern (1920).jpg'],
    queries: ['Petrograd 1917 demonstration crowd street', 'October Revolution 1917 Petrograd street'],
    landscape: true,
  },
  {
    id: 'cover_kt1_1917_revolution.jpg',
    slot: 'KT1 Cover',
    titles: ['File:Revolution in Petrograd 1917.jpg', 'File:Nevsky Prospekt February 1917.jpg'],
    queries: ['February Revolution Petrograd 1917 crowd', 'Nevsky Prospekt 1917 demonstration'],
    landscape: true,
  },
  {
    id: 'cover_kt2_bolsheviks_1917_24.jpg',
    slot: 'KT2 Cover',
    titles: ['File:Red Army crossing Sivash.jpg', 'File:Vladimir Lenin speaking 1920.jpg'],
    queries: ['Russian Civil War Red Army 1919 1920', 'Lenin speaking May 1920 Sverdlov Square'],
    landscape: true,
  },
  {
    id: 'cover_kt3_stalin_dictatorship.jpg',
    slot: 'KT3 Cover',
    titles: ['File:1937 Moscow Red Square parade.jpg', 'File:Stalin and Voroshilov on Kremlin wall.jpg'],
    queries: ['Red Square parade 1930s Moscow', 'Soviet May Day parade 1937 Moscow'],
    landscape: true,
  },
  {
    id: 'cover_kt4_economy_society.jpg',
    slot: 'KT4 Cover',
    titles: ['File:Magnitogorsk 1930s.jpg', 'File:Dnieprostroi dam 1932.jpg'],
    queries: ['Magnitogorsk blast furnace 1930s', 'Dnieper Hydroelectric Station construction 1932'],
    landscape: true,
  },

  // Key Individuals Portraits
  {
    id: 'ki_nicholas_ii.jpg',
    slot: 'Key Individual: Tsar Nicholas II',
    titles: ['File:Nicholas II of Russia painted by Earnest Lipgart.jpg', 'File:Tsar Nicholas II -1898.JPG'],
    queries: ['Nicholas II of Russia photograph 1913', 'Emperor Nicholas II portrait'],
  },
  {
    id: 'ki_rasputin.jpg',
    slot: 'Key Individual: Grigori Rasputin',
    titles: ['File:Grigori Rasputin 1916.jpg', 'File:Rasputin 1914.jpg'],
    queries: ['Grigori Rasputin portrait photograph', 'Rasputin 1916'],
  },
  {
    id: 'ki_kerensky.jpg',
    slot: 'Key Individual: Alexander Kerensky',
    titles: ['File:Alexander Kerensky 1917.jpg', 'File:Kerensky 1917.jpg'],
    queries: ['Alexander Kerensky 1917 portrait', 'Kerensky Provisional Government'],
  },
  {
    id: 'ki_lenin.jpg',
    slot: 'Key Individual: Vladimir Lenin',
    titles: ['File:Vladimir Lenin 1920.jpg', 'File:Lenin in 1920 (cropped).jpg'],
    queries: ['Vladimir Lenin 1920 portrait', 'Lenin photograph 1918'],
  },
  {
    id: 'ki_trotsky.jpg',
    slot: 'Key Individual: Leon Trotsky',
    titles: ['File:Leon Trotsky 1918.jpg', 'File:Bundesarchiv Bild 183-R15068, Leo Trotzki.jpg'],
    queries: ['Leon Trotsky 1918 portrait', 'Lev Trotsky Red Army'],
  },
  {
    id: 'ki_kornilov.jpg',
    slot: 'Key Individual: General Lavr Kornilov',
    titles: ['File:Lavr Kornilov.jpg', 'File:Kornilov L G.jpg'],
    queries: ['Lavr Kornilov general portrait', 'Lavr Kornilov 1917'],
  },
  {
    id: 'ki_dzerzhinsky.jpg',
    slot: 'Key Individual: Felix Dzerzhinsky',
    titles: ['File:Felix Dzerzhinsky 1918.jpg', 'File:Felix Dzerzhinsky.jpg'],
    queries: ['Felix Dzerzhinsky portrait', 'Dzerzhinsky Cheka'],
  },
  {
    id: 'ki_kollontai.jpg',
    slot: 'Key Individual: Alexandra Kollontai',
    titles: ['File:Alexandra Kollontai 1920.jpg', 'File:Kollontai.jpg'],
    queries: ['Alexandra Kollontai portrait', 'Alexandra Kollontai 1910s 1920s'],
  },
  {
    id: 'ki_stalin.jpg',
    slot: 'Key Individual: Joseph Stalin',
    titles: ['File:Joseph Stalin 1932.jpg', 'File:J.V. Stalin (1936).jpg'],
    queries: ['Joseph Stalin 1932 portrait', 'Stalin photograph 1930s'],
  },
  {
    id: 'ki_bukharin.jpg',
    slot: 'Key Individual: Nikolai Bukharin',
    titles: ['File:Nikolai Bukharin (1920s).jpg', 'File:Bukharin Nikolai.jpg'],
    queries: ['Nikolai Bukharin portrait', 'Nikolai Bukharin 1920s'],
  },
  {
    id: 'ki_kirov.jpg',
    slot: 'Key Individual: Sergei Kirov',
    titles: ['File:Sergei Kirov.jpg', 'File:S.M. Kirov.jpg'],
    queries: ['Sergei Kirov portrait', 'Sergei Mironovich Kirov'],
  },
  {
    id: 'ki_stakhanov.jpg',
    slot: 'Key Individual: Alexei Stakhanov',
    titles: ['File:Aleksei Stakhanov.jpg', 'File:Alexei Stakhanov.jpg'],
    queries: ['Alexei Stakhanov miner', 'Stakhanov 1935'],
  },
  {
    id: 'ki_yezhov.jpg',
    slot: 'Key Individual: Nikolai Yezhov',
    titles: ['File:Nikolai Yezhov 1938.jpg', 'File:Yezhov N I.jpg'],
    queries: ['Nikolai Yezhov NKVD portrait', 'Nikolai Yezhov'],
  },

  // === KT1: Lessons 1–4 ===
  // L1: Early 1917 & February Revolution
  {
    id: 'l01_b1_tsarist_ww1_front.jpg',
    slot: 'L1 B1',
    titles: ['File:Russian soldiers WWI.jpg', 'File:Bundesarchiv Bild 183-R12061, Russland, Flucht russischer Truppen.jpg'],
    queries: ['Russian soldiers World War I trenches', 'Russian Empire Army 1916 Eastern Front'],
    landscape: true,
  },
  {
    id: 'l01_b2_womens_day_petrograd.jpg',
    slot: 'L1 B2',
    titles: ['File:International Womens Day Petrograd 1917.jpg', 'File:1917 International Womens Day Petrograd.jpg'],
    queries: ['International Womens Day Petrograd 1917', 'bread queue Petrograd 1917 women'],
    landscape: true,
  },
  {
    id: 'l01_b3_tsar_abdication_train.jpg',
    slot: 'L1 B3',
    titles: ['File:Nicholas II abdication.jpg', 'File:Tsar Nicholas II after abdication 1917.jpg'],
    queries: ['Nicholas II after abdication Tsarskoye Selo 1917', 'Pskov abdication Nicholas II 1917'],
    landscape: true,
  },
  {
    id: 'l01_src_a_duma_february.jpg',
    slot: 'L1 Source A',
    titles: ['File:Tauride Palace Petrograd 1917.jpg', 'File:State Duma 1917.jpg'],
    queries: ['Tauride Palace 1917 Petrograd crowd', 'Soldiers Tauride Palace 1917'],
    landscape: true,
  },
  {
    id: 'l01_src_b_rasputin_cartoon.jpg',
    slot: 'L1 Source B',
    titles: ['File:Rasputin Nicholas II Alexandra caricature.jpg', 'File:The Russian Tsar at Home caricatures Rasputin.jpg'],
    queries: ['Rasputin Russian Tsar caricature 1916 1917', 'Rasputin cartoon Nicholas Alexandra'],
  },
  {
    id: 'l01_scene_strikes_pitylov.jpg',
    slot: 'L1 Cinema extra',
    titles: ['File:Putilov workers February 1917.jpg', 'File:February Revolution 1917 Barricade Petrograd.jpg'],
    queries: ['February Revolution Petrograd barricade soldiers 1917', 'Petrograd demonstrations 1917 Liteiny'],
    landscape: true,
  },

  // L2: Provisional Government, Dual Power & Kornilov Revolt
  {
    id: 'l02_b1_provisional_govt_cabinet.jpg',
    slot: 'L2 B1',
    titles: ['File:Provisional Government of Russia 1917.jpg', 'File:Russian Provisional Government 1917.jpg'],
    queries: ['Russian Provisional Government cabinet 1917 Lvov', 'Provisional Government Mariinsky Palace 1917'],
    landscape: true,
  },
  {
    id: 'l02_b2_petrograd_soviet_meeting.jpg',
    slot: 'L2 B2',
    titles: ['File:Petrograd Soviet 1917.jpg', 'File:Meeting of the Petrograd Soviet 1917.jpg'],
    queries: ['Petrograd Soviet 1917 meeting Tauride', 'Executive Committee Petrograd Soviet 1917'],
    landscape: true,
  },
  {
    id: 'l02_b3_kornilov_troops_1917.jpg',
    slot: 'L2 B3',
    titles: ['File:Kornilov in Moscow 1917.jpg', 'File:Savage Division 1917.jpg'],
    queries: ['Kornilov Moscow 1917 State Conference', 'Kornilov affair troops 1917'],
    landscape: true,
  },
  {
    id: 'l02_src_a_order_no1_soldiers.jpg',
    slot: 'L2 Source A',
    titles: ['File:Russian soldiers 1917 committees.jpg', 'File:Soldiers meeting at the front 1917.jpg'],
    queries: ['Russian soldiers meeting front 1917', 'soldiers demonstration peace without annexations 1917'],
    landscape: true,
  },
  {
    id: 'l02_src_b_kerensky_front.jpg',
    slot: 'L2 Source B',
    titles: ['File:Kerensky speaking to soldiers 1917.jpg', 'File:Alexander Kerensky visiting troops 1917.jpg'],
    queries: ['Kerensky speaking to soldiers 1917', 'Kerensky inspecting troops 1917'],
    landscape: true,
  },

  // L3: Lenin's Return, July Days & Bolshevik Growth
  {
    id: 'l03_b1_lenin_finland_station.jpg',
    slot: 'L3 B1',
    titles: ['File:Lenin arrives in Petrograd 1917.jpg', 'File:Vladimir Lenin speaking in 1917.jpg'],
    queries: ['Lenin arrival Petrograd Finland Station 1917', 'Lenin April 1917 speech'],
    landscape: true,
  },
  {
    id: 'l03_b2_july_days_shooting.jpg',
    slot: 'L3 B2',
    titles: ['File:July Days 1917 Petrograd.jpg', 'File:Riot on Nevsky Prospekt Petrograd July 4 1917.jpg'],
    queries: ['July Days Petrograd Nevsky Prospekt 1917', 'July 4 1917 Petrograd shooting'],
    landscape: true,
  },
  {
    id: 'l03_b3_red_guards_factory.jpg',
    slot: 'L3 B3',
    titles: ['File:Red Guards Petrograd 1917.jpg', 'File:Red Guard Vulkan factory 1917.jpg'],
    queries: ['Red Guards 1917 Petrograd factory', 'Bolshevik Red Guards 1917'],
    landscape: true,
  },
  {
    id: 'l03_src_a_pravda_1917.jpg',
    slot: 'L3 Source A',
    titles: ['File:Pravda 1917.jpg', 'File:Pravda newspaper 1917.jpg'],
    queries: ['Pravda newspaper 1917 front page', 'Iskra or Pravda 1917 Bolshevik'],
  },
  {
    id: 'l03_src_b_jun_demonstration.jpg',
    slot: 'L3 Source B',
    titles: ['File:18 June 1917 demonstration Petrograd.jpg', 'File:June 1917 demonstration Petrograd.jpg'],
    queries: ['18 June 1917 Petrograd demonstration banners', 'Bolshevik banner All power to Soviets 1917'],
    landscape: true,
  },

  // L4: October Revolution
  {
    id: 'l04_b1_smolny_headquarters.jpg',
    slot: 'L4 B1',
    titles: ['File:Smolny Institute 1917.jpg', 'File:Red Guards at Smolny 1917.jpg'],
    queries: ['Smolny Institute 1917 armored car Red Guards', 'Smolny 1917 Petrograd'],
    landscape: true,
  },
  {
    id: 'l04_b2_aurora_cruiser.jpg',
    slot: 'L4 B2',
    titles: ['File:Cruiser Aurora 1917.jpg', 'File:Aurora 1917.jpg'],
    queries: ['Cruiser Aurora 1917 Petrograd', 'Russian cruiser Aurora historical'],
    landscape: true,
  },
  {
    id: 'l04_b3_winter_palace_aftermath.jpg',
    slot: 'L4 B3',
    titles: ['File:Winter Palace 1917 October Revolution.jpg', 'File:Womens Battalion Winter Palace 1917.jpg'],
    queries: ['Winter Palace 1917 square October Revolution', 'Winter Palace barricades 1917'],
    landscape: true,
  },
  {
    id: 'l04_src_a_mrc_trotsky.jpg',
    slot: 'L4 Source A',
    titles: ['File:Sovnarkom 1918.jpg', 'File:Trotsky 1917 1918.jpg'],
    queries: ['Leon Trotsky addressing crowd 1917', 'Sovnarkom 1918 meeting Lenin'],
    landscape: true,
  },
  {
    id: 'l04_src_b_decree_peace_land.jpg',
    slot: 'L4 Source B',
    titles: ['File:Decree on Land 1917.jpg', 'File:Decree on Peace 1917.jpg'],
    queries: ['Decree on Peace 1917 Izvestia', 'Decree on Land 1917 Bolshevik'],
  },

  // === KT2: Lessons 5–8 ===
  // L5: Consolidation, Constituent Assembly & Brest-Litovsk
  {
    id: 'l05_b1_constituent_assembly_jan1918.jpg',
    slot: 'L5 B1',
    titles: ['File:Russian Constituent Assembly 1918.jpg', 'File:Constituent Assembly Tauride Palace 1918.jpg'],
    queries: ['Russian Constituent Assembly January 1918', 'Tauride Palace January 1918 assembly'],
    landscape: true,
  },
  {
    id: 'l05_b2_brest_litovsk_signing.jpg',
    slot: 'L5 B2',
    titles: ['File:Signing of the Treaty of Brest-Litovsk.jpg', 'File:Bundesarchiv Bild 183-R92623, Brest-Litowsk, Waffenstillstandsabkommen.jpg'],
    queries: ['Treaty of Brest-Litovsk signing 1918', 'Brest-Litovsk delegates 1918'],
    landscape: true,
  },
  {
    id: 'l05_src_a_brest_map_1918.png',
    slot: 'L5 Source A',
    titles: ['File:Treaty of Brest-Litovsk map.png', 'File:Brest-Litovsk territorial losses map.svg'],
    queries: ['Treaty of Brest-Litovsk map territories lost'],
  },
  {
    id: 'l05_src_b_chernov_sr_poster.jpg',
    slot: 'L5 Source B',
    titles: ['File:Victor Chernov 1917.jpg', 'File:Constituent Assembly demonstration January 1918.jpg'],
    queries: ['January 5 1918 demonstration Constituent Assembly', 'Sovnarkom first cabinet Lenin 1917 1918'],
    landscape: true,
  },

  // L6: Russian Civil War
  {
    id: 'l06_b1_white_armies_kolchak.jpg',
    slot: 'L6 B1',
    titles: ['File:Alexander Kolchak and White soldiers.jpg', 'File:Admiral Kolchak reviewing troops.jpg'],
    queries: ['Alexander Kolchak White Army Siberia', 'Anton Denikin White Army Civil War'],
    landscape: true,
  },
  {
    id: 'l06_b2_trotsky_armoured_train.jpg',
    slot: 'L6 B2',
    titles: ['File:Trotsky armoured train.jpg', 'File:Red Army armored train 1919.jpg'],
    queries: ['Red Army armored train Russian Civil War', 'Leon Trotsky Red Army inspection'],
    landscape: true,
  },
  {
    id: 'l06_b3_foreign_intervention_archangel.jpg',
    slot: 'L6 B3',
    titles: ['File:Allied intervention Arkhangelsk 1918.jpg', 'File:Czechoslovak Legion Siberia 1918.jpg'],
    queries: ['Allied intervention Archangel Vladivostok 1918 1919', 'Czechoslovak Legion Vladivostok'],
    landscape: true,
  },
  {
    id: 'l06_src_a_bolshevik_poster_vrangel.jpg',
    slot: 'L6 Source A',
    titles: ['File:Have you volunteered 1920.jpg', 'File:Moor Ty zapisalsya dobrovoltsem.jpg'],
    queries: ['Dmitry Moor poster Have you volunteered', 'Bolshevik Civil War poster Denikin Wrangel'],
  },
  {
    id: 'l06_src_b_white_poster.jpg',
    slot: 'L6 Source B',
    titles: ['File:White Army propaganda poster Sacrifice Tsar.jpg', 'File:White movement poster Trotsky dragon.jpg'],
    queries: ['White Army propaganda poster Russian Civil War', 'Anti-Bolshevik poster 1919 Trotsky'],
  },

  // L7: Red Terror, War Communism & Kronstadt
  {
    id: 'l07_b1_cheka_lubyanka_1919.jpg',
    slot: 'L7 B1',
    titles: ['File:Dzerzhinsky and Cheka members.jpg', 'File:Ipatiev House Yekaterinburg 1918.jpg'],
    queries: ['Dzerzhinsky Cheka officers photograph', 'Cheka Red Terror 1918 1919'],
    landscape: true,
  },
  {
    id: 'l07_b2_war_communism_requisition.jpg',
    slot: 'L7 B2',
    titles: ['File:Food requisitioning 1920.jpg', 'File:Russian famine 1921 Volga.jpg'],
    queries: ['Russian famine 1921 Volga peasants', 'grain requisitioning Civil War Russia'],
    landscape: true,
  },
  {
    id: 'l07_b3_kronstadt_ice_attack.jpg',
    slot: 'L7 B3',
    titles: ['File:Red Army attacking Kronstadt 1921.jpg', 'File:Kronstadt rebellion 1921.jpg'],
    queries: ['Red Army attacking Kronstadt ice March 1921', 'Kronstadt sailors 1921'],
    landscape: true,
  },
  {
    id: 'l07_src_a_romanov_ekaterinburg.jpg',
    slot: 'L7 Source A',
    titles: ['File:Ipatiev House basement.jpg', 'File:Romanov family Tobolsk 1917.jpg'],
    queries: ['Ipatiev House Ekaterinburg Romanov', 'Tsar Nicholas family Tobolsk'],
    landscape: true,
  },
  {
    id: 'l07_src_b_famine_relief_1921.jpg',
    slot: 'L7 Source B',
    titles: ['File:Russian famine 1921 children.jpg', 'File:Samara famine 1921 Nansen.jpg'],
    queries: ['Nansen Russian famine 1921 Volga', 'Samara famine 1921'],
    landscape: true,
  },

  // L8: NEP & Social Changes 1918-24
  {
    id: 'l08_b1_nep_market_traders.jpg',
    slot: 'L8 B1',
    titles: ['File:Smolensky market Moscow 1920s.jpg', 'File:Sukharevka market 1920s.jpg'],
    queries: ['Moscow street market 1920s NEP', 'Smolensk market NEP 1921'],
    landscape: true,
  },
  {
    id: 'l08_b2_goelro_electrification.jpg',
    slot: 'L8 B2',
    titles: ['File:GOELRO power station Kashira 1922.jpg', 'File:Lenin at Shatura or Kashira 1920.jpg'],
    queries: ['Kashira power station 1922 GOELRO', 'Lenin at Kashino village electrification'],
    landscape: true,
  },
  {
    id: 'l08_b3_womens_congress_1920s.jpg',
    slot: 'L8 B3',
    titles: ['File:First All-Russian Congress of Working Women 1918.jpg', 'File:Soviet literacy class likbez 1920s.jpg'],
    queries: ['likbez literacy class 1920s Soviet', 'working women delegates congress 1920s USSR'],
    landscape: true,
  },
  {
    id: 'l08_src_a_nepman_poster.jpg',
    slot: 'L8 Source A',
    titles: ['File:Lenin sweeping poster 1920.jpg', 'File:TOV Lenin ochishchaet zemlyu ot nechisti.jpg'],
    queries: ['Lenin cleanses the earth Moor Deni 1920', 'Komsomol 1920s propaganda poster'],
  },
  {
    id: 'l08_src_b_pioneers_1922.jpg',
    slot: 'L8 Source B',
    titles: ['File:Young Pioneers 1920s.jpg', 'File:Early Young Pioneers Moscow 1920s.jpg'],
    queries: ['Young Pioneers 1920s USSR camp', 'Komsomol members 1920s'],
    landscape: true,
  },

  // === KT3: Lessons 9–12 ===
  // L9: Struggle for Power 1924-28
  {
    id: 'l09_b1_lenin_funeral_1924.jpg',
    slot: 'L9 B1',
    titles: ['File:Stalin and Kamenev at Lenin funeral 1924.jpg', 'File:Funeral of Vladimir Lenin 1924.jpg'],
    queries: ['Vladimir Lenin funeral January 1924 Stalin coffin', 'Lenin mausoleum Red Square 1924'],
    landscape: true,
  },
  {
    id: 'l09_b2_politburo_rivals_1920s.jpg',
    slot: 'L9 B2',
    titles: ['File:Stalin Rykov Kamenev Zinoviev 1925.jpg', 'File:Politburo 1920s Stalin Bukharin.jpg'],
    queries: ['Stalin Bukharin Rykov 1920s', 'Stalin Zinoviev Kamenev 1925'],
    landscape: true,
  },
  {
    id: 'l09_b3_trotsky_opposition_1927.jpg',
    slot: 'L9 B3',
    titles: ['File:Trotsky leaving for exile Alma-Ata 1928.jpg', 'File:Left Opposition 1927.jpg'],
    queries: ['Trotsky exile Alma-Ata 1928', 'United Opposition 1927 Zinoviev Trotsky'],
    landscape: true,
  },
  {
    id: 'l09_src_a_stalin_lenin_gorki.jpg',
    slot: 'L9 Source A',
    titles: ['File:Lenin and Stalin at Gorki 1922.jpg', 'File:Stalin and Lenin Gorki 1922.jpg'],
    queries: ['Lenin and Stalin Gorki 1922 photograph'],
    landscape: true,
  },
  {
    id: 'l09_src_b_trotsky_coyoacan.jpg',
    slot: 'L9 Source B',
    titles: ['File:Leon Trotsky in Mexico 1938.jpg', 'File:14th Party Congress 1925 Stalin.jpg'],
    queries: ['14th or 15th Congress CPSU 1925 1927', 'Leon Trotsky study Mexico'],
    landscape: true,
  },

  // L10: Purges & Show Trials 1932-38
  {
    id: 'l10_b1_kirov_funeral_1934.jpg',
    slot: 'L10 B1',
    titles: ['File:Stalin carrying Kirov coffin 1934.jpg', 'File:Sergei Kirov funeral 1934.jpg'],
    queries: ['Stalin carrying Kirov urn coffin 1934', 'Sergei Kirov lying in state 1934'],
    landscape: true,
  },
  {
    id: 'l10_b2_moscow_show_trials_1936.jpg',
    slot: 'L10 B2',
    titles: ['File:Vyshinsky Moscow trial 1937.jpg', 'File:Moscow Trial 1937 House of Unions.jpg'],
    queries: ['Vyshinsky Moscow show trial 1936 1937', 'House of Unions trial 1937 Moscow'],
    landscape: true,
  },
  {
    id: 'l10_b3_gulag_work_camp.jpg',
    slot: 'L10 B3',
    titles: ['File:Vorkuta gulag prisoners.jpg', 'File:Kolyma road prisoners 1930s.jpg'],
    queries: ['Belomor Canal prisoners 1932', 'Solovki or Vorkuta labor camp 1930s'],
    landscape: true,
  },
  {
    id: 'l10_src_a_yezhov_erased_before.jpg',
    slot: 'L10 Source A (Before doctoring)',
    titles: ['File:The Commissar Vanishes 1.jpg', 'File:Voroshilov Molotov Stalin Yezhov Canal 1937.jpg'],
    queries: ['Voroshilov Molotov Stalin Yezhov Moscow Volga Canal', 'Voroshilov Stalin Yezhov unaltered'],
    landscape: true,
  },
  {
    id: 'l10_src_b_yezhov_erased_after.jpg',
    slot: 'L10 Source B (After doctoring)',
    titles: ['File:The Commissar Vanishes 2.jpg', 'File:Voroshilov Molotov Stalin Canal altered.jpg'],
    queries: ['Voroshilov Molotov Stalin Moscow Volga Canal altered retouched'],
    landscape: true,
  },
  {
    id: 'l10_scene_tukhachevsky_1930s.jpg',
    slot: 'L10 Cinema extra',
    titles: ['File:Mikhail Tukhachevsky 1936.jpg', 'File:Five Marshals of the Soviet Union 1935.jpg'],
    queries: ['Five Marshals of the Soviet Union 1935', 'Mikhail Tukhachevsky marshal'],
    landscape: true,
  },

  // L11: Censorship, Propaganda & Cult of Stalin
  {
    id: 'l11_b1_cult_of_stalin_parade.jpg',
    slot: 'L11 B1',
    titles: ['File:Moscow May Day parade portraits 1930s.jpg', 'File:Red Square Stalin portrait parade 1930s.jpg'],
    queries: ['Red Square parade giant Stalin portrait 1930s', 'Moscow demonstration Stalin banners 1930s'],
    landscape: true,
  },
  {
    id: 'l11_b2_worker_kolkhoz_woman_1937.jpg',
    slot: 'L11 B2',
    titles: ['File:Worker and Kolkhoz Woman 1937 Paris.jpg', 'File:Mukhina Worker and Kolkhoz Woman.jpg'],
    queries: ['Worker and Kolkhoz Woman Mukhina 1937', 'Vera Mukhina Paris 1937 pavilion'],
  },
  {
    id: 'l11_b3_cathedral_christ_saviour_demolished.jpg',
    slot: 'L11 B3',
    titles: ['File:Demolition of Cathedral of Christ the Saviour 1931.jpg', 'File:Cathedral of Christ the Saviour explosion 1931.jpg'],
    queries: ['Cathedral of Christ the Saviour demolition 1931', 'church bells removed Soviet 1930s'],
    landscape: true,
  },
  {
    id: 'l11_src_a_bezbozhnik_poster.jpg',
    slot: 'L11 Source A',
    titles: ['File:Bezbozhnik cover 1929.jpg', 'File:Anti-religious Soviet poster 1930s.jpg'],
    queries: ['Bezbozhnik magazine anti-religious Soviet 1929 1930', 'Moor anti-religious poster Soviet'],
  },
  {
    id: 'l11_src_b_palace_of_soviets_plan.jpg',
    slot: 'L11 Source B',
    titles: ['File:Palace of the Soviets model.jpg', 'File:Palace of Soviets design 1930s.jpg'],
    queries: ['Palace of the Soviets Iofan design 1930s', 'Pravda printing press 1930s Moscow'],
    landscape: true,
  },

  // L12: Youth & Education Under Stalin
  {
    id: 'l12_b1_soviet_schoolroom_1930s.jpg',
    slot: 'L12 B1',
    titles: ['File:Soviet school classroom 1930s.jpg', 'File:Moscow school 1930s pupils.jpg'],
    queries: ['Soviet school pupils classroom 1930s USSR', 'children studying Soviet school 1935'],
    landscape: true,
  },
  {
    id: 'l12_b2_young_pioneers_1930s.jpg',
    slot: 'L12 B2',
    titles: ['File:Young Pioneers 1930s parade.jpg', 'File:Artek Pioneer camp 1930s.jpg'],
    queries: ['Young Pioneers parade 1930s Red Square', 'Artek Pioneers camp 1930s'],
    landscape: true,
  },
  {
    id: 'l12_b3_komsomol_builders_1930s.jpg',
    slot: 'L12 B3',
    titles: ['File:Komsomolskaya Pravda brigade 1930s.jpg', 'File:Moscow Metro construction Komsomol 1934.jpg'],
    queries: ['Komsomol workers Moscow Metro 1934', 'Komsomolsk on Amur construction 1932'],
    landscape: true,
  },
  {
    id: 'l12_src_a_stalin_children_mamlakat.jpg',
    slot: 'L12 Source A',
    titles: ['File:Gelya Markizova and Stalin 1936.jpg', 'File:Stalin and Mamlakat Nakhangova 1935.jpg'],
    queries: ['Stalin and Engelina Markizova 1936', 'Stalin with Pioneers 1935'],
    landscape: true,
  },
  {
    id: 'l12_src_b_short_course_history.jpg',
    slot: 'L12 Source B',
    titles: ['File:History of the Communist Party of the Soviet Union Short Course 1938.jpg', 'File:Likbez poster 1930s.jpg'],
    queries: ['Short Course 1938 CPSU cover', 'Soviet education poster 1930s literacy'],
  },

  // === KT4: Lessons 13–16 ===
  // L13: Collectivisation of Agriculture
  {
    id: 'l13_b1_kolkhoz_tractors_1930s.jpg',
    slot: 'L13 B1',
    titles: ['File:Soviet collective farm tractors 1930s.jpg', 'File:Kolkhoz tractors 1930s USSR.jpg'],
    queries: ['collective farm tractors 1930s Soviet Ukraine', 'Machine Tractor Station 1930s USSR'],
    landscape: true,
  },
  {
    id: 'l13_b2_dekulakisation_1930.jpg',
    slot: 'L13 B2',
    titles: ['File:Dekulakization Ukraine 1930s.jpg', 'File:Expropriation of kulaks 1930.jpg'],
    queries: ['Dekulakization Ukraine 1930 peasants evicted', 'kulaks property confiscated 1930 USSR'],
    landscape: true,
  },
  {
    id: 'l13_b3_holodomor_kharkiv_1933.jpg',
    slot: 'L13 B3',
    titles: ['File:Holodomor Kharkiv 1933 Wienerberger.jpg', 'File:Famine in Ukraine 1933.jpg'],
    queries: ['Alexander Wienerberger Kharkiv 1933 famine', 'Ukraine famine 1932 1933'],
    landscape: true,
  },
  {
    id: 'l13_src_a_kolkhoz_grain_transport.jpg',
    slot: 'L13 Source A',
    titles: ['File:Red grain train Ukraine 1932.jpg', 'File:Collectivization grain delivery 1932.jpg'],
    queries: ['grain collection Ukraine 1930 1932 cart banners', 'Red wagon grain 1930 USSR'],
    landscape: true,
  },
  {
    id: 'l13_src_b_kolkhoz_poster_1930s.jpg',
    slot: 'L13 Source B',
    titles: ['File:Soviet collectivization poster 1930.jpg', 'File:Join the collective farm poster.jpg'],
    queries: ['collective farm tractor poster Soviet 1930', 'Kolkhoz poster 1931'],
  },

  // L14: Five-Year Plans & Rapid Industrialisation
  {
    id: 'l14_b1_magnitogorsk_furnaces.jpg',
    slot: 'L14 B1',
    titles: ['File:Magnitogorsk Iron and Steel Works 1930s.jpg', 'File:Magnitogorsk construction 1930.jpg'],
    queries: ['Magnitogorsk iron steel construction 1931 1932', 'Magnitogorsk workers 1930s'],
    landscape: true,
  },
  {
    id: 'l14_b2_dnieproges_hydro_dam.jpg',
    slot: 'L14 B2',
    titles: ['File:Dnieper Hydroelectric Station 1932.jpg', 'File:Dneproges 1932.jpg'],
    queries: ['Dnieproges dam construction 1932', 'DneproGES turbines 1930s'],
    landscape: true,
  },
  {
    id: 'l14_b3_belomor_canal_gulag.jpg',
    slot: 'L14 B3',
    titles: ['File:Belomorkanal prisoners 1932.jpg', 'File:White Sea Baltic Canal construction 1932.jpg'],
    queries: ['White Sea Baltic Canal construction 1932 1933', 'Belomor Canal workers'],
    landscape: true,
  },
  {
    id: 'l14_src_a_stalingrad_tractor_1930.jpg',
    slot: 'L14 Source A',
    titles: ['File:First tractor Stalingrad Tractor Plant 1930.jpg', 'File:Stalingrad Tractor Plant 1930s.jpg'],
    queries: ['Stalingrad Tractor Plant 1930', 'Chelyabinsk Tractor Plant 1933'],
    landscape: true,
  },
  {
    id: 'l14_src_b_turksib_railway_1930.jpg',
    slot: 'L14 Source B',
    titles: ['File:Turksib Railway 1930.jpg', 'File:Kuznetsk metallurgical plant 1930s.jpg'],
    queries: ['Turksib railway opening 1930', 'Stakhanovites coal miners 1935'],
    landscape: true,
  },

  // L15: Living & Working Conditions
  {
    id: 'l15_b1_urban_barracks_magnitogorsk.jpg',
    slot: 'L15 B1',
    titles: ['File:Magnitogorsk tent town 1930s.jpg', 'File:Soviet workers barracks 1930s.jpg'],
    queries: ['Magnitogorsk tents barracks 1930', 'housing construction USSR 1930s workers'],
    landscape: true,
  },
  {
    id: 'l15_b2_moscow_metro_station_1935.jpg',
    slot: 'L15 B2',
    titles: ['File:Mayakovskaya Moscow Metro 1938.jpg', 'File:Kropotkinskaya Metro 1935.jpg'],
    queries: ['Moscow Metro 1935 station opening', 'Komsomolskaya Metro 1935'],
    landscape: true,
  },
  {
    id: 'l15_b3_torgsin_bread_queue_1930s.jpg',
    slot: 'L15 B3',
    titles: ['File:Bread queue Kharkiv 1933.jpg', 'File:Moscow street tram 1930s.jpg'],
    queries: ['bread queue Soviet city 1932 1933', 'Gorky Street Moscow 1930s crowds'],
    landscape: true,
  },
  {
    id: 'l15_src_a_internal_passport_ussr.jpg',
    slot: 'L15 Source A',
    titles: ['File:USSR internal passport 1930s.jpg', 'File:Soviet passport 1933.jpg'],
    queries: ['Soviet internal passport 1933 1935', 'ration card USSR 1930s'],
  },
  {
    id: 'l15_src_b_workers_club_sports_1930s.jpg',
    slot: 'L15 Source B',
    titles: ['File:Rusakov Workers Club Moscow.jpg', 'File:Physical Culture Parade Red Square 1930s.jpg'],
    queries: ['Physical Culture Parade Red Square 1930s', 'Soviet workers sanatorium 1930s Sochi'],
    landscape: true,
  },

  // L16: Women, Family Life & Ethnic Minorities
  {
    id: 'l16_b1_soviet_women_factory_1930s.jpg',
    slot: 'L16 B1',
    titles: ['File:Women workers Soviet factory 1930s.jpg', 'File:Female tractor driver Pasha Angelina 1930s.jpg'],
    queries: ['Pasha Angelina women tractor drivers 1930s', 'Soviet women factory lathe 1930s'],
    landscape: true,
  },
  {
    id: 'l16_b2_creche_kindergarten_1930s.jpg',
    slot: 'L16 B2',
    titles: ['File:Soviet kindergarten crèche 1930s.jpg', 'File:Kolkhoz nursery 1930s.jpg'],
    queries: ['Soviet nursery kindergarten 1930s children', 'collective farm creche 1930s'],
    landscape: true,
  },
  {
    id: 'l16_b3_soviet_ethnic_deportation_1937.jpg',
    slot: 'L16 B3',
    titles: ['File:Deportation of Koreans 1937.jpg', 'File:Kazakhstan railway settlers 1937.jpg'],
    queries: ['Kazakhstan collective farm 1930s settlers', 'Central Asia Soviet 1930s cotton Uzbek'],
    landscape: true,
  },
  {
    id: 'l16_src_a_motherhood_hospital_1930s.jpg',
    slot: 'L16 Source A',
    titles: ['File:Moscow maternity hospital 1930s.jpg', 'File:Soviet women engineering students 1930s.jpg'],
    queries: ['Soviet women university students engineering 1930s', 'literacy class women Central Asia 1930s'],
    landscape: true,
  },
  {
    id: 'l16_src_b_hujum_unveiling_1927.jpg',
    slot: 'L16 Source B',
    titles: ['File:Hujum Tashkent 1927.jpg', 'File:Women burning paranja Uzbekistan 1927.jpg'],
    queries: ['Hujum Uzbekistan women 1927', 'Central Asia paranja 1920s 1930s'],
    landscape: true,
  },
];

async function resolveTarget(target, usedTitles, usedHashes) {
  let candidatePages = [];
  if (target.titles && target.titles.length) {
    try {
      const pages = await getFileInfo(target.titles);
      candidatePages.push(...pages);
    } catch (e) {
      console.warn(`  ⚠️ Title lookup error for ${target.id}: ${e.message}`);
    }
  }
  for (const q of target.queries || []) {
    if (candidatePages.length >= 6) break;
    try {
      const pages = await searchCommons(q);
      candidatePages.push(...pages);
    } catch (e) {
      console.warn(`  ⚠️ Search error (${q}): ${e.message}`);
    }
  }

  for (const p of candidatePages) {
    if (usedTitles.has(p.title)) continue;
    const ev = evaluateCandidate(p, {
      landscape: target.landscape,
      minWidth: target.portrait ? 300 : 420,
      minHeight: 260,
    });
    if (!ev) continue;
    const destPath = path.join(OUT_DIR, target.id);
    try {
      const dl = await downloadBinary(ev.url, destPath);
      if (usedHashes.has(dl.hash)) {
        fs.unlinkSync(destPath);
        continue;
      }
      usedTitles.add(p.title);
      usedHashes.add(dl.hash);
      return {
        id: target.id,
        slot: target.slot,
        asset_path: `/images/russia_soviet_union/${target.id}`,
        ...ev,
        file_bytes: dl.size,
        sha256: dl.hash,
      };
    } catch (e) {
      if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
    }
  }
  return null;
}

async function main() {
  console.log(`🏛️ Fetching ${TARGETS.length} commercial-cleared Wikimedia Commons visuals for russia_soviet_union...`);
  const usedTitles = new Set();
  const usedHashes = new Set();
  const results = [];
  const failed = [];

  for (let i = 0; i < TARGETS.length; i++) {
    const t = TARGETS[i];
    const destPath = path.join(OUT_DIR, t.id);
    // Keep existing if running re-fetch, else download cleanly
    process.stdout.write(`[${i + 1}/${TARGETS.length}] ${t.id} (${t.slot})... `);
    const res = await resolveTarget(t, usedTitles, usedHashes);
    if (res) {
      results.push(res);
      console.log(`OK (${res.width}x${res.height}, ${res.licenseShort}) -> ${res.commonsTitle}`);
    } else {
      failed.push(t);
      console.log('MISSING ❌');
    }
    await new Promise((r) => setTimeout(r, 150));
  }

  const manifest = {
    unit_id: 'russia_soviet_union',
    fetched_at: new Date().toISOString(),
    total_targets: TARGETS.length,
    total_downloaded: results.length,
    failed: failed.map((f) => ({ id: f.id, slot: f.slot })),
    assets: results,
  };
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf8');
  console.log(`\nManifest saved: ${MANIFEST_PATH}`);
  console.log(`Downloaded: ${results.length} / ${TARGETS.length}; Missing: ${failed.length}`);
  if (failed.length > 0) {
    console.log('Missing items:', failed.map((f) => f.id).join(', '));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
