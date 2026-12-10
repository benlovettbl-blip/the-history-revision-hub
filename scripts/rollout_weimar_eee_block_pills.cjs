#!/usr/bin/env node
/**
 * Rolls out verified inline narrative block video pills (`block_index` + `moment`)
 * across 100% of lessons in `weimar_nazi_germany` (16/16) and `eee` (12/12),
 * removes the pirated Hollywood film clip `O3JvGI4IqHY` (Screen Tell),
 * and clarifies the post-1588 1601 Poor Law title on `eee/lesson_3_2`.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const BACKUP_DIR = path.join(ROOT, 'temp_backups', 'block_pills_weimar_eee');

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

const WEIMAR_RULES = {
  lesson_1_1: [{ match: '_W6JAqg6TPk', block_index: 5, moment: 'After Block 5' }],
  lesson_1_2: [
    { match: 'FxeWA_AV3bo', block_index: 1, moment: 'After Block 1' },
    { match: 'Nk_AZtB5yKc', block_index: 3, moment: 'After Block 3' },
    { match: 'O2CIeNANQMM', block_index: 5, moment: 'After Block 5' },
  ],
  lesson_1_3: [
    { match: 'vWwG2VKDFpY', block_index: 2, moment: 'After Block 2' },
    { match: 'OO3i2zEf4HQ', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_1_4: [
    { match: 'hSR3yehNYSk', block_index: 2, moment: 'After Block 2' },
    { match: 'ZQa0BajKB4Q', block_index: 3, moment: 'After Block 3' },
  ],
  lesson_2_1: [
    { match: '5HFMQYN11P8', block_index: 2, moment: 'After Block 2' },
    { match: '3-P1U2e6Ozo', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_2_2: [
    { match: 'O2ec9nyPsdg', block_index: 1, moment: 'After Block 1' },
    { match: '0qEsf7O1VM0', block_index: 3, moment: 'After Block 3' },
  ],
  lesson_2_3: [{ match: 'bj6RIHbU7bs', block_index: 1, moment: 'After Block 1' }],
  lesson_2_4: [
    { match: 'ux8bNLD4QWw', block_index: 4, moment: 'After Block 4' },
    { match: 'u_0KS4CUMcQ', block_index: 5, moment: 'After Block 5' },
  ],
  lesson_3_1: [
    { match: 'x4RGDM_q0l8', block_index: 1, moment: 'After Block 1' },
    { match: 'evFc-exxPlU', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_3_2: [
    { match: 'Ggh9WpTqvLg', block_index: 2, moment: 'After Block 2' },
    { match: 'sBMu6atP1wA', block_index: 5, moment: 'After Block 5' },
  ],
  lesson_3_3: [
    { match: '_UF6zAqDSJE', block_index: 1, moment: 'After Block 1' },
    { match: 'aD6zpu0H6d4', block_index: 2, moment: 'After Block 2' },
    { match: '27HtAT5CsLY', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_3_4: [{ match: 'eJwnjFlYsyQ', block_index: 3, moment: 'After Block 3' }],
  lesson_4_1: [{ match: 'arCs4X2rko4', block_index: 2, moment: 'After Block 2' }],
  lesson_4_2: [
    { match: '_oxRrigvLEk', block_index: 1, moment: 'After Block 1' },
    { match: 'B5E7WR8TINI', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_4_3: [
    { match: 'SVSUBSiAtGA', block_index: 3, moment: 'After Block 3' },
    { match: '88Yoy6L2tXM', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_4_4: [
    { match: 'L52e29SVyYc', block_index: 3, moment: 'After Block 3' },
    { match: 'mQ1E6wO9jXQ', block_index: 4, moment: 'After Block 4' },
  ],
};

const EEE_RULES = {
  lesson_1_1: [
    { match: 'dfgeLdXA87I', block_index: 1, moment: 'After Block 1' },
    { match: '6QQiBA7fUUA', block_index: 3, moment: 'After Block 3' },
  ],
  lesson_1_2: [{ match: '-GbkZ_Y1AeQ', block_index: 3, moment: 'After Block 3' }],
  lesson_1_3: [{ match: '_tD3KvqCc8g', block_index: 3, moment: 'After Block 3' }],
  lesson_1_4: [
    { match: 'LIZtyIgtVio', block_index: 1, moment: 'After Block 1' },
    { match: 'qk5HmIJNa_Y', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_2_1: [
    { match: 'qLuPzcEON6s', block_index: 1, moment: 'After Block 1' },
    { match: 'WWlX79zUEq0', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_2_2: [
    { match: 'ldZYD51Ohjo', block_index: 1, moment: 'After Block 1' },
    { match: 'S78nvATXBf0', block_index: 5, moment: 'After Block 5' },
  ],
  lesson_2_3: [
    { match: '33zs4b3iyyw', block_index: 3, moment: 'After Block 3' },
    { match: 'N-GS5WjdVQk', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_2_4: [
    { match: 'O3JvGI4IqHY', remove: true },
    { match: 'F29glmRlDx0', block_index: 3, moment: 'After Block 3' },
    { match: 'LzewxBAI4ek', block_index: 5, moment: 'After Block 5' },
  ],
  lesson_3_1: [
    { match: 'ZdHP5b4Uwbw', block_index: 2, moment: 'After Block 2' },
    { match: 'D1rbtHchv1g', block_index: 5, moment: 'After Block 5' },
  ],
  lesson_3_2: [
    { match: 'VZJCIOmwJUg', block_index: 1, moment: 'After Block 1' },
    { match: 'l_XAxCQvWZQ', block_index: 4, moment: 'After Block 4' },
    {
      match: 'Odvchz9EVbI',
      title: 'The 1601 Elizabethan Poor Law Explained (Post-1588 Epilogue) | Door of the Past',
    },
  ],
  lesson_3_3: [
    { match: 'YnZ1GaPo3Wk', block_index: 1, moment: 'After Block 1' },
    { match: '3GkImOV1iaM', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_3_4: [
    { match: 'pNmO9wEqxqU', block_index: 3, moment: 'After Block 3' },
    { match: 'sckzQiXapk8', block_index: 5, moment: 'After Block 5' },
  ],
};

function applyRulesToPayload(payload, rulesByLesson, unitName) {
  const matchedTracker = new Set();
  const expectedRules = [];
  for (const [lid, rules] of Object.entries(rulesByLesson)) {
    rules.forEach((r, idx) => expectedRules.push(`${lid}#${idx}:${r.match}`));
  }

  for (const lesson of payload.lessons || []) {
    const lid = lesson.id;
    const rules = rulesByLesson[lid];
    if (!rules) continue;

    const applyToList = (list) => {
      if (!Array.isArray(list)) return list;
      const next = [];
      for (const vid of list) {
        if (!vid || typeof vid !== 'object') {
          next.push(vid);
          continue;
        }
        const url = String(vid.url || '');
        let removed = false;
        rules.forEach((r, idx) => {
          if (url.includes(r.match)) {
            matchedTracker.add(`${lid}#${idx}:${r.match}`);
            if (r.remove) {
              removed = true;
            } else {
              if (r.block_index !== undefined) vid.block_index = r.block_index;
              if (r.moment !== undefined) vid.moment = r.moment;
              if (r.title !== undefined) vid.title = r.title;
            }
          }
        });
        if (!removed) next.push(vid);
      }
      return next;
    };

    if (lesson.video) {
      const arr = Array.isArray(lesson.video) ? lesson.video : [lesson.video];
      lesson.video = applyToList(arr);
    }
    if (Array.isArray(lesson.extra_videos)) {
      lesson.extra_videos = applyToList(lesson.extra_videos);
    }
  }

  const missing = expectedRules.filter((k) => !matchedTracker.has(k));
  if (missing.length > 0) {
    throw new Error(`[${unitName}] Unmatched rules: ${missing.join(', ')}`);
  }
  return matchedTracker.size;
}

function updateUnitFiles(unitId, rulesByLesson) {
  const jsonPath = path.join(ROOT, 'data', `${unitId}.json`);
  const jsPath = path.join(ROOT, 'units', unitId, 'data.js');
  const pubJsPath = path.join(ROOT, 'public', 'units', unitId, 'data.js');
  const pubJsonPath = path.join(ROOT, 'public', 'units', unitId, 'data.json');

  backupFile(jsonPath);
  const rawJson = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const jsonPayload = rawJson.data && !rawJson.lessons ? rawJson.data : rawJson;
  const matchedJson = applyRulesToPayload(jsonPayload, rulesByLesson, `data/${unitId}.json`);
  const outJson = rawJson.data && !rawJson.lessons ? { ...rawJson, data: jsonPayload } : jsonPayload;
  fs.writeFileSync(jsonPath, JSON.stringify(outJson, null, 2) + '\n', 'utf8');

  for (const targetJs of [jsPath, pubJsPath]) {
    if (!fs.existsSync(targetJs)) continue;
    backupFile(targetJs);
    const { obj, prefix, suffix } = parseUnitDataJs(targetJs);
    applyRulesToPayload(obj, rulesByLesson, path.relative(ROOT, targetJs));
    fs.writeFileSync(targetJs, prefix + JSON.stringify(obj, null, 2) + suffix, 'utf8');
  }

  if (fs.existsSync(pubJsonPath)) {
    backupFile(pubJsonPath);
    const prev = JSON.parse(fs.readFileSync(pubJsonPath, 'utf8'));
    const pPayload = prev.data && !prev.lessons ? prev.data : prev;
    if (Array.isArray(pPayload.lessons)) {
      applyRulesToPayload(pPayload, rulesByLesson, path.relative(ROOT, pubJsonPath));
      const nextPub = prev.data && !prev.lessons ? { ...prev, data: pPayload } : pPayload;
      fs.writeFileSync(pubJsonPath, JSON.stringify(nextPub, null, 2) + '\n', 'utf8');
    }
  }

  console.log(`✅ [${unitId}] Applied and verified ${matchedJson} video rule(s) across JSON and data.js.`);
}

updateUnitFiles('weimar_nazi_germany', WEIMAR_RULES);
updateUnitFiles('eee', EEE_RULES);
