#!/usr/bin/env node
/**
 * Automated Gemini Deep Research Curriculum Auditor
 * -------------------------------------------------
 * Runs Google's Gemini Deep Research agent (`deep-research-preview-04-2026`)
 * via the Interactions API against any unit in `data/specifications/spec_unit_registry.json`.
 *
 * Usage:
 *   node scripts/run_deep_research_audit.cjs --unit crime_punishment
 *   node scripts/run_deep_research_audit.cjs --units warfare_british_society,migrants_britain --concurrency 4
 *   node scripts/run_deep_research_audit.cjs --all --exclude edexcel_medicine --concurrency 4
 *   node scripts/run_deep_research_audit.cjs --unit crime_punishment --dry-run
 *   node scripts/run_deep_research_audit.cjs --unit crime_punishment --force
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const REGISTRY_PATH = path.join(ROOT, 'data', 'specifications', 'spec_unit_registry.json');
const SPECS_DIR = path.join(ROOT, 'public', 'data', 'specifications');
const OUT_DIR = path.join(ROOT, 'audits', 'deep_research');

const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const API_REVISION = '2026-05-20';
const DEFAULT_AGENT = 'deep-research-preview-04-2026';
const POLL_INTERVAL_MS = 15000;
const MAX_WAIT_MS = 45 * 60 * 1000; // 45 minutes safety cap

function loadEnvKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  const envPath = path.join(ROOT, '.env.local');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const m = line.match(/^\s*GEMINI_API_KEY\s*=\s*(.+?)\s*$/);
      if (m) return m[1].replace(/^['"]|['"]$/g, '').trim();
    }
  }
  return '';
}

function parseArgs(argv) {
  const opts = {
    units: [],
    exclude: new Set(),
    all: false,
    concurrency: 3,
    agent: DEFAULT_AGENT,
    force: false,
    dryRun: false,
    resumeId: null,
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--unit' && argv[i + 1]) {
      opts.units.push(argv[++i].trim());
    } else if (a === '--units' && argv[i + 1]) {
      opts.units.push(...argv[++i].split(',').map((s) => s.trim()).filter(Boolean));
    } else if (a === '--exclude' && argv[i + 1]) {
      for (const s of argv[++i].split(',').map((x) => x.trim()).filter(Boolean)) {
        opts.exclude.add(s);
      }
    } else if (a === '--all') {
      opts.all = true;
    } else if (a === '--concurrency' && argv[i + 1]) {
      opts.concurrency = Math.max(1, parseInt(argv[++i], 10) || 3);
    } else if (a === '--agent' && argv[i + 1]) {
      opts.agent = argv[++i].trim();
    } else if (a === '--resume' && argv[i + 1]) {
      opts.resumeId = argv[++i].trim();
    } else if (a === '--force') {
      opts.force = true;
    } else if (a === '--dry-run') {
      opts.dryRun = true;
    }
  }
  return opts;
}

function buildAuditPrompt(unitId, regEntry, specJson) {
  const board = regEntry.examBoard;
  const code = regEntry.code;
  const paper = specJson?.paper || '';
  const subtitle = specJson?.subtitle || specJson?.shortTitle || unitId;

  let examinerRole = `senior ${board} examiner and curriculum auditor`;
  let redFlagFocus = 'the most common factual misconceptions, chronology errors, and exam-technique mistakes students make on this option';
  let hallucinationExamples = 'wrong dates, non-specification case studies, or mixing up details with other exam boards';

  if (board.includes('Edexcel') && paper.startsWith('Paper 1')) {
    examinerRole = 'senior Pearson Edexcel GCSE History (9–1, specification 1HI0) examiner and curriculum auditor';
    redFlagFocus = `the most common factual misconceptions, chronology errors, and exam-technique mistakes students make on Paper 1 Option ${code} (specifically Section A two features, source utility, and following up a source, and Section B similarity/difference, explain why, and 16+4 SPaG judgement essays including the 2024 three-aspects mark scheme update)`;
    if (unitId === 'crime_punishment') {
      hallucinationExamples = 'mixing up details with OCR Crime and Punishment (which starts at c1250 instead of c1000), wrong dates, claiming English witches were burned rather than hanged, Ripperology suspect conspiracy drift, or inaccurate Whitechapel H Division/Peabody Estate/Charles Booth details';
    } else if (unitId === 'edexcel_medicine') {
      hallucinationExamples = 'mixing up details with AQA Health and the People (e.g. wrong dates, non-Edexcel case studies, or inaccurate Western Front medical evacuation chain details)';
    } else if (unitId === 'warfare_british_society') {
      hallucinationExamples = 'mixing up details with AQA/OCR warfare specs, wrong dates, non-Edexcel battles or case studies (e.g. confusing Falkirk/Agincourt/Naseby/Waterloo/Balaclava/Somme/Iraq 2003), or inaccurate London and the Second World War 1939–45 Historic Environment details';
    } else if (unitId === 'migrants_britain') {
      hallucinationExamples = 'mixing up details with OCR Migrants to Britain or AQA Migration, Empires and the People, wrong dates, non-Edexcel case studies, or inaccurate Notting Hill c1948–c1970 Historic Environment details (e.g. Mangrove Nine, Claudia Jones, Kelso Cochrane, Portobello Road, Rachmanism)';
    }
  } else if (board.includes('Edexcel') && paper.startsWith('Paper 2')) {
    examinerRole = 'senior Pearson Edexcel GCSE History (9–1, specification 1HI0) examiner and curriculum auditor';
    if (code.startsWith('P')) {
      redFlagFocus = `the most common factual misconceptions, chronology errors, and exam-technique mistakes students make on Paper 2 Period Study Option ${code} (specifically consequence questions, analytical narrative accounts, and importance questions, plus any 2024–2026 mark scheme or terminology updates — confirming there are NO SPaG marks on Paper 2)`;
      if (unitId === 'gcse_cold_war') {
        hallucinationExamples = 'mixing up details with AQA 8145/1B/C Conflict and Tension between East and West (e.g. including Korean War or Vietnam War which are NOT in Edexcel P4, wrong dates for Berlin Blockade/Wall, Cuban Missile Crisis, Prague Spring, Detente, or Gorbachev)';
      } else if (unitId === 'cme_new') {
        hallucinationExamples = 'mixing up dates or events outside 1945–1995 (e.g. drifting into post-1995 Second Intifada or 2000s events outside Edexcel P5), conflating UN Partition 1947/War of 1948–49/Suez 1956/Six-Day War 1967/Yom Kippur 1973/Camp David 1978–79/Lebanon 1982/First Intifada 1987/Oslo Accords 1993–95';
      } else if (unitId === 'american_west') {
        hallucinationExamples = 'mixing up details with AQA America 1840–1895, ignoring Pearson July 2023 inclusive terminology updates (e.g. Indigenous peoples / Plains Indians), wrong dates for Homestead Act/Pacific Railroad Act/Fort Laramie Treaties/Sand Creek/Little Bighorn/Dawes Act/Wounded Knee';
      }
    } else {
      redFlagFocus = `the most common factual misconceptions, chronology errors, and exam-technique mistakes students make on Paper 2 British Depth Study Option ${code} (specifically describe two features, explain why, and 16-mark judgement essays including the 2024 three-aspects mark scheme update — confirming there are NO SPaG marks on Paper 2)`;
      if (unitId === 'eee') {
        hallucinationExamples = 'mixing up details with AQA Elizabethan England c1568–1603 (Edexcel B4 strictly covers 1558–1588 only — NO Essex Rebellion, NO 1601 Poor Law, NO Golden Age theatre after 1588, NO AQA Historic Environment site)';
      } else if (unitId === 'anglo_saxon_norman') {
        hallucinationExamples = 'mixing up details with AQA Norman England c1066–c1100 (Edexcel B1 starts at c1060 Anglo-Saxon society and ends at 1088 — NO AQA Historic Environment site, NO post-1088 Anselm/Rufus church quarrels outside spec)';
      } else if (unitId === 'henry_viii_ministers') {
        hallucinationExamples = 'drifting outside 1509–1540 (Edexcel B3 ends with Cromwell’s fall in 1540 — NO late-reign Catherine Howard/Catherine Parr or Edward VI content), mixing up Wolsey vs Cromwell reforms, or wrong Pilgrimage of Grace details';
      } else if (unitId === 'richard_and_john') {
        hallucinationExamples = 'drifting outside 1189–1216, conflating Third Crusade / Acre / Arsuf / Jaffa / Normandy loss / Interdict / Magna Carta 1215 / First Barons War details, or citing post-1216 Henry III reissues';
      }
    }
  } else if (board.includes('Edexcel') && paper.startsWith('Paper 3')) {
    examinerRole = 'senior Pearson Edexcel GCSE History (9–1, specification 1HI0) examiner and curriculum auditor';
    redFlagFocus = `the most common factual misconceptions, chronology errors, and exam-technique mistakes students make on Paper 3 Modern Depth Study Option ${code} (specifically Q1 inference, Q2 explain why, Q3a source utility, Q3b main difference between interpretations, Q3c why interpretations differ, and Q3d 16+4 SPaG judgement on how far you agree with Interpretation 2)`;
    if (unitId === 'weimar_nazi_germany') {
      hallucinationExamples = 'mixing up details with AQA 8145/1A/B Germany 1890–1945 (Edexcel 31 strictly covers 1918–1939 ONLY — NO Kaiser Wilhelm II 1890–1918, NO WWII 1939–45, NO Final Solution/Holocaust 1941–45, NO White Rose/July Bomb Plot 1944)';
    } else if (unitId === 'usa') {
      hallucinationExamples = 'drifting outside 1954–1975 (Edexcel 33 covers Civil Rights & Vietnam 1954–75 only — NO 1920s Boom/New Deal from AQA America, NO pre-1954 or post-1975 content), or conflating Civil Rights legislation dates and Vietnam escalation/withdrawal milestones';
    } else if (unitId === 'russia_soviet_union') {
      hallucinationExamples = 'drifting outside 1917–1941 (Edexcel 30 strictly ends in 1941 — NO WWII Great Patriotic War 1941–45, NO 1905 Revolution as standalone tested content beyond 1917 context, NO Khrushchev/Cold War)';
    }
  } else if (board.includes('AQA')) {
    examinerRole = 'senior AQA GCSE History (9–1, specification 8145) examiner and curriculum auditor';
    redFlagFocus = `the most common factual misconceptions, chronology errors, and exam-technique mistakes students make on AQA ${code} across every exact AQA question stem for this paper (including interpretations, source utility, account/narrative, explain/significance, and factor/judgement essays plus SPaG and Historic Environment where applicable)`;
    if (unitId === 'aqa_germany') {
      hallucinationExamples = 'mixing up details with Edexcel Weimar & Nazi Germany 1918–39 (AQA 1A/B covers 1890–1945 including Kaiser Wilhelm II AND WWII 1939–45, White Rose, July Bomb Plot, and Holocaust), or using Edexcel question stems/mark tariffs';
    } else if (unitId === 'aqa_health_people') {
      hallucinationExamples = 'mixing up details with Edexcel Paper 1 Medicine c1250–present (AQA 2A/A starts at c1000, has NO Western Front Historic Environment, and tests 8-mark significance, 8-mark similarity/comparison, 8-mark source utility, and 16+4 SPaG factor essay)';
    } else if (unitId === 'aqa_elizabethan_england') {
      hallucinationExamples = 'mixing up details with Edexcel Early Elizabethan England 1558–88 (AQA 2B/C covers c1568–1603 including Essex’s Rebellion, 1601 Poor Law, and rotating annual Historic Environment sites for 2025/2026/2027), or using Edexcel stems';
    } else if (unitId === 'aqa_norman_england') {
      hallucinationExamples = 'mixing up details with Edexcel Anglo-Saxon & Norman England 1060–88 (AQA 2B/A covers c1066–c1100 including monasticism, church reform, William II/Anselm, and rotating annual Historic Environment sites for 2025/2026/2027)';
    } else if (unitId === 'aqa_cold_war') {
      hallucinationExamples = 'mixing up details with Edexcel Superpower Relations 1941–91 (AQA 1B/C covers 1945–1972 ONLY — includes Asia/Korea/Vietnam & Space Race, and stops at 1972 SALT I — NO 1979 Afghanistan, NO Gorbachev, NO 1989 Berlin Wall fall)';
    } else if (unitId === 'aqa_conflict_interwar') {
      hallucinationExamples = 'mixing up details with Edexcel/OCR interwar topics, wrong dates for Treaty of Versailles, League of Nations 1920s/1930s (Manchuria/Abyssinia), or Hitler’s foreign policy 1933–39';
    } else if (unitId === 'aqa_america_opportunity') {
      hallucinationExamples = 'mixing up details with Edexcel USA 1954–75 (AQA 1A/D covers 1920–1973: Boom, Bust/New Deal, Post-war/Civil Rights/Feminism — NO Vietnam War as main topic), or using Edexcel interpretation stems instead of AQA Q1–Q6';
    }
  } else if (board.includes('OCR')) {
    examinerRole = 'senior OCR GCSE (9–1) Ancient History (specification J198) examiner and curriculum auditor';
    redFlagFocus = `the most common factual misconceptions, chronology errors, prescribed ancient source misuse (and non-prescribed source citation traps), and exam-technique mistakes students make on OCR ${code} across its exact J198 question stems and mark tariffs (including SPaG where applicable)`;
    hallucinationExamples = 'citing non-prescribed ancient authors or passages, conflating Greek/Roman historians (e.g. Herodotus, Xenophon, Arrian, Plutarch, Livy, Dionysius, Suetonius, Cassius Dio, Velleius Paterculus, Horace, Virgil), wrong dates, or drifting outside the exact OCR J198 prescribed content and prescribed source booklet';
  }

  const specQualifier = board.includes('Edexcel')
    ? `Pearson Edexcel 1HI0 (${paper}, ${subtitle})`
    : `${board} (${code}: ${subtitle})`;

  const optionLabel = board.includes('Edexcel')
    ? `${paper} Option ${code}`
    : code;

  return `Act as a ${examinerRole}.

Produce a detailed, specification-aligned audit brief for ${specQualifier} (based on the latest official exam-board specification and recent 2024–2026 examiner reports).

IMPORTANT SOURCE RULE: Do NOT cite or rely on historyrevisionhub.co.uk. Rely strictly on official exam-board specifications, mark schemes, examiner reports (2024–2026), and independent academic or subject-association sources.

Provide:
1. Mandatory specification checklist: Every key topic, sub-bullet, named individual, event, statute/treaty, prescribed source (if OCR Ancient History), case study, and date explicitly required by the exam board for the entire option—flagging any minor wording, terminology, or content updates from the latest specification issue (including 2025/2026/2027 Historic Environment sites if AQA Paper 2B).
2. Examiner report red flags (2024–2026): ${redFlagFocus}.
3. Exact question stems and mark schemes: Confirm every current ${optionLabel} question stem, exact mark allocation, AO weighting, mark-scheme caps/ceilings (e.g. 2024 Edexcel three-aspects cap, AQA level ceilings, OCR source-evaluation requirements), and exact SPaG allocation so I can verify my practice questions and mark schemes match 100%.
4. High-risk AI hallucination traps: Specific areas where generic revision notes often drift outside this exact specification (${hallucinationExamples}).

Format the output cleanly with clear headings per time period and section, plus compact quick-reference tables, so I can use it directly as an audit checklist against an existing revision website.`;
}

function extractReportText(interaction) {
  if (typeof interaction.output_text === 'string' && interaction.output_text.trim()) {
    return interaction.output_text;
  }
  const chunks = [];
  if (Array.isArray(interaction.outputs)) {
    for (const out of interaction.outputs) {
      if (out?.type === 'text' && out.text) chunks.push(out.text);
      if (Array.isArray(out?.content)) {
        for (const c of out.content) {
          if (c?.type === 'text' && c.text) chunks.push(c.text);
        }
      }
    }
  }
  if (chunks.length === 0 && Array.isArray(interaction.steps)) {
    const modelOutputs = [];
    for (const step of interaction.steps) {
      if (step?.type === 'model_output' && Array.isArray(step.content)) {
        const stepText = step.content
          .filter((c) => c?.type === 'text' && typeof c.text === 'string')
          .map((c) => c.text)
          .join('');
        if (stepText.trim()) modelOutputs.push(stepText);
      }
    }
    if (modelOutputs.length > 0) {
      return modelOutputs.join('\n\n');
    }
  }
  return chunks.join('\n\n');
}

function summarizeSteps(interaction) {
  const counts = {};
  if (Array.isArray(interaction.steps)) {
    for (const step of interaction.steps) {
      const t = step?.type || 'unknown';
      counts[t] = (counts[t] || 0) + 1;
    }
  }
  const searchCount = Array.isArray(interaction.usage?.grounding_tool_count)
    ? interaction.usage.grounding_tool_count.reduce((sum, g) => sum + (g.count || 0), 0)
    : 0;
  return {
    totalSteps: Array.isArray(interaction.steps) ? interaction.steps.length : 0,
    stepTypes: counts,
    googleSearchQueries: searchCount,
  };
}

function estimateCostUsd(usage) {
  if (!usage) return null;
  const totalInput = usage.total_input_tokens || 0;
  const cached = usage.total_cached_tokens || 0;
  const toolUse = usage.total_tool_use_tokens || 0;
  const uncachedInput = Math.max(0, totalInput - cached) + toolUse;
  const outputAndThought = (usage.total_output_tokens || 0) + (usage.total_thought_tokens || 0);
  const lowUsd = (uncachedInput * 2 + cached * 0.2 + outputAndThought * 12) / 1e6;
  const highUsd = (uncachedInput * 3 + cached * 0.15 + outputAndThought * 15) / 1e6;
  return { lowUsd: Number(lowUsd.toFixed(2)), highUsd: Number(highUsd.toFixed(2)) };
}

async function apiRequest(url, method, apiKey, body, attempt = 1) {
  const headers = {
    'Api-Revision': API_REVISION,
    'x-goog-api-key': apiKey,
  };
  const init = { method, headers };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }
  try {
    const res = await fetch(url, init);
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      // leave raw
    }
    if (!res.ok) {
      if ((res.status === 429 || res.status >= 500) && attempt < 5) {
        const delayMs = Math.min(60000, 5000 * Math.pow(2, attempt - 1));
        console.warn(`[RETRY] HTTP ${res.status} on ${method} ${url} (attempt ${attempt}/5), waiting ${delayMs / 1000}s...`);
        await new Promise((r) => setTimeout(r, delayMs));
        return apiRequest(url, method, apiKey, body, attempt + 1);
      }
      const err = new Error(`HTTP ${res.status} ${res.statusText}: ${text.slice(0, 600)}`);
      err.status = res.status;
      err.body = json || text;
      throw err;
    }
    return json;
  } catch (err) {
    if (!err.status && attempt < 5) {
      const delayMs = Math.min(60000, 5000 * Math.pow(2, attempt - 1));
      console.warn(`[RETRY] Network error (${err.message}) on ${method} ${url} (attempt ${attempt}/5), waiting ${delayMs / 1000}s...`);
      await new Promise((r) => setTimeout(r, delayMs));
      return apiRequest(url, method, apiKey, body, attempt + 1);
    }
    throw err;
  }
}

async function runUnitAudit(unitId, regEntry, opts, apiKey) {
  const mdPath = path.join(OUT_DIR, `${unitId}.md`);
  const metaPath = path.join(OUT_DIR, `${unitId}.meta.json`);

  if (!opts.force && !opts.dryRun && fs.existsSync(mdPath)) {
    console.log(`[SKIP] ${unitId} already audited at ${path.relative(ROOT, mdPath)} (use --force to re-run)`);
    return { unitId, skipped: true };
  }

  let specJson = null;
  if (regEntry.specFile) {
    const sp = path.join(SPECS_DIR, regEntry.specFile);
    if (fs.existsSync(sp)) {
      specJson = JSON.parse(fs.readFileSync(sp, 'utf8'));
    }
  }

  const prompt = buildAuditPrompt(unitId, regEntry, specJson);

  if (opts.dryRun) {
    console.log(`\n========== DRY RUN PROMPT: ${unitId} ==========\n${prompt}\n===============================================\n`);
    return { unitId, dryRun: true };
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const startedAt = Date.now();
  let interactionId = opts.resumeId;

  if (!interactionId) {
    console.log(`[START] ${unitId} -> agent=${opts.agent} (background=true)`);
    const created = await apiRequest(API_BASE, 'POST', apiKey, {
      input: prompt,
      agent: opts.agent,
      background: true,
    });
    interactionId = created.id;
    console.log(`[CREATED] ${unitId} interaction_id=${interactionId} status=${created.status}`);
  } else {
    console.log(`[RESUME] ${unitId} interaction_id=${interactionId}`);
  }

  let latest = null;
  let lastLogSec = -999;
  while (true) {
    const elapsedSec = Math.round((Date.now() - startedAt) / 1000);
    latest = await apiRequest(`${API_BASE}/${encodeURIComponent(interactionId)}`, 'GET', apiKey);
    const status = latest.status;
    const stepCount = Array.isArray(latest.steps) ? latest.steps.length : 0;
    if (status !== 'in_progress' || elapsedSec - lastLogSec >= 60) {
      console.log(`[POLL] ${unitId} t=${elapsedSec}s status=${status} steps=${stepCount}`);
      lastLogSec = elapsedSec;
    }

    if (status === 'completed') break;
    if (['failed', 'cancelled', 'incomplete', 'budget_exceeded'].includes(status)) {
      fs.writeFileSync(metaPath, JSON.stringify(latest, null, 2), 'utf8');
      throw new Error(`Interaction ${interactionId} ended with status=${status}: ${JSON.stringify(latest.errors || latest.error || {})}`);
    }
    if (Date.now() - startedAt > MAX_WAIT_MS) {
      throw new Error(`Timed out waiting for ${interactionId} after ${MAX_WAIT_MS / 60000} minutes (resume with --resume ${interactionId})`);
    }
    await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
  }

  const durationSec = Math.round((Date.now() - startedAt) / 1000);
  const reportText = extractReportText(latest);
  const stepSummary = summarizeSteps(latest);
  const usage = latest.usage || null;
  const costEst = estimateCostUsd(usage);

  const header = [
    `<!-- Deep Research Audit Metadata`,
    `unit_id: ${unitId}`,
    `agent: ${opts.agent}`,
    `interaction_id: ${interactionId}`,
    `completed_at: ${new Date().toISOString()}`,
    `duration_seconds: ${durationSec}`,
    `usage: ${JSON.stringify(usage)}`,
    `estimated_cost_usd: ${JSON.stringify(costEst)}`,
    `steps: ${JSON.stringify(stepSummary)}`,
    `-->`,
    '',
  ].join('\n');

  fs.writeFileSync(mdPath, header + reportText, 'utf8');

  const metaObj = {
    unitId,
    examBoard: regEntry.examBoard,
    code: regEntry.code,
    subtitle: specJson?.subtitle || null,
    agent: opts.agent,
    interactionId,
    completedAt: new Date().toISOString(),
    durationSeconds: durationSec,
    reportChars: reportText.length,
    reportWords: reportText.trim() ? reportText.trim().split(/\s+/).length : 0,
    usage,
    estimatedCostUsd: costEst,
    stepSummary,
    prompt,
    topLevelKeys: Object.keys(latest),
  };
  fs.writeFileSync(metaPath, JSON.stringify(metaObj, null, 2), 'utf8');

  console.log(`[DONE] ${unitId} | ${metaObj.reportWords}w | ${durationSec}s | searches=${stepSummary.googleSearchQueries} | est=$${costEst?.lowUsd}-$${costEst?.highUsd}`);
  return metaObj;
}

async function main() {
  const opts = parseArgs(process.argv);
  const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8')).units;

  let targetUnits = opts.units;
  if (opts.all) {
    targetUnits = Object.entries(registry)
      .filter(([id, entry]) => !entry.futureOption && !opts.exclude.has(id))
      .map(([id]) => id);
  } else {
    targetUnits = targetUnits.filter((id) => !opts.exclude.has(id));
  }

  if (targetUnits.length === 0) {
    console.error('Usage: node scripts/run_deep_research_audit.cjs --unit <unit_id> | --units a,b | --all [--exclude u1,u2] [--concurrency N] [--dry-run] [--force]');
    process.exit(2);
  }

  for (const u of targetUnits) {
    if (!registry[u]) {
      console.error(`Unknown unit "${u}" — not found in ${path.relative(ROOT, REGISTRY_PATH)}`);
      process.exit(2);
    }
  }

  const apiKey = loadEnvKey();
  if (!opts.dryRun && !apiKey) {
    console.error('Missing GEMINI_API_KEY in environment or .env.local');
    process.exit(3);
  }

  console.log(`=== Deep Research Batch: ${targetUnits.length} units (concurrency=${opts.concurrency}, agent=${opts.agent}) ===`);
  console.log(`Units: ${targetUnits.join(', ')}\n`);

  const batchStartedAt = Date.now();
  const queue = [...targetUnits];
  const results = [];
  const workers = Array.from({ length: Math.min(opts.concurrency, queue.length) }, async (_, idx) => {
    if (!opts.dryRun && idx > 0) await new Promise((r) => setTimeout(r, idx * 3000));
    while (queue.length > 0) {
      const unitId = queue.shift();
      try {
        const res = await runUnitAudit(unitId, registry[unitId], opts, apiKey);
        results.push(res);
      } catch (err) {
        console.error(`[ERROR] ${unitId}: ${err.message}`);
        results.push({ unitId, error: err.message });
      }
    }
  });
  await Promise.all(workers);

  if (!opts.dryRun) {
    const completed = results.filter((r) => !r.error && !r.skipped);
    const skipped = results.filter((r) => r.skipped);
    const failed = results.filter((r) => r.error);
    const totalLowUsd = completed.reduce((s, r) => s + (r.estimatedCostUsd?.lowUsd || 0), 0);
    const totalHighUsd = completed.reduce((s, r) => s + (r.estimatedCostUsd?.highUsd || 0), 0);
    const totalSearches = completed.reduce((s, r) => s + (r.stepSummary?.googleSearchQueries || 0), 0);
    const summary = {
      completedAt: new Date().toISOString(),
      batchDurationSeconds: Math.round((Date.now() - batchStartedAt) / 1000),
      completedCount: completed.length,
      skippedCount: skipped.length,
      failedCount: failed.length,
      totalSearches,
      estimatedTotalCostUsd: {
        lowUsd: Number(totalLowUsd.toFixed(2)),
        highUsd: Number(totalHighUsd.toFixed(2)),
      },
      failedUnits: failed.map((f) => ({ unitId: f.unitId, error: f.error })),
      units: completed.map((c) => ({
        unitId: c.unitId,
        words: c.reportWords,
        durationSeconds: c.durationSeconds,
        searches: c.stepSummary?.googleSearchQueries || 0,
        estimatedCostUsd: c.estimatedCostUsd,
      })),
    };
    fs.mkdirSync(OUT_DIR, { recursive: true });
    fs.writeFileSync(path.join(OUT_DIR, '_batch_summary.json'), JSON.stringify(summary, null, 2), 'utf8');
    console.log('\n=== BATCH SUMMARY ===');
    console.log(JSON.stringify(summary, null, 2));
    if (failed.length > 0) process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
