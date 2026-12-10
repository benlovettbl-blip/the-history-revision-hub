#!/usr/bin/env node
/**
 * Enforces `data/videos/approved_channels.json` across all curriculum units,
 * data/*.json, units/<id>/data.js, public/units/<id>/data.js, and data/videos/*.json:
 *  - Purges any YouTube video from a blocked or non-allowlisted channel
 *  - Backfills verified trimmed `channel` metadata on every kept YouTube & ERA video
 *  - Preserves scheduled future Hub originals (`src/data/scheduled_youtube_videos.json`)
 *  - Backs up every modified file to `temp_backups/video_allowlist_sweep/`
 *
 * Usage:
 *   node scripts/enforce_video_allowlist.cjs
 *   node scripts/enforce_video_allowlist.cjs --dry-run
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const DRY_RUN = process.argv.includes('--dry-run');
const ALLOWLIST_PATH = path.join(ROOT, 'data', 'videos', 'approved_channels.json');
const SCHEDULED_PATH = path.join(ROOT, 'src', 'data', 'scheduled_youtube_videos.json');
const BACKUP_DIR = path.join(ROOT, 'temp_backups', 'video_allowlist_sweep');

const allowlist = JSON.parse(fs.readFileSync(ALLOWLIST_PATH, 'utf8'));
const scheduledYT = fs.existsSync(SCHEDULED_PATH)
  ? JSON.parse(fs.readFileSync(SCHEDULED_PATH, 'utf8'))
  : {};

const approvedSet = new Set(
  [
    ...(allowlist.tier1_institutions_and_broadcasters || []),
    ...(allowlist.tier2_original_history_creators || []),
  ].map((s) => String(s).trim().toLowerCase()),
);

const blockedMap = new Map(
  Object.entries(allowlist.blocked_channels || {}).map(([k, v]) => [
    String(k).trim().toLowerCase(),
    v,
  ]),
);

function extractYouTubeId(url) {
  if (!url || typeof url !== 'string') return null;
  const m = url.match(
    /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/i,
  );
  return m ? m[1] : null;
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
  return { obj, prefix, suffix, raw };
}

async function runPool(items, conc, fn) {
  const out = new Array(items.length);
  let idx = 0;
  await Promise.all(
    Array.from({ length: Math.min(conc, items.length) }, async () => {
      while (idx < items.length) {
        const cur = idx++;
        out[cur] = await fn(items[cur]);
      }
    }),
  );
  return out;
}

function backupFile(absPath) {
  if (DRY_RUN) return;
  const rel = path.relative(ROOT, absPath);
  const dest = path.join(BACKUP_DIR, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(absPath, dest);
}

function collectYouTubeIdsFromPayload(payload, set) {
  if (!payload) return;
  const add = (v) => {
    if (!v || typeof v !== 'object') return;
    const ytId = extractYouTubeId(v.url);
    if (ytId) set.add(ytId);
  };
  (payload.unit_videos || []).forEach(add);
  (payload.lessons || []).forEach((l) => {
    if (l.video) (Array.isArray(l.video) ? l.video : [l.video]).forEach(add);
    (l.extra_videos || []).forEach(add);
    (l.video_append || []).forEach(add);
  });
}

async function main() {
  const unitIds = new Set();
  const dataDir = path.join(ROOT, 'data');
  for (const f of fs.readdirSync(dataDir)) {
    if (!f.endsWith('.json') || f.includes('manifest')) continue;
    try {
      const d = JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8'));
      if (d && (Array.isArray(d.lessons) || (d.data && Array.isArray(d.data.lessons)))) {
        unitIds.add(f.replace(/\.json$/, ''));
      }
    } catch (_) {}
  }
  const unitsDir = path.join(ROOT, 'units');
  for (const dir of fs.readdirSync(unitsDir, { withFileTypes: true })) {
    if (dir.isDirectory() && dir.name !== 'trip_ypres') {
      if (fs.existsSync(path.join(unitsDir, dir.name, 'data.js'))) {
        unitIds.add(dir.name);
      }
    }
  }
  const sidecarDir = path.join(dataDir, 'videos');
  for (const f of fs.readdirSync(sidecarDir)) {
    if (f.endsWith('.json') && f !== 'approved_channels.json') {
      unitIds.add(f.replace(/\.json$/, ''));
    }
  }

  // 1. Collect all unique YouTube IDs
  const allYtIds = new Set();
  for (const unitId of unitIds) {
    const jsonPath = path.join(dataDir, `${unitId}.json`);
    if (fs.existsSync(jsonPath)) {
      const raw = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      collectYouTubeIdsFromPayload(raw.data || raw, allYtIds);
    }
    const jsPath = path.join(unitsDir, unitId, 'data.js');
    if (fs.existsSync(jsPath)) {
      try {
        const { obj } = parseUnitDataJs(jsPath);
        collectYouTubeIdsFromPayload(obj, allYtIds);
      } catch (e) {
        console.error(`❌ Parse error in units/${unitId}/data.js: ${e.message}`);
        process.exit(1);
      }
    }
    const scPath = path.join(sidecarDir, `${unitId}.json`);
    if (fs.existsSync(scPath)) {
      const sc = JSON.parse(fs.readFileSync(scPath, 'utf8'));
      (sc.unit_videos || []).forEach((v) => {
        const yt = extractYouTubeId(v && v.url);
        if (yt) allYtIds.add(yt);
      });
      Object.values(sc.lesson_videos || {}).forEach((arr) => {
        (arr || []).forEach((v) => {
          const yt = extractYouTubeId(v && v.url);
          if (yt) allYtIds.add(yt);
        });
      });
    }
  }

  // 2. Fetch live oEmbed author_name for all non-scheduled YouTube IDs
  const nowMs = Date.now();
  const ytLookup = new Map();
  const toFetch = [];
  for (const ytId of allYtIds) {
    const sched = scheduledYT[ytId];
    const schedMs = sched ? Date.parse(sched) : NaN;
    if (!Number.isNaN(schedMs) && nowMs < schedMs) {
      ytLookup.set(ytId, { ok: true, scheduled: true, author: 'The History Revision Hub' });
    } else {
      toFetch.push(ytId);
    }
  }

  console.log(`🌐 Fetching YouTube oEmbed metadata for ${toFetch.length} live video ID(s) (+ ${ytLookup.size} scheduled Hub originals)...`);
  const fetched = await runPool(toFetch, 15, async (ytId) => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const r = await fetch(
        `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${ytId}&format=json`,
        { signal: ctrl.signal },
      );
      clearTimeout(timer);
      if (r.ok) {
        const j = await r.json();
        return { ytId, ok: true, author: String(j.author_name || '').trim(), title: j.title || '' };
      }
      return { ytId, ok: false, status: r.status };
    } catch (e) {
      clearTimeout(timer);
      return { ytId, ok: false, status: 0, error: e.message };
    }
  });

  for (const res of fetched) {
    ytLookup.set(res.ytId, res);
  }

  const unexpectedRejects = new Map();
  const purgedLog = [];
  let totalKept = 0;
  let totalBackfilled = 0;
  let filesModified = 0;

  function processVideoList(list, unitId, loc, recordStats = true) {
    if (!Array.isArray(list)) return { changed: false, next: list };
    let changed = false;
    const next = [];
    for (const v of list) {
      if (!v || typeof v !== 'object') {
        changed = true;
        continue;
      }
      const url = String(v.url || '').trim();
      const isEra = v.type === 'era' || url.includes('era.org.uk');
      if (isEra) {
        const clone = { ...v };
        if (!clone.channel || !String(clone.channel).trim()) {
          clone.channel = /\bBBC\b/i.test(String(clone.title || '')) ? 'BBC / ERA' : 'ERA';
          changed = true;
          if (recordStats) totalBackfilled++;
        } else if (clone.channel !== String(clone.channel).trim()) {
          clone.channel = String(clone.channel).trim();
          changed = true;
        }
        if (recordStats) totalKept++;
        next.push(clone);
        continue;
      }

      const ytId = extractYouTubeId(url);
      if (!ytId) {
        if (recordStats) {
          purgedLog.push({ unitId, loc, channel: v.channel || '(non-YT/non-ERA)', title: v.title, url, reason: 'Unrecognized non-ERA/non-YT URL' });
        }
        changed = true;
        continue;
      }

      const schedIso = v.publish_at || scheduledYT[ytId];
      const schedMs = schedIso ? Date.parse(schedIso) : NaN;
      const isScheduledHub = v.hub_original === true || (!Number.isNaN(schedMs) && nowMs < schedMs);

      if (isScheduledHub) {
        const clone = { ...v };
        if (clone.channel !== 'The History Revision Hub') {
          clone.channel = 'The History Revision Hub';
          changed = true;
          if (recordStats) totalBackfilled++;
        }
        if (recordStats) totalKept++;
        next.push(clone);
        continue;
      }

      const info = ytLookup.get(ytId);
      if (!info || !info.ok) {
        if (recordStats) {
          purgedLog.push({
            unitId,
            loc,
            channel: v.channel || '(oEmbed failed)',
            title: v.title,
            url,
            reason: `oEmbed status ${info ? info.status : 'missing'}`,
          });
        }
        changed = true;
        continue;
      }

      const author = String(info.author || '').trim();
      const authorLower = author.toLowerCase();
      if (blockedMap.has(authorLower) || !approvedSet.has(authorLower)) {
        const reason = blockedMap.get(authorLower) || 'Not in approved_channels.json';
        if (!blockedMap.has(authorLower)) {
          unexpectedRejects.set(author, (unexpectedRejects.get(author) || 0) + 1);
        }
        if (recordStats) {
          purgedLog.push({ unitId, loc, channel: author, title: v.title, url, reason });
        }
        changed = true;
        continue;
      }

      const clone = { ...v };
      if (clone.channel !== author) {
        if (!clone.channel && recordStats) totalBackfilled++;
        clone.channel = author;
        changed = true;
      }
      if (recordStats) totalKept++;
      next.push(clone);
    }
    return { changed, next };
  }

  function processPayload(payload, unitId, recordStats = true) {
    let anyChanged = false;
    if (Array.isArray(payload.unit_videos)) {
      const r = processVideoList(payload.unit_videos, unitId, 'unit_videos', recordStats);
      if (r.changed) {
        payload.unit_videos = r.next;
        anyChanged = true;
      }
    }
    if (Array.isArray(payload.lessons)) {
      for (const l of payload.lessons) {
        const loc = l.id || l.title || 'lesson';
        if (l.video) {
          const wasArray = Array.isArray(l.video);
          const arr = wasArray ? l.video : [l.video];
          const r = processVideoList(arr, unitId, loc, recordStats);
          if (r.changed) {
            l.video = r.next;
            anyChanged = true;
          }
        }
        if (Array.isArray(l.extra_videos)) {
          const r = processVideoList(l.extra_videos, unitId, loc, recordStats);
          if (r.changed) {
            l.extra_videos = r.next;
            anyChanged = true;
          }
        }
        if (Array.isArray(l.video_append)) {
          const r = processVideoList(l.video_append, unitId, loc, recordStats);
          if (r.changed) {
            l.video_append = r.next;
            anyChanged = true;
          }
        }
      }
    }
    return anyChanged;
  }

  // 3. Apply across all unit files
  for (const unitId of [...unitIds].sort()) {
    let statsRecordedForUnit = false;

    const jsonPath = path.join(dataDir, `${unitId}.json`);
    if (fs.existsSync(jsonPath)) {
      const raw = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      const payload = raw.data && !raw.lessons ? raw.data : raw;
      const changed = processPayload(payload, unitId, true);
      statsRecordedForUnit = true;
      if (changed && !DRY_RUN) {
        backupFile(jsonPath);
        const outObj = raw.data && !raw.lessons ? { ...raw, data: payload } : payload;
        fs.writeFileSync(jsonPath, JSON.stringify(outObj, null, 2) + '\n', 'utf8');
        filesModified++;
      }
    }

    for (const jsTarget of [
      path.join(unitsDir, unitId, 'data.js'),
      path.join(ROOT, 'public', 'units', unitId, 'data.js'),
    ]) {
      if (!fs.existsSync(jsTarget)) continue;
      const { obj, prefix, suffix } = parseUnitDataJs(jsTarget);
      const changed = processPayload(obj, unitId, !statsRecordedForUnit);
      statsRecordedForUnit = true;
      if (changed && !DRY_RUN) {
        backupFile(jsTarget);
        fs.writeFileSync(jsTarget, prefix + JSON.stringify(obj, null, 2) + suffix, 'utf8');
        filesModified++;
      }
    }

    for (const legJson of [
      path.join(ROOT, 'public', 'units', unitId, 'data.json'),
      path.join(unitsDir, unitId, 'assets', 'data.json'),
    ]) {
      if (!fs.existsSync(legJson)) continue;
      try {
        const prev = JSON.parse(fs.readFileSync(legJson, 'utf8'));
        const payload = prev.data && !prev.lessons ? prev.data : prev;
        if (!Array.isArray(payload.lessons)) continue;
        const changed = processPayload(payload, unitId, false);
        if (changed && !DRY_RUN) {
          backupFile(legJson);
          const outObj = prev.data && !prev.lessons ? { ...prev, data: payload } : payload;
          fs.writeFileSync(legJson, JSON.stringify(outObj, null, 2) + '\n', 'utf8');
          filesModified++;
        }
      } catch (_) {}
    }

    const scPath = path.join(sidecarDir, `${unitId}.json`);
    if (fs.existsSync(scPath)) {
      const sc = JSON.parse(fs.readFileSync(scPath, 'utf8'));
      let scChanged = false;
      if (Array.isArray(sc.unit_videos)) {
        const r = processVideoList(sc.unit_videos, unitId, 'sidecar.unit_videos', true);
        if (r.changed) {
          sc.unit_videos = r.next;
          scChanged = true;
        }
      }
      if (sc.lesson_videos && typeof sc.lesson_videos === 'object') {
        for (const [lid, arr] of Object.entries(sc.lesson_videos)) {
          const r = processVideoList(arr, unitId, `sidecar.${lid}`, true);
          if (r.changed) {
            sc.lesson_videos[lid] = r.next;
            scChanged = true;
          }
        }
      }
      if (scChanged && !DRY_RUN) {
        backupFile(scPath);
        fs.writeFileSync(scPath, JSON.stringify(sc, null, 2) + '\n', 'utf8');
        filesModified++;
      }
    }
  }

  console.log('\n=== ALLOWLIST ENFORCEMENT SUMMARY ===');
  console.log(JSON.stringify({
    dryRun: DRY_RUN,
    unitsProcessed: unitIds.size,
    videosKept: totalKept,
    videosPurged: purgedLog.length,
    channelsBackfilled: totalBackfilled,
    filesModified,
    unexpectedChannelsRejected: Object.fromEntries(unexpectedRejects),
  }, null, 2));

  console.log('\n=== PURGED VIDEOS LOG ===');
  for (const p of purgedLog) {
    console.log(`  ❌ [${p.unitId}/${p.loc}] (${p.channel}) ${p.title} -> ${p.reason}`);
  }
}

main().catch((err) => {
  console.error('❌ Fatal error:', err);
  process.exit(1);
});
