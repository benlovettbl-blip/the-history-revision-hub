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
  'spain_new_world',
  'british_america',
  'eee',
  'anglo_saxon_norman',
  'henry_viii_ministers',
  'richard_and_john',
];

const PAPER3_UNITS = [
  'weimar_nazi_germany',
  'usa',
  'russia_soviet_union',
  'maos_china',
];

const EDEXCEL_UNITS = [
  ...PAPER1_UNITS,
  ...PAPER2_UNITS,
  ...PAPER3_UNITS,
];

const AQA_UNITS = [
  'aqa_germany',
  'aqa_america_opportunity',
  'aqa_conflict_ww1',
  'aqa_conflict_interwar',
  'aqa_conflict_asia',
  'aqa_cold_war',
  'aqa_health_people',
  'aqa_power_people',
  'aqa_migration_empires',
  'aqa_elizabethan_england',
  'aqa_norman_england',
];

const OCR_UNITS = [
  'ocr_persian_empire',
  'ocr_foundations_of_rome',
  'ocr_alexander',
  'ocr_cleopatra',
];

const CIE_UNITS = [
  'cie_20c_core',
  'cie_germany',
  'cie_russia',
  'cie_usa',
  'cie_ww1',
];

const IGCSE_EDEXCEL_UNITS = [
  'igcse_edexcel_germany',
  'igcse_edexcel_cold_war',
  'igcse_edexcel_ussr',
  'igcse_edexcel_usa',
  'igcse_edexcel_medicine',
  'igcse_edexcel_ww1',
];

const KS3_Y7_UNITS = new Set([
  'medieval_england',
  'ks3_migration_britain',
  'medieval_world_connected',
  'monarchy_religion_power',
  'water_and_sanitation',
  'first_british_empire',
  'industrialisation_and_empire',
  'pre_1066_britain',
  'medieval_lives_and_wars',
]);

const KS3_Y8_UNITS = new Set([
  'age_of_revolutions',
  'second_british_empire',
  'stuarts_civil_war',
  'australia',
  'great_war',
  'great_war_part2',
  'early_modern_empires',
  'ks3_local_history_detective',
]);

const KS3_Y9_UNITS = new Set([
  'interwar_ww2',
  'the_shoah',
  'cold_war',
  'us_civil_rights',
  'post_war_britain',
  'russia_china_revolutions',
]);

const KS3_UNITS = [
  ...KS3_Y7_UNITS,
  ...KS3_Y8_UNITS,
  ...KS3_Y9_UNITS,
];

const KS3_UNIT_SET = new Set(KS3_UNITS);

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

const EXPANDED_LLM_SHEEN_RX = /\b(nuanced|glittering|undeniably|unquestionably|wrecking ball|trailblazers?|(?<!Bayeux\s)tapestry|catalysed|catalyzed|galvanised|galvanized|cornerstone|bedrock|monolithic|indispensable)\b/gi;
const OCR_CHAPTER_CITATION_RX = /\b(?:Plutarch|Arrian|Diodorus(?:\s+Siculus)?|Herodotus|Livy|Suetonius|Dio|Cicero|Virgil|Horace|Tacitus|Polybius|Appian|Velleius|Thucydides|Xenophon|Aeschylus|Justin|Ctesias)\s+(?:Life\s+of\s+\w+\s+)?\d+(?:\.\d+)?(?:[–-]\d+(?:\.\d+)?)?/;
const LOWERCASE_AFTER_PERIOD_RX = /(?<!\.)(?<!\b[A-Z])(?<!\ba\.m)(?<!\bp\.m)(?<!\bD\.C)(?<!\bU\.S)(?<!\bU\.K)(?<!\b(?:e\.g|i\.e|vs|Mr|Mrs|Dr|St|No|Rev|Prof|Gen|Col|Capt|Lt|Sgt|Jr|Sr|c|p|pp|etc|fig|vol|ch|v))\.\s+[a-z]{2,}\b/;

