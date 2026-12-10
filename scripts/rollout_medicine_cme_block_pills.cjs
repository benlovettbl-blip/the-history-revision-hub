#!/usr/bin/env node
/**
 * Rolls out verified inline narrative block video pills (`block_index` + `moment`)
 * across 100% of lessons in `edexcel_medicine` (26/26) and `cme_new` (13/13),
 * and repairs 4 live-verified metadata defects.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const BACKUP_DIR = path.join(ROOT, 'temp_backups', 'block_pills_med_cme');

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

const MED_RULES = {
  lesson_1_1: [{ match: 'nVJV8iEAm88', block_index: 1, moment: 'After Block 1' }],
  lesson_1_2: [
    { match: 'ar3ijNoZuf8', block_index: 2, moment: 'After Block 2' },
    { match: 'bbc-four-the-beauty-of-anatomy-galen-and-leonardo-galenic-anatomy', block_index: 3, moment: 'After Block 3' },
  ],
  lesson_1_3: [{ match: 'fuEuaSmDOec', block_index: 2, moment: 'After Block 2' }],
  lesson_1_4: [{ match: 'wVwAQPPGzng', block_index: 4, moment: 'After Block 4' }],
  lesson_1_5: [
    { match: 'king-death-medieval-treatment-and-beliefs-on-the-cause-of-the-black-death', block_index: 3, moment: 'After Block 3' },
    { match: 'YhsPPBGtquo', block_index: 5, moment: 'After Block 5' },
  ],
  lesson_2_1: [
    { match: '_YqYtdPUis4', block_index: 1, moment: 'After Block 1' },
    { match: 'bzvBV5o9EmU', block_index: 3, moment: 'After Block 3' },
  ],
  lesson_2_2: [{ match: 'YN8BC9BzLYY', block_index: 1, moment: 'After Block 1' }],
  lesson_2_3: [
    { match: 'andreas-vesalius-the-muscle-men', block_index: 2, moment: 'After Block 2' },
    { match: 'walfj2dpU-E', block_index: 3, moment: 'After Block 3' },
  ],
  lesson_2_4: [{ match: 'w6q50_qNMoA', block_index: 2, moment: 'After Block 2' }],
  lesson_2_5: [{ match: 'G4nJRqGo9S0', block_index: 3, moment: 'After Block 3' }],
  lesson_3_1: [
    { match: 'ZmaoHB5fKB4', block_index: 2, moment: 'After Block 2' },
    { match: 'N9LC-3ZKiok', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_3_2: [{ match: 'yqUFy-t4MlQ', block_index: 2, moment: 'After Block 2' }],
  lesson_3_3: [
    { match: 'florence-nightingales-rose-diagram', block_index: 3, moment: 'After Block 3' },
    { match: '4QgfNX79eLE', block_index: 5, moment: 'After Block 5' },
  ],
  lesson_3_4: [
    { match: 'FBlcU4GdxCc', block_index: 1, moment: 'After Block 1' },
    { match: 'Vg1hqZanDa0', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_3_5: [
    { match: 'lNjrAXGRda4', block_index: 2, moment: 'After Block 2' },
    { match: '5k8AnhNkN04', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_4_1: [
    { match: 'BIP0lYrdirI', block_index: 2, moment: 'After Block 2' },
    { match: 'AhsIF-cmoQQ', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_4_2: [
    { match: 'gsV7SJDDCY4', block_index: 1, moment: 'After Block 1' },
    { match: 'nFkBhUYynUw', block_index: 3, moment: 'After Block 3' },
    { match: 'CLUmwaff4a8', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_4_3: [
    { match: 'REq1ywT0XfQ', block_index: 1, moment: 'After Block 1' },
    { match: '0pnEMBgEG24', block_index: 4, moment: 'After Block 4' },
    { match: '8kW4fMfMyWs', block_index: 5, moment: 'After Block 5' },
  ],
  lesson_4_4: [{ match: 'N2-7UQWrYPY', block_index: 2, moment: 'After Block 2' }],
  lesson_4_5: [{ match: 'd6zEwEVW4EA', block_index: 5, moment: 'After Block 5' }],
  lesson_5_1: [
    { match: '9E7xYLv8N2E', block_index: 2, moment: 'After Block 2' },
    { match: 'what-happened-at-the-somme', block_index: 5, moment: 'Full Documentary' },
  ],
  lesson_5_2: [
    {
      match: 'x8OazQml0gw',
      block_index: 1,
      moment: 'After Block 1',
      title: 'BBC: WW1 Uncut (Dr Saleyha Ahsan) – Trench Foot & Wound Infections',
      teacher_guidance:
        'BBC WW1 Uncut presenter Dr Saleyha Ahsan examines trench foot and battlefield wound infections on the Western Front, explaining why mud, cold, and poor wound cleansing created severe medical emergencies.',
    },
  ],
  lesson_5_3: [
    { match: 'vmir6SxYNII', block_index: 3, moment: 'After Block 3' },
    { match: 'xGpGlthfAQU', block_index: 4, moment: 'After Block 4' },
    { match: 'Y8eQN8xYvDo', duration: '12 mins 30 secs' },
  ],
  lesson_5_4: [
    { match: 'wwi-a-z-m-is-for-medicine-bbc-two', block_index: 1, moment: 'After Block 1' },
    { match: 'YfxRhLsAAk8', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_5_5: [
    { match: 'carrel-dakin-method-the-crimson-field', block_index: 2, moment: 'After Block 2' },
    { match: 'Q_Eg6Vh1tZ8', block_index: 3, moment: 'After Block 3' },
    { match: 'g1W4MHlEqZE', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_5_6: [
    { match: 'I2O4hsESBLA', block_index: 3, moment: 'After Block 3' },
    { match: '_nZ8f6zHufg', block_index: 5, moment: 'After Block 5' },
  ],
};

const CME_RULES = {
  lesson_0: [
    { match: 'kbdvn8QHyX8', block_index: 3, moment: 'After Block 3' },
    { match: 'pjtQ4Jmxh_8', block_index: 5, moment: 'After Block 5' },
  ],
  lesson_1: [
    { match: '5M6d45bHffE', block_index: 3, moment: 'After Block 3' },
    { match: 'EDSxwh3uu9c', block_index: 5, moment: 'After Block 5' },
  ],
  lesson_2: [
    { match: 'OhQ7yfI0Nbo', block_index: 1, moment: 'After Block 1' },
    { match: 'megzzpTWajg', block_index: 3, moment: 'After Block 3' },
  ],
  lesson_3: [{ match: '0e7LZu_ceZQ', block_index: 3, moment: 'After Block 3' }],
  lesson_4: [
    { match: 'WqfvoxFnBo4', block_index: 2, moment: 'After Block 2' },
    { match: 'KqS8BQDjYpw', block_index: 5, moment: 'After Block 5' },
  ],
  lesson_5: [
    { match: 'B60O6Kcijso', block_index: 4, moment: 'After Block 4' },
    { match: 'F4GGpOxJW7I', remove: true },
  ],
  lesson_6: [
    { match: 's7zFGaUPGUA', block_index: 3, moment: 'After Block 3' },
    { match: 'E0uLbeQlwjw', block_index: 4, moment: 'After Block 4' },
  ],
  lesson_7: [{ match: 'aKe294SqWPE', block_index: 4, moment: 'After Block 4' }],
  lesson_8: [{ match: 'sFyFynucf7k', block_index: 3, moment: 'After Block 3' }],
  lesson_9: [
    { match: 'ExGOkn8kM2s', block_index: 2, moment: 'After Block 2' },
    { match: 'jYASjRMEWeA', block_index: 3, moment: 'After Block 3' },
  ],
  lesson_10: [
    { match: 'HfKFbjnfx48', duration: '17 mins 26 secs' },
    { match: '_-PwP2C7X_o', duration: '22 mins 26 secs' },
    { match: 'dvJL2F8Rei8', block_index: 4, moment: 'After Block 4', duration: '10 mins 25 secs' },
    { match: 'rjDIziaUUIQ', duration: '17 mins 35 secs' },
  ],
  lesson_11: [
    { match: 'NssFRFwJyP0', duration: '5 mins 12 secs' },
    { match: 'cZ16zTbDx2Q', block_index: 2, moment: 'After Block 2', duration: '2 mins 25 secs' },
    { match: 'G6zftP9yJy8', duration: '11 mins 24 secs' },
    { match: '_pGg50bzLN0', duration: '2 mins 49 secs' },
    { match: 'MkNi_In8ubE', block_index: 4, moment: 'After Block 4', duration: '3 mins 10 secs' },
  ],
  lesson_12: [
    { match: 'nERZr_d343w', block_index: 3, moment: 'After Block 3' },
    { match: 'Jk7JQxTDhdM', block_index: 4, moment: 'After Block 4' },
  ],
};

function applyRulesToPayload(payload, rulesByLesson, unitName, extraSidecarLessons = null) {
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
              if (r.teacher_guidance !== undefined) vid.teacher_guidance = r.teacher_guidance;
              if (r.duration !== undefined) vid.duration = r.duration;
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
    if (extraSidecarLessons && Array.isArray(extraSidecarLessons[lid])) {
      extraSidecarLessons[lid] = applyToList(extraSidecarLessons[lid]);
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
  const sidecarPath = path.join(ROOT, 'data', 'videos', `${unitId}.json`);

  let sidecar = null;
  if (fs.existsSync(sidecarPath)) {
    backupFile(sidecarPath);
    sidecar = JSON.parse(fs.readFileSync(sidecarPath, 'utf8'));
  }

  // Canonical data/<unit>.json (+ sidecar)
  backupFile(jsonPath);
  const rawJson = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const jsonPayload = rawJson.data && !rawJson.lessons ? rawJson.data : rawJson;
  const matchedJson = applyRulesToPayload(
    jsonPayload,
    rulesByLesson,
    `data/${unitId}.json`,
    sidecar ? sidecar.lesson_videos : null,
  );
  const outJson = rawJson.data && !rawJson.lessons ? { ...rawJson, data: jsonPayload } : jsonPayload;
  fs.writeFileSync(jsonPath, JSON.stringify(outJson, null, 2) + '\n', 'utf8');

  if (sidecar) {
    fs.writeFileSync(sidecarPath, JSON.stringify(sidecar, null, 2) + '\n', 'utf8');
  }

  // units/<unit>/data.js & public/units/<unit>/data.js (wrapper-preserving)
  for (const targetJs of [jsPath, pubJsPath]) {
    if (!fs.existsSync(targetJs)) continue;
    backupFile(targetJs);
    const { obj, prefix, suffix } = parseUnitDataJs(targetJs);
    applyRulesToPayload(obj, rulesByLesson, path.relative(ROOT, targetJs));
    fs.writeFileSync(targetJs, prefix + JSON.stringify(obj, null, 2) + suffix, 'utf8');
  }

  // public/units/<unit>/data.json if present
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

  console.log(`✅ [${unitId}] Applied and verified ${matchedJson} video rule(s) across JSON, data.js, and sidecar.`);
}

updateUnitFiles('edexcel_medicine', MED_RULES);
updateUnitFiles('cme_new', CME_RULES);
