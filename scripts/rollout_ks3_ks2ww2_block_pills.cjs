#!/usr/bin/env node
/**
 * Rolls out verified inline narrative block video pills (`block_index` + `moment`)
 * across all 12 KS3 units (68/68 lessons) and `ks2_ww2` (11/11 lessons),
 * fixes misfiled/duplicate clips, and backfills 13 missing durations in
 * `data/videos/first_british_empire.json`.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const BACKUP_DIR = path.join(ROOT, 'temp_backups', 'block_pills_ks3_ks2ww2');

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

function moveVideoInPayload(payload, fromId, toId, needle, sidecarLessons = null) {
  const lessons = payload.lessons || [];
  const fromL = lessons.find((l) => l.id === fromId);
  const toL = lessons.find((l) => l.id === toId);
  if (!fromL || !toL) throw new Error(`Missing lessons ${fromId} -> ${toId}`);

  let moved = null;
  for (const field of ['video', 'extra_videos']) {
    if (!fromL[field]) continue;
    const arr = Array.isArray(fromL[field]) ? fromL[field] : [fromL[field]];
    const keep = [];
    for (const v of arr) {
      if (v && String(v.url || '').includes(needle)) moved = { ...v };
      else keep.push(v);
    }
    fromL[field] = keep;
  }

  if (sidecarLessons && Array.isArray(sidecarLessons[fromId])) {
    const keepSc = [];
    for (const v of sidecarLessons[fromId]) {
      if (v && String(v.url || '').includes(needle)) moved = { ...v };
      else keepSc.push(v);
    }
    sidecarLessons[fromId] = keepSc;
  }

  if (moved) {
    const dest = toL.video ? (Array.isArray(toL.video) ? toL.video : [toL.video]) : [];
    const exists = dest
      .concat(toL.extra_videos || [])
      .concat((sidecarLessons && sidecarLessons[toId]) || [])
      .some((v) => v && String(v.url || '').includes(needle));
    if (!exists) dest.push(moved);
    toL.video = dest;
  }
}

const UNIT_CONFIGS = {
  medieval_england: {
    rules: {
      lesson_1: [
        { match: '1sK4JX0co8I', block_index: 2, moment: 'After Block 2' },
        { match: 'wiaCId6pANI', block_index: 5, moment: 'After Block 5' },
      ],
      lesson_2: [
        { match: 'RXXDThkJ3Ew', block_index: 1, moment: 'After Block 1' },
        { match: 'om_BIzXaVwU', block_index: 4, moment: 'After Block 4' },
      ],
      lesson_3: [
        { match: 'GtYb038Q7DY', block_index: 3, moment: 'After Block 3' },
        { match: 'cwTaqxLg7nk', block_index: 4, moment: 'After Block 4' },
      ],
      lesson_4: [
        { match: 'js_Kab5C2xI', remove: true },
        { match: '7xo4tUMdAMw', block_index: 4, moment: 'After Block 4' },
      ],
      lesson_5: [
        { match: 'NBxLWTyUJ0w', block_index: 1, moment: 'After Block 1' },
        { match: 'WsML7hiTnsY', block_index: 4, moment: 'After Block 4' },
      ],
    },
  },
  monarchy_religion_power: {
    rules: {
      lesson_1: [{ match: '8TH65WnwSFs', block_index: 5, moment: 'After Block 5' }],
      lesson_2: [
        { match: '-GbkZ_Y1AeQ', block_index: 3, moment: 'After Block 3' },
        { match: '_GoP54ZOMEU', block_index: 5, moment: 'After Block 5' },
      ],
      lesson_3: [
        { match: 'r-uS4v43Dow', block_index: 3, moment: 'After Block 3' },
        { match: 'LzewxBAI4ek', block_index: 5, moment: 'After Block 5' },
      ],
      lesson_4: [{ match: '6niBsMeNToo', block_index: 2, moment: 'After Block 2' }],
      lesson_5: [{ match: 'KCYAQEgquxE', block_index: 5, moment: 'After Block 5' }],
    },
  },
  water_and_sanitation: {
    rules: {
      lesson_1: [
        { match: '7QBbM5kb7YY', block_index: 2, moment: 'After Block 2' },
        { match: '5XgyIg5QKgE', block_index: 4, moment: 'After Block 4' },
      ],
      lesson_2: [
        { match: 'ey7vvsxmkhk', block_index: 2, moment: 'After Block 2' },
        { match: 'YhsPPBGtquo', block_index: 4, moment: 'After Block 4' },
      ],
      lesson_3: [
        { match: 'V0fN3LHLux8', block_index: 2, moment: 'After Block 2' },
        { match: 'LBvOZO1gmOE', block_index: 5, moment: 'After Block 5' },
      ],
      lesson_4: [{ match: '5k8AnhNkN04', block_index: 5, moment: 'After Block 5' }],
      lesson_5: [
        { match: 'VJ86D_DtyWg', block_index: 2, moment: 'After Block 2' },
        { match: 'XoS68K916eo', block_index: 5, moment: 'After Block 5' },
      ],
      lesson_6: [{ match: 'kl8SoV8A7RI', block_index: 5, moment: 'After Block 5' }],
    },
  },
  first_british_empire: {
    rules: {
      lesson_1: [
        { match: '1VIe42pAhuA', block_index: 1, moment: 'After Block 1' },
        { match: 'CgzYXd6JSys', block_index: 4, moment: 'After Block 4', duration: '25 mins 09 secs' },
        { match: '7yduovO9AWI', duration: '2 mins 26 secs' },
      ],
      lesson_2: [
        { match: 'dnV_MTFEGIY', block_index: 3, moment: 'After Block 3', duration: '11 mins 08 secs' },
        { match: 'ChXz3LoQb9I', block_index: 5, moment: 'After Block 5', duration: '2 mins 28 secs' },
      ],
      lesson_3: [{ match: 'MrJsmMpedQY', block_index: 4, moment: 'After Block 4' }],
      lesson_4: [
        { match: 'Eytc9ZaNWyc', block_index: 2, moment: 'After Block 2', duration: '12 mins 19 secs' },
        { match: '1cT_Z0KGhP8', block_index: 5, moment: 'After Block 5' },
      ],
      lesson_5: [
        { match: 'HlUiSBXQHCw', block_index: 2, moment: 'After Block 2', duration: '11 mins 27 secs' },
        { match: 'T-8EAM9ZZLA', block_index: 5, moment: 'After Block 5', duration: '11 mins 12 secs' },
      ],
      lesson_6: [
        { match: 'Q7LgCs3ijho', block_index: 2, moment: 'After Block 2', duration: '10 mins 49 secs' },
        { match: '5A_o-nU5s2U', block_index: 4, moment: 'After Block 4', duration: '12 mins 35 secs' },
        { match: 'ITtNDpkW26c', duration: '6 mins 36 secs' },
      ],
      lesson_7: [
        { match: 'B3rizezk7FA', block_index: 2, moment: 'After Block 2', duration: '5 mins 32 secs' },
        { match: 'KXLRSoZwzco', block_index: 4, moment: 'After Block 4', duration: '6 mins 49 secs' },
        { match: 'LGE749vA5BU', duration: '2 hrs 14 mins' },
      ],
    },
  },
  industrialisation_and_empire: {
    preTransform: (payload, sc) => {
      moveVideoInPayload(payload, 'lesson_4', 'lesson_5', 'mWucd5tXlqY', sc);
    },
    rules: {
      lesson_1: [
        { match: 'x9BdVHCuNPs', block_index: 1, moment: 'After Block 1' },
        { match: 'AVo7e5ZExX4', block_index: 3, moment: 'After Block 3' },
      ],
      lesson_2: [
        { match: 'BUnCmpD78Dg', block_index: 1, moment: 'After Block 1' },
        { match: '1PmHBqtLFss', block_index: 3, moment: 'After Block 3' },
      ],
      lesson_3: [
        { match: 'oHhqzoqFqew', block_index: 1, moment: 'After Block 1' },
        { match: 'SrrXUN7S_Ys', block_index: 2, moment: 'After Block 2' },
      ],
      lesson_4: [{ match: 'pyMOo52H05E', block_index: 2, moment: 'After Block 2' }],
      lesson_5: [
        { match: '7geGIkPy5q0', block_index: 3, moment: 'After Block 3' },
        { match: 'mWucd5tXlqY', block_index: 4, moment: 'After Block 4' },
      ],
    },
  },
  second_british_empire: {
    rules: {
      lesson_1: [{ match: 'lisGM1frnjg', block_index: 1, moment: 'After Block 1' }],
      lesson_2: [
        { match: 'c-TSPUKVt-0', block_index: 3, moment: 'After Block 3' },
        { match: '55vD_-fJ_jI', block_index: 5, moment: 'After Block 5' },
      ],
      lesson_3: [{ match: 'a9tIOf-gvuA', block_index: 3, moment: 'After Block 3' }],
      lesson_4: [
        { match: 'DduN1cU2p9U', block_index: 1, moment: 'After Block 1' },
        { match: 'drd_O2kdTtY', block_index: 4, moment: 'After Block 4' },
      ],
      lesson_5: [
        { match: 'HnXenihxSeg', block_index: 3, moment: 'After Block 3' },
        { match: 'qpHlkfPSo8o', block_index: 5, moment: 'After Block 5' },
      ],
    },
  },
  australia: {
    rules: {
      lesson_1: [
        { match: '8IfqSS8kpLA', block_index: 3, moment: 'After Block 3' },
        { match: 'nVPxrUxUJNg', block_index: 4, moment: 'After Block 4' },
      ],
      lesson_2: [
        { match: 'GS1072MshS0', block_index: 1, moment: 'After Block 1' },
        { match: 'MnUNEkMsjfY', block_index: 3, moment: 'After Block 3' },
      ],
      lesson_3: [
        { match: 'CJ7_glKA3c8', block_index: 3, moment: 'After Block 3' },
        { match: 'Yaxdmq9tEuU', block_index: 4, moment: 'After Block 4' },
      ],
      lesson_4: [
        { match: 'qzae5dqfOnE', block_index: 2, moment: 'After Block 2' },
        { match: 'Prjgfa4Nc1Q', block_index: 5, moment: 'After Block 5' },
      ],
      lesson_5: [
        { match: 'OCXCmzdjf6M', block_index: 1, moment: 'After Block 1' },
        { match: 'or5Q3hkztoU', block_index: 3, moment: 'After Block 3' },
      ],
    },
  },
  great_war: {
    rules: {
      lesson_1: [
        { match: '-PAEmgYv0DE', block_index: 1, moment: 'After Block 1' },
        { match: 'j1Yk0lzV40Q', block_index: 2, moment: 'After Block 2' },
      ],
      lesson_2: [
        { match: 'DduN1cU2p9U', block_index: 1, moment: 'After Block 1' },
        { match: '9MOWg2YWo9o', block_index: 3, moment: 'After Block 3' },
      ],
      lesson_3: [
        { match: 'yryey5NVODs', block_index: 2, moment: 'After Block 2' },
        { match: 'zesiF-TAS30', block_index: 3, moment: 'After Block 3' },
      ],
      lesson_4: [
        { match: 'f11CKYB2FCA', block_index: 1, moment: 'After Block 1' },
        { match: 'dYrofaDfMKI', block_index: 3, moment: 'After Block 3' },
      ],
      lesson_5: [{ match: 'OfO7TduevHA', block_index: 1, moment: 'After Block 1' }],
      lesson_6: [
        { match: '24i4ncHuf6A', block_index: 1, moment: 'After Block 1' },
        { match: 'Cd2ch4XV84s', block_index: 5, moment: 'After Block 5' },
      ],
    },
  },
  great_war_part2: {
    rules: {
      lesson_1_enlistment: [
        { match: 'wwi-a-z-y-is-for-your-country-needs-you-bbc-two', block_index: 1, moment: 'After Block 1' },
        { match: 'wwi-a-z-b-is-for-battalions-bbc-two', block_index: 3, moment: 'After Block 3' },
      ],
      lesson_2_trenches_haig: [
        { match: '9E7xYLv8N2E', block_index: 2, moment: 'After Block 2' },
        { match: 'what-happened-at-the-somme', block_index: 4, moment: 'After Block 4' },
      ],
      lesson_3_empire_troops: [
        { match: 'ZxpS3xyt_fU', block_index: 1, moment: 'After Block 1' },
        { match: 'PekQfqAWAPw', block_index: 2, moment: 'After Block 2' },
      ],
      lesson_4_home_front_dora: [
        { match: 'QnhR7Ki9M3k', block_index: 3, moment: 'After Block 3' },
        { match: 'wwi-a-z-w-is-for-women-bbc-two', block_index: 4, moment: 'After Block 4' },
      ],
      lesson_5_versailles: [
        { match: '-H5B7bnEACk', block_index: 1, moment: 'After Block 1' },
        { match: 'vrYhLNQMRro', block_index: 2, moment: 'After Block 2' },
      ],
    },
  },
  the_shoah: {
    preTransform: (payload, sc) => {
      moveVideoInPayload(payload, 'lesson_2', 'lesson_7', 'APyioYJISXI', sc);
      moveVideoInPayload(payload, 'lesson_3', 'lesson_5', 'fjVQgDhMuis', sc);
    },
    rules: {
      lesson_1: [
        { match: 'kOIHRQlQqwU', remove: true },
        { match: 'gfgXXDOXp-c', block_index: 1, moment: 'After Block 1' },
      ],
      lesson_2: [
        { match: '5ubZv0YqrnE', block_index: 3, moment: 'After Block 3' },
        { match: 'mQ1E6wO9jXQ', block_index: 4, moment: 'After Block 4' },
      ],
      lesson_3: [{ match: '8tx2PyYlx9A', block_index: 3, moment: 'After Block 3' }],
      lesson_4: [{ match: 'YoElznkTado', block_index: 2, moment: 'After Block 2' }],
      lesson_5: [
        { match: '1CAQ2lNDBN0', remove: true },
        { match: '4wkwYPlXfs4', block_index: 3, moment: 'After Block 3' },
        { match: 'fjVQgDhMuis', block_index: 4, moment: 'After Block 4' },
      ],
      lesson_6: [
        { match: 'RCP--ghID7c', block_index: 3, moment: 'After Block 3' },
        { match: 'qQaySHue7Xo', block_index: 4, moment: 'After Block 4' },
      ],
      lesson_7: [
        { match: 'Qu3_Oytc5Qk', block_index: 2, moment: 'After Block 2' },
        { match: 'APyioYJISXI', block_index: 4, moment: 'After Block 4' },
      ],
    },
  },
  cold_war: {
    rules: {
      lesson_1: [{ match: 'TMYcLVDAeD4', block_index: 2, moment: 'After Block 2' }],
      lesson_2: [
        { match: 'v4NPeiB2Sl8', block_index: 1, moment: 'After Block 1' },
        { match: 'GipaXw-QIa4', block_index: 3, moment: 'After Block 3' },
      ],
      lesson_3: [
        { match: 'P8m0YZV-Vgk', block_index: 1, moment: 'After Block 1' },
        { match: 'J1hxAhd-9hc', block_index: 4, moment: 'After Block 4' },
      ],
      lesson_4: [
        { match: 'XbKCyQn5oTc', block_index: 3, moment: 'After Block 3' },
        { match: 'bwWW3sbk4EU', block_index: 4, moment: 'After Block 4' },
      ],
      lesson_5: [
        { match: 'yxaegqvl4aE', block_index: 2, moment: 'After Block 2' },
        { match: 'CSq0NsklJTU', block_index: 4, moment: 'After Block 4' },
      ],
      lesson_6: [
        { match: 'A9fQPzZ1-hg', block_index: 1, moment: 'After Block 1' },
        { match: 'femvIHkVQG8', block_index: 3, moment: 'After Block 3' },
      ],
      lesson_7: [{ match: 'eLIF8w6QIdw', block_index: 2, moment: 'After Block 2' }],
    },
  },
  post_war_britain: {
    rules: {
      lesson_1: [
        { match: 'uiMIBzQWkIU', block_index: 1, moment: 'After Block 1' },
        { match: 'pw0IAFIhVfA', block_index: 2, moment: 'After Block 2' },
      ],
      lesson_2: [
        { match: 'l2DhvTCuK_s', block_index: 2, moment: 'After Block 2' },
        { match: 'YokrY_G8L-c', block_index: 3, moment: 'After Block 3' },
      ],
      lesson_3: [
        { match: 'Si3IRAPJkkU', block_index: 3, moment: 'After Block 3' },
        { match: 'NME-9ot2Lqw', block_index: 4, moment: 'After Block 4' },
      ],
      lesson_4: [
        { match: 'uSyzaXXKUaQ', block_index: 3, moment: 'After Block 3' },
        { match: 'rQXwh__d2S4', block_index: 5, moment: 'After Block 5' },
      ],
      lesson_5: [
        { match: 'womr3xymgE8', block_index: 3, moment: 'After Block 3' },
        { match: '7SBJ1V5iS_g', block_index: 5, moment: 'After Block 5' },
      ],
    },
  },
  ks2_ww2: {
    rules: {
      lesson_1: [
        { match: 't2qlZHW-fDI', block_index: 1, moment: 'After Block 1' },
        { match: 'i234eVT_P8Q', block_index: 3, moment: 'After Block 3' },
      ],
      lesson_2: [
        { match: 'HFBlvWkNEKU', block_index: 1, moment: 'After Block 1' },
        { match: 'Wvgojxu2hp4', block_index: 3, moment: 'After Block 3' },
      ],
      lesson_3: [
        { match: 'J7WLk-KVYM4', block_index: 1, moment: 'After Block 1' },
        { match: 'ZDIXugTLGts', block_index: 3, moment: 'After Block 3' },
      ],
      lesson_4: [
        { match: 'JXrCnJppIUM', block_index: 1, moment: 'After Block 1' },
        { match: '-KkElrPdA_I', block_index: 3, moment: 'After Block 3' },
      ],
      lesson_5: [
        { match: 'M1JEuQfMZfY', block_index: 2, moment: 'After Block 2' },
        { match: 'qQaySHue7Xo', block_index: 3, moment: 'After Block 3' },
      ],
      lesson_6: [
        { match: '1VwY_UxXkYU', block_index: 1, moment: 'After Block 1' },
        { match: 'rHyxP3epU-w', block_index: 2, moment: 'After Block 2' },
      ],
      lesson_7: [
        { match: 't4S4Yx7p3NI', block_index: 2, moment: 'After Block 2' },
        { match: '35NpLveVZDg', block_index: 3, moment: 'After Block 3' },
      ],
      lesson_8: [
        { match: 'Z8FrnZwysEs', block_index: 2, moment: 'After Block 2' },
        { match: 'MSo6gb-eeFs', block_index: 3, moment: 'After Block 3' },
      ],
      lesson_9: [
        { match: 'CspaXNkC2ec', block_index: 1, moment: 'After Block 1' },
        { match: 'mXZNayEPFKc', block_index: 2, moment: 'After Block 2' },
      ],
      lesson_10: [
        { match: 'U_FZlpQqhMg', block_index: 1, moment: 'After Block 1' },
        { match: 'q97bEp8Q0Mg', block_index: 3, moment: 'After Block 3' },
      ],
      lesson_11: [
        { match: 'BZgeEbYuWP8', block_index: 2, moment: 'After Block 2' },
        { match: 'w5gC3ySGGTI', block_index: 3, moment: 'After Block 3' },
      ],
    },
  },
};

function applyRulesToPayload(payload, rulesByLesson, unitName, sidecarLessons = null) {
  const matchedTracker = new Set();
  const expectedRules = [];
  for (const [lid, rules] of Object.entries(rulesByLesson)) {
    rules.forEach((r, idx) => expectedRules.push(`${lid}#${idx}:${r.match}`));
  }

  const applyToList = (list, lid, rules) => {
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
            if (r.duration !== undefined) vid.duration = r.duration;
          }
        }
      });
      if (!removed) next.push(vid);
    }
    return next;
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
  }

  if (sidecarLessons) {
    for (const [lid, rules] of Object.entries(rulesByLesson)) {
      if (Array.isArray(sidecarLessons[lid])) {
        sidecarLessons[lid] = applyToList(sidecarLessons[lid], lid, rules);
      }
    }
  }

  const missing = expectedRules.filter((k) => !matchedTracker.has(k));
  if (missing.length > 0) {
    throw new Error(`[${unitName}] Unmatched rules: ${missing.join(', ')}`);
  }
  return matchedTracker.size;
}

function updateUnitFiles(unitId, cfg) {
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

  backupFile(jsonPath);
  const rawJson = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const jsonPayload = rawJson.data && !rawJson.lessons ? rawJson.data : rawJson;
  if (cfg.preTransform) cfg.preTransform(jsonPayload, sidecar ? sidecar.lesson_videos : null);
  const matchedCombined = applyRulesToPayload(
    jsonPayload,
    cfg.rules,
    `data/${unitId}.json + sidecar`,
    sidecar ? sidecar.lesson_videos : null,
  );
  const outJson = rawJson.data && !rawJson.lessons ? { ...rawJson, data: jsonPayload } : jsonPayload;
  fs.writeFileSync(jsonPath, JSON.stringify(outJson, null, 2) + '\n', 'utf8');

  if (sidecar) {
    fs.writeFileSync(sidecarPath, JSON.stringify(sidecar, null, 2) + '\n', 'utf8');
  }

  for (const targetJs of [jsPath, pubJsPath]) {
    if (!fs.existsSync(targetJs)) continue;
    backupFile(targetJs);
    const { obj, prefix, suffix } = parseUnitDataJs(targetJs);
    const scClone = sidecar ? JSON.parse(JSON.stringify(sidecar.lesson_videos)) : null;
    if (cfg.preTransform) cfg.preTransform(obj, scClone);
    applyRulesToPayload(obj, cfg.rules, path.relative(ROOT, targetJs) + ' + sidecar', scClone);
    fs.writeFileSync(targetJs, prefix + JSON.stringify(obj, null, 2) + suffix, 'utf8');
  }

  if (fs.existsSync(pubJsonPath)) {
    backupFile(pubJsonPath);
    const prev = JSON.parse(fs.readFileSync(pubJsonPath, 'utf8'));
    const pPayload = prev.data && !prev.lessons ? prev.data : prev;
    if (Array.isArray(pPayload.lessons)) {
      const scClone = sidecar ? JSON.parse(JSON.stringify(sidecar.lesson_videos)) : null;
      if (cfg.preTransform) cfg.preTransform(pPayload, scClone);
      applyRulesToPayload(pPayload, cfg.rules, path.relative(ROOT, pubJsonPath) + ' + sidecar', scClone);
      const nextPub = prev.data && !prev.lessons ? { ...prev, data: pPayload } : pPayload;
      fs.writeFileSync(pubJsonPath, JSON.stringify(nextPub, null, 2) + '\n', 'utf8');
    }
  }

  console.log(`✅ [${unitId}] Applied and verified ${matchedCombined} rule(s) across JSON, data.js, and sidecar.`);
}

for (const [uid, cfg] of Object.entries(UNIT_CONFIGS)) {
  updateUnitFiles(uid, cfg);
}