const KS3_EXTRA_SHEEN_PATTERNS = [
  { label: 'combined-arms', rx: /\bcombined-arms\b/i },
  { label: 'pragmatic wartime cooperation', rx: /\bpragmatic wartime cooperation\b/i },
  { label: 'facade of unity', rx: /\bfacade of unity\b/i },
  { label: 'diplomatic consensus', rx: /\bdiplomatic consensus\b/i },
  { label: 'nuclear monopoly', rx: /\bnuclear monopoly\b/i },
  { label: 'unyielding posture', rx: /\bunyielding posture\b/i },
  { label: 'hostile spheres of influence', rx: /\bhostile spheres of influence\b/i },
  { label: 'final rupture', rx: /\bfinal rupture\b/i },
  { label: 'fiscal', rx: /\bfiscal\b/i },
  { label: 'syndicate', rx: /\bsyndicate\b/i },
  { label: 'bullion', rx: /\bbullion\b/i },
  { label: 'enclaves', rx: /\benclaves?\b/i },
  { label: 'bastions', rx: /\bbastions?\b/i },
  { label: 'pamphleteers', rx: /\bpamphleteers?\b/i },
  { label: 'clamour', rx: /\bclamour\b/i },
  { label: 'outsourcing', rx: /\boutsourcing\b/i },
  { label: 'austerity', rx: /\bausterity\b/i },
  { label: 'titulary', rx: /\btitulary\b/i },
  { label: 'supine', rx: /\bsupine\b/i },
  { label: 'corvee', rx: /\bcorv[eé]e\b/i },
  { label: 'grandees', rx: /\bgrandees?\b/i },
  { label: 'remission', rx: /\bremission\b/i },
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
  const m = raw.match(/\b(2|4|5|6|7|8|9|10|12|15|16|20|25)\b/);
  return m ? Number(m[1]) : 0;
}

