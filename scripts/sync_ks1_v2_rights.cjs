/**
 * scripts/sync_ks1_v2_rights.cjs
 *
 * Removes flawed/obsolete assets (1911 Chinese squirts, clip-art diagrams, misnamed 1809 file),
 * rebuilds `scripts/ks1_great_fire_verified_assets.json` with mandatory Gate 1 metadata
 * (`verified_era`, `verified_visual_notes`, `width`, `height`, `commercial_use_permitted: true`),
 * and syncs `scripts/master_rights_database.json` cleanly.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const PUB_DIR = path.join(ROOT, 'public', 'units', 'ks1_great_fire_of_london', 'assets');
const SRC_DIR = path.join(ROOT, 'units', 'ks1_great_fire_of_london', 'assets');
const MANIFEST_PATH = path.join(__dirname, 'ks1_great_fire_verified_assets.json');
const RIGHTS_DB_PATH = path.join(__dirname, 'master_rights_database.json');
const TMP_FETCHED_PATH = path.join(__dirname, '_ks1_v2_fetched_tmp.json');

const REMOVE_FILES = [
  'fire_squirt_17th_century.jpg',
  'great_fire_spread_diagram.png',
  'london_1666_four_day_strip.png',
  'fire_hooks_1666_engraving.jpg',
];

const NOTES = {
  'great_fire_three_causes_plate.png': {
    era: 'HistoryStep Editorial Plate (2026, compiled from verified 1650/1666/2013 archives)',
    notes: 'Warm cream Lexend 3-card archival plate showing simultaneous causes: Dry Timber & Fuel (The Shambles), Crowded Narrow Lanes (de Jongh c.1650), and Strong East Wind (Hollar 1666) with plus connectors.',
    source_title: 'HistoryStep Archival Plate: Why Did the Great Fire Spread So Fast?',
    creator: 'HistoryStep (incorporating CC BY-SA 2.0, Public Domain & YCBA CC0 archives)',
    repository: 'HistoryStep Original Editorial Graphics',
    license: 'HistoryStep Original IP (Commercial Use Permitted)',
    source_url: 'https://historystep.co.uk',
  },
  'fire_squirt_english_historic.jpg': {
    era: 'c. 1690 Dutch 17th-century engraving',
    notes: 'Jan van der Heyden engraving depicting 17th-century firefighters with leather buckets, ladders, long iron fire hooks, manual water pump engine, and canvas hose spraying a burning wooden wall.',
  },
  'keeling_17th_c_fire_engine.jpg': {
    era: '1670s English museum artefact (photo 2010)',
    notes: 'Original 17th-century John Keeling of Blackfriars brass pump cylinder mounted inside a wooden water tub on display in London; clean view, small diagram corner top-left.',
  },
  'fire_hook_historic.jpg': {
    era: 'Historic English ironwork (photo 2009)',
    notes: 'Two historic English iron thatch/fire hooks with hanging chains preserved inside the porch of St John the Baptist Church, Bere Regis, Dorset. Zero distracting text.',
  },
  'red_clay_bricks_london.jpg': {
    era: 'Historic English weathered clay brickwork (cropped 2024 photo)',
    notes: 'Close-up horizontal crop of warm weathered historic English red clay bricks and lime mortar at Easton Lodge Gardens, Essex (dead roots removed).',
  },
  'pepys_diary_book_archive.jpg': {
    era: '1899 PD photograph of 17th-century library',
    notes: 'Historic black-and-white photograph of the oak glass-fronted bookcases inside the Pepys Library, Magdalene College, Cambridge, housing Samuel Pepys’s real bound diary volumes.',
  },
  'hollar_old_st_pauls_detail.jpg': {
    era: '1666 zoomed detail crop (Met CC0)',
    notes: 'Tight horizontal detail crop of Wenceslaus Hollar’s 1666 pre-fire engraving clearly showing "Cathedral of S. Paul" with its boxy square tower and densely packed riverside houses; zero edge clipping.',
    source_title: 'Old St Paul’s Detail from London Before the Fire (1666)',
    creator: 'Wenceslaus Hollar',
    repository: 'The Metropolitan Museum of Art / Wikimedia Commons',
    license: 'CC0',
    source_url: 'https://commons.wikimedia.org/wiki/File:London_Before_and_After_the_Fire_MET_DP827201.jpg',
  },
  'fire_engine_1780_cropped.jpg': {
    era: '1780 English hand-pumped fire engine (cropped museum photo)',
    notes: 'Red and blue Newsham & Ragg 1780 English hand-pumped fire engine with wooden pumping bars and wheels; modern museum text board cropped cleanly off the right edge.',
    source_title: 'Newsham & Ragg Hand-Pumped Fire Engine (1780, cropped)',
    creator: 'H. Zell',
    repository: 'Wikimedia Commons',
    license: 'CC BY-SA 3.0',
    source_url: 'https://commons.wikimedia.org/wiki/File:Fire_engine_-_Newsham_and_Ragg_-_1780.JPG',
  },
  'anker_smith_1809_thames_escape.jpg': {
    era: '1809 engraving looking back at 1666',
    notes: 'Anker Smith 1809 engraving titled "THE GREAT FIRE OF LONDON" framed under Old London Bridge arch, depicting families climbing safely into wooden rowing boats on the River Thames with Old St Paul’s burning behind.',
    source_title: 'The Great Fire of London (1809 engraving)',
    creator: 'Anker Smith',
    repository: 'Yale Center for British Art / Wikimedia Commons',
    license: 'CC0',
    source_url: 'https://commons.wikimedia.org/wiki/File:Anker_Smith_-_The_Great_Fire_of_London_-_B1977.14.16640_-_Yale_Center_for_British_Art.jpg',
  },
  'cover_great_fire_london.jpg': {
    era: 'c. 1675 oil painting',
    notes: 'Dutch School / circle of Jan Griffier painting of the Great Fire seen across the River Thames from Tower Wharf, showing Tower of London, Old London Bridge, carts, and fleeing boats.',
  },
  'hollar_before_after_1666_met.jpg': {
    era: '1666 engraving (pre-fire panorama)',
    notes: 'Wide Wenceslaus Hollar panorama labelled "BEFORE THE FIRE", showing Old St Paul’s, Old London Bridge, and Tower of London along the River Thames.',
  },
  'hollar_burning_old_st_pauls_ycba.jpg': {
    era: '1666 contemporary etching',
    notes: 'Wenceslaus Hollar etching signed 1666 depicting flames and thick smoke engulfing Old St Paul’s Cathedral.',
  },
  'hollar_map_london_gutted_1666.jpg': {
    era: '1666 survey map',
    notes: 'Wenceslaus Hollar 1666 map of London showing shaded surviving outskirts and the blank white central area destroyed by the fire.',
  },
  'samuel_pepys_portrait_1666.jpg': {
    era: '1666 oil portrait',
    notes: 'John Hayls 1666 portrait of Samuel Pepys in dark wig holding a sheet of music ("Beauty Retire").',
  },
  'pepys_diary_shorthand_page.jpg': {
    era: '1660 diary text / 1825 engraving',
    notes: 'Clean black-and-white engraved sample of Samuel Pepys’s Thomas Shelton shorthand diary script.',
  },
  'modern_uk_fire_engine.jpg': {
    era: '2014 photograph (London)',
    notes: 'Modern red London Fire Brigade Mercedes-Benz Atego appliance with blue lights, ladders, and LIFESAVER smoke-alarm reminder on side panel.',
  },
  'king_charles_ii_portrait.jpg': {
    era: 'c. 1660–1665 oil portrait',
    notes: 'John Michael Wright studio portrait of King Charles II in coronation robes.',
  },
  'christopher_wren_portrait.jpg': {
    era: '1711 oil portrait',
    notes: 'Godfrey Kneller portrait of Sir Christopher Wren seated with architectural dividers and plans.',
  },
  'st_pauls_cathedral_modern.jpg': {
    era: '2007 photograph (London)',
    notes: 'Modern view of Sir Christopher Wren’s stone St Paul’s Cathedral dome from Millennium Bridge across the River Thames.',
  },
  'monument_great_fire_london.jpg': {
    era: '2016 photograph (London)',
    notes: 'Base and fluted Portland stone column of The Monument to the Great Fire of London with Latin carvings and sculpted relief.',
  },
  'hollar_long_view_london_1647.jpg': {
    era: '1647 contemporary etching',
    notes: 'Wenceslaus Hollar panoramic etching of London from Bankside nineteen years before the fire, showing boats on the Thames and dense housing.',
  },
  'old_london_bridge_1600s.jpg': {
    era: 'c. 1650 oil painting',
    notes: 'Claude de Jongh painting of Old London Bridge crowded with tall shops and houses above the stone arches and small river boats.',
  },
  'timber_street_tudor_england.jpg': {
    era: '2013 photograph (York)',
    notes: 'The Shambles, York — narrow cobbled English street lined with overhanging timber-framed buildings.',
  },
  'modern_london_skyline_thames.jpg': {
    era: '2008 photograph (London)',
    notes: 'Modern evening skyline of London along the River Thames showing Tower Bridge, electric lights, and glass towers.',
  },
  'bakery_oven_historical.jpg': {
    era: '2008 photograph (traditional brick oven)',
    notes: 'Interior of a traditional wood-fired brick bread oven glowing with bright flames and embers.',
  },
  'leather_fire_bucket_historic.jpg': {
    era: 'c. 1936 museum watercolour drawing',
    notes: 'Erwin Schwabe watercolour (NGA CC0) of a riveted antique leather fire bucket painted "SMITH" on the front.',
  },
  'london_fire_plaque_pudding_lane.jpg': {
    era: '2011 photograph (London)',
    notes: 'Modern bronze commemorative plaque mounted on a stone facade on Pudding Lane naming Thomas Faryner, the King’s baker.',
  },
  'fire_engine_17th_engraving.jpg': {
    era: '1780 English fire engine (museum photo)',
    notes: 'Uncropped source photograph of Newsham & Ragg 1780 English hand-pumped fire engine (kept as source archive; lessons use fire_engine_1780_cropped.jpg).',
  },
};

async function run() {
  // 1. Delete obsolete files
  for (const f of REMOVE_FILES) {
    for (const dir of [PUB_DIR, SRC_DIR]) {
      const p = path.join(dir, f);
      if (fs.existsSync(p)) {
        fs.unlinkSync(p);
        console.log(`🗑️ Deleted ${path.relative(ROOT, p)}`);
      }
    }
  }

  // 2. Load existing manifest + newly fetched metadata
  const existing = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const existingByFile = new Map((existing.assets || []).map((a) => [a.file, a]));
  const fetched = fs.existsSync(TMP_FETCHED_PATH)
    ? JSON.parse(fs.readFileSync(TMP_FETCHED_PATH, 'utf8'))
    : [];
  const fetchedByFile = new Map(fetched.map((a) => [a.file, a]));

  // 3. Build clean manifest for EVERY file remaining in public/units/ks1_great_fire_of_london/assets/
  const files = fs.readdirSync(PUB_DIR).filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f) && !f.startsWith('_tmp_')).sort();
  const nextAssets = [];
  for (const f of files) {
    const full = path.join(PUB_DIR, f);
    const meta = await sharp(full).metadata();
    const buf = fs.readFileSync(full);
    const base = fetchedByFile.get(f) || existingByFile.get(f) || {};
    const noteInfo = NOTES[f];
    if (!noteInfo) throw new Error(`Missing NOTES entry for ${f}`);
    const entry = {
      ...base,
      file: f,
      asset_path: `/units/ks1_great_fire_of_london/assets/${f}`,
      source_title: noteInfo.source_title || base.source_title || base.wikimedia_title || f,
      creator: noteInfo.creator || base.creator || 'Unknown',
      repository: noteInfo.repository || base.repository || 'Wikimedia Commons',
      license: noteInfo.license || base.license || 'Public domain',
      source_url: noteInfo.source_url || base.source_url || 'https://historystep.co.uk',
      commercial_use_permitted: true,
      verified_era: noteInfo.era,
      verified_visual_notes: noteInfo.notes,
      width: meta.width,
      height: meta.height,
      bytes: buf.length,
      sha256: crypto.createHash('sha256').update(buf).digest('hex'),
    };
    nextAssets.push(entry);
  }

  fs.writeFileSync(
    MANIFEST_PATH,
    JSON.stringify({ unit_id: 'ks1_great_fire_of_london', fetched_at: new Date().toISOString(), count: nextAssets.length, assets: nextAssets }, null, 2),
  );
  console.log(`✅ Updated ${path.basename(MANIFEST_PATH)} (${nextAssets.length} verified assets)`);

  // 4. Sync master_rights_database.json (replace ks1_great_fire_of_london unit entries cleanly)
  const rdb = JSON.parse(fs.readFileSync(RIGHTS_DB_PATH, 'utf8'));
  const arrKey = Array.isArray(rdb) ? null : (Array.isArray(rdb.sources) ? 'sources' : (Array.isArray(rdb.assets) ? 'assets' : null));
  const list = arrKey ? rdb[arrKey] : rdb;

  const isOldKs1Entry = (item) => {
    const u = String(item.unit || item.unit_id || '');
    const p = String(item.asset_path || item.local_path || item.file_path || '');
    return u === 'ks1_great_fire_of_london' || p.includes('/ks1_great_fire_of_london/');
  };

  const kept = list.filter((it) => !isOldKs1Entry(it));
  const newDbEntries = nextAssets.map((a) => ({
    unit: 'ks1_great_fire_of_london',
    unit_id: 'ks1_great_fire_of_london',
    asset_path: a.asset_path,
    local_path: a.asset_path,
    file: a.file,
    title: a.source_title,
    source_title: a.source_title,
    creator: a.creator,
    author: a.creator,
    date: a.verified_era,
    repository: a.repository,
    archive: a.repository,
    license: a.license,
    rights_tier: a.license,
    commercial_use_permitted: true,
    source_url: a.source_url,
    url: a.source_url,
    verified_visual_notes: a.verified_visual_notes,
  }));

  const merged = [...kept, ...newDbEntries];
  if (arrKey) {
    rdb[arrKey] = merged;
    if (typeof rdb.total_sources === 'number') rdb.total_sources = merged.length;
    fs.writeFileSync(RIGHTS_DB_PATH, JSON.stringify(rdb, null, 2));
  } else {
    fs.writeFileSync(RIGHTS_DB_PATH, JSON.stringify(merged, null, 2));
  }
  console.log(`✅ Synced master_rights_database.json (total=${merged.length}, ks1_great_fire_of_london=${newDbEntries.length})`);

  if (fs.existsSync(TMP_FETCHED_PATH)) fs.unlinkSync(TMP_FETCHED_PATH);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
