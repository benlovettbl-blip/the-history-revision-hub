#!/usr/bin/env node
/**
 * Phase 2 Callsign Portrait & Artifact Batch 1 Sourcer (`scripts/source_callsign_portraits_batch.mjs`)
 *
 * 1. Verifies additional existing Hub assets (`public/images/`, `public/units/`) that match
 *    high-priority unportraited Callsigns.
 * 2. Searches Wikimedia Commons API for commercial-cleared Public Domain / CC0 / CC BY / CC BY-SA / OGL
 *    portraits & artifacts for ~60 high-priority Callsigns, downloading clean thumbnails into
 *    `public/images/callsigns/<slug>.jpg` + provenance metadata to
 *    `scripts/.callsign_portraits_batch1_meta.json`.
 * 3. Renders Eyes-First visual contact sheets into scratch for manual human/agent visual review
 *    BEFORE wiring portraits into `public/data/callsign_dossiers.json`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DOSSIERS_PATH = path.join(ROOT, 'public', 'data', 'callsign_dossiers.json');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'callsigns');
const META_PATH = path.join(__dirname, '.callsign_portraits_batch1_meta.json');

const USER_AGENT = 'HistoryRevisionHub/1.0 (https://historyrevisionhub.co.uk; educational portrait curation)';

// Already-existing verified local Hub files that fit unportraited Callsigns directly
const LOCAL_HUB_MATCHES = {
  'The Thomas Splint': '/images/edexcel_medicine/kt5/med_kt5_l55_b4_thomas_splint_wellcome_l0057928.jpg',
  'The Armada Fireship': '/images/monarchy_religion_power/armada_fireships_calais_1588.jpg',
  'The Berlin Airlift': '/images/cold_war/berlin_airlift_c54_tempelhof.jpg',
  'The Enigma Codebreaker': '/units/ks2_ww2/assets/enigma_machine_bletchley.jpg',
  'The Bletchley Park Analyst': '/units/ks2_ww2/assets/bletchley_park_wrens.jpg',
  'The White Rose': '/images/white_rose_leaflet_scholl_1943.jpg',
  'The Blitz Air-Raid Warden': '/units/ks2_ww2/assets/st_pauls_survives_blitz_1940.jpg',
  'The Bow Street Runner': '/images/crime_punishment/kt3_bow_street_public_office.jpg',
  'The Tolpuddle Martyr': '/images/ks3_ind/ind_l4_b4_tolpuddle_martyrs_march_1834.jpg',
  'The Jarrow Marcher': '/images/aqa_health_people/l15_s3_jarrow_marchers_1936.jpg',
  'Ambroise Pare': '/images/aqa_health_people/l05_b3_ambroise_pare.jpg',
  'Robert Boyle': '/images/edexcel_medicine/kt12/med_l2_1_cameo_robert_boyle_shannon.jpg',
  'Francis Crick': '/images/edexcel_medicine/kt4/med_kt4_1_cameo_francis_crick_wellcome.jpg',
  'Charles Booth': '/images/aqa_health_people/l15_b1_charles_booth_poverty_map.jpg',
  'William Tyndale': '/images/henry_viii_ministers/l10_src_d_william_tyndale_portrait_engraving.jpg',
  'Emily Wilding Davison': '/images/post_war_britain/pwb_l1_b3_emily_davison_funeral_1913_q81834.jpg',
  'Harriet Tubman': '/images/harriet_tubman.jpg',
  'Sir Isaac Newton': '/images/isaac_newton.jpg',
  'Boudicca of the Iceni': '/units/ks2_romans/assets/boudicca_chariot_westminster.jpg',
  'Yuri Gagarin': '/images/ks3_cold_war/cw_l7_cameo_yuri_gagarin_1961.jpg',
  'Annie Kenney': '/images/suffragettes_kenney_pankhurst.jpg',
  'Robert Hooke': '/images/med_stage_hooke_microscope.jpg',
};

// High-priority Batch 1 targets mapped to crisp Wikipedia/Wikimedia queries (EN Wikipedia page title first, or Commons search)
const WIKIMEDIA_TARGETS = [
  { callsign: 'Aphrodite', wpTitle: 'Venus de Milo', commonsFallback: 'Venus de Milo Louvre statue' },
  { callsign: 'Archimedes of Syracuse', wpTitle: 'Archimedes' },
  { callsign: 'Hatshepsut of Thebes', wpTitle: 'Hatshepsut' },
  { callsign: 'Herodotus of Halicarnassus', wpTitle: 'Herodotus' },
  { callsign: 'Hypatia of Alexandria', wpTitle: 'Hypatia' },
  { callsign: 'Scipio Africanus', wpTitle: 'Scipio Africanus' },
  { callsign: 'Solon of Athens', wpTitle: 'Solon' },
  { callsign: 'Themistocles of Athens', wpTitle: 'Themistocles' },
  { callsign: 'Eleanor of Aquitaine', wpTitle: 'Eleanor of Aquitaine' },
  { callsign: 'Geoffrey Chaucer', wpTitle: 'Geoffrey Chaucer' },
  { callsign: 'William Caxton', wpTitle: 'William Caxton' },
  { callsign: 'Simon de Montfort', wpTitle: 'Simon de Montfort, 6th Earl of Leicester' },
  { callsign: 'Robert the Bruce', wpTitle: 'Robert the Bruce' },
  { callsign: 'Catherine Parr', wpTitle: 'Catherine Parr' },
  { callsign: 'Lady Margaret Beaufort', wpTitle: 'Lady Margaret Beaufort' },
  { callsign: 'Christopher Marlowe', wpTitle: 'Christopher Marlowe' },
  { callsign: 'Ben Jonson', wpTitle: 'Ben Jonson' },
  { callsign: 'Nicholas Hilliard', wpTitle: 'Nicholas Hilliard' },
  { callsign: 'Martin Frobisher', wpTitle: 'Martin Frobisher' },
  { callsign: 'John Dee', wpTitle: 'John Dee' },
  { callsign: 'Sir Christopher Wren', wpTitle: 'Christopher Wren' },
  { callsign: 'Edmond Halley', wpTitle: 'Edmond Halley' },
  { callsign: 'Aphra Behn', wpTitle: 'Aphra Behn' },
  { callsign: 'The Duke of Wellington', wpTitle: 'Arthur Wellesley, 1st Duke of Wellington' },
  { callsign: 'Mary Anning', wpTitle: 'Mary Anning' },
  { callsign: 'Mary Somerville', wpTitle: 'Mary Somerville' },
  { callsign: 'George Stephenson', wpTitle: 'George Stephenson' },
  { callsign: 'Josiah Wedgwood', wpTitle: 'Josiah Wedgwood' },
  { callsign: 'Robert Owen', wpTitle: 'Robert Owen' },
  { callsign: 'Josephine Butler', wpTitle: 'Josephine Butler' },
  { callsign: 'Seebohm Rowntree', wpTitle: 'Seebohm Rowntree' },
  { callsign: 'Ellen Wilkinson', wpTitle: 'Ellen Wilkinson' },
  { callsign: 'Sylvia Pankhurst', wpTitle: 'Sylvia Pankhurst' },
  { callsign: 'Sophia Duleep Singh', wpTitle: 'Sophia Duleep Singh' },
  { callsign: 'Edith Cavell', wpTitle: 'Edith Cavell' },
  { callsign: 'Wilfred Owen', wpTitle: 'Wilfred Owen' },
  { callsign: 'Siegfried Sassoon', wpTitle: 'Siegfried Sassoon' },
  { callsign: 'Vera Brittain', wpTitle: 'Vera Brittain' },
  { callsign: 'Noel Chavasse', wpTitle: 'Noel Godfrey Chavasse' },
  { callsign: 'Elsie Inglis', wpTitle: 'Elsie Inglis' },
  { callsign: 'Nancy Wake', wpTitle: 'Nancy Wake' },
  { callsign: 'Raoul Wallenberg', wpTitle: 'Raoul Wallenberg' },
  { callsign: 'Chiune Sugihara', wpTitle: 'Chiune Sugihara' },
  { callsign: 'Ignaz Semmelweis', wpTitle: 'Ignaz Semmelweis' },
  { callsign: 'Nicholas Culpeper', wpTitle: 'Nicholas Culpeper' },
  { callsign: 'Archibald McIndoe', wpTitle: 'Archibald McIndoe' },
  { callsign: 'Frederick Douglass', wpTitle: 'Frederick Douglass' },
  { callsign: 'Sojourner Truth', wpTitle: 'Sojourner Truth' },
  { callsign: 'Ida B. Wells', wpTitle: 'Ida B. Wells' },
  { callsign: 'W.E.B. Du Bois', wpTitle: 'W. E. B. Du Bois' },
  { callsign: 'Booker T. Washington', wpTitle: 'Booker T. Washington' },
  { callsign: 'A. Philip Randolph', wpTitle: 'A. Philip Randolph' },
  { callsign: 'John Lewis', wpTitle: 'John Lewis' },
  { callsign: 'Chief Joseph', wpTitle: 'Chief Joseph' },
  { callsign: 'Sacagawea', wpTitle: 'Sacagawea statue', commonsFallback: 'Sacagawea portrait statue' },
  { callsign: 'Bass Reeves', wpTitle: 'Bass Reeves' },
  { callsign: 'Phillis Wheatley', wpTitle: 'Phillis Wheatley' },
  { callsign: 'Eleanor Roosevelt', wpTitle: 'Eleanor Roosevelt' },
  { callsign: 'Neil Armstrong', wpTitle: 'Neil Armstrong' },
  { callsign: 'Buzz Aldrin', wpTitle: 'Buzz Aldrin' },
  { callsign: 'Michael Collins', wpTitle: 'Michael Collins (astronaut)' },
  { callsign: 'Katherine Johnson', wpTitle: 'Katherine Johnson' },
  { callsign: 'Dorothy Vaughan', wpTitle: 'Dorothy Vaughan' },
  { callsign: 'Mary Jackson', wpTitle: 'Mary Jackson (engineer)' },
  { callsign: 'Margaret Hamilton', wpTitle: 'Margaret Hamilton (software engineer)' },
  { callsign: 'Sally Ride', wpTitle: 'Sally Ride' },
  { callsign: 'Mansa Musa', commonsFallback: 'Mansa Musa Catalan Atlas' },
  { callsign: 'Zheng He', wpTitle: 'Zheng He' },
  { callsign: 'The Dunkirk Little Ship', commonsFallback: 'Dunkirk little ships 1940' },
  { callsign: 'The Spitfire Ferry Pilot', commonsFallback: 'Air Transport Auxiliary Spitfire woman pilot' },
  { callsign: 'The RAMC Field Medic', commonsFallback: 'Royal Army Medical Corps World War I stretcher' },
];

const ALLOWED_LICENSE_RE = /^(?:Public domain|PD[- ].*|CC0.*|CC[- ]?BY(?:[- ]SA)?\s*(?:1\.0|2\.0|2\.5|3\.0|4\.0).*|Open Government Licen[cs]e.*)$/i;
const DISALLOWED_LICENSE_RE = /\b(?:fair use|non-?commercial|nc|nd|no derivatives|copyrighted|all rights reserved|unknown|restricted)\b/i;
const BAD_FILENAME_RE = /signature|autograph|grave|tombstone|headstone|plaque|flag_of|coat_of_arms|map_of|seal_of|logo|wordmark|\.svg$/i;

function stripHtml(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function getWikipediaPageImageTitle(wpTitle) {
  const api = `https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=name|original&titles=${encodeURIComponent(wpTitle)}&format=json&origin=*`;
  const data = await fetchJson(api);
  const pages = Object.values(data?.query?.pages || {});
  const page = pages[0];
  if (!page || page.missing !== undefined) return null;
  if (page.pageimage) return `File:${page.pageimage}`;
  return null;
}

async function searchCommonsFileTitle(query) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6&srlimit=5&srsearch=${encodeURIComponent(query)}&format=json&origin=*`;
  const data = await fetchJson(api);
  const hits = data?.query?.search || [];
  for (const h of hits) {
    if (h?.title && !BAD_FILENAME_RE.test(h.title)) {
      return h.title;
    }
  }
  return null;
}

async function inspectCommonsFile(fileTitle) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(fileTitle)}&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=640&format=json&origin=*`;
  const data = await fetchJson(api);
  const page = Object.values(data?.query?.pages || {})[0];
  const info = page?.imageinfo?.[0];
  if (!info) return { ok: false, reason: 'No imageinfo' };

  const mime = String(info.mime || '').toLowerCase();
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(mime)) {
    return { ok: false, reason: `Unsupported mime ${mime}` };
  }

  const w = Number(info.width) || 0;
  const h = Number(info.height) || 0;
  if (w < 220 || h < 220) {
    return { ok: false, reason: `Too small (${w}x${h})` };
  }
  const aspect = w / h;
  if (aspect > 2.2 || aspect < 0.35) {
    return { ok: false, reason: `Extreme aspect ratio (${aspect.toFixed(2)})` };
  }

  const ext = info.extmetadata || {};
  const licenseShort = stripHtml(ext.LicenseShortName?.value || '');
  const usageTerms = stripHtml(ext.UsageTerms?.value || '');
  const copyrightStatus = stripHtml(ext.Copyrighted?.value || '');
  const combinedLicense = `${licenseShort} ${usageTerms}`.trim();

  if (!licenseShort || DISALLOWED_LICENSE_RE.test(combinedLicense) || /True/i.test(copyrightStatus) && !/CC/i.test(licenseShort)) {
    // Allow explicit CC BY / CC BY-SA / CC0 even when Copyrighted=True in Commons extmetadata
    if (!/^(?:Public domain|PD-|CC0|CC[- ]?BY(?:-SA)?\s*[1-4]\.0|OGL)/i.test(licenseShort) || DISALLOWED_LICENSE_RE.test(combinedLicense)) {
      return { ok: false, reason: `License rejected: "${licenseShort}" (${usageTerms})` };
    }
  }

  if (!ALLOWED_LICENSE_RE.test(licenseShort) && !/^PD/i.test(licenseShort)) {
    return { ok: false, reason: `License not in allowlist: "${licenseShort}"` };
  }

  return {
    ok: true,
    fileTitle: page.title || fileTitle,
    downloadUrl: info.thumburl || info.url,
    descriptionUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(fileTitle.replace(/ /g, '_'))}`,
    licenseShort,
    artist: stripHtml(ext.Artist?.value || '') || 'Archival / Historical Portrait',
    dateTime: stripHtml(ext.DateTimeOriginal?.value || '') || 'Historical Period',
    objectName: stripHtml(ext.ObjectName?.value || ext.ImageDescription?.value || '').slice(0, 180) || page.title?.replace(/^File:/, ''),
    credit: stripHtml(ext.Credit?.value || '') || 'Wikimedia Commons',
    width: info.thumbwidth || w,
    height: info.thumbheight || h,
  };
}

async function downloadImage(url, destPath) {
  const res = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT },
  });
  if (!res.ok) throw new Error(`Download HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 6000) throw new Error(`File too tiny (${buf.length} bytes)`);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, buf);
  return buf.length;
}

async function main() {
  const dossiers = JSON.parse(fs.readFileSync(DOSSIERS_PATH, 'utf8'));
  fs.mkdirSync(OUT_DIR, { recursive: true });

  let meta = { localMatches: [], sourced: {}, rejected: {} };
  if (fs.existsSync(META_PATH)) {
    try {
      meta = JSON.parse(fs.readFileSync(META_PATH, 'utf8'));
      meta.sourced = meta.sourced || {};
      meta.rejected = meta.rejected || {};
      meta.localMatches = meta.localMatches || [];
    } catch (_) {}
  }

  // 1. Check verified local Hub assets first
  const localHits = [];
  for (const [cs, rel] of Object.entries(LOCAL_HUB_MATCHES)) {
    const d = dossiers[cs];
    if (!d) continue;
    const full = path.join(ROOT, 'public', rel.replace(/^\//, ''));
    if (fs.existsSync(full) && fs.statSync(full).isFile()) {
      localHits.push({ callsign: cs, slug: d.slug, assetPath: rel });
    }
  }
  meta.localMatches = localHits;
  console.log(`Local Hub matches found on disk: ${localHits.length}/${Object.keys(LOCAL_HUB_MATCHES).length}`);

  // 2. Query Wikimedia Commons for remaining Batch 1 targets (gentle concurrency=3)
  const queue = WIKIMEDIA_TARGETS.filter((t) => {
    const d = dossiers[t.callsign];
    if (!d || d.portrait) return false;
    const existingMeta = meta.sourced[t.callsign];
    if (existingMeta?.assetPath && fs.existsSync(path.join(ROOT, 'public', existingMeta.assetPath.replace(/^\//, '')))) {
      return false;
    }
    return true;
  });

  console.log(`Wikimedia Batch 1 targets to source: ${queue.length}`);

  let cursor = 0;
  async function worker(wid) {
    if (wid > 0) await new Promise((r) => setTimeout(r, wid * 350));
    while (cursor < queue.length) {
      const idx = cursor++;
      if (idx >= queue.length) break;
      const target = queue.at(idx);
      const d = dossiers[target.callsign];
      const slug = d.slug;

      try {
        let fileTitle = null;
        if (target.wpTitle) {
          fileTitle = await getWikipediaPageImageTitle(target.wpTitle);
        }
        if (fileTitle && BAD_FILENAME_RE.test(fileTitle)) {
          fileTitle = null;
        }
        let inspected = fileTitle ? await inspectCommonsFile(fileTitle) : { ok: false, reason: 'No Wikipedia pageimage' };

        if (!inspected.ok) {
          const fallbackQuery = target.commonsFallback || `${target.callsign} portrait`;
          const altTitle = await searchCommonsFileTitle(fallbackQuery);
          if (altTitle && altTitle !== fileTitle) {
            inspected = await inspectCommonsFile(altTitle);
          }
        }

        if (!inspected.ok) {
          meta.rejected[target.callsign] = inspected.reason;
          console.warn(`   SKIP [${target.callsign}]: ${inspected.reason}`);
        } else {
          const assetRel = `/images/callsigns/${slug}.jpg`;
          const outPath = path.join(OUT_DIR, `${slug}.jpg`);
          const bytes = await downloadImage(inspected.downloadUrl, outPath);
          meta.sourced[target.callsign] = {
            callsign: target.callsign,
            slug,
            assetPath: assetRel,
            fileTitle: inspected.fileTitle,
            artifact_title: `${target.callsign}: ${inspected.objectName}`.slice(0, 220),
            date: inspected.dateTime.slice(0, 80),
            creator: inspected.artist.slice(0, 120),
            repository: inspected.credit.slice(0, 140),
            accession_id: `Commons: ${inspected.fileTitle}`,
            rights_status: inspected.licenseShort,
            commercial_use_permitted: true,
            source_url: inspected.descriptionUrl,
            bytes,
          };
          delete meta.rejected[target.callsign];
          console.log(`   OK [${target.callsign}] (${inspected.licenseShort}, ${Math.round(bytes / 1024)} KB)`);
        }
      } catch (err) {
        meta.rejected[target.callsign] = err.message;
        console.warn(`   ERR [${target.callsign}]: ${err.message}`);
      }

      fs.writeFileSync(META_PATH, JSON.stringify(meta, null, 2) + '\n', 'utf8');
      await new Promise((r) => setTimeout(r, 420));
    }
  }

  if (queue.length > 0) {
    await Promise.all([worker(0), worker(1), worker(2)]);
  }

  fs.writeFileSync(META_PATH, JSON.stringify(meta, null, 2) + '\n', 'utf8');
  console.log(
    `Batch 1 sourcing complete: ${localHits.length} local Hub assets + ${Object.keys(meta.sourced).length} Wikimedia Commons images sourced (${Object.keys(meta.rejected).length} skipped).`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