function detectStem(q, ep, unitId = '') {
  const marks = parseMarks(q, ep);
  const text = String(q.question || q.prompt || '');
  const titleStr = String(q.title || '');
  const qType = String(q.type || q.question_type || '').toLowerCase();

  if (KS3_UNIT_SET.has(String(unitId))) {
    const combined = `${titleStr} ${qType} ${text}`;
    if (/two_features|two key features|describe\s+(?:one|two)\s+(?:key\s+)?features?/i.test(combined)) {
      return 'ks3_two_features';
    }
    if (/one\s+consequence|one\s+way|short\s+explanation|short\s+comparison/i.test(combined)) {
      return 'ks3_short_explain';
    }
    if (/narrative|narrative_account/i.test(`${titleStr} ${qType}`)) {
      return 'ks3_narrative';
    }
    if (/causal\s+explanation|2\s*peel|explain\s+why/i.test(combined)) {
      return 'ks3_causal_explain';
    }
    if (/how\s+far|judgement|evaluative|big\s+question|capstone\s+verdict|essay|to\s+what\s+extent/i.test(combined)) {
      return 'ks3_judgement_essay';
    }
    if (/source|useful|inference|interpretation|clash\s+of\s+historians|ragatz|beckles/i.test(combined)) {
      return 'ks3_source_interp';
    }
    return 'ks3_short_explain';
  }

  if (String(unitId).startsWith('cie_')) {
    const cieKnown = new Set([
      'cie_p1_describe_4',
      'cie_p1_explain_6',
      'cie_p1_agree_10',
      'cie_p2_source_7',
      'cie_p2_hypothesis_9',
      'cie_p4_account_15',
      'cie_p4_discuss_25',
    ]);
    if (cieKnown.has(qType)) return qType;
    if (marks === 4) return 'cie_p1_describe_4';
    if (marks === 6) return 'cie_p1_explain_6';
    if (marks === 10) return 'cie_p1_agree_10';
    if (marks === 7 || marks === 8) return 'cie_p2_source_7';
    if (marks === 9 || marks === 12) return 'cie_p2_hypothesis_9';
    if (marks === 15) return 'cie_p4_account_15';
    if (marks === 25) return 'cie_p4_discuss_25';
    return null;
  }

  if (String(unitId).startsWith('igcse_edexcel_')) {
    const igKnown = new Set([
      'igcse_edexcel_impression_6',
      'igcse_edexcel_effects_8',
      'igcse_edexcel_essay_16',
      'igcse_edexcel_features_6',
      'igcse_edexcel_crossref_8',
      'igcse_edexcel_interp_16',
      'igcse_edexcel_compare_6',
      'igcse_edexcel_causes_8',
    ]);
    if (igKnown.has(qType)) return qType;
    if (marks === 6) {
      if (/impression/i.test(text)) return 'igcse_edexcel_impression_6';
      if (/similar|different|difference|compare/i.test(text)) return 'igcse_edexcel_compare_6';
      return 'igcse_edexcel_features_6';
    }
    if (marks === 8) {
      if (/support|source/i.test(text)) return 'igcse_edexcel_crossref_8';
      if (/effect/i.test(text)) return 'igcse_edexcel_effects_8';
      return 'igcse_edexcel_causes_8';
    }
    if (marks >= 16) {
      if (/source|interpretation|extract/i.test(text)) return 'igcse_edexcel_interp_16';
      return 'igcse_edexcel_essay_16';
    }
    return null;
  }

  if (String(unitId).startsWith('ocr_')) {
    const ocrKnown = new Set([
      'ocr_discrete_4',
      'ocr_outline_6',
      'ocr_passage_10',
      'ocr_passage_15',
      'ocr_period_essay_20',
      'ocr_discrete_5',
      'ocr_source_learn_5',
      'ocr_source_accuracy_5',
      'ocr_depth_explain_10',
      'ocr_depth_essay_20',
    ]);
    if (ocrKnown.has(qType)) return qType;
    if (marks === 4) return 'ocr_discrete_4';
    if (marks === 6) return 'ocr_outline_6';
    if (marks === 15) return 'ocr_passage_15';
    if (marks === 5) {
      if (/how\s+(?:accurate|reliable|useful)/i.test(text)) return 'ocr_source_accuracy_5';
      if (/what\s+can\s+(?:we|you|historians?)\s+learn/i.test(text)) return 'ocr_source_learn_5';
      return 'ocr_discrete_5';
    }
    if (marks === 10) {
      if (/passage\s+a/i.test(text) || /what\s+can\s+we\s+learn/i.test(text)) return 'ocr_passage_10';
      return 'ocr_depth_explain_10';
    }
    if (marks === 20) {
      return unitId === 'ocr_alexander' || unitId === 'ocr_cleopatra' ? 'ocr_depth_essay_20' : 'ocr_period_essay_20';
    }
    return null;
  }

  if (String(unitId).startsWith('aqa_')) {
    const aqaKnown = new Set([
      'aqa_interp_diff_4',
      'aqa_interp_why_4',
      'aqa_interp_convincing_8',
      'aqa_describe_4',
      'aqa_in_what_ways_8',
      'aqa_two_bullets_12',
      'aqa_source_know_4',
      'aqa_utility_12',
      'aqa_account_8',
      'aqa_essay_16_spag',
      'aqa_utility_8',
      'aqa_significance_8',
      'aqa_compare_8',
      'aqa_factors_16_spag',
      'aqa_interpretation_8',
      'aqa_importance_8',
      'aqa_historic_env_16',
    ]);
    if (aqaKnown.has(qType)) return qType;
    if (marks === 4) {
      if (/differ/i.test(text)) return 'aqa_interp_diff_4';
      if (/why\s+might/i.test(text)) return 'aqa_interp_why_4';
      if (/how\s+do\s+you\s+know/i.test(text)) return 'aqa_source_know_4';
      return 'aqa_describe_4';
    }
    if (marks === 8) {
      if (/more\s+convincing/i.test(text)) return 'aqa_interp_convincing_8';
      if (/how\s+convincing/i.test(text)) return 'aqa_interpretation_8';
      if (/in\s+what\s+ways\s+were\s+the\s+lives/i.test(text)) return 'aqa_in_what_ways_8';
      if (/write\s+an\s+account/i.test(text)) return 'aqa_account_8';
      if (/\buseful\b/i.test(text)) return 'aqa_utility_8';
      if (/significance/i.test(text)) return 'aqa_significance_8';
      if (/compare|similar|different/i.test(text)) return 'aqa_compare_8';
      if (/important\s+about/i.test(text)) return 'aqa_importance_8';
    }
    if (marks === 12) {
      return /\buseful\b/i.test(text) ? 'aqa_utility_12' : 'aqa_two_bullets_12';
    }
    if (marks >= 16) {
      if (/historic\s+environment|study\s+of/i.test(text)) return 'aqa_historic_env_16';
      if (/main\s+factor/i.test(text)) return 'aqa_factors_16_spag';
      return 'aqa_essay_16_spag';
    }
    return null;
  }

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
  if (key === 'tier_building') return 1;
  if (key === 'tier_developing') return 2;
  if (key === 'tier_top') return 3;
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
  else if (flags.has('--ks3')) units = KS3_UNITS;
  else if (flags.has('--cie')) units = CIE_UNITS;
  else if (flags.has('--igcse-edexcel')) units = IGCSE_EDEXCEL_UNITS;
  else if (flags.has('--ocr')) units = OCR_UNITS;
  else if (flags.has('--aqa')) units = AQA_UNITS;
  else if (flags.has('--edexcel')) units = EDEXCEL_UNITS;
  else if (flags.has('--paper3')) units = PAPER3_UNITS;
  else if (flags.has('--paper2')) units = PAPER2_UNITS;
  else if (flags.has('--paper1')) units = PAPER1_UNITS;

  return {
    units,
    strict: flags.has('--strict'),
    verbose: flags.has('--verbose'),
    labsOnly: flags.has('--labs'),
    includeLabs: flags.has('--labs') || flags.has('--aqa') || units.some((u) => String(u).startsWith('aqa_')),
  };
}

