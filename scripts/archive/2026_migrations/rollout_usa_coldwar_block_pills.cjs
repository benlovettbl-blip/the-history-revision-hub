#!/usr/bin/env node
/**
 * Rolls out verified inline narrative block video pills (`block_index` + `moment`)
 * across 100% of lessons in `usa` (16/16) and `gcse_cold_war` (12/12),
 * moves Emmett Till clip `SYiI7j6GW68` to `usa/lesson_1_4` Block 2,
 * fixes `5gMuLGUU1Eg` to Block 4 on `usa/lesson_2_3`,
 * and backfills `4Y_5xQc18tM` duration on `gcse_cold_war/lesson_9`.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const BACKUP_DIR = path.join(ROOT, 'temp_backups', 'block_pills_usa_coldwar');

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

function backupFile(absPath) {
  if (!fs.existsSync(absPath)) return;
  const rel = path.relative(ROOT, absPath);
  const dest = path.join(BACKUP_DIR, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(absPath, dest);
}

const USA_RULES = {
  lesson_1_1: [{ match: 'rYynBR7heVQ', block_index: 2, moment: 'After Block 2' }],
  lesson_1_2: [
    { match: 'jRYK4RWyUAo', block_index: 1, moment: 'After Block 1' },
    { match: 'auATIIhUXVU', block_index: 3, moment: 'After Block 3' },
  ],
  lesson_1_3: [{ match: '_omQ841ZAWg', block_index: 2, moment: 'After Block 2' }],
  lesson_1_4: [{ match: 'SYiI7j6GW68', block_index: 2, moment: 'After Block 2' }],
  lesson_2_1: [
    { match: 'dJqA6PQRh3U', block_index: 3, moment: 'After Block 3' },
    { match: '1zBY6gkpbTg', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_2_2: [
    { match: 'TLberHUJgHY', block_index: 1, moment: 'After Block 1' },
    { match: '6x0l_vkjozc', block_index: 3, moment: 'After Block 3' },
    { match: 'Vd6D64Ai49I', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_2_3: [
    { match: '6UBOl5Yq-ms', block_index: 3, moment: 'After Block 3' },
    { match: '5gMuLGUU1Eg', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_2_4: [
    { match: '6dlmBco7zsc', block_index: 1, moment: 'After Block 1' },
    { match: 'OX33xb8kbpA', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_3_1: [
    { match: '4a_bR9UDj6c', block_index: 1, moment: 'After Block 1' },
    { match: '44cnzhzcYjs', block_index: 2, moment: 'After Block 2' },
    { match: '028fwjzsAOc', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_3_2: [
    { match: 'crALHjTiXbk', block_index: 2, moment: 'After Block 2' },
    { match: 'gMhx8R7IL8M', block_index: 3, moment: 'After Block 3' },
  ],
  lesson_3_3: [
    { match: 'huRWshoW7T8', block_index: 1, moment: 'After Block 1' },
    { match: 'XsLE6EtrvhM', block_index: 2, moment: 'After Block 2' },
  ],
  lesson_3_4: [
    { match: 'BPgWqgpgVRc', block_index: 2, moment: 'After Block 2' },
    { match: 'JUzTdiaiHhQ', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_4_1: [
    { match: 'ydo1TLuOHiY', block_index: 3, moment: 'After Block 3' },
    { match: '9Pwro3vCUdU', block_index: 4, moment: 'After Block 4' },
    { match: 'E_-efpukppE', block_index: 5, moment: 'After Block 5' },
  ],
  lesson_4_2: [
    { match: 'Hqz0i83Jqxg', block_index: 2, moment: 'After Block 2' },
    { match: 'CYjxP7un91U', block_index: 3, moment: 'After Block 3' },
  ],
  lesson_4_3: [
    { match: 'mfBTw2UejO0', block_index: 3, moment: 'After Block 3' },
    { match: 'k3SfcSageUk', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_4_4: [{ match: 'zAq6MrYgLr0', block_index: 4, moment: 'After Block 4' }],
};

const COLD_WAR_RULES = {
  lesson_1: [{ match: 'GipaXw-QIa4', block_index: 3, moment: 'After Block 3' }],
  lesson_2: [
    { match: 'Jb8aW46T3bg', block_index: 3, moment: 'After Block 3' },
    { match: 'tMXjsVLOznc', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_3: [
    { match: 'H2AcipKm3cY', block_index: 2, moment: 'After Block 2' },
    { match: 'AiGNkwOXz-4', block_index: 5, moment: 'After Block 5' },
  ],
  lesson_4: [{ match: 'IPXi4DDLqLo', block_index: 3, moment: 'After Block 3' }],
  lesson_5: [
    { match: 'A9fQPzZ1-hg', block_index: 4, moment: 'After Block 4' },
    { match: '9aMkHC1Pbc4', block_index: 5, moment: 'After Block 5' },
  ],
  lesson_6: [
    { match: 'XbKCyQn5oTc', block_index: 3, moment: 'After Block 3' },
    { match: 'bwWW3sbk4EU', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_7: [{ match: 'D3l5kT9y1E4', block_index: 2, moment: 'After Block 2' }],
  lesson_8: [
    { match: '-XgxLgnpRYw', block_index: 2, moment: 'After Block 2' },
    { match: 'quFOtUHYlCE', block_index: 3, moment: 'After Block 3' },
  ],
  lesson_9: [
    { match: '4Y_5xQc18tM', block_index: 3, moment: 'After Block 3', duration: '4 mins 13 secs' },
    { match: '297oB9xFAjo', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_10: [
    { match: 'JCBE3GqUDYs', block_index: 1, moment: 'After Block 1' },
    { match: 'qhU7yyod45E', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_11: [
    { match: 'VwNS-DshCuQ', block_index: 2, moment: 'After Block 2' },
    { match: 'Df-LiTQcdkM', block_index: 3, moment: 'After Block 3' },
  ],
  lesson_12: [
    { match: 'YuVs6En_D28', block_index: 2, moment: 'After Block 2' },
    { match: 'Go7Wt35nvGY', block_index: 5, moment: 'After Block 5' },
  ],
};

function moveEmmettTillInUsa(payload) {
  const lessons = payload.lessons || [];
  const l11 = lessons.find((l) => l.id === 'lesson_1_1');
  const l14 = lessons.find((l) => l.id === 'lesson_1_4');
  if (!l11 || !l14) throw new Error('[usa] Could not find lesson_1_1 or lesson_1_4');

  let movedClip = null;
  for (const field of ['video', 'extra_videos']) {
    if (!l11[field]) continue;
    const arr = Array.isArray(l11[field]) ? l11[field] : [l11[field]];
    const keep = [];
    for (const v of arr) {
      if (v && String(v.url || '').includes('SYiI7j6GW68')) {
        movedClip = { ...v };
      } else {
        keep.push(v);
      }
    }
    l11[field] = keep;
  }

  if (movedClip) {
    const dest = l14.video ? (Array.isArray(l14.video) ? l14.video : [l14.video]) : [];
    const alreadyIn14 = dest
      .concat(l14.extra_videos || [])
      .some((v) => v && String(v.url || '').includes('SYiI7j6GW68'));
    if (!alreadyIn14) {
      dest.unshift(movedClip);
    }
    l14.video = dest;
  }
}

function applyRulesToPayload(payload, rulesByLesson, unitName, sidecarLessons = null) {
  const matchedTracker = new Set();
  const expectedRules = [];
  for (const [lid, rules] of Object.entries(rulesByLesson)) {
    rules.forEach((r, idx) => expectedRules.push(`${lid}#${idx}:${r.match}`));
  }

  const applyToList = (list, lid, rules) => {
    if (!Array.isArray(list)) return list;
    for (const vid of list) {
      if (!vid || typeof vid !== 'object') continue;
      const url = String(vid.url || '');
      rules.forEach((r, idx) => {
        if (url.includes(r.match)) {
          matchedTracker.add(`${lid}#${idx}:${r.match}`);
          if (r.block_index !== undefined) vid.block_index = r.block_index;
          if (r.moment !== undefined) vid.moment = r.moment;
          if (r.duration !== undefined) vid.duration = r.duration;
        }
      });
    }
    return list;
  };

  for (const lesson of payload.lessons || []) {
    const lid = lesson.id;
    const rules = rulesByLesson[lid];
    if (!rules) continue;
    if (lesson.video) {
      const arr = Array.isArray(lesson.video) ? lesson.video : [lesson.video];
      lesson.video = applyToList(arr, lid, rules);
    }
    if (Array.isArray(lesson.extra_videos)) {
      lesson.extra_videos = applyToList(lesson.extra_videos, lid, rules);
    }
    if (sidecarLessons && Array.isArray(sidecarLessons[lid])) {
      sidecarLessons[lid] = applyToList(sidecarLessons[lid], lid, rules);
    }
  }

  if (sidecarLessons) {
    for (const [lid, rules] of Object.entries(rulesByLesson)) {
      if (Array.isArray(sidecarLessons[lid])) {
        applyToList(sidecarLessons[lid], lid, rules);
      }
    }
  }

  const missing = expectedRules.filter((k) => !matchedTracker.has(k));
  if (missing.length > 0) {
    throw new Error(`[${unitName}] Unmatched rules: ${missing.join(', ')}`);
  }
  return matchedTracker.size;
}

function updateUnitFiles(unitId, rulesByLesson, preTransform = null) {
  const jsonPath = path.join(ROOT, 'data', `${unitId}.json`);
  const jsPath = path.join(ROOT, 'units', unitId, 'data.js');
  const pubJsPath = path.join(ROOT, 'public', 'units', unitId, 'data.js');
  const pubJsonPath = path.join(ROOT, 'public', 'units', unitId, 'data.json');
  const sidecarPath = path.join(ROOT, 'data', 'videos', `${unitId}.json`);

  let sidecar = null;
  if (fs.existsSync(sidecarPath)) {
    backupFile(sidecarPath);
    sidecar = JSON.parse(fs.readFileSync(sidecarPath, 'utf8'));
  }

  // Canonical JSON + sidecar (combined assertion covers sidecar-only videos too)
  backupFile(jsonPath);
  const rawJson = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const jsonPayload = rawJson.data && !rawJson.lessons ? rawJson.data : rawJson;
  if (preTransform) preTransform(jsonPayload);
  const matchedCombined = applyRulesToPayload(
    jsonPayload,
    rulesByLesson,
    `data/${unitId}.json + sidecar`,
    sidecar ? sidecar.lesson_videos : null,
  );
  const outJson = rawJson.data && !rawJson.lessons ? { ...rawJson, data: jsonPayload } : jsonPayload;
  fs.writeFileSync(jsonPath, JSON.stringify(outJson, null, 2) + '\n', 'utf8');

  if (sidecar) {
    fs.writeFileSync(sidecarPath, JSON.stringify(sidecar, null, 2) + '\n', 'utf8');
  }

  // Apply to data.js and public data.json/data.js (passing sidecar clone to keep assertion strict on combined set)
  for (const targetJs of [jsPath, pubJsPath]) {
    if (!fs.existsSync(targetJs)) continue;
    backupFile(targetJs);
    const { obj, prefix, suffix } = parseUnitDataJs(targetJs);
    if (preTransform) preTransform(obj);
    applyRulesToPayload(
      obj,
      rulesByLesson,
      path.relative(ROOT, targetJs) + ' + sidecar',
      sidecar ? JSON.parse(JSON.stringify(sidecar.lesson_videos)) : null,
    );
    fs.writeFileSync(targetJs, prefix + JSON.stringify(obj, null, 2) + suffix, 'utf8');
  }

  if (fs.existsSync(pubJsonPath)) {
    backupFile(pubJsonPath);
    const prev = JSON.parse(fs.readFileSync(pubJsonPath, 'utf8'));
    const pPayload = prev.data && !prev.lessons ? prev.data : prev;
    if (Array.isArray(pPayload.lessons)) {
      if (preTransform) preTransform(pPayload);
      applyRulesToPayload(
        pPayload,
        rulesByLesson,
        path.relative(ROOT, pubJsonPath) + ' + sidecar',
        sidecar ? JSON.parse(JSON.stringify(sidecar.lesson_videos)) : null,
      );
      const nextPub = prev.data && !prev.lessons ? { ...prev, data: pPayload } : pPayload;
      fs.writeFileSync(pubJsonPath, JSON.stringify(nextPub, null, 2) + '\n', 'utf8');
    }
  }

  console.log(`✅ [${unitId}] Applied and verified ${matchedCombined} video rule(s) across JSON, data.js, and sidecar.`);
}

updateUnitFiles('usa', USA_RULES, moveEmmettTillInUsa);
updateUnitFiles('gcse_cold_war', COLD_WAR_RULES);
