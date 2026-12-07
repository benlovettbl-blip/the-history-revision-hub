// scripts/audit_model_calibration.cjs
// Automated Edexcel GCSE model-answer calibration gate grounded in
// data/calibration/examiner_memory_bank.json.
//
// Usage:
//   node scripts/audit_model_calibration.cjs --paper1
//   node scripts/audit_model_calibration.cjs --edexcel
//   node scripts/audit_model_calibration.cjs edexcel_medicine crime_punishment --strict

const fs = require('fs');
const path = require('path');

const PAPER1_UNITS = [
  'edexcel_medicine',
  'crime_punishment',
  'migrants_britain',
  'warfare_british_society',
];

const PAPER2_UNITS = [
  'cme_new',
  'gcse_cold_war',
  'american_west',
  'eee',
  'anglo_saxon_norman',
  'henry_viii_ministers',
  'richard_and_john',
];

const PAPER3_UNITS = [
  'weimar_nazi_germany',
  'usa',
  'russia_soviet_union',
];

const EDEXCEL_UNITS = [
  ...PAPER1_UNITS,
  ...PAPER2_UNITS,
  ...PAPER3_UNITS,
];

const AI_SHEEN_PATTERNS = [
  { label: 'etiology', rx: /\betiology\b/i },
  { label: 'manifestations', rx: /\bmanifestations?\b/i },
  { label: 'top-down relationship', rx: /\btop-down relationship\b/i },
  { label: 'overarching', rx: /\boverarching\b/i },
  { label: 'baseline punishment', rx: /\bbaseline punishments?\b/i },
  { label: 'criminalising rural survival', rx: /\bcriminalising rural survival\b/i },
  { label: 'holistic', rx: /\bholistic\b/i },
  { label: 'paradigm', rx: /\bparadigm\b/i },
  { label: 'hegemony', rx: /\bhegemony\b/i },
  { label: 'multifaceted', rx: /\bmultifaceted\b/i },
  { label: 'systemic framework', rx: /\bsystemic framework\b/i },
  { label: 'explanatory framework', rx: /\bexplanatory framework\b/i },
  { label: 'institutional monopoly', rx: /\binstitutional monopoly\b/i },
  { label: 'theological framework', rx: /\btheological framework\b/i },
];

