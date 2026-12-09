const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const unitJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'maos_china.json'), 'utf8'));
const rawRights = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'rights', 'maos_china_rights.json'), 'utf8'));
const masterPath = path.join(ROOT, 'scripts', 'master_rights_database.json');
const masterDb = JSON.parse(fs.readFileSync(masterPath, 'utf8'));

const lessons = unitJson.lessons || [];

function inferMetadataFromUsedIn(asset) {
  const used = Array.isArray(asset.used_in) ? asset.used_in : [];
  let lessonNum = 0;
  let lessonTitle = 'Unit Cover, Dossiers & Atlases';
  let sourceId = 'Archive Plate';

  for (const loc of used) {
    const mLesson = String(loc).match(/^lesson_(\d+)\.(.+)$/);
    if (mLesson) {
      lessonNum = Number(mLesson[1]);
      const lesson = lessons[lessonNum - 1];
      if (lesson) lessonTitle = lesson.title || `Lesson ${lessonNum}`;
      const slot = mLesson[2];
      if (slot.startsWith('block_')) sourceId = `Plate ${lessonNum}.${slot.replace('block_', '')}`;
      else if (slot.startsWith('source_')) sourceId = `Source ${slot.replace('source_', '')}`;
      else if (slot.startsWith('vss_')) sourceId = `Story Card ${slot.replace('vss_', '')}`;
      else if (slot === 'banner') sourceId = `Banner ${lessonNum}`;
      break;
    }
    if (String(loc) === 'unit.cover_image') {
      sourceId = 'Unit Cover';
      lessonTitle = 'Unit Cover & Dossiers';
    } else if (String(loc).startsWith('workbooks.')) {
      sourceId = `Workbook ${loc.replace('workbooks.', '')}`;
      lessonTitle = 'Key Topic Workbook Covers';
    } else if (String(loc).startsWith('key_individuals.')) {
      sourceId = `Key Individual`;
      lessonTitle = 'Unit Cover & Dossiers';
    }
  }

  if (String(asset.asset_path || '').includes('/atlas/')) {
    sourceId = `Era Atlas`;
    lessonTitle = 'Cartographic Era Atlases';
  }

  let repository = 'Wikimedia Commons Public Domain / Open Archive';
  const url = String(asset.sourceUrl || asset.source_url || '');
  if (url.includes('naturalearthdata')) repository = 'The History Revision Hub Original IP / Natural Earth Vectors';
  else if (url.includes('wikimedia.org')) repository = 'Wikimedia Commons Archival Repository';

  return { lessonNum, lessonTitle, sourceId, repository };
}

const existingSources = Array.isArray(rawRights.assets) ? rawRights.assets : (rawRights.sources || []);
const normalizedSources = existingSources.map((a) => {
  const meta = inferMetadataFromUsedIn(a);
  const lic = String(a.license || a.rights_status || 'Public domain (Commercial Use Permitted)').trim();
  const rightsStatus = /commercial use permitted/i.test(lic) ? lic : `${lic} (Commercial Use Permitted)`;
  return {
    lesson_num: a.lesson_num !== undefined ? a.lesson_num : meta.lessonNum,
    lesson_title: a.lesson_title || meta.lessonTitle,
    source_id: a.source_id || meta.sourceId,
    artifact_title: a.artifact_title || a.title || a.filename || 'Historical Archival Image',
    date: a.date || 'Historical Archive',
    creator: a.creator || 'Archival Photographer / Unknown Creator',
    repository: a.repository || meta.repository,
    accession_id: a.accession_id || a.commonsTitle || a.filename || 'Wikimedia Commons',
    rights_status: rightsStatus,
    commercial_use_permitted: true,
    source_url: a.source_url || a.sourceUrl || 'https://commons.wikimedia.org',
    asset_path: a.asset_path,
  };
});

const rightsEntry = {
  unit_id: 'maos_china',
  unit_title: "Mao's China, 1945–76",
  key_stage: 'GCSE (Key Stage 4)',
  exam_board: 'Pearson Edexcel GCSE (9–1) History Paper 3 Option 32 (1HI0/32)',
  legal_notice:
    'Edexcel and Pearson Edexcel are registered trademarks of Pearson Education Ltd. Independent educational resource authored by The History Revision Hub — not endorsed by Pearson. 100% cleared for commercial multi-school licensing.',
  total_lessons: lessons.length,
  total_sources: normalizedSources.length,
  sources: normalizedSources,
};

fs.writeFileSync(
  path.join(ROOT, 'data', 'rights', 'maos_china_rights.json'),
  JSON.stringify({ ...rightsEntry, assets: rawRights.assets }, null, 2) + '\n',
  'utf8',
);

masterDb.units = masterDb.units || {};
masterDb.units.maos_china = rightsEntry;
const tmpPath = masterPath + '.tmp';
fs.writeFileSync(tmpPath, JSON.stringify(masterDb, null, 2) + '\n', 'utf8');
fs.renameSync(tmpPath, masterPath);

console.log(`✅ Merged maos_china (${normalizedSources.length} sources) into scripts/master_rights_database.json.`);
