#!/usr/bin/env node
/**
 * scripts/deduplicate_visual_story_cards.cjs
 *
 * Backfills unique, commercially cleared, on-disk images onto duplicated
 * `lesson.visual_story_sheet.cards[].img` slots in canonical `data/<unit>.json`
 * and mirrors the updated unit payload to `units/<unit>/data.js`,
 * `public/units/<unit>/data.js`, `public/units/<unit>/data.json`, and
 * `units/<unit>/assets/data.json` (where present).
 *
 * Usage:
 *   node scripts/deduplicate_visual_story_cards.cjs --dry-run
 *   node scripts/deduplicate_visual_story_cards.cjs
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const BACKUP_DIR = path.join(ROOT, 'temp_backups', 'vss_dedup_backup');
const RIGHTS_PATH = path.join(ROOT, 'scripts', 'master_rights_database.json');

function loadRightsMap() {
  const map = new Map();
  if (!fs.existsSync(RIGHTS_PATH)) return map;
  const db = JSON.parse(fs.readFileSync(RIGHTS_PATH, 'utf8'));
  for (const [k, v] of Object.entries(db)) {
    if (k.startsWith('/') && v && typeof v === 'object') map.set(k, v);
  }
  for (const u of Object.values(db.units || {})) {
    for (const s of u.sources || []) {
      const p = s.asset_path || s.image_path;
      if (p) map.set(p, s);
    }
  }
  return map;
}

function findTopLevelObjectBounds(raw) {
  let i = 0;
  const n = raw.length;
  let firstBrace = -1;
  while (i < n) {
    if (raw[i] === '/' && raw[i + 1] === '/') {
      while (i < n && raw[i] !== '\n') i++;
      continue;
    }
    if (raw[i] === '/' && raw[i + 1] === '*') {
      i += 2;
      while (i < n && !(raw[i] === '*' && raw[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    if (raw[i] === '{') {
      firstBrace = i;
      break;
    }
    i++;
  }
  if (firstBrace === -1) throw new Error('Could not find opening { in data.js');
  let depth = 0;
  let inStr = null;
  for (let j = firstBrace; j < n; j++) {
    const ch = raw[j];
    if (inStr) {
      if (ch === '\\') {
        j++;
        continue;
      }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      inStr = ch;
      continue;
    }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return { firstBrace, closeBrace: j };
    }
  }
  throw new Error('Unbalanced braces in data.js');
}

function parseUnitDataJs(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const { firstBrace, closeBrace } = findTopLevelObjectBounds(raw);
  const prefix = raw.slice(0, firstBrace);
  const suffix = raw.slice(closeBrace + 1);
  const objectLiteral = raw.slice(firstBrace, closeBrace + 1);
  const sandbox = { window: {}, globalThis: {} };
  vm.createContext(sandbox);
  const obj = vm.runInContext('(' + objectLiteral + ')', sandbox);
  return { obj, prefix, suffix };
}

function mirrorCanonicalToUnitFiles(unitId, canonicalPayload, dryRun) {
  const jsPath = path.join(ROOT, 'units', unitId, 'data.js');
  const pubJsPath = path.join(ROOT, 'public', 'units', unitId, 'data.js');
  const pubUnitJsonPath = path.join(ROOT, 'public', 'units', unitId, 'data.json');
  const assetsJsonPath = path.join(ROOT, 'units', unitId, 'assets', 'data.json');

  for (const targetJs of [jsPath, pubJsPath]) {
    if (!fs.existsSync(targetJs)) continue;
    const { prefix, suffix } = parseUnitDataJs(targetJs);
    const nextJs = prefix + JSON.stringify(canonicalPayload, null, 2) + suffix;
    if (fs.readFileSync(targetJs, 'utf8') !== nextJs) {
      if (!dryRun) {
        fs.writeFileSync(targetJs, nextJs, 'utf8');
        execFileSync(process.execPath, ['--check', targetJs], { stdio: 'pipe' });
      }
    }
  }

  for (const legacyJson of [pubUnitJsonPath, assetsJsonPath]) {
    if (!fs.existsSync(legacyJson)) continue;
    try {
      const prev = JSON.parse(fs.readFileSync(legacyJson, 'utf8'));
      if (Array.isArray((prev.data || prev).lessons)) {
        const nextLegacy = prev && prev.data && !prev.lessons ? { ...prev, data: canonicalPayload } : canonicalPayload;
        const nextStr = JSON.stringify(nextLegacy, null, 2) + '\n';
        if (fs.readFileSync(legacyJson, 'utf8') !== nextStr && !dryRun) {
          fs.writeFileSync(legacyJson, nextStr, 'utf8');
        }
      }
    } catch (_) {}
  }
}

function main() {
  const dryRun = process.argv.includes('--dry-run');
  const rightsMap = loadRightsMap();

  const isCommercialCleared = (imgPath) => {
    if (!imgPath || typeof imgPath !== 'string' || /\.webp$/i.test(imgPath)) return false;
    const disk = path.join(ROOT, 'public', imgPath.replace(/^\/+/, ''));
    if (!fs.existsSync(disk)) return false;
    const r = rightsMap.get(imgPath);
    if (!r) return false;
    if (r.commercial_use_permitted === false) return false;
    if (/fair dealing|s\.32|non-commercial/i.test(String(r.rights_status || ''))) return false;
    return true;
  };

  const unitFiles = fs
    .readdirSync(DATA_DIR)
    .filter((f) => f.endsWith('.json'))
    .filter((f) => {
      try {
        const d = JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf8'));
        return Array.isArray((d.data || d).lessons);
      } catch {
        return false;
      }
    })
    .sort();

  let unitsUpdated = 0;
  let lessonsFixed = 0;
  let cardsUpdated = 0;

  for (const fileName of unitFiles) {
    const unitId = fileName.replace(/\.json$/, '');
    const unitJsonPath = path.join(DATA_DIR, fileName);
    const rawStr = fs.readFileSync(unitJsonPath, 'utf8');
    const raw = JSON.parse(rawStr);
    const payload = raw.data && !raw.lessons ? raw.data : raw;
    const lessons = payload.lessons || [];

    const hasAnyDup = lessons.some((l) => {
      const cards = l?.visual_story_sheet?.cards;
      if (!Array.isArray(cards) || !cards.length) return false;
      const imgs = cards.map((c) => c?.img || '').filter(Boolean);
      return new Set(imgs).size < cards.length;
    });
    if (!hasAnyDup) continue;

    const pubCinPath = path.join(ROOT, 'public', 'data', 'quick_story_cinema', `${unitId}.json`);
    const srcCinPath = path.join(ROOT, 'data', 'quick_story_cinema', `${unitId}.json`);
    const cinDoc = fs.existsSync(pubCinPath)
      ? JSON.parse(fs.readFileSync(pubCinPath, 'utf8'))
      : fs.existsSync(srcCinPath)
        ? JSON.parse(fs.readFileSync(srcCinPath, 'utf8'))
        : null;
    const cinMap = new Map((cinDoc?.lessons || []).map((cl) => [String(cl.lessonId), cl]));

    let unitLessonsChanged = 0;
    let unitCardsChanged = 0;

    for (const l of lessons) {
      const cards = l?.visual_story_sheet?.cards;
      if (!Array.isArray(cards) || !cards.length) continue;
      const origImgs = cards.map((c) => c?.img || '');
      const hasDup = new Set(origImgs.filter(Boolean)).size < cards.length;
      if (!hasDup) continue;

      const cl = cinMap.get(String(l.id));
      const beats = cl?.beats || [];
      const coverImg = cl?.cover?.image || beats[0]?.image || '';

      const orderedPool = [];
      const pushPool = (p) => {
        if (p && !orderedPool.includes(p) && isCommercialCleared(p)) orderedPool.push(p);
      };
      beats.forEach((b, bi) => { if (bi >= 2 && !b.isPullBack) pushPool(b.image); });
      beats.forEach((b, bi) => { if (bi >= 2 && !b.isPullBack && b.midImage) pushPool(b.midImage); });
      pushPool(coverImg);
      beats.forEach((b) => pushPool(b.image));
      beats.forEach((b) => { if (b.midImage) pushPool(b.midImage); });
      beats.forEach((b) => {
        if (Array.isArray(b.compareImages)) {
          b.compareImages.forEach((ci) => pushPool(ci?.src));
        }
      });
      for (const nb of l.narrative_blocks || []) pushPool(nb?.image);
      for (const sr of l.sources || []) pushPool(sr?.image);
      pushPool(l.banner_image);

      const freq = {};
      origImgs.forEach((im) => {
        if (im) freq[im] = (freq[im] || 0) + 1;
      });

      const matched = cards.map((card, idx) =>
        beats.findIndex((b) =>
          Number.isInteger(b.cardIdx) ? b.cardIdx === idx : Number(b.graphicIdx) === idx + 1,
        ),
      );

      const used = new Set();
      const resolved = new Array(cards.length).fill(null);

      // Pass 1: Keep cards whose img appears only once
      cards.forEach((card, idx) => {
        const im = origImgs[idx];
        if (im && freq[im] === 1 && isCommercialCleared(im) && !used.has(im)) {
          resolved[idx] = im;
          used.add(im);
        }
      });

      // Pass 2: Keep first non-caviglioli_svg occurrence among duplicates
      cards.forEach((card, idx) => {
        if (resolved[idx]) return;
        const im = origImgs[idx];
        if (card.mode !== 'caviglioli_svg' && im && isCommercialCleared(im) && !used.has(im)) {
          resolved[idx] = im;
          used.add(im);
        }
      });

      // Pass 3: Use matched beat image if available & unused
      cards.forEach((card, idx) => {
        if (resolved[idx]) return;
        const mb = matched[idx];
        const beatImg = mb >= 0 ? beats[mb]?.image : null;
        if (beatImg && isCommercialCleared(beatImg) && !used.has(beatImg)) {
          resolved[idx] = beatImg;
          used.add(beatImg);
        }
      });

      // Pass 4: Use matched beat midImage if available & unused
      cards.forEach((card, idx) => {
        if (resolved[idx]) return;
        const mb = matched[idx];
        const midImg = mb >= 0 ? beats[mb]?.midImage : null;
        if (midImg && isCommercialCleared(midImg) && !used.has(midImg)) {
          resolved[idx] = midImg;
          used.add(midImg);
        }
      });

      // Pass 5: Keep original img if still unused
      cards.forEach((card, idx) => {
        if (resolved[idx]) return;
        const im = origImgs[idx];
        if (im && isCommercialCleared(im) && !used.has(im)) {
          resolved[idx] = im;
          used.add(im);
        }
      });

      // Pass 6: Take next unused cleared image from orderedPool
      cards.forEach((card, idx) => {
        if (resolved[idx]) return;
        const next = orderedPool.find((p) => !used.has(p));
        if (!next) {
          throw new Error(`Insufficient cleared unique images for ${unitId}/${l.id} card ${idx + 1}`);
        }
        resolved[idx] = next;
        used.add(next);
      });

      if (new Set(resolved).size !== cards.length) {
        throw new Error(`Post-resolution duplicate detected in ${unitId}/${l.id}`);
      }

      let lessonChanged = false;
      cards.forEach((card, idx) => {
        const oldImg = origImgs[idx];
        const nextImg = resolved[idx];
        if (nextImg && nextImg !== oldImg) {
          card.img = nextImg;
          if (typeof card.image === 'string' && card.image === oldImg) {
            card.image = nextImg;
          }
          lessonChanged = true;
          unitCardsChanged++;
        }
      });
      if (lessonChanged) unitLessonsChanged++;
    }

    if (unitLessonsChanged > 0) {
      if (!dryRun) {
        fs.mkdirSync(BACKUP_DIR, { recursive: true });
        const backupPath = path.join(BACKUP_DIR, fileName);
        if (!fs.existsSync(backupPath)) {
          fs.writeFileSync(backupPath, rawStr, 'utf8');
        }
        fs.writeFileSync(unitJsonPath, JSON.stringify(raw, null, 2) + '\n', 'utf8');
      }
      mirrorCanonicalToUnitFiles(unitId, payload, dryRun);
      unitsUpdated++;
      lessonsFixed += unitLessonsChanged;
      cardsUpdated += unitCardsChanged;
      console.log(`${dryRun ? '[DRY-RUN]' : '✅'} ${unitId}: ${unitLessonsChanged} lesson(s), ${unitCardsChanged} card(s) updated`);
    }
  }

  console.log(
    `\n${dryRun ? '[DRY-RUN] ' : ''}Summary: ${unitsUpdated} unit(s), ${lessonsFixed} lesson(s), ${cardsUpdated} card(s) deduplicated.`
  );
}

main();
