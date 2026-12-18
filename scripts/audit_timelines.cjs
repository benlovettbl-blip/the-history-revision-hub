#!/usr/bin/env node
/**
 * scripts/audit_timelines.cjs
 *
 * Strict Automated Quality, Schema, Parity, Word-Budget, Stream & Visual-Hygiene Gate
 * across all 52 Living Timeline JSONs (`data/timelines/*.json` & `public/data/timelines/*.json`).
 *
 * Usage:
 *   node scripts/audit_timelines.cjs --strict
 *   node scripts/audit_timelines.cjs eee weimar_nazi_germany --strict
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data', 'timelines');
const PUB_DIR = path.join(ROOT, 'public', 'data', 'timelines');

const KS3_IDS = new Set([
  'age_of_revolutions',
  'australia',
  'cold_war',
  'first_british_empire',
  'great_war',
  'great_war_part2',
  'industrialisation_and_empire',
  'interwar_ww2',
  'medieval_england',
  'medieval_world_connected',
  'monarchy_religion_power',
  'post_war_britain',
  'second_british_empire',
  'the_shoah',
  'us_civil_rights',
  'water_and_sanitation',
]);

const STREAM_REQUIRED_UNITS = new Set([
  'eee',
  'weimar_nazi_germany',
  'usa',
  'edexcel_medicine',
]);

const GCSE_DATE_FENCES = {
  gcse_cold_war: /\b(199[2-9]|20[0-2]\d)\b/g,
  eee: /\b(1589|159\d|16\d\d|17\d\d|18\d\d|19\d\d|20\d\d)\b/g,
  weimar_nazi_germany: /\b(194\d|195\d|20[0-2]\d)\b/g,
  usa: /\b(197[6-9]|198\d|199\d|20[0-2]\d)\b/g,
};

const WEIMAR_BANNED_TRAPS = [
  /aktion\s*t4/i,
  /red\s+orchestra/i,
  /white\s+rose/i,
  /stauffenberg/i,
  /final\s+solution/i,
];

const CANONICAL_LABELS = {
  ks2: {
    catalyst: 'What Happened',
    turningPoint: 'Life for Children',
    impact: 'Why It Mattered',
    bridgeBadge: 'Next in Story →',
  },
  ks3: {
    catalyst: 'Context',
    turningPoint: 'Turning Point',
    impact: 'Consequence',
    bridgeBadge: 'Leads To →',
  },
  gcse: {
    catalyst: 'Context',
    turningPoint: 'Turning Point',
    impact: 'Impact & Significance',
    bridgeBadge: 'Leads To →',
  },
};

const EXAM_CODE_RE = /\(\d+m|\b\d+m\b|\bQ\d|\bSec\s*A/i;

function stripMarkdownAndHtml(raw) {
  if (!raw) return '';
  return String(raw)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*\*([^*\n]+)\*\*\*/g, '$1')
    .replace(/\*\*((?:(?!\*\*).)+?)\*\*/g, '$1')
    .replace(/\*\*/g, '')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/`([^`\n]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function countWords(parts) {
  const joined = parts.map(stripMarkdownAndHtml).filter(Boolean).join(' ');
  return joined ? joined.split(/\s+/).filter(Boolean).length : 0;
}

function assetExistsInPublic(urlPath) {
  if (!urlPath || typeof urlPath !== 'string' || !urlPath.startsWith('/')) return false;
  const rel = urlPath.replace(/^\/+/, '').split('?')[0].split('#')[0];
  return (
    fs.existsSync(path.join(ROOT, 'public', rel)) ||
    fs.existsSync(path.join(ROOT, rel))
  );
}

function detectStage(unitId, tl) {
  if (tl.cardProfile === 'ks2' || unitId.startsWith('ks2_')) return 'ks2';
  if (KS3_IDS.has(unitId)) return 'ks3';
  return 'gcse';
}

