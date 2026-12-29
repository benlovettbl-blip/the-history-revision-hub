/**
 * scripts/audit_narrative_craft.cjs
 *
 * PERMANENT PRE-AUDIO NARRATIVE CRAFT & CADENCE GATE
 *
 * Catches thin over-pruned blocks, .text/.content drift, rhetorical "Why...?" openers,
 * present-tense/2nd-person narrative slips, colloquial/dignity flaws, and flat/samey
 * opener cadence BEFORE spending paid Studio TTS credits.
 *
 * Usage:
 *   node scripts/audit_narrative_craft.cjs <unit_id> [--strict]
 *   node scripts/audit_narrative_craft.cjs --all
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');

const KS2_UNITS = new Set([
  'ks2_stone_to_iron_age', 'ks2_ancient_egypt', 'ks2_romans',
  'ks2_anglo_saxons_vikings', 'ks2_ancient_greece', 'ks2_early_islamic_baghdad',
  'ks2_maya_civilisation', 'ks2_kingdom_of_benin', 'ks2_victorian_britain',
  'ks2_crime_and_punishment', 'ks2_local_history_detective', 'ks2_ww2',
]);
const KS3_UNITS = new Set([
  'medieval_england', 'medieval_lives_and_wars', 'early_modern_empires', 'russia_china_revolutions', 'ks3_migration_britain', 'water_and_sanitation',
  'medieval_world_connected', 'monarchy_religion_power', 'stuarts_civil_war', 'ks3_local_history_detective', 'pre_1066_britain', 'first_british_empire',
  'age_of_revolutions', 'industrialisation_and_empire', 'second_british_empire',
  'australia', 'great_war', 'great_war_part2', 'interwar_ww2',
  'the_shoah', 'cold_war', 'us_civil_rights', 'post_war_britain',
]);
const KS1_UNITS = new Set([
  'ks1_castles_and_monarchs', 'ks1_great_fire_of_london', 'ks1_local_history_doorstep',
  'ks1_nurses_who_changed_history', 'ks1_pioneers_flight_exploration', 'ks1_toys_homes_seaside',
]);

function stripProse(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[\d+\.\d+\]/g, ' ')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function getFloorForUnit(unitId) {
  if (KS1_UNITS.has(unitId)) return 20;
  if (KS2_UNITS.has(unitId)) return 48;
  if (KS3_UNITS.has(unitId)) return 65;
  return 70; // GCSE / IGCSE / OCR
}

const SLIP_PATTERNS = [
  ['why_meta_opener', /^Why (do|did|does)\b/i],
  ['present_2p_slip', /\b(walk down|you find|you will|you reach|Watch the clock|now is|now stands|do not explain|notes prove|bone tests show)\b/i],
  ['colloquial_dignity', /\b(1290 Jewish exit|kids|for ages|rail hills|for want|rough jokes|jokes mocked)\b/i],
  ['uk_abbrev', /\bUK\b/],
  ['ampersand', /&/],
  ['gloss_dash', /—[^—]{3,40}—/],
  ['imperative_prose_opener', /(?:^|[.!?]\s+)(?:Stress|Add|Compare|Notice|Consider|Remember|Picture|Imagine|Step through|Follow (?:that|one|this|the)|Forget memorising|Ask two|Look at the map)\b/i],
  ['awkward_shorthand', /\b(sky readings|hidden pages|dry legal label|(?:London|Paris|Berlin|Moscow|Washington) told (?:him|her|them))\b/i],
  ['figurative_compression', /\b(carried voices|told a richer human tale|carried a sharp price|met doubt at the door|pages turned every|stone,\s*soil,\s*and\s*ink)\b/i],
];

function stripQuotedSpeech(text) {
  return String(text || '').replace(/["\u201c][^"\u201d]*["\u201d]/g, ' ');
}

const SENSORY_SCENE_NOUN_RE = /^(?:[A-Z][a-z]+(?:-[a-z]+)?\s+){0,2}(?:wax|ink|parchment|vellum|paper|quill|quills|seal|seals|chest|sea-chest|hulls|sails|oars|anchors|campfires|smoke|soot|ash|embers|woodsmoke|steam|mist|fog|rain|snow|frost|wind|winds|surf|mud|muck|filth|dust|bells|drums|boots|hooves|wheels|rails|looms|axes|chains|muskets|spears|torches|candles|candlelight|lamps|lanterns|silk|rope|canvas|pens)\b/i;
const SENSORY_SCENE_VERB_RE = /\b(sealed|splashed|curled|clanged|tolled|rang|drummed|flickered|creaked|groaned|hissed|roared|cracked|shattered|rattled|thundered|pounded|hammered|scraped|scratched|dripped|seeped|oozed|poured|swept|whipped|howled|choked|glowed|gleamed|glinted|glittered|shimmered|blazed|drifted|hung|clung|stained|rotted|snapped|echoed|boomed|crept|slipped|lay|rose|swung|flapped|ripped|sucked|rustled|stretched|bound|bumped|lit)\b/i;
const BACKTRACK_COVER_S2_RE = /^(?:Outwardly|Publicly|Officially|On paper|To outsiders|To the public),?\s+/i;

const VERB_HINT_RX = /\b(was|were|is|are|had|have|has|did|came|went|made|built|wrote|read|left|turned|grew|rose|fell|drove|kept|held|sent|paid|lived|died|took|gave|fled|met|showed|proved|shaped|forced|pushed|pulled|passed|ruled|struck|won|lost|used|began|ended|stayed|stood|worked|carried|moved|signed|named|called|helped|fought|brought|found|opened|closed|broke|killed|saved|stopped|started|became|remained|reached|crossed|settled|created|claimed|argued|focused|depended|warned|joked|traced|pointed|stressed|seized|traded|granted|produced|challenged|sailed|steamed|captured|burned|carved|stitched|farmed|married|spoke|borrowed|invited|locked|arrested|operated|transformed|bought|rented|discharged|escaped|unloaded|relied|waited|sacked|sliced|dug|laid|packed|bent|learned|warmed|filled|buzzed|blamed|ignored|changed|explained|allowed|could|would|should|can|will|may|might)\b/i;

function isVerblessSloganOpener(s1) {
  const clean = s1.replace(/[.!?]+$/, '').trim();
  if (!/[,:—–]/.test(clean)) return false;
  const words = clean.split(/\s+/).filter(Boolean);
  return words.length > 0 && words.length <= 8 && !VERB_HINT_RX.test(clean);
}

function isAdjNounPastVerbOpener(s1) {
  const words = s1.split(/\s+/).filter(Boolean);
  if (words.length < 7) return false;
  const lead = words.slice(0, 9).join(' ');
  const legacyHit = /^(Damp|Sleek|Brass|Iron|Black|Heavy|Fire|Steaming|Cold|Warm|Thick|Grey|Bright|Pale|Deep|Soft|Loud|Quiet|Harsh|Salt|Tall|Red|Green|Dark|White|Wet|Dry|Wooden|Shallow|Cheap|Secret|Empty)\b/i.test(s1)
    && SENSORY_SCENE_VERB_RE.test(lead);
  const broadHit = SENSORY_SCENE_NOUN_RE.test(s1) && SENSORY_SCENE_VERB_RE.test(lead);
  return legacyHit || broadHit;
}

function hasDateAnchor(s) {
  return /\b(1\d{3}|20\d{2}|\d{2,4}\s*(?:BC|BCE|AD|CE)|AD\s+\d+|century|1[5-9]00s)\b/i.test(s);
}

function auditUnit(unitId, { strict = false } = {}) {
  const filePath = path.join(DATA_DIR, `${unitId}.json`);
  if (!fs.existsSync(filePath)) {
    return { unitId, errors: [`Missing data/${unitId}.json`], warnings: [], stats: {} };
  }
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const data = raw.data || raw;
  const lessons = Array.isArray(data.lessons) ? data.lessons : [];
  const floor = getFloorForUnit(unitId);

  const errors = [];
  const warnings = [];
  let totalBlocks = 0;
  let shortHooks = 0;
  let p2ShortTwists = 0;
  let primaryQuotes = 0;

  lessons.forEach((lesson, li) => {
    const blocks = Array.isArray(lesson.narrative_blocks) ? lesson.narrative_blocks : [];
    const lLabel = `L${li + 1} (${lesson.id || ''})`;
    let consecAdjNoun = 0;
    let consecInYear = 0;

    blocks.forEach((blk, bi) => {
      totalBlocks++;
      const bLabel = `${lLabel} B${bi + 1}`;
      const textStr = String(blk.text || '');
      const contentStr = blk.content !== undefined ? String(blk.content) : null;

      // 1. .text === .content parity
      if (contentStr !== null && stripProse(textStr) !== stripProse(contentStr)) {
        errors.push(`${bLabel}: .text and .content are out of sync`);
      }

      const plain = stripProse(textStr || contentStr || '');
      const wc = plain.split(/\s+/).filter(Boolean).length;

      // 2. Minimum word floor
      if (wc < floor) {
        errors.push(`${bLabel}: ${wc}w is below minimum floor (${floor}w)`);
      }

      const ps = ((textStr || contentStr || '').match(/<p[^>]*>.*?<\/p>/g) || [textStr || contentStr || '']).map(stripProse);
      const p1 = ps[0] || '';
      const s1 = (p1.match(/^[^.!?]+[.!?]/) || [p1])[0].trim();
      const s1Rest = p1.slice(s1.length).trim();
      const s2 = (s1Rest.match(/^[^.!?]+[.!?]/) || [s1Rest])[0].trim();
      const s1w = s1.split(/\s+/).filter(Boolean).length;
      if (s1w > 0 && s1w <= 8) shortHooks++;

      if (ps[1]) {
        const p2s1 = (ps[1].match(/^[^.!?]+[.!?]/) || [ps[1]])[0].trim();
        if (p2s1.split(/\s+/).filter(Boolean).length <= 8) p2ShortTwists++;
      }

      if (/[“”"]/.test(plain)) primaryQuotes++;
      const unquotedPlain = stripQuotedSpeech(plain);
      const isPrimary = KS1_UNITS.has(unitId) || KS2_UNITS.has(unitId);

      // 3. Opener & wording checks
      if (isVerblessSloganOpener(s1)) {
        const msg = `${bLabel}: Flag [verbless_slogan_opener] -> "${s1}"`;
        if (strict) errors.push(msg);
        else warnings.push(msg);
      }
      if (!isPrimary && isAdjNounPastVerbOpener(s1) && li === 0 && bi === 0 && !hasDateAnchor(s1)) {
        const msg = `${bLabel}: Flag [cold_sensory_unit_opener] -> "${s1}"`;
        if (strict) errors.push(msg);
        else warnings.push(msg);
      }
      if (!isPrimary && BACKTRACK_COVER_S2_RE.test(s2) && isAdjNounPastVerbOpener(s1)) {
        const msg = `${bLabel}: Flag [inverted_reveal_backtrack] -> S1="${s1}" | S2="${s2.slice(0, 70)}"`;
        if (strict) errors.push(msg);
        else warnings.push(msg);
      }
      for (const [tag, rx] of SLIP_PATTERNS) {
        if (tag === 'why_meta_opener') {
          if (rx.test(s1)) errors.push(`${bLabel}: Rhetorical "${s1.slice(0, 48)}" opener banned`);
        } else {
          const targetText = (tag === 'present_2p_slip' || tag === 'imperative_prose_opener')
            ? (isPrimary ? '' : unquotedPlain)
            : tag === 'ampersand'
              ? plain.replace(/\b(?:Bryant\s*&\s*May|Marks\s*&\s*Spencer|A&T|P&O|S&P|AT&T)\b/g, ' ')
              : plain;
          if (targetText && rx.test(targetText)) {
            const hit = targetText.match(rx)[0];
            const msg = `${bLabel}: Flag [${tag}] -> "${hit}"`;
            if (strict || tag === 'colloquial_dignity' || tag === 'ampersand') errors.push(msg);
            else warnings.push(msg);
          }
        }
      }

      // 4. Consecutive opener repetition
      if (!isPrimary && isAdjNounPastVerbOpener(s1)) {
        consecAdjNoun++;
        if (consecAdjNoun >= 2) {
          const msg = `${bLabel}: ${consecAdjNoun} consecutive synthetic sensory/object openers`;
          if (strict) errors.push(msg);
          else warnings.push(msg);
        }
      } else {
        consecAdjNoun = 0;
      }

      if (/^In\s+(?:AD\s+)?\d{3,4}\b/i.test(s1)) {
        consecInYear++;
        if (consecInYear >= 2) {
          const msg = `${bLabel}: ${consecInYear} consecutive "In [Year]" openers`;
          if (strict) errors.push(msg);
          else warnings.push(msg);
        }
      } else {
        consecInYear = 0;
      }
    });
  });

  // 5. Unit-level cadence & voice diversity (strict mode for new/unvoiced units)
  if (strict && totalBlocks >= 15) {
    if (shortHooks === 0) errors.push(`${unitId}: 0 short punchy opening hooks (<= 8w) across ${totalBlocks} blocks`);
    if (p2ShortTwists === 0) errors.push(`${unitId}: 0 short Paragraph-2 twists (<= 8w) across ${totalBlocks} blocks`);
    if (primaryQuotes === 0) errors.push(`${unitId}: 0 verified short primary quotes (“...”) woven into narrative`);
  }

  return {
    unitId,
    errors,
    warnings,
    stats: { totalBlocks, floor, shortHooks, p2ShortTwists, primaryQuotes },
  };
}

function main() {
  const args = process.argv.slice(2);
  const strict = args.includes('--strict');
  const all = args.includes('--all');
  const targets = all
    ? fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, ''))
        .filter((u) => {
          try {
            const j = JSON.parse(fs.readFileSync(path.join(DATA_DIR, `${u}.json`), 'utf8'));
            return Array.isArray((j.data || j).lessons);
          } catch (_) {
            return false;
          }
        })
    : args.filter((a) => !a.startsWith('--'));

  if (!targets.length) {
    console.error('Usage: node scripts/audit_narrative_craft.cjs <unit_id> [--strict] | --all');
    process.exit(1);
  }

  let totalErrors = 0;
  for (const uid of targets) {
    const res = auditUnit(uid, { strict });
    totalErrors += res.errors.length;
    const s = res.stats;
    if (res.errors.length === 0) {
      console.log(`✅ [CRAFT] ${uid}: PASS (${s.totalBlocks} blk, floor ${s.floor}w | hooks=${s.shortHooks} | P2twists=${s.p2ShortTwists} | quotes=${s.primaryQuotes}${res.warnings.length ? ` | ${res.warnings.length} warn` : ''})`);
    } else {
      console.log(`❌ [CRAFT] ${uid}: ${res.errors.length} error(s) (${s.totalBlocks} blk, floor ${s.floor}w | hooks=${s.shortHooks} | P2twists=${s.p2ShortTwists} | quotes=${s.primaryQuotes})`);
      res.errors.forEach((e) => console.log(`   - ${e}`));
    }
    if (!all && res.warnings.length) {
      res.warnings.forEach((w) => console.log(`   ⚠️ ${w}`));
    }
  }

  if (totalErrors > 0) {
    console.error(`\n❌ Narrative Craft Gate FAILED (${totalErrors} error(s)).`);
    process.exit(1);
  }
  console.log(`\n🎉 Narrative Craft Gate PASSED (${targets.length} unit(s), 0 error(s)).`);
}

main();