function stripHtml(str) {
  return String(str || '')
    .replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

function countWords(str) {
  const s = stripHtml(str);
  if (!s) return 0;
  return s.split(/\s+/).filter(Boolean).length;
}

function splitParagraphs(str) {
  if (!str) return [];
  const normalized = String(str)
    .replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
    .replace(/(?:<br\s*\/?>\s*){2,}/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?p[^>]*>/gi, '\n\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ');
  return normalized
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

function parseMarks(q, ep) {
  if (typeof q.marks === 'number' && Number.isFinite(q.marks)) return q.marks;
  const raw = String(q.marks || q.tariff || ep?.tariff || q.type || '');
  const m = raw.match(/\b(2|4|6|8|12|16)\b/);
  return m ? Number(m[1]) : 0;
}

function detectStem(q, ep) {
  const marks = parseMarks(q, ep);
  const text = String(q.question || q.prompt || '');
  const qType = String(q.type || '').toLowerCase();
  const isInterp = /\binterpretation/i.test(text) || qType.includes('interp');

  if ((marks === 2 || marks === 4 || marks === 6) && (/\bfeatures?\b/i.test(text) || qType.includes('feature'))) {
    return 'edexcel_feature_2';
  }
  if (marks === 4) {
    if (/follow\s*up/i.test(text) || qType.includes('follow')) return 'edexcel_followup_4';
    if (/(?:similar|different|difference|differ|differed|changed)/i.test(text) && !isInterp) return 'edexcel_comparison_4';
    if (/consequence/i.test(text) || qType.includes('consequence')) return 'edexcel_consequence_4';
    if (/\binfer/i.test(text) || qType.includes('infer')) return 'edexcel_inference_4';
    if (isInterp && /(?:\bwhy\b|reason)/i.test(text)) return 'edexcel_interp_why_4';
    if (isInterp) return 'edexcel_interp_diff_4';
  }
  if (marks === 8) {
    if (/\buseful\b/i.test(text) || qType.includes('util')) return 'edexcel_utility_8';
    if (/narrative\s+account/i.test(text) || qType.includes('narrative')) return 'edexcel_narrative_8';
    if (/\bimportance\b/i.test(text) || qType.includes('importance')) return 'edexcel_importance_8';
    if (/consequence/i.test(text) || qType.includes('consequence')) return 'edexcel_consequence_4';
  }
  if (marks === 12) return 'edexcel_12m_explain';
  if (marks >= 16) {
    if (isInterp) return 'edexcel_interp_verdict_16';
    return 'edexcel_16m_agree';
  }
  return null;
}

function tierNumericRank(key, val) {
  const km = String(key).match(/(\d+)/);
  if (km) return Number(km[1]);
  const sm = String(val?.score || '').match(/(\d+)/);
  return sm ? Number(sm[1]) : 0;
}

function getOrderedTiers(modelTiers) {
  if (!modelTiers || typeof modelTiers !== 'object') return [];
  return Object.entries(modelTiers)
    .map(([key, val]) => ({ key, val, rank: tierNumericRank(key, val) }))
    .sort((a, b) => a.rank - b.rank);
}

function parseArgs(argv) {
  const flags = new Set();
  const positional = [];
  for (const a of argv.slice(2)) {
    if (a.startsWith('--')) flags.add(a);
    else positional.push(a);
  }
  let units = PAPER1_UNITS;
  if (positional.length > 0) units = positional;
  else if (flags.has('--edexcel')) units = EDEXCEL_UNITS;
  else if (flags.has('--paper3')) units = PAPER3_UNITS;
  else if (flags.has('--paper2')) units = PAPER2_UNITS;
  else if (flags.has('--paper1')) units = PAPER1_UNITS;

  return { units, strict: flags.has('--strict'), verbose: flags.has('--verbose') };
}

function main() {
  const memoryPath = path.join(__dirname, '..', 'data', 'calibration', 'examiner_memory_bank.json');
  const memoryBank = JSON.parse(fs.readFileSync(memoryPath, 'utf8'));
  const { units, strict, verbose } = parseArgs(process.argv);

  let grandTotal = 0;
  let grandPass = 0;
  const unitSummaries = [];

  for (const unitId of units) {
    const unitPath = path.join(__dirname, '..', 'data', `${unitId}.json`);
    if (!fs.existsSync(unitPath)) {
      console.error(`Missing unit file: ${unitPath}`);
      continue;
    }
    const unitData = JSON.parse(fs.readFileSync(unitPath, 'utf8'));

    let totalQ = 0;
    let passQ = 0;
    let topWcFails = 0;
    let midWcFails = 0;
    let lowWcFails = 0;
    let aiSheenHits = 0;
    let structFails = 0;
    let tierOrParityFails = 0;
    let unclassified = 0;

    const stemBuckets = {};
    const sampleIssues = [];

    for (const lesson of unitData.lessons || []) {
      const eps = Array.isArray(lesson.exam_practice)
        ? lesson.exam_practice
        : lesson.exam_practice
          ? [lesson.exam_practice]
          : [];

      for (const ep of eps) {
        const qs = ep.questions || (ep.question ? [ep] : []);
        for (let qIdx = 0; qIdx < qs.length; qIdx++) {
          const q = qs[qIdx];
          totalQ++;
          grandTotal++;

          const stem = detectStem(q, ep);
          const marks = parseMarks(q, ep);
          const qRef = `${lesson.id} Q${qIdx + 1}`;
          const issues = [];

          if (!stem || !memoryBank.stems[stem]) {
            unclassified++;
            issues.push(`unclassified_stem(marks=${marks})`);
            sampleIssues.push({ qRef, stem: stem || 'unknown', issues });
            continue;
          }

          const spec = memoryBank.stems[stem];
          const budget = spec.word_budget || {};
          const ordered = getOrderedTiers(q.model_tiers);

          if (!stemBuckets[stem]) {
            stemBuckets[stem] = {
              count: 0,
              topWc: [],
              midWc: [],
              lowWc: [],
              issues: 0,
              targetTop: null,
              targetMid: null,
            };
          }
          const bucket = stemBuckets[stem];
          bucket.count++;

          // Scholar tier or missing tiers
          const hasScholar = ordered.some(
            (t) => /scholar/i.test(t.key) || /scholar/i.test(String(t.val?.title || '')),
          );
          const expectedMinTiers = stem === 'edexcel_feature_2' ? 2 : 3;
          if (ordered.length < expectedMinTiers) {
            tierOrParityFails++;
            issues.push(`tiers=${ordered.length}(expect>=${expectedMinTiers})`);
          }
          if (hasScholar) {
            tierOrParityFails++;
            issues.push('scholar_tier');
          }

          if (ordered.length > 0) {
            const lowTier = ordered[0];
            const topTier = ordered[ordered.length - 1];
            const midTier = ordered.length >= 3 ? ordered[Math.floor(ordered.length / 2)] : null;

            const topText = topTier.val?.text || '';
            const midText = midTier ? midTier.val?.text || '' : '';
            const lowText = lowTier.val?.text || '';

            const topW = countWords(topText);
            const midW = midTier ? countWords(midText) : null;
            const lowW = countWords(lowText);
            const rootW = countWords(q.model || q.model_answer || '');

            bucket.topWc.push(topW);
            if (midW !== null) bucket.midWc.push(midW);
            bucket.lowWc.push(lowW);

            // Top/root model parity check
            if (rootW === 0 || Math.abs(rootW - topW) > 5) {
              tierOrParityFails++;
              issues.push(`model_parity(root=${rootW}w vs top=${topW}w)`);
            }

            // Word budget envelope check
            let topEnv = budget.top_tier;
            let midEnv = budget.mid_tier;
            let lowEnv = budget.low_tier;
            if (stem === 'edexcel_feature_2') {
              const qStr = String(q.question || '');
              const isCombinedPair =
                marks === 4 ||
                (/1\(a\)/i.test(qStr) && /1\(b\)/i.test(qStr)) ||
                /two features|each aspect/i.test(qStr);
              if (marks === 6) {
                topEnv = budget.bundled_6m_top || { min: 66, max: 130 };
                lowEnv = budget.bundled_6m_low || { min: 25, max: 58 };
              } else if (isCombinedPair) {
                topEnv = { min: 50, max: 75 };
                lowEnv = { min: 20, max: 44 };
              }
            } else if (stem === 'edexcel_consequence_4' && marks === 8) {
              topEnv = { min: 96, max: 150 };
              midEnv = { min: 50, max: 90 };
              lowEnv = { min: 28, max: 50 };
            }
            bucket.targetTop = `${topEnv.min}-${topEnv.max}w`;
            if (midEnv) bucket.targetMid = `${midEnv.min}-${midEnv.max}w`;

            if (topEnv && (topW < topEnv.min || topW > topEnv.max)) {
              topWcFails++;
              issues.push(`top_wc(${topW}w vs ${topEnv.min}-${topEnv.max}w)`);
            }
            if (midW !== null && midEnv) {
              if (midW < midEnv.min || midW > midEnv.max) {
                midWcFails++;
                issues.push(`mid_wc(${midW}w vs ${midEnv.min}-${midEnv.max}w)`);
              }
            }
            if (ordered.length >= 2 && lowEnv) {
              if (lowW < lowEnv.min || lowW > lowEnv.max) {
                lowWcFails++;
                issues.push(`low_wc(${lowW}w vs ${lowEnv.min}-${lowEnv.max}w)`);
              }
            }

            // Lazy examiner meta-placeholder check in low/mid tiers
            const metaRx = /\bIdentifies\b.+\bwithout adding supporting historical detail\b/i;
            if (metaRx.test(stripHtml(lowText)) || metaRx.test(stripHtml(midText))) {
              structFails++;
              issues.push('meta_placeholder_tier');
            }

            // AI sheen check on top tier
            const plainTop = stripHtml(topText);
            const sheenMatches = AI_SHEEN_PATTERNS.filter((p) => p.rx.test(plainTop)).map((p) => p.label);
            if (stem !== 'edexcel_utility_8' && stem !== 'edexcel_interp_verdict_16') {
              const ownKnowRx = /\bfrom\s+(?:my\s+|our\s+)?own\s+knowledge\b/i;
              if (ownKnowRx.test(plainTop) || ownKnowRx.test(stripHtml(midText))) {
                sheenMatches.push('own_knowledge_meta');
              }
            }
            if (sheenMatches.length > 0) {
              aiSheenHits++;
              issues.push(`ai_sheen(${sheenMatches.join(',')})`);
            }

            // Structural checks on top tier
            const paras = splitParagraphs(topText);
            if (stem === 'edexcel_12m_explain') {
              if (paras.length !== 3) {
                structFails++;
                issues.push(`12m_paras=${paras.length}(expect 3)`);
              }
              const linkHits = paras.filter((p) =>
                /(?:Therefore|Consequently|As a result|This meant|Thus)\b/i.test(p),
              ).length;
              if (linkHits < 2) {
                structFails++;
                issues.push(`12m_wrap_links=${linkHits}/3`);
              }
            } else if (stem === 'edexcel_16m_agree') {
              if (paras.length < 4) {
                structFails++;
                issues.push(`16m_paras=${paras.length}(expect >=4 for intro+3 aspects+conc)`);
              }
            } else if (stem === 'edexcel_interp_verdict_16') {
              if (paras.length < 4) {
                structFails++;
                issues.push(`q3d_paras=${paras.length}(expect >=4)`);
              }
              if (!/\bInterpretation\s+1\b/i.test(plainTop) || !/\bInterpretation\s+2\b/i.test(plainTop)) {
                structFails++;
                issues.push('q3d_missing_both_interps');
              }
            } else if (stem === 'edexcel_utility_8') {
              if (/(?:Together,\s*both\s+sources|Overall,\s*Source\s+[AB]\s+is\s+more\s+useful)/i.test(plainTop)) {
                structFails++;
                issues.push('8m_utility_unneeded_comparison');
              }
            }
          }

          if (issues.length === 0) {
            passQ++;
            grandPass++;
          } else {
            bucket.issues++;
            if (verbose || sampleIssues.length < 18) {
              sampleIssues.push({ qRef, stem, issues });
            }
          }
        }
      }
    }

    unitSummaries.push({
      unitId,
      totalQ,
      passQ,
      topWcFails,
      midWcFails,
      lowWcFails,
      aiSheenHits,
      structFails,
      tierOrParityFails,
      unclassified,
      stemBuckets,
      sampleIssues,
    });
  }

  console.log('\n==========================================================================================');
  console.log('EDEXCEL CALIBRATION AUDIT SUMMARY (against data/calibration/examiner_memory_bank.json)');
  console.log('==========================================================================================');
  console.log(
    'Unit'.padEnd(25),
    'Pass'.padStart(7),
    'TopWC'.padStart(7),
    'MidWC'.padStart(7),
    'LowWC'.padStart(7),
    'AISheen'.padStart(8),
    'Struct'.padStart(8),
    'Tier/Par'.padStart(9),
  );
  console.log('-'.repeat(90));

  for (const s of unitSummaries) {
    console.log(
      s.unitId.padEnd(25),
      `${s.passQ}/${s.totalQ}`.padStart(7),
      String(s.topWcFails).padStart(7),
      String(s.midWcFails).padStart(7),
      String(s.lowWcFails).padStart(7),
      String(s.aiSheenHits).padStart(8),
      String(s.structFails).padStart(8),
      String(s.tierOrParityFails).padStart(9),
    );
  }

  const avg = (arr) => (arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : '-');
  const rng = (arr) => (arr.length ? `${Math.min(...arr)}-${Math.max(...arr)}w (avg ${avg(arr)}w)` : '-');

  for (const s of unitSummaries) {
    console.log(`\n--- ${s.unitId} Stem Breakdown (${s.passQ}/${s.totalQ} passing) ---`);
    for (const [stem, b] of Object.entries(s.stemBuckets)) {
      console.log(
        `  ${stem.padEnd(22)} n=${String(b.count).padStart(2)} fails=${String(b.issues).padStart(2)} | Top: ${rng(b.topWc)} [target ${b.targetTop || '-'}] | Mid: ${rng(b.midWc)} [target ${b.targetMid || '-'}]`,
      );
    }
    if (s.sampleIssues.length > 0) {
      const toShow = verbose ? s.sampleIssues : s.sampleIssues.slice(0, 6);
      console.log(`  ${verbose ? 'All failing questions' : 'Top sample flags (showing up to 6)'}:`);
      for (const item of toShow) {
        console.log(`    • ${item.qRef} (${item.stem}): ${item.issues.join(' | ')}`);
      }
    }
  }

  console.log(`\nOVERALL: ${grandPass}/${grandTotal} questions pass all calibration gates.`);
  if (strict && grandPass < grandTotal) {
    process.exit(1);
  }
}

main();
