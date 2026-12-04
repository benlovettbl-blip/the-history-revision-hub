#!/usr/bin/env node
/**
 * Phase 2 Callsign Portrait & Artifact Batch 2 Sourcer (`scripts/source_callsign_portraits_batch2.mjs`)
 *
 * 1. Verifies additional commercial-cleared local Hub matches (`LOCAL_HUB_BATCH2`).
 * 2. Sources commercial-cleared Wikimedia Commons images (Public Domain, CC0, CC BY, CC BY-SA, OGL)
 *    for ALL remaining unportraited `kind === 'person'` Callsigns (~140+) plus iconic historical artifacts,
 *    storing metadata in `scripts/.callsign_portraits_batch2_meta.json`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DOSSIERS_PATH = path.join(ROOT, 'public', 'data', 'callsign_dossiers.json');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'callsigns');
const META_PATH = path.join(__dirname, '.callsign_portraits_batch2_meta.json');

const USER_AGENT = 'HistoryRevisionHub/1.0 (https://historyrevisionhub.co.uk; educational portrait curation)';

const LOCAL_HUB_BATCH2 = {
  'Howard Florey': '/images/edexcel_medicine/kt4/med_kt4_4_cameo_howard_florey_1960.jpg',
  'Al-Razi': '/images/aqa_health_people/l02_s1_rhazes_al_razi.jpg',
  'Paul Ehrlich': '/images/edexcel_medicine/kt4/med_kt4_3_b0_ehrlich_hata_salvarsan_wellcome.jpg',
  'Thomas Clarkson': '/images/ks3_fbe/fbe_l2_b4_thomas_clarkson_abolition_breda.jpg',
  'Matthew Boulton': '/images/ks3_ind/ind_l1_cameo_matthew_boulton_beechey.jpg',
  'Alexander Dubcek': '/images/gcse_cold_war/alexander_dubcek_portrait.png',
  'Ivory Bangle Lady': '/images/assembly/ivory_bangle_lady_reconstruction.jpg',
  'The Newgate Reformer': '/images/crime_punishment/kt3_elizabeth_fry_reading_newgate.jpg',
  'The Checkpoint Charlie Scout': '/images/gcse_cold_war/checkpoint_charlie_tanks_1961.jpg',
  'The Marshall Planner': '/images/cold_war/marshall_plan_aid_germany_1948.jpg',
  'The Prague Spring': '/images/gcse_cold_war/kt2/cw_l7_srcd_prague_spring_rip_may_1968.jpg',
  'The Domesday Commissioner': '/images/anglo_saxon_norman/l11_banner_great_domesday_book.jpg',
  'The Bayeux Chronicler': '/images/anglo_saxon_norman/l04_banner_bayeux_scene50_charge.jpg',
  'Paul Stephenson': '/images/post_war_britain/paul_stephenson_obe.jpg',
};

const WIKIPEDIA_TITLE_OVERRIDES = {
  'William Marshal': 'William Marshal, 1st Earl of Pembroke',
  'Queen Nanny': 'Nanny of the Maroons',
  'Henry Johnson': 'Henry Johnson (World War I soldier)',
  'Aethelflaed Lady of Mercia': 'Æthelflæd',
  'King Aethelstan': 'Æthelstan',
  'Alcuin of York': 'Alcuin',
  'Hild of Whitby': 'Hilda of Whitby',
  'Queen Emma of Normandy': 'Emma of Normandy',
  'Edgar the Aetheling': 'Edgar Ætheling',
  'Archbishop Lanfranc': 'Lanfranc',
  'Saint Anselm': 'Anselm of Canterbury',
  'Henry FitzEmpress': 'Henry II of England',
  'Dick Whittington': 'Richard Whittington',
  'Owain Glyndwr': 'Owain Glyndŵr',
  'The Sutton Hoo Master': 'Sutton Hoo helmet',
  'John Fielding': 'John Fielding',
  'Feargus O Connor': "Feargus O'Connor",
  'Constance Lytton': 'Constance Bulwer-Lytton',
  'Sam King': 'Sam Beaver King',
  'B.R. Ambedkar': 'B. R. Ambedkar',
  'Dag Hammarskjold': 'Dag Hammarskjöld',
  'Vaclav Havel': 'Václav Havel',
  'Lech Walesa': 'Lech Wałęsa',
  'Thucydides of Athens': 'Thucydides',
  'Xenophon of Athens': 'Xenophon',
  'Cleisthenes of Athens': 'Cleisthenes',
  'Gorgo of Sparta': 'Gorgo, Queen of Sparta',
  'Eratosthenes of Cyrene': 'Eratosthenes',
  'Hypatia of Alexandria': 'Hypatia',
  'Cornelia Africana': 'Cornelia (mother of the Gracchi)',
  'Cartimandua of the Brigantes': 'Cartimandua',
  'Imhotep of Memphis': 'Imhotep',
  'Fatima al-Fihri': 'Fatima al-Fihri',
  'Al-Jazari': 'Ismail al-Jazari',
  'Sahachiro Hata': 'Sahachiro Hata',
  'Ernst Chain': 'Ernst Chain',
  'The Freedom Rider': 'Freedom Riders',
  'Beachy Head Lady': 'Beachy Head Woman',
};

const COMMONS_QUERY_OVERRIDES = {
  'Hypatia of Alexandria': 'Hypatia portrait painting',
  'Seebohm Rowntree': 'Seebohm Rowntree portrait',
  'Sacagawea': 'Sacagawea bronze statue',
  'The Apollo Flight Director': 'Apollo 11 Mission Control NASA',
  'The Navajo Code Talker': 'Navajo code talkers Bougainville 1943',
  'The Dunkirk Little Ship': 'Dunkirk evacuation ships 1940',
  'The Spitfire Ferry Pilot': 'Air Transport Auxiliary Spitfire',
  'The House of Wisdom': 'Maqamat al-Hariri library Baghdad',
  'The Freedom Rider': 'Freedom Riders bus 1961',
  'Jacques Francis': 'Mary Rose diver Tudor',
  'Diego the Circumnavigator': 'Victoria ship Magellan',
  'Catalina of Motril': 'Alhambra Granada Catherine of Aragon',
  'Manteo of Croatoan': 'John White Roanoke Secoton',
};

const EXTRA_ARTIFACT_TARGETS = [
  'The Freedom Rider',
  'The Apollo Flight Director',
  'The Navajo Code Talker',
  'The Dunkirk Little Ship',
  'The Spitfire Ferry Pilot',
  'The House of Wisdom',
];

const ALLOWED_LICENSE_RE =
  /^(?:Public domain|PD[- ].*|CC0.*|CC[- ]?BY(?:[- ]SA)?\s*(?:1\.0|2\.0|2\.5|3\.0|4\.0).*|Open Government Licen[cs]e.*)$/i;
const DISALLOWED_LICENSE_RE =
  /\b(?:fair use|non-?commercial|nc|nd|no derivatives|copyrighted|all rights reserved|unknown|restricted)\b/i;
const BAD_FILENAME_RE =
  /signature|autograph|grave|tombstone|headstone|plaque|flag_of|coat_of_arms|map_of|seal_of|logo|wordmark|\.svg$|\.pdf$|\.tif+$/i;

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
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    });
    if (res.ok) return res.json();
    if (res.status === 429 && attempt < 4) {
      const retryHdr = Number(res.headers.get('retry-after') || 0);
      const waitMs = Math.max(attempt * 6000, retryHdr * 1000) + 500;
      await new Promise((r) => setTimeout(r, waitMs));
      continue;
    }
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  throw new Error(`HTTP 429 exhausted for ${url}`);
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

async function searchCommonsFileTitle(query, skipTitle = null) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6&srlimit=6&srsearch=${encodeURIComponent(query)}&format=json&origin=*`;
  const data = await fetchJson(api);
  const hits = data?.query?.search || [];
  const candidates = [];
  for (const h of hits) {
    if (h?.title && h.title !== skipTitle && !BAD_FILENAME_RE.test(h.title)) {
      candidates.push(h.title);
    }
  }
  return candidates;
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

  if (!licenseShort || DISALLOWED_LICENSE_RE.test(combinedLicense) || (/True/i.test(copyrightStatus) && !/CC/i.test(licenseShort))) {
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
    descriptionUrl:
      info.descriptionurl ||
      `https://commons.wikimedia.org/wiki/${encodeURIComponent(fileTitle.replace(/ /g, '_'))}`,
    licenseShort,
    artist: stripHtml(ext.Artist?.value || '') || 'Archival / Historical Portrait',
    dateTime: stripHtml(ext.DateTimeOriginal?.value || '') || 'Historical Period',
    objectName:
      stripHtml(ext.ObjectName?.value || ext.ImageDescription?.value || '').slice(0, 180) ||
      page.title?.replace(/^File:/, ''),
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

  // 1. Verify LOCAL_HUB_BATCH2
  const localHits = [];
  const localSet = new Set();
  for (const [cs, rel] of Object.entries(LOCAL_HUB_BATCH2)) {
    const d = dossiers[cs];
    if (!d) continue;
    const full = path.join(ROOT, 'public', rel.replace(/^\/+/, ''));
    if (fs.existsSync(full) && fs.statSync(full).isFile()) {
      localHits.push({ callsign: cs, slug: d.slug, assetPath: rel });
      localSet.add(cs);
    }
  }
  meta.localMatches = localHits;
  console.log(`Batch 2 Local Hub matches verified: ${localHits.length}/${Object.keys(LOCAL_HUB_BATCH2).length}`);

  // 2. Build Wikimedia Batch 2 targets (remaining unportraited people + 6 iconic artifacts)
  const targetNames = [];
  for (const [cs, d] of Object.entries(dossiers)) {
    if (d.portrait || localSet.has(cs)) continue;
    if (d.kind === 'person' || EXTRA_ARTIFACT_TARGETS.includes(cs)) {
      targetNames.push(cs);
    }
  }
  for (const cs of EXTRA_ARTIFACT_TARGETS) {
    if (dossiers[cs] && !dossiers[cs].portrait && !localSet.has(cs) && !targetNames.includes(cs)) {
      targetNames.push(cs);
    }
  }

  const retry429Only = process.argv.includes('--retry-429');
  const queue = targetNames.filter((cs) => {
    const existingMeta = meta.sourced[cs];
    if (existingMeta?.assetPath && fs.existsSync(path.join(ROOT, 'public', existingMeta.assetPath.replace(/^\/+/, '')))) {
      return false;
    }
    if (retry429Only) {
      const rej = String(meta.rejected[cs] || '');
      return !rej || rej.includes('HTTP 429');
    }
    return true;
  });

  console.log(`Wikimedia Batch 2 targets to query: ${queue.length} (total unportraited people+artifacts pool: ${targetNames.length})`);

  let cursor = 0;
  let saveQueue = Promise.resolve();
  const persistMeta = () => {
    saveQueue = saveQueue.then(() => {
      fs.writeFileSync(META_PATH, JSON.stringify(meta, null, 2) + '\n', 'utf8');
    });
    return saveQueue;
  };

  async function worker(wid) {
    if (wid > 0) await new Promise((r) => setTimeout(r, wid * 350));
    while (cursor < queue.length) {
      const idx = cursor++;
      if (idx >= queue.length) break;
      const callsign = queue.at(idx);
      const d = dossiers[callsign];
      const slug = d.slug;

      try {
        const wpTitle = WIKIPEDIA_TITLE_OVERRIDES[callsign] || callsign;
        let fileTitle = null;
        if (!COMMONS_QUERY_OVERRIDES[callsign]) {
          fileTitle = await getWikipediaPageImageTitle(wpTitle);
          if (fileTitle && BAD_FILENAME_RE.test(fileTitle)) fileTitle = null;
        }

        let inspected = fileTitle ? await inspectCommonsFile(fileTitle) : { ok: false, reason: 'No Wikipedia pageimage' };

        if (!inspected.ok) {
          const fallbackQuery = COMMONS_QUERY_OVERRIDES[callsign] || `${wpTitle} portrait`;
          const candTitles = await searchCommonsFileTitle(fallbackQuery, fileTitle);
          for (const cand of candTitles.slice(0, 3)) {
            inspected = await inspectCommonsFile(cand);
            if (inspected.ok) break;
          }
        }

        if (!inspected.ok) {
          meta.rejected[callsign] = inspected.reason;
          console.warn(`   SKIP [${callsign}]: ${inspected.reason}`);
        } else {
          const assetRel = `/images/callsigns/${slug}.jpg`;
          const outPath = path.join(OUT_DIR, `${slug}.jpg`);
          const bytes = await downloadImage(inspected.downloadUrl, outPath);
          meta.sourced[callsign] = {
            callsign,
            slug,
            assetPath: assetRel,
            fileTitle: inspected.fileTitle,
            artifact_title: `${callsign}: ${inspected.objectName}`.slice(0, 220),
            date: inspected.dateTime.slice(0, 80),
            creator: inspected.artist.slice(0, 120),
            repository: inspected.credit.slice(0, 140),
            accession_id: `Commons: ${inspected.fileTitle}`,
            rights_status: inspected.licenseShort,
            commercial_use_permitted: true,
            source_url: inspected.descriptionUrl,
            bytes,
          };
          delete meta.rejected[callsign];
          console.log(`   OK [${callsign}] (${inspected.licenseShort}, ${Math.round(bytes / 1024)} KB)`);
        }
      } catch (err) {
        meta.rejected[callsign] = err.message;
        console.warn(`   ERR [${callsign}]: ${err.message}`);
      }

      await persistMeta();
      await new Promise((r) => setTimeout(r, 900));
    }
  }

  if (queue.length > 0) {
    await worker(0);
  }

  await persistMeta();
  console.log(
    `Batch 2 sourcing complete: ${localHits.length} local Hub assets + ${Object.keys(meta.sourced).length} Wikimedia Commons images sourced (${Object.keys(meta.rejected).length} skipped).`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
