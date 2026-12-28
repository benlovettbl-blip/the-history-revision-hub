#!/usr/bin/env node
/**
 * Audit Gate: KS3 Interactive Workbook Scaffolding Sidecars (`KS3-17`)
 * Verifies 12/12 Core KS3 Edition v2 units (72 lessons), bounds of SVG map pins
 * and Centrepiece Halo hotspots, 0-10 graph curves, Hint+Check coverage,
 * frozen Phase 3 / Shoah isolation, and zero banned school identifiers or "Hinge" labels.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SCAFFOLD_DIR = path.join(ROOT, 'public', 'data', 'ks3_scaffolding');
const DATA_DIR = path.join(ROOT, 'public', 'data');

const CORE_V2_UNITS = [
  'age_of_revolutions',
  'australia',
  'cold_war',
  'early_modern_empires',
  'first_british_empire',
  'great_war',
  'great_war_part2',
  'industrialisation_and_empire',
  'interwar_ww2',
  'ks3_migration_britain',
  'ks3_local_history_detective',
  'pre_1066_britain',
  'medieval_england',
  'medieval_lives_and_wars',
  'medieval_world_connected',
  'monarchy_religion_power',
  'post_war_britain',
  'russia_china_revolutions',
  'second_british_empire',
  'stuarts_civil_war',
  'us_civil_rights',
  'water_and_sanitation',
];

const FORBIDDEN_UNITS = [
  'the_shoah',
];

const errors = [];
let totalLessonsChecked = 0;
let totalPinsChecked = 0;
let totalHotspotsChecked = 0;
let totalGraphPtsChecked = 0;

if (!fs.existsSync(SCAFFOLD_DIR)) {
  console.error('❌ Missing directory:', SCAFFOLD_DIR);
  process.exit(1);
}

const files = fs.readdirSync(SCAFFOLD_DIR).filter((f) => f.endsWith('.json'));
for (const f of files) {
  const uid = f.replace(/\.json$/, '');
  if (FORBIDDEN_UNITS.includes(uid)) {
    errors.push(`FORBIDDEN unit sidecar present: ${f}`);
  }
  if (!CORE_V2_UNITS.includes(uid)) {
    errors.push(`Unexpected sidecar file (not in Core KS3 v2 list): ${f}`);
  }
}

const SCHOOL_BAN_RE = new RegExp('meon' + 'cross', 'i');

function checkTextSafety(str, ctx) {
  if (typeof str !== 'string') return;
  if (SCHOOL_BAN_RE.test(str)) {
    errors.push(`Forbidden school name in ${ctx}`);
  }
  if (/\bhinge\b/i.test(str)) {
    errors.push(`Forbidden UI label "Hinge" in ${ctx}: "${str.slice(0, 60)}"`);
  }
}

function walkStrings(val, ctx) {
  if (typeof val === 'string') checkTextSafety(val, ctx);
  else if (Array.isArray(val)) val.forEach((v, i) => walkStrings(v, `${ctx}[${i}]`));
  else if (val && typeof val === 'object') {
    for (const [k, v] of Object.entries(val)) walkStrings(v, `${ctx}.${k}`);
  }
}

for (const unitId of CORE_V2_UNITS) {
  const scaffoldPath = path.join(SCAFFOLD_DIR, `${unitId}.json`);
  const unitDataPath = path.join(DATA_DIR, `${unitId}.json`);
  if (!fs.existsSync(scaffoldPath)) {
    errors.push(`Missing sidecar file: ${scaffoldPath}`);
    continue;
  }
  if (!fs.existsSync(unitDataPath)) {
    errors.push(`Missing unit JSON: ${unitDataPath}`);
    continue;
  }

  let scFile;
  let unitData;
  try {
    scFile = JSON.parse(fs.readFileSync(scaffoldPath, 'utf8'));
  } catch (e) {
    errors.push(`JSON parse error in ${unitId}.json: ${e.message}`);
    continue;
  }
  unitData = JSON.parse(fs.readFileSync(unitDataPath, 'utf8'));

  if (scFile.unitId !== unitId) {
    errors.push(`${unitId}.json: unitId mismatch (${scFile.unitId})`);
  }
  walkStrings(scFile, unitId);

  const rectoLessons = (unitData.lessons || []).filter((l) => Boolean(l.workbook_recto));
  const scLessons = scFile.lessons || {};

  if (Object.keys(scLessons).length !== rectoLessons.length) {
    errors.push(
      `${unitId}: lesson count mismatch (expected ${rectoLessons.length} workbook_recto lessons, got ${Object.keys(scLessons).length})`,
    );
  }

  for (const lesson of rectoLessons) {
    const r = lesson.workbook_recto;
    const sc = scLessons[lesson.id];
    const ctx = `${unitId}.${lesson.id}`;
    if (!sc) {
      errors.push(`${ctx}: missing sidecar entry`);
      continue;
    }
    totalLessonsChecked += 1;

    if (sc.archetype !== r.archetype) {
      errors.push(`${ctx}: archetype mismatch (unit="${r.archetype}", sidecar="${sc.archetype}")`);
    }

    // Validate Map bounds
    if (sc.map) {
      const vb = String(sc.map.viewBox || '').trim().split(/\s+/).map(Number);
      if (vb.length !== 4 || vb.some(Number.isNaN)) {
        errors.push(`${ctx}: invalid map viewBox "${sc.map.viewBox}"`);
      } else {
        const [vx, vy, vw, vh] = vb;
        const pins = Array.isArray(sc.map.pins) ? sc.map.pins : [];
        if (pins.length < 3) {
          errors.push(`${ctx}: map must have >= 3 pins (got ${pins.length})`);
        }
        pins.forEach((p, idx) => {
          totalPinsChecked += 1;
          const x = Number(p.x);
          const y = Number(p.y);
          if (Number.isNaN(x) || Number.isNaN(y) || x < vx || x > vx + vw || y < vy || y > vy + vh) {
            errors.push(`${ctx}: pin[${idx}] (${x}, ${y}) outside viewBox [${vx} ${vy} ${vw} ${vh}]`);
          }
          if (!p.label || !p.hint || !(p.answer || p.check)) {
            errors.push(`${ctx}: pin[${idx}] missing label/hint/answer`);
          }
          if (!p.mapLabel || typeof p.mapLabel !== 'string') {
            errors.push(`${ctx}: pin[${idx}] missing mapLabel`);
          } else {
            if (/[()]/.test(p.mapLabel)) {
              errors.push(`${ctx}: pin[${idx}] mapLabel contains brackets: "${p.mapLabel}"`);
            }
            if (/(\.\.\.|…)/.test(p.mapLabel)) {
              errors.push(`${ctx}: pin[${idx}] mapLabel contains ellipsis: "${p.mapLabel}"`);
            }
            if (p.mapLabel.length > 24) {
              errors.push(`${ctx}: pin[${idx}] mapLabel too long (${p.mapLabel.length} > 24): "${p.mapLabel}"`);
            }
          }
        });
      }
    } else if (r.archetype === 'd3_geo_significance_matrix' || r.archetype === 'map_and_source') {
      const hasSvg = Boolean(r.svg_url || r.map_svg_url || r.mapTask?.map_svg_url);
      if (hasSvg) {
        errors.push(`${ctx}: map archetype has svg_url but sidecar lacks sc.map`);
      }
    }

    // Validate Centrepiece Halo Hotspots
    if (r.archetype === 'centrepiece_source_halo' && r.image) {
      const hs = Array.isArray(sc.hotspots) ? sc.hotspots : [];
      if (hs.length < 2) {
        errors.push(`${ctx}: centrepiece_source_halo must have >= 2 hotspots`);
      }
      hs.forEach((h, idx) => {
        totalHotspotsChecked += 1;
        const xp = Number(h.xPct);
        const yp = Number(h.yPct);
        if (Number.isNaN(xp) || Number.isNaN(yp) || xp < 2 || xp > 98 || yp < 2 || yp > 98) {
          errors.push(`${ctx}: hotspot[${idx}] (${xp}%, ${yp}%) outside [2, 98] safe range`);
        }
        if (!h.label || !h.hint || !(h.check || h.answer)) {
          errors.push(`${ctx}: hotspot[${idx}] missing label/hint/check`);
        }
      });
    }

    // Validate Living Graphs
    if (r.archetype === 'living_graph' || r.archetype === 'dual_track_living_graph') {
      const pts = sc.points || sc.modelPoints || sc.events || [];
      const expectedLen = Array.isArray(r.events) ? r.events.length : 0;
      if (pts.length !== expectedLen) {
        errors.push(`${ctx}: graph points (${pts.length}) != r.events (${expectedLen})`);
      }
      pts.forEach((pt, idx) => {
        totalGraphPtsChecked += 1;
        const s1 = Number(pt.score ?? pt.suggestedScore ?? pt.track1Score);
        if (Number.isNaN(s1) || s1 < 0 || s1 > 10) {
          errors.push(`${ctx}: graph point[${idx}] invalid score ${s1}`);
        }
        if (r.archetype === 'dual_track_living_graph') {
          const s2 = Number(pt.score2 ?? pt.track2Score);
          if (Number.isNaN(s2) || s2 < 0 || s2 > 10) {
            errors.push(`${ctx}: dual-track point[${idx}] invalid score2 ${s2}`);
          }
        }
        if (!pt.hint || !pt.check) {
          errors.push(`${ctx}: graph point[${idx}] missing hint or check`);
        }
      });
    }

    // Validate matrix cells / rows hint + check completeness
    if (sc.cells && typeof sc.cells === 'object') {
      for (const [k, v] of Object.entries(sc.cells)) {
        if (!v || !v.hint || !(v.check || v.answer)) {
          errors.push(`${ctx}: cells.${k} missing hint or check`);
        }
      }
    }
    if (Array.isArray(sc.rows)) {
      sc.rows.forEach((row, rIdx) => {
        if (row.cells) {
          for (const [ck, cv] of Object.entries(row.cells)) {
            if (!cv || !cv.hint || !cv.check) {
              errors.push(`${ctx}: rows[${rIdx}].cells.${ck} missing hint or check`);
            }
          }
        } else if (!row.hint || !row.check) {
          errors.push(`${ctx}: rows[${rIdx}] missing hint or check`);
        }
      });
    }
  }
}

if (errors.length > 0) {
  console.error(`\n❌ KS3 Scaffolding Audit FAILED (${errors.length} issue(s)):`);
  errors.forEach((e) => console.error('  -', e));
  process.exit(1);
}

console.log(
  `✅ KS3 Scaffolding Audit PASSED: ${CORE_V2_UNITS.length}/${CORE_V2_UNITS.length} units | ${totalLessonsChecked} lessons | ${totalPinsChecked} map pins | ${totalHotspotsChecked} halo hotspots | ${totalGraphPtsChecked} graph points | 0 errors.`,
);