function auditUnit(unitId) {
  const errors = [];
  const srcPath = path.join(DATA_DIR, `${unitId}.json`);
  const pubPath = path.join(PUB_DIR, `${unitId}.json`);

  if (!fs.existsSync(srcPath)) {
    errors.push(`Missing source JSON: data/timelines/${unitId}.json`);
    return { errors, stats: null };
  }
  if (!fs.existsSync(pubPath)) {
    errors.push(`Missing public mirror: public/data/timelines/${unitId}.json`);
  } else {
    const a = fs.readFileSync(srcPath, 'utf8').replace(/\r\n/g, '\n').trim();
    const b = fs.readFileSync(pubPath, 'utf8').replace(/\r\n/g, '\n').trim();
    if (a !== b) {
      errors.push(`Mirror drift: data/timelines/${unitId}.json !== public/data/timelines/${unitId}.json`);
    }
  }

  let tl;
  try {
    tl = JSON.parse(fs.readFileSync(srcPath, 'utf8'));
  } catch (err) {
    errors.push(`Invalid JSON: ${err.message}`);
    return { errors, stats: null };
  }

  const stage = detectStage(unitId, tl);
  const expectedLabels = CANONICAL_LABELS[stage];
  const bl = tl.beatLabels || {};

  for (const key of ['catalyst', 'turningPoint', 'impact', 'bridgeBadge']) {
    const val = String(bl[key] || '');
    if (EXAM_CODE_RE.test(val)) {
      errors.push(`beatLabels.${key} contains exam-paper code clutter: "${val}"`);
    }
    if (val !== expectedLabels[key]) {
      errors.push(`beatLabels.${key}="${val}" does not match canonical ${stage.toUpperCase()} "${expectedLabels[key]}"`);
    }
  }

  const ms = Array.isArray(tl.milestones) ? tl.milestones : [];
  if (ms.length === 0) {
    errors.push('Zero milestones found');
    return { errors, stats: null };
  }

  // Stream requirement on multi-track interleaved units
  const streamIds = new Set((Array.isArray(tl.streamFilters) ? tl.streamFilters : []).map((s) => s.id));
  if (STREAM_REQUIRED_UNITS.has(unitId)) {
    if (streamIds.size < 2) {
      errors.push(`Multi-track unit "${unitId}" must define >= 2 streamFilters`);
    }
    ms.forEach((m, i) => {
      if (!m.stream || !streamIds.has(m.stream)) {
        errors.push(`Milestone #${i + 1}: missing or invalid stream "${m.stream || ''}"`);
      }
    });
  }

  // Period-boundary fences
  const fence = GCSE_DATE_FENCES[unitId];
  if (fence) {
    const dump = JSON.stringify(ms);
    const bad = dump.match(fence);
    if (bad) {
      errors.push(`Out-of-period dates matched: ${[...new Set(bad)].join(', ')}`);
    }
  }
  if (unitId === 'weimar_nazi_germany') {
    const dump = JSON.stringify(ms);
    for (const re of WEIMAR_BANNED_TRAPS) {
      if (re.test(dump)) {
        errors.push(`Banned post-1939 wartime term matched ${re}`);
      }
    }
  }

  const seenImages = new Map();
  let maxWords = 0;
  let totalWords = 0;

  ms.forEach((m, i) => {
    const ref = `M${m.num || i + 1}`;
    if (!m.imageUrl || !assetExistsInPublic(m.imageUrl)) {
      errors.push(`${ref}: missing/404 imageUrl "${m.imageUrl || ''}"`);
    } else {
      if (seenImages.has(m.imageUrl)) {
        errors.push(`${ref}: duplicate imageUrl "${m.imageUrl}" (already used on ${seenImages.get(m.imageUrl)})`);
      } else {
        seenImages.set(m.imageUrl, ref);
      }
    }

    if (m.mapUrl && !assetExistsInPublic(m.mapUrl)) {
      errors.push(`${ref}: missing/404 mapUrl "${m.mapUrl}"`);
    }

    for (const beatKey of ['catalyst', 'turningPoint', 'impact']) {
      const v = String(m[beatKey] || '').trim();
      if (v.length < 30) {
        errors.push(`${ref}: ${beatKey} too short (${v.length} < 30 chars)`);
      }
    }
    if (i < ms.length - 1) {
      const br = String(m.bridgeToNext || '').trim();
      if (br.length < 25) {
        errors.push(`${ref}: bridgeToNext too short (${br.length} < 25 chars)`);
      }
    }

    if (stage === 'ks2') {
      const ks2 = m.ks2 || {};
      const wKs2 = countWords([ks2.story, ks2.significance, ks2.childrenLife]);
      const wTop = countWords([m.catalyst, m.turningPoint, m.impact]);
      const wMax = Math.max(wKs2, wTop);
      if (wMax > maxWords) maxWords = wMax;
      totalWords += wKs2;
      if (wKs2 > 85) {
        errors.push(`${ref}: KS2 prose is ${wKs2}w (cap <= 85w)`);
      }
      if (wTop > 85) {
        errors.push(`${ref}: top-level KS2 prose is ${wTop}w (cap <= 85w)`);
      }
    } else {
      const w = countWords([m.catalyst, m.turningPoint, m.impact, m.bridgeToNext]);
      if (w > maxWords) maxWords = w;
      totalWords += w;
      if (w > 85) {
        errors.push(`${ref}: milestone prose is ${w}w (cap <= 85w)`);
      }
    }
  });

  return {
    errors,
    stats: {
      stage,
      count: ms.length,
      avgWords: Math.round(totalWords / ms.length),
      maxWords,
    },
  };
}

function main() {
  const args = process.argv.slice(2);
  const strict = args.includes('--strict');
  const explicit = args.filter((a) => !a.startsWith('-'));

  const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.json')).sort();
  const unitIds = explicit.length > 0 ? explicit : files.map((f) => f.replace(/\.json$/, ''));

  let failCount = 0;
  for (const id of unitIds) {
    const { errors, stats } = auditUnit(id);
    if (errors.length > 0) {
      failCount++;
      console.error(`❌ [${id}] FAILED (${errors.length} issue${errors.length === 1 ? '' : 's'}):`);
      errors.slice(0, 15).forEach((e) => console.error(`   - ${e}`));
      if (errors.length > 15) console.error(`   ... +${errors.length - 15} more`);
    } else {
      console.log(
        `✅ [${id}] PASSED — ${stats.stage.toUpperCase()} | ${stats.count} milestones | avg ${stats.avgWords}w | max ${stats.maxWords}w`,
      );
    }
  }

  console.log(`\nSummary: ${unitIds.length - failCount}/${unitIds.length} timelines passed.`);
  if (strict && failCount > 0) process.exit(1);
}

main();
