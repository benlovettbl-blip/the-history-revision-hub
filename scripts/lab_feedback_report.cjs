#!/usr/bin/env node
/**
 * The History Revision Hub — Research Labs D1 Feedback & Ballot Report
 *
 * Usage:
 *   npm run labs:report            (queries remote D1 `hrh-lab-feedback-db`)
 *   node scripts/lab_feedback_report.cjs --local
 */

const { execFileSync } = require('node:child_process');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const isLocal = process.argv.includes('--local');

function queryD1(sql) {
  const args = [
    'wrangler',
    'd1',
    'execute',
    'hrh-lab-feedback-db',
    '--config',
    'wrangler.lab-feedback.jsonc',
    isLocal ? '--local' : '--remote',
    '--json',
    '--command',
    sql,
  ];
  const raw = execFileSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', args, {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const parsed = JSON.parse(raw);
  const first = Array.isArray(parsed) ? parsed[0] : parsed;
  return first && Array.isArray(first.results) ? first.results : [];
}

function main() {
  console.log(`\n=== Research Labs D1 Telemetry (${isLocal ? 'LOCAL' : 'REMOTE'}) ===`);

  const totalRows = queryD1('SELECT COUNT(*) AS total FROM lab_feedback_events');
  const totalSignals = Number(totalRows[0]?.total || 0);
  console.log(`\nTotal tester signals: ${totalSignals}`);

  const verdictRows = queryD1(
    'SELECT lab_id, verdict, COUNT(*) AS cnt FROM lab_feedback_events GROUP BY lab_id, verdict ORDER BY lab_id, cnt DESC',
  );
  console.log('\n--- Per-Lab Verdicts ---');
  if (verdictRows.length === 0) {
    console.log('No feedback rows recorded yet.');
  } else {
    console.table(verdictRows);
  }

  const tagRows = queryD1(
    'SELECT lab_id, tags FROM lab_feedback_events ORDER BY id DESC LIMIT 2000',
  );
  const tagCountsByLab = new Map();
  for (const r of tagRows) {
    const lid = String(r.lab_id || 'unknown');
    if (!tagCountsByLab.has(lid)) tagCountsByLab.set(lid, new Map());
    let parsed = [];
    try {
      const arr = JSON.parse(String(r.tags || '[]'));
      if (Array.isArray(arr)) parsed = arr;
    } catch (_) {}
    for (const t of parsed) {
      tagCountsByLab.get(lid).set(t, (tagCountsByLab.get(lid).get(t) || 0) + 1);
    }
  }
  console.log('\n--- Top Tags per Lab ---');
  if (tagCountsByLab.size === 0) {
    console.log('No tags recorded yet.');
  } else {
    for (const [lid, counts] of tagCountsByLab.entries()) {
      const top = Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1])
        .map(([tag, cnt]) => `${tag} (${cnt})`)
        .join(', ');
      console.log(`  ${lid}: ${top || '(none)'}`);
    }
  }

  const roleRows = queryD1(
    'SELECT role, COUNT(*) AS cnt FROM lab_feedback_events GROUP BY role ORDER BY cnt DESC',
  );
  const vpRows = queryD1(
    'SELECT viewport_class, COUNT(*) AS cnt FROM lab_feedback_events GROUP BY viewport_class ORDER BY cnt DESC',
  );
  console.log('\n--- Role Split ---');
  console.table(roleRows);
  console.log('\n--- Viewport Split ---');
  console.table(vpRows);

  const topCases = queryD1(
    "SELECT lab_id, case_id, verdict, COUNT(*) AS cnt FROM lab_feedback_events WHERE case_id != '' GROUP BY lab_id, case_id, verdict ORDER BY cnt DESC LIMIT 20",
  );
  console.log('\n--- Top Case Signals ---');
  if (topCases.length === 0) {
    console.log('No case-level signals recorded yet.');
  } else {
    console.table(topCases);
  }

  const voteRows = queryD1(
    'SELECT proposal_id, votes, updated_at FROM lab_experiment_votes ORDER BY votes DESC, proposal_id ASC',
  );
  console.log('\n--- Next-Lab Ballot Votes ---');
  console.table(voteRows);
}

try {
  main();
} catch (err) {
  console.error('\n[labs:report] Failed to query D1:', err?.message || err);
  if (err?.stderr) console.error(String(err.stderr));
  process.exit(1);
}
