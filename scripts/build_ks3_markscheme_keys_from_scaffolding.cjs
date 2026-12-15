/**
 * scripts/build_ks3_markscheme_keys_from_scaffolding.cjs
 *
 * Deterministically builds modular `data/workbook_markscheme_keys/<unit>.json`
 * sidecar files for the 11 remaining Core KS3 v2 units by merging
 * `data/<unit>.json` (`workbook_recto`) and `public/data/ks3_scaffolding/<unit>.json`.
 * Preserves `data/workbook_markscheme_keys/first_british_empire.json` untouched.
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const KEYS_DIR = path.join(ROOT_DIR, 'data', 'workbook_markscheme_keys');

const TARGET_UNITS = [
  'water_and_sanitation',
  'medieval_world_connected',
  'industrialisation_and_empire',
  'age_of_revolutions',
  'second_british_empire',
  'australia',
  'great_war',
  'interwar_ww2',
  'post_war_britain',
  'us_civil_rights',
  'cold_war',
];

function stripTags(s) {
  return String(s ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanCheck(s) {
  return stripTags(s).replace(/\s*\[\d+(?:\.\d+)?(?:[–-]\d+(?:\.\d+)?)?\]\s*$/, '').trim();
}

function inferPromptMeta(p, r, fallbackIdx) {
  const id = String(p.id || p.title || '').trim();
  let code = id || `Q${fallbackIdx + 1}`;
  let label = cleanCheck(p.title || p.label || '');
  let prompt = cleanCheck(p.prompt || p.question || '');

  if (/^bottomSource$/i.test(id)) {
    code = 'Source';
    label = cleanCheck((r.bottomSource && r.bottomSource.heading) || 'Primary Source Focus');
    prompt = cleanCheck((r.bottomSource && r.bottomSource.prompt) || prompt);
  } else if (/^closingQuestion$/i.test(id)) {
    code = 'Source';
    label = 'Centrepiece Source Synthesis';
    prompt = cleanCheck(r.closingQuestion || prompt);
  } else if (/^counterfactual$/i.test(id)) {
    code = 'What If';
    label = 'Counterfactual Check';
    prompt = cleanCheck(r.counterfactualPrompt || r.counterfactual || prompt);
  } else if (/^verdict$/i.test(id)) {
    code = 'Verdict';
    label = 'Core Argument & Judgement';
    prompt = cleanCheck(r.verdictPrompt || r.question || prompt);
  } else if (/^Q\d+/i.test(id) && Array.isArray(r.questions)) {
    const qNum = parseInt(id.replace(/\D+/g, ''), 10) - 1;
    const rq = r.questions[qNum] || {};
    code = `Q${qNum + 1}`;
    label = cleanCheck(rq.label || rq.heading || label || `Question ${qNum + 1}`);
    prompt = cleanCheck(rq.prompt || rq.question || prompt);
  } else if (/^Q\d+/i.test(id) && Array.isArray(r.splitColumns)) {
    const qNum = parseInt(id.replace(/\D+/g, ''), 10) - 1;
    const sc = r.splitColumns[qNum];
    if (sc) {
      code = `Q${qNum + 1}`;
      label = cleanCheck(sc.heading || label || `Question ${qNum + 1}`);
      prompt = cleanCheck(sc.prompt || prompt);
    }
  } else if (/^factor/i.test(id) && r.factorBar) {
    code = 'Verdict';
    label = cleanCheck(r.factorBar.heading || 'Factor Weighing');
    prompt = cleanCheck(r.factorBar.prompt || prompt);
  }

  if (!label) label = code;
  if (label.includes('•')) {
    const parts = label.split('•').map((x) => x.trim());
    if (/^Q\d+$/i.test(parts[0])) {
      code = parts[0];
      label = parts.slice(1).join(' • ') || code;
    }
  }

  return {
    code,
    label,
    prompt,
    answer: cleanCheck(p.check || p.answer || p.model || ''),
  };
}

function buildLessonKey(unitId, lesson, scaf) {
  const r = lesson.workbook_recto;
  if (!r || !scaf) return null;

  const arch = r.archetype || scaf.archetype;
  const step1Heading = cleanCheck(scaf.stageTitle || `Step 1 • ${cleanCheck(r.title || r.kicker || 'Right-Page Enquiry')} (Teacher Answer Key)`);
  let tableCols = ['Task Part', 'Expected Teacher Answer Key'];
  let tableRows = [];
  const questions = [];

  // 1. Matrix / Table-based archetypes
  if (
    arch === 'regime_comparison_matrix' ||
    arch === 'paradox_comparison_matrix' ||
    arch === 'summit_shift_matrix' ||
    arch === 'historian_extract_audit' ||
    arch === 'five_giants_matrix'
  ) {
    if (Array.isArray(scaf.rows) && scaf.rows.length && Array.isArray(scaf.columns)) {
      tableCols = ['Dimension / Focus', ...scaf.columns.map((c) => cleanCheck(c.label || c))];
      tableRows = scaf.rows.map((row) => [
        cleanCheck(row.label || ''),
        ...scaf.columns.map((c) => cleanCheck((row.cells && row.cells[c.key] && row.cells[c.key].check) || '')),
      ]);
    } else if (arch === 'summit_shift_matrix' && Array.isArray(r.items)) {
      tableCols = ['Dimension', 'Yalta Position (Feb 1945)', 'Potsdam Shift (July 1945)'];
      tableRows = r.items.map((it, rIdx) => [
        cleanCheck(it.label || ''),
        cleanCheck((scaf.cells && scaf.cells[`r${rIdx}_c1`] && scaf.cells[`r${rIdx}_c1`].check) || it.yalta || ''),
        cleanCheck((scaf.cells && scaf.cells[`r${rIdx}_c2`] && scaf.cells[`r${rIdx}_c2`].check) || it.potsdam || ''),
      ]);
    } else if (arch === 'historian_extract_audit' && Array.isArray(r.extracts)) {
      const cells = scaf.cells || {};
      const maxRowIdx = Math.max(
        0,
        ...Object.keys(cells)
          .map((k) => {
            const m = k.match(/^r(\d+)_/);
            return m ? Number(m[1]) : -1;
          })
          .filter((n) => n >= 0),
      );
      const rowsMeta = Array.isArray(r.rows) && r.rows.length
        ? r.rows
        : maxRowIdx === 1
          ? ['Evidence Supporting View', 'Evidence Omitted / Limits']
          : ['Core Claim', 'Tone & Loaded Words', 'Facts Omitted'].slice(0, maxRowIdx + 1);
      tableCols = ['Audit Lens', ...r.extracts.map((ex) => cleanCheck(ex.label || ex.author || 'Interpretation'))];
      tableRows = rowsMeta.map((rm, rIdx) => {
        const label = typeof rm === 'string' ? rm : cleanCheck(rm.label || rm);
        return [
          label,
          ...r.extracts.map((_, cIdx) => cleanCheck((cells[`r${rIdx}_c${cIdx + 1}`] && cells[`r${rIdx}_c${cIdx + 1}`].check) || '')),
        ];
      });
    } else {
      const cols = Array.isArray(r.columns) && r.columns.length
        ? r.columns.map(cleanCheck)
        : arch === 'paradox_comparison_matrix'
          ? ['Group', 'Claimed Principle', 'Lived Reality']
          : ['Dimension', 'Column 1', 'Column 2', 'Column 3'];
      const rRows = Array.isArray(r.rows) ? r.rows : [];
      const cells = scaf.cells || {};
      const colKeys = cols.slice(1).map((_, idx) => `c${idx + 1}`);
      tableCols = cols;
      tableRows = rRows.map((rw, rIdx) => [
        cleanCheck(rw.label || rw),
        ...colKeys.map((ck) => cleanCheck((cells[`r${rIdx}_${ck}`] && cells[`r${rIdx}_${ck}`].check) || rw[ck] || '')),
      ]);
    }
  } else if (arch === 'custom_decolonisation_matrix') {
    tableCols = ['Decolonisation Driver', 'Expected Pupil Evidence & Causal Proof'];
    tableRows = (scaf.rows || []).map((rw) => [cleanCheck(rw.label || ''), cleanCheck(rw.check || '')]);
    if (Array.isArray(scaf.extracts)) {
      scaf.extracts.forEach((ex, i) => {
        questions.push({
          code: `Source ${i + 1}`,
          label: cleanCheck(ex.label || `Source Extract ${i + 1}`),
          prompt: cleanCheck(ex.hint || ''),
          answer: cleanCheck(ex.check || ''),
        });
      });
    }
  } else if (arch === 'chronological_causal_web') {
    if (Array.isArray(scaf.milestones) && scaf.milestones.length) {
      tableCols = ['Turning Point', 'Expected Pupil Evidence & Causal Link'];
      tableRows = scaf.milestones.map((m) => [
        cleanCheck(m.label || `Stage ${m.index + 1}`),
        cleanCheck([m.check, m.linksNext ? `Link → ${m.linksNext}` : ''].filter(Boolean).join(' ')),
      ]);
    } else if (Array.isArray(scaf.nodes) && scaf.nodes.length) {
      const labels = Array.isArray(r.timeBands)
        ? r.timeBands.map((tb) => `${cleanCheck(tb.period || '')}: ${(tb.boxes || []).map(cleanCheck).join(' • ')}`)
        : Array.isArray(r.bands)
          ? r.bands.map((b) => cleanCheck(b.band || ''))
          : Array.isArray(r.milestones)
            ? r.milestones.map(cleanCheck)
            : [];
      tableCols = ['Turning Point / Band', 'Expected Pupil Evidence & Causal Link'];
      tableRows = scaf.nodes.map((n, idx) => [
        labels[idx] || `Turning Point ${idx + 1} (${cleanCheck(n.stageRef || '')})`,
        cleanCheck(n.check || ''),
      ]);
      if (Array.isArray(scaf.links) && scaf.links.length) {
        questions.push({
          code: 'Links',
          label: 'Causal Chain Connections',
          prompt: 'How did each stage push or enable the next turning point?',
          answer: scaf.links.map((lk) => cleanCheck(lk.check || '')).filter(Boolean).join(' '),
        });
      }
    }
  } else if (arch === 'three_arena_interaction_map' || arch === 'consequence_shockwave_audit') {
    const rList = arch === 'three_arena_interaction_map' ? (r.arenaRows || []) : (r.rings || []);
    tableCols = [arch === 'three_arena_interaction_map' ? 'Arena' : 'Concentric Ring', 'Expected Historical Fallout & Evidence'];
    tableRows = (scaf.nodes || []).map((n, idx) => {
      const rItem = rList[idx] || {};
      return [
        cleanCheck(rItem.label || rItem.ring || `Focus ${idx + 1} (${n.stageRef || ''})`),
        cleanCheck(n.check || ''),
      ];
    });
    if (Array.isArray(scaf.links) && scaf.links.length) {
      questions.push({
        code: 'Links',
        label: 'Interaction Across Arenas',
        prompt: 'How did events across the three arenas reinforce one another?',
        answer: scaf.links.map((lk) => cleanCheck(lk.check || '')).filter(Boolean).join(' '),
      });
    }
  } else if (arch === 'living_graph') {
    const list = Array.isArray(scaf.modelPoints) && scaf.modelPoints.length ? scaf.modelPoints : (scaf.points || []);
    const rEvents = Array.isArray(r.events) ? r.events : [];
    tableCols = ['Stage & Turning Point', 'Expected Plot Score & Justification'];
    tableRows = list.map((pt, idx) => {
      const ev = rEvents[idx] || {};
      const label = cleanCheck(pt.stage || pt.label || ev.stage || `Point ${idx + 1}`);
      const evTitle = cleanCheck(ev.label || '');
      const fullLabel = evTitle && !label.includes(evTitle) ? `${label} • ${evTitle}` : label;
      const ans = pt.check || (pt.score !== undefined ? `Score ${pt.score}/10` : '');
      return [fullLabel, cleanCheck(ans)];
    });
  } else if (arch === 'dual_track_living_graph') {
    const list = Array.isArray(scaf.events) && scaf.events.length ? scaf.events : (scaf.points || []);
    const rEvents = Array.isArray(r.events) ? r.events : [];
    tableCols = ['Stage Anchor', 'Dual-Track Plot & Evidence Key'];
    tableRows = list.map((pt, idx) => {
      const ev = rEvents[idx] || {};
      const label = cleanCheck(pt.label || pt.stage || ev.stage || `Stage ${idx + 1}`);
      const evDesc = cleanCheck(ev.label || '');
      return [evDesc && !label.includes(evDesc) ? `${label} • ${evDesc}` : label, cleanCheck(pt.check || '')];
    });
    if (scaf.contrastNote && scaf.contrastNote.check) {
      questions.push({
        code: 'Contrast',
        label: 'Dual-Track Contrast Note',
        prompt: 'Contrast how the two tracks pulled against each other across the turning points:',
        answer: cleanCheck(scaf.contrastNote.check),
      });
    }
  } else if (arch === 'd3_geo_significance_matrix' || arch === 'map_and_source') {
    const pins = (scaf.map && scaf.map.pins) || [];
    const boxes = Array.isArray(scaf.boxes) ? scaf.boxes : [];
    const sigRows = Array.isArray(scaf.significanceRows) ? scaf.significanceRows : [];
    tableCols = ['Map Pin / Criterion', 'Expected Pupil Geography & Evidence Key'];
    if (pins.length) {
      pins.forEach((pin) => {
        tableRows.push([
          cleanCheck(`${pin.number ? `${pin.number}. ` : ''}${pin.label || pin.mapLabel || pin.id}`),
          cleanCheck(pin.answer || pin.check || ''),
        ]);
      });
    }
    if (boxes.length) {
      boxes.forEach((b, idx) => {
        const rb = (r.mapTask && r.mapTask.boxes && r.mapTask.boxes[idx]) || {};
        tableRows.push([cleanCheck(rb.leg || rb.label || b.id || `Map Callout ${idx + 1}`), cleanCheck(b.check || '')]);
      });
    }
    if (sigRows.length) {
      sigRows.forEach((sr, idx) => {
        const rSr = (r.significanceRows && r.significanceRows[idx]) || {};
        tableRows.push([cleanCheck(rSr.criterion || sr.criterion || `Criterion ${idx + 1}`), cleanCheck(sr.check || '')]);
      });
    }
    if (scaf.cells && Object.keys(scaf.cells).length) {
      const splitCols = Array.isArray(r.splitColumns) ? r.splitColumns : [];
      const rSigRows = Array.isArray(r.significanceRows) ? r.significanceRows : [];
      Object.entries(scaf.cells).forEach(([ck, cv], idx) => {
        const mSplit = ck.match(/^split_(\d+)$/);
        const mSig = ck.match(/^sig_(\d+)$/);
        let heading = cleanCheck(ck);
        if (mSplit && splitCols[Number(mSplit[1])]) {
          heading = cleanCheck(splitCols[Number(mSplit[1])].heading);
        } else if (mSig && rSigRows[Number(mSig[1])]) {
          heading = cleanCheck(rSigRows[Number(mSig[1])].criterion);
        }
        tableRows.push([heading || `Section ${idx + 1}`, cleanCheck(cv.check || cv.answer || '')]);
      });
    }
  } else if (arch === 'centrepiece_source_halo') {
    const hs = Array.isArray(scaf.hotspots) ? scaf.hotspots : [];
    tableCols = ['Source Hotspot / Clue', 'Expected Annotation & Historical Meaning'];
    tableRows = hs.map((h, idx) => [
      cleanCheck(h.label || `Hotspot ${idx + 1}`),
      cleanCheck(h.check || ''),
    ]);
    if (scaf.cells && Object.keys(scaf.cells).length) {
      const rRows = Array.isArray(r.rows) ? r.rows : [];
      const rCues = Array.isArray(r.annotateCues) ? r.annotateCues : [];
      Object.entries(scaf.cells).forEach(([k, v], idx) => {
        const mR = k.match(/^r(\d+)$/);
        const rIdx = mR ? Number(mR[1]) : idx;
        const label = (rRows[rIdx] && cleanCheck(rRows[rIdx].label || rRows[rIdx])) ||
          (rCues[rIdx] && cleanCheck(rCues[rIdx].label)) ||
          cleanCheck((v.stageRef ? `Focus ${rIdx + 1} (${v.stageRef})` : `Focus ${rIdx + 1}`));
        tableRows.push([label, cleanCheck(v.check || v.answer || '')]);
      });
    }
  } else if (arch === 'myth_reality_sort' || arch === 'myth_refutation') {
    tableCols = ['Public Myth', 'Archival Reality & Proof Key'];
    tableRows = (scaf.myths || []).map((m) => [
      cleanCheck(m.myth || ''),
      cleanCheck(m.check || m.reality || m.answer || ''),
    ]);
    if (scaf.agencySort) {
      if (scaf.agencySort.below && scaf.agencySort.below.check) {
        questions.push({
          code: 'Agency A',
          label: 'Pressure From Below',
          prompt: 'Grassroots, worker, or community campaigns driving change:',
          answer: cleanCheck(scaf.agencySort.below.check),
        });
      }
      if (scaf.agencySort.above && scaf.agencySort.above.check) {
        questions.push({
          code: 'Agency B',
          label: 'Action From Above',
          prompt: 'Parliamentary, legal, or institutional reforms:',
          answer: cleanCheck(scaf.agencySort.above.check),
        });
      }
    }
    if (scaf.precisionVerb && scaf.precisionVerb.check) {
      questions.push({
        code: 'Verb',
        label: 'Precision Verb Judgement',
        prompt: 'Which precision verb best captures how change happened, and why?',
        answer: cleanCheck(scaf.precisionVerb.check),
      });
    }
  } else if (arch === 'primary_extract_margin_audit') {
    tableCols = ['Primary Source Extract', 'Wide-Margin Expected Annotations'];
    tableRows = (scaf.extracts || []).map((ex) => [
      cleanCheck(ex.label || ''),
      cleanCheck(ex.check || ''),
    ]);
  }

  // 2. Collect all structured questions/prompts/verdicts/bottomSources
  if (Array.isArray(scaf.questions)) {
    scaf.questions.forEach((q, idx) => questions.push(inferPromptMeta(q, r, idx)));
  }
  if (Array.isArray(scaf.prompts)) {
    scaf.prompts.forEach((p, idx) => questions.push(inferPromptMeta(p, r, idx)));
  }
  if (Array.isArray(scaf.pairedVoices)) {
    scaf.pairedVoices.forEach((pv, idx) => {
      questions.push({
        code: `Voice ${idx + 1}`,
        label: cleanCheck(pv.label || `Paired Voice ${idx + 1}`),
        prompt: cleanCheck(pv.hint || ''),
        answer: cleanCheck(pv.check || ''),
      });
    });
  }
  if (Array.isArray(scaf.debateSides)) {
    scaf.debateSides.forEach((ds, idx) => {
      questions.push({
        code: `Side ${idx + 1}`,
        label: cleanCheck(ds.label || `Debate Case ${idx + 1}`),
        prompt: cleanCheck(ds.hint || ''),
        answer: cleanCheck(ds.check || ''),
      });
    });
  }
  if (scaf.counterfactual && scaf.counterfactual.check) {
    questions.push({
      code: 'What If',
      label: 'Counterfactual Check',
      prompt: cleanCheck(r.counterfactualPrompt || r.counterfactual || ''),
      answer: cleanCheck(scaf.counterfactual.check),
    });
  }
  if (scaf.corroboration && scaf.corroboration.check) {
    questions.push({
      code: 'Cross-Ref',
      label: 'Source Corroboration',
      prompt: 'How do the extracts support or challenge one another?',
      answer: cleanCheck(scaf.corroboration.check),
    });
  }
  if (scaf.factorBar && scaf.factorBar.check) {
    questions.push({
      code: 'Verdict',
      label: cleanCheck((r.factorBar && r.factorBar.heading) || 'Factor Weighing'),
      prompt: cleanCheck((r.factorBar && r.factorBar.prompt) || ''),
      answer: cleanCheck(scaf.factorBar.check),
    });
  }
  if (scaf.verdict && scaf.verdict.check) {
    questions.push({
      code: 'Verdict',
      label: 'Core Argument & Judgement',
      prompt: cleanCheck(r.verdictPrompt || r.question || ''),
      answer: cleanCheck(scaf.verdict.check),
    });
  }
  if (scaf.closingQuestion && scaf.closingQuestion.check) {
    questions.push({
      code: 'Source',
      label: 'Centrepiece Source Synthesis',
      prompt: cleanCheck(r.closingQuestion || r.question || ''),
      answer: cleanCheck(scaf.closingQuestion.check),
    });
  }
  if (scaf.bottomSource && scaf.bottomSource.check) {
    questions.push({
      code: 'Source',
      label: cleanCheck((r.bottomSource && r.bottomSource.heading) || 'Primary Source Focus'),
      prompt: cleanCheck((r.bottomSource && r.bottomSource.prompt) || ''),
      answer: cleanCheck(scaf.bottomSource.check),
    });
  }

  // Deduplicate identical questions by answer
  const seenAns = new Set();
  const dedupedQs = questions.filter((q) => {
    if (!q.answer) return false;
    const key = q.answer.toLowerCase();
    if (seenAns.has(key)) return false;
    seenAns.add(key);
    return true;
  });

  // Strict assertion
  if (!tableRows.length) {
    throw new Error(`Empty tableRows for ${unitId}/${lesson.id} (${arch})`);
  }
  for (const row of tableRows) {
    if (row.some((c) => !c || /undefined|Pupil completes/i.test(c))) {
      throw new Error(`Incomplete table cell in ${unitId}/${lesson.id} (${arch}): ${JSON.stringify(row)}`);
    }
  }

  return {
    step1Heading,
    tableCols,
    tableRows,
    questions: dedupedQs,
  };
}

function main() {
  fs.mkdirSync(KEYS_DIR, { recursive: true });
  let totalLessons = 0;

  for (const unitId of TARGET_UNITS) {
    const unitData = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', `${unitId}.json`), 'utf8'));
    const scafData = JSON.parse(
      fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'ks3_scaffolding', `${unitId}.json`), 'utf8'),
    );

    const lessonsOut = {};
    for (const lesson of unitData.lessons || []) {
      if (!lesson.workbook_recto) continue;
      const scaf = scafData.lessons && scafData.lessons[lesson.id];
      if (!scaf) {
        throw new Error(`Missing scaffolding entry for ${unitId}/${lesson.id}`);
      }
      const keyObj = buildLessonKey(unitId, lesson, scaf);
      if (keyObj) {
        lessonsOut[lesson.id] = keyObj;
        totalLessons++;
      }
    }

    const outPath = path.join(KEYS_DIR, `${unitId}.json`);
    fs.writeFileSync(
      outPath,
      JSON.stringify({ unitId, version: '1.0', lessons: lessonsOut }, null, 2) + '\n',
      'utf8',
    );
    console.log(`✅ Built ${unitId}.json (${Object.keys(lessonsOut).length} lessons)`);
  }

  console.log(`\n🎉 Built ${TARGET_UNITS.length} sidecar key files (${totalLessons} lessons total).`);
}

main();