/**
 * Automated calibration guard for interactive exam labs & drill UI in src/ + HE JSONs.
 * Enforces the Single-Sentence Level Ceiling Rule and empirical G00574 Level 4 word floors
 * so interactive skills labs cannot grade-inflate short snippets or under-length models.
 */
function auditInteractiveExamLabs(rootDir) {
  const issues = [];
  const srcDir = path.join(rootDir, 'src');
  const targetJsFiles = [];

  if (fs.existsSync(srcDir)) {
    for (const name of fs.readdirSync(srcDir)) {
      if (/skills_lab\.js$|aqa_historic_environment\.js$/i.test(name)) {
        targetJsFiles.push(path.join(srcDir, name));
      }
    }
    const capRulesPath = path.join(srcDir, 'engine', 'examiner_cap_rules.js');
    if (fs.existsSync(capRulesPath)) targetJsFiles.push(capRulesPath);
  }

  const OVERGRADE_PATTERNS = [
    {
      label: 'single_snippet_level_inflation',
      rx: /\b(?:Scores|Hits|Earns|Reaches|Gets)\s+Level\s*[34]\b/i,
    },
    {
      label: 'single_snippet_top_band_claim',
      rx: /\b(?:Top-band\s+Level\s*4\s+(?:finish|answer|account)|Level\s*4\s+analytical\s+account)!/i,
    },
    {
      label: 'single_para_hits_level4_label',
      rx: /Why this hits Level 4:/i,
    },
  ];

  const FEEDBACK_LINE_RX = /(?:why|feedback|cappedLine|watchLine|drillVerdict)\s*:|Why this hits Level 4:/i;

  for (const filePath of targetJsFiles) {
    const rel = path.relative(rootDir, filePath).replace(/\\/g, '/');
    const raw = fs.readFileSync(filePath, 'utf8');
    const lines = raw.split(/\r?\n/);

    lines.forEach((line, idx) => {
      if (!FEEDBACK_LINE_RX.test(line)) return;
      for (const pat of OVERGRADE_PATTERNS) {
        if (pat.rx.test(line)) {
          issues.push(`${rel}:${idx + 1} [${pat.label}] ${line.trim().slice(0, 120)}`);
        }
      }
    });

    // Enforce empirical G00574 Level 4 minimum word counts on interactive full comparison models
    const l4LiteralRx = /\b(q[1-4]L4)\s*:\s*(['"`])((?:\\.|(?!\2)[\s\S])*)\2/g;
    let match;
    while ((match = l4LiteralRx.exec(raw)) !== null) {
      const key = match[1];
      const text = match[3].replace(/\\n/g, '\n');
      const wc = countWords(text);
      const is16m = key === 'q4L4';
      const minW = is16m ? 340 : 180;
      const paraCount = text.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length;
      if (wc < minW) {
        issues.push(`${rel} [${key}_under_g00574_l4_floor] ${wc}w < ${minW}w minimum`);
      }
      if (!is16m && paraCount < 2) {
        issues.push(`${rel} [${key}_single_paragraph] Level 4 8-mark model must be >=2 paragraphs (found ${paraCount})`);
      }
    }
  }

  // Audit Historic Environment Tour-Guide Trap single-paragraph score claims
  const heDir = path.join(rootDir, 'public', 'data', 'aqa_historic_environments');
  let heChecked = 0;
  if (fs.existsSync(heDir)) {
    for (const f of fs.readdirSync(heDir).filter((x) => x.endsWith('.json'))) {
      const full = path.join(heDir, f);
      const data = JSON.parse(fs.readFileSync(full, 'utf8'));
      const trap = data.trap_vs_upgrade;
      if (!trap) continue;
      heChecked++;
      const pWc = countWords(trap.level4Paragraph || '');
      const title = String(trap.level4Title || '');
      if (pWc < 300 && /(?:13|14|15|16)\s*[–-]\s*16\/16|\b16\/16\b/.test(title)) {
        issues.push(
          `public/data/aqa_historic_environments/${f} [single_para_16m_score_inflation] title "${title}" claims full 16m score on a ${pWc}w paragraph`,
        );
      }
    }
  }

  return {
    checkedJsFiles: targetJsFiles.length,
    checkedHeFiles: heChecked,
    issues,
  };
}

function main() {
  const rootDir = path.join(__dirname, '..');
  const memoryPath = path.join(rootDir, 'data', 'calibration', 'examiner_memory_bank.json');
  const memoryBank = JSON.parse(fs.readFileSync(memoryPath, 'utf8'));
  const { units, strict, verbose, labsOnly, includeLabs } = parseArgs(process.argv);

  if (labsOnly) {
    const labRes = auditInteractiveExamLabs(rootDir);
    console.log('\n==========================================================================================');
    console.log('INTERACTIVE EXAM LAB & DRILL CALIBRATION GUARD (src/ + AQA HE Studios)');
    console.log('==========================================================================================');
    console.log(
      `Checked ${labRes.checkedJsFiles} interactive src/ exam-lab file(s) & ${labRes.checkedHeFiles} AQA Historic Environment JSON(s) | Issues: ${labRes.issues.length}`,
    );
    if (labRes.issues.length > 0) {
      for (const item of labRes.issues) console.log(`  ❌ ${item}`);
      if (strict) process.exit(1);
    } else {
      console.log('✅ PASSED — 0 single-sentence level inflation flags, 0 under-floor Level 4 models, 0 inflated single-paragraph score claims.');
    }
    return;
  }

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
    let bracketWarn = 0;
    let expandedSheenWarn = 0;

    const stemBuckets = {};
    const sampleIssues = [];

    const isKs3Unit = KS3_UNIT_SET.has(unitId);

    for (const lesson of unitData.lessons || []) {
      const itemGroups = isKs3Unit
        ? [
            {
              ep: { isKs3TaskGroup: true },
              qs: Array.isArray(lesson.tasks) ? lesson.tasks : lesson.tasks ? [lesson.tasks] : [],
            },
          ]
        : (Array.isArray(lesson.exam_practice)
            ? lesson.exam_practice
            : lesson.exam_practice
              ? [lesson.exam_practice]
              : []
          ).map((ep) => ({
            ep,
            qs: ep.questions || (ep.question ? [ep] : []),
          }));

      for (const { ep, qs } of itemGroups) {
        for (let qIdx = 0; qIdx < qs.length; qIdx++) {
          const q = qs[qIdx];
          totalQ++;
          grandTotal++;

          const stem = detectStem(q, ep, unitId);
          const marks = parseMarks(q, ep);
          const qRef = isKs3Unit ? `${lesson.id} Task${qIdx + 1}` : `${lesson.id} Q${qIdx + 1}`;
          const issues = [];
          const spec =
            (memoryBank.stems && memoryBank.stems[stem]) ||
            (memoryBank.cie_stems && memoryBank.cie_stems[stem]) ||
            (memoryBank.igcse_edexcel_stems && memoryBank.igcse_edexcel_stems[stem]) ||
            (memoryBank.aqa_stems && memoryBank.aqa_stems[stem]) ||
            (memoryBank.ocr_stems && memoryBank.ocr_stems[stem]) ||
            (memoryBank.ks3_stems && memoryBank.ks3_stems[stem]);

          if (!stem || !spec) {
            unclassified++;
            issues.push(`unclassified_stem(marks=${marks})`);
            sampleIssues.push({ qRef, stem: stem || 'unknown', issues });
            continue;
          }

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
          if (isKs3Unit && ordered.length === 3) {
            const ks3KeysOk =
              ordered[0].key === 'tier_building' &&
              ordered[1].key === 'tier_developing' &&
              ordered[2].key === 'tier_top';
            const ks3TitlesOk =
              ordered[0].val?.title === 'Building' &&
              ordered[1].val?.title === 'Developing' &&
              ordered[2].val?.title === 'Top Model ★';
            if (!ks3KeysOk || !ks3TitlesOk) {
              tierOrParityFails++;
              issues.push('ks3_tier_labels');
            }
          }

          const rootModelText = String(q.model || q.model_answer || '');
          const hasRootFallback = ordered.length === 0 && countWords(rootModelText) > 0;

          if (ordered.length > 0 || hasRootFallback) {
            const lowTier = ordered.length > 0 ? ordered[0] : null;
            const topTier = ordered.length > 0 ? ordered[ordered.length - 1] : null;
            const midTier = ordered.length >= 3 ? ordered[Math.floor(ordered.length / 2)] : null;

            const extractTierText = (t) => (typeof t?.val === 'string' ? t.val : t?.val?.text || '');
            const topText = ordered.length > 0 ? extractTierText(topTier) : rootModelText;
            const midText = midTier ? extractTierText(midTier) : '';
            const lowText = lowTier ? extractTierText(lowTier) : '';

            const topW = countWords(topText);
            const midW = midTier ? countWords(midText) : null;
            const lowW = lowTier ? countWords(lowText) : null;
            const rootW = countWords(rootModelText);

            bucket.topWc.push(topW);
            if (midW !== null) bucket.midWc.push(midW);
            if (lowW !== null) bucket.lowWc.push(lowW);

            // Top/root model parity check (when tiers exist)
            if (ordered.length > 0 && (rootW === 0 || Math.abs(rootW - topW) > 5)) {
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
            } else if (stem === 'ks3_two_features' && /describe\s+one\s+(?:key\s+)?feature/i.test(String(q.question || q.prompt || ''))) {
              topEnv = budget.single_feature_top;
              midEnv = budget.single_feature_mid;
              lowEnv = budget.single_feature_low;
            } else if ((stem === 'ks3_narrative' || stem === 'ks3_causal_explain') && KS3_Y9_UNITS.has(unitId)) {
              topEnv = budget.y9_top_tier || topEnv;
              midEnv = budget.y9_mid_tier || midEnv;
              lowEnv = budget.y9_low_tier || lowEnv;
            }
            if (topEnv) bucket.targetTop = `${topEnv.min}-${topEnv.max}w`;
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
            if (ordered.length >= 2 && lowW !== null && lowEnv) {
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
            const sheenPatterns = isKs3Unit
              ? [...AI_SHEEN_PATTERNS, ...KS3_EXTRA_SHEEN_PATTERNS]
              : AI_SHEEN_PATTERNS;
            const sheenMatches = sheenPatterns.filter((p) => p.rx.test(plainTop)).map((p) => p.label);
            const allowOwnKnowledgeMeta = new Set([
              'edexcel_utility_8',
              'edexcel_interp_verdict_16',
              'aqa_source_know_4',
              'aqa_utility_12',
              'aqa_utility_8',
              'aqa_interp_convincing_8',
              'aqa_interpretation_8',
              'ocr_passage_10',
              'ocr_passage_15',
              'ocr_source_accuracy_5',
              'ocr_depth_essay_20',
              'cie_p2_source_7',
              'cie_p2_hypothesis_9',
              'igcse_edexcel_crossref_8',
              'igcse_edexcel_interp_16',
            ]);
            if (!allowOwnKnowledgeMeta.has(stem)) {
              const ownKnowRx = /\bfrom\s+(?:my\s+|our\s+)?own\s+knowledge\b/i;
              if (ownKnowRx.test(plainTop) || ownKnowRx.test(stripHtml(midText))) {
                sheenMatches.push('own_knowledge_meta');
              }
            }
            if (sheenMatches.length > 0) {
              aiSheenHits++;
              issues.push(`ai_sheen(${sheenMatches.join(',')})`);
            }

            // Phase 2A & 2B hard checks across ALL tiers (and root model): OCR chapter citations, lowercase-after-period, bracket_in_essay (>=8m), and expanded_llm_sheen
            const allProseChecks = [
              ...ordered.map((tierObj) => ({ label: tierObj.key, text: stripHtml(extractTierText(tierObj)) })),
              ...(countWords(rootModelText) > 0 ? [{ label: 'root', text: stripHtml(rootModelText) }] : []),
            ];
            for (const entry of allProseChecks) {
              const tPlain = entry.text;
              if (String(unitId).startsWith('ocr_') && OCR_CHAPTER_CITATION_RX.test(tPlain)) {
                structFails++;
                issues.push(`ocr_chapter_citation(${entry.label})`);
              }
              if (LOWERCASE_AFTER_PERIOD_RX.test(tPlain)) {
                structFails++;
                issues.push(`lowercase_after_period(${entry.label})`);
              }
              if (marks >= 8 && /\([^)]+\)/.test(tPlain)) {
                bracketWarn++;
                structFails++;
                issues.push(`bracket_in_essay(${entry.label})`);
              }
              EXPANDED_LLM_SHEEN_RX.lastIndex = 0;
              if (EXPANDED_LLM_SHEEN_RX.test(tPlain)) {
                expandedSheenWarn++;
                aiSheenHits++;
                const matched = [...new Set((tPlain.match(EXPANDED_LLM_SHEEN_RX) || []).map((m) => m.toLowerCase()))];
                issues.push(`expanded_llm_sheen(${entry.label}:${matched.join(',')})`);
              }
              EXPANDED_LLM_SHEEN_RX.lastIndex = 0;
            }

            // AQA SPaG placement check (SPaG +4 ONLY on 1B Q4 & 2A Q4; 0 on 1A Q6 & 2B Q4)
            if (String(unitId).startsWith('aqa_') && typeof spec.spag_marks === 'number') {
              const hasSpagField = typeof q.spag_marks === 'number';
              if (spec.spag_marks === 0 && ((hasSpagField && q.spag_marks > 0) || /\+\s*4\s*SPaG/i.test(String(q.tariff || '')))) {
                structFails++;
                issues.push('aqa_unexpected_spag');
              } else if (spec.spag_marks === 4 && hasSpagField && q.spag_marks !== 4) {
                structFails++;
                issues.push('aqa_missing_spag');
              }
            }

            // OCR SPaG placement check (SPaG +5 ONLY on ocr_period_essay_20; 0 on ocr_depth_essay_20 & all others)
            if (String(unitId).startsWith('ocr_') && typeof spec.spag_marks === 'number') {
              const hasSpagField = typeof q.spag_marks === 'number';
              if (spec.spag_marks === 0 && ((hasSpagField && q.spag_marks > 0) || /\+\s*5\s*SPaG/i.test(String(q.tariff || '')))) {
                structFails++;
                issues.push('ocr_unexpected_spag');
              } else if (spec.spag_marks === 5 && (!hasSpagField || q.spag_marks !== 5)) {
                structFails++;
                issues.push('ocr_missing_spag');
              }
            }

            // Cambridge IGCSE & Edexcel 4HI1 SPaG placement check (STRICTLY ZERO SPaG)
            if ((String(unitId).startsWith('cie_') || String(unitId).startsWith('igcse_edexcel_')) && ((typeof q.spag_marks === 'number' && q.spag_marks > 0) || /\+\s*\d+\s*SPaG/i.test(String(q.tariff || '')))) {
              structFails++;
              issues.push('igcse_unexpected_spag');
            }

            // Structural checks on top tier
            const paras = splitParagraphs(topText);
            if (stem === 'cie_p1_explain_6' && paras.length < 2) {
              structFails++;
              issues.push(`cie_6m_paras=${paras.length}(expect >=2)`);
            } else if (stem === 'cie_p1_agree_10' && paras.length < 3) {
              structFails++;
              issues.push(`cie_10m_paras=${paras.length}(expect >=3)`);
            } else if (stem === 'cie_p4_discuss_25' && paras.length < 4) {
              structFails++;
              issues.push(`cie_25m_paras=${paras.length}(expect >=4)`);
            } else if ((stem === 'igcse_edexcel_effects_8' || stem === 'igcse_edexcel_causes_8') && paras.length < 2) {
              structFails++;
              issues.push(`igcse_8m_paras=${paras.length}(expect >=2)`);
            } else if ((stem === 'igcse_edexcel_essay_16' || stem === 'igcse_edexcel_interp_16') && paras.length < 4) {
              structFails++;
              issues.push(`igcse_16m_paras=${paras.length}(expect >=4)`);
            } else if (stem === 'edexcel_12m_explain') {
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
            } else if (stem === 'ocr_outline_6') {
              if (/<(?:ul|ol|li)\b/i.test(topText) || /^\s*[-•*]\s+/m.test(plainTop)) {
                structFails++;
                issues.push('ocr_outline_bullet_cap');
              }
            } else if (stem === 'ocr_passage_10' || stem === 'ocr_passage_15') {
              const hasPassageRef = /\bPassage\s+A\b/i.test(plainTop) || /[“"][^”"]{6,}[”"]/.test(plainTop);
              if (!hasPassageRef) {
                structFails++;
                issues.push('ocr_missing_passage_a');
              }
            } else if (stem === 'ocr_depth_essay_20') {
              const prescribedList =
                unitId === 'ocr_alexander'
                  ? [
                      /\bArrian\b/i,
                      /\bPlutarch\b/i,
                      /\bDiodorus\b/i,
                      /\bCallisthenes\b/i,
                      /\bPtolemy\b/i,
                      /\bAristobulus\b/i,
                      /\bRoyal\s+Journals\b/i,
                      /\b(?:Tetradrachm|Lysimachus|coin)\b/i,
                      /\bSarcophagus\b/i,
                      /\b(?:Issus|Pompeii)\s+Mosaic\b/i,
                    ]
                  : [
                      /\bPlutarch\b/i,
                      /\bSuetonius\b/i,
                      /\b(?:Cassius\s+)?Dio\b/i,
                      /\bCicero\b/i,
                      /\bVelleius(?:\s+Paterculus)?\b/i,
                      /\bVirgil\b/i,
                      /\bHorace\b/i,
                      /\bDendera\b/i,
                      /\b(?:coin|aureus|denarius|tetradrachm|bust|statue)\b/i,
                    ];
              const sourceHits = prescribedList.filter((rx) => rx.test(plainTop)).length;
              if (sourceHits < 2) {
                structFails++;
                issues.push(`ocr_depth_sources_lt2(${sourceHits})`);
              }
            } else if (stem === 'ks3_causal_explain') {
              if (paras.length !== 2) {
                structFails++;
                issues.push(`ks3_causal_paras=${paras.length}(expect 2)`);
              }
              const linkHits = paras.filter((p) =>
                /(?:Therefore|Consequently|As a result|This meant|So this|This showed why)\b/i.test(p),
              ).length;
              if (linkHits < 2) {
                structFails++;
                issues.push(`ks3_causal_links=${linkHits}/2`);
              }
            } else if (stem === 'ks3_narrative') {
              if (paras.length !== 3) {
                structFails++;
                issues.push(`ks3_narrative_paras=${paras.length}(expect 3)`);
              }
            } else if (stem === 'ks3_judgement_essay') {
              if (paras.length < 3) {
                structFails++;
                issues.push(`ks3_judgement_paras=${paras.length}(expect >=3)`);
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
      bracketWarn,
      expandedSheenWarn,
      stemBuckets,
      sampleIssues,
    });
  }

  console.log('\n==========================================================================================');
  console.log('GCSE CALIBRATION AUDIT SUMMARY (against data/calibration/examiner_memory_bank.json)');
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
  const totalBracketWarn = unitSummaries.reduce((a, s) => a + (s.bracketWarn || 0), 0);
  const totalSheenWarn = unitSummaries.reduce((a, s) => a + (s.expandedSheenWarn || 0), 0);
  if (totalBracketWarn > 0 || totalSheenWarn > 0) {
    console.log(`PHASE 2B HARD GATES: bracket_in_essay=${totalBracketWarn} | expanded_llm_sheen=${totalSheenWarn}`);
  }

  let labFails = 0;
  if (includeLabs) {
    const labRes = auditInteractiveExamLabs(rootDir);
    labFails = labRes.issues.length;
    console.log(
      `\nINTERACTIVE EXAM LAB GUARD: ${labRes.checkedJsFiles} src/ file(s) & ${labRes.checkedHeFiles} HE JSON(s) | Issues: ${labFails}`,
    );
    if (labFails > 0) {
      for (const item of labRes.issues) console.log(`  ❌ ${item}`);
    } else {
      console.log('  ✅ PASSED — 0 interactive grade-inflation or Level 4 word-floor violations.');
    }
  }

  if (strict && (grandPass < grandTotal || labFails > 0)) {
    process.exit(1);
  }
}

main();
