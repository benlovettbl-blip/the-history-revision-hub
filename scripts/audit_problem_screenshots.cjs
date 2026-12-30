'use strict';

const fs = require('fs');
const path = require('path');

const SCREENSHOTS_DIR = 'C:\\Users\\fives\\OneDrive\\Pictures\\Screenshots 1';
const LEDGER_PATH = path.resolve(__dirname, '..', 'audits', 'screenshot_bugfix_ledger.json');
const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.heic', '.heif']);
const VALID_STATUSES = new Set([
  'fixed',
  'fixed_local_hold_push',
  'skipped_non_historystep',
  'flagged_needs_review',
  'failed',
]);

function getArgValue(args, flag) {
  const idx = args.indexOf(flag);
  if (idx === -1 || idx + 1 >= args.length) return null;
  return args[idx + 1];
}

function listImageFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    if (!IMAGE_EXTS.has(ext)) continue;
    const fullPath = path.join(dir, entry.name);
    const stat = fs.statSync(fullPath);
    results.push({
      name: entry.name,
      path: fullPath,
      sizeBytes: stat.size,
      mtimeMs: stat.mtimeMs,
      mtimeUtc: new Date(stat.mtimeMs).toISOString(),
    });
  }
  return results;
}

function loadLedger() {
  if (!fs.existsSync(LEDGER_PATH)) {
    console.error(`Error: Ledger not found at ${LEDGER_PATH}. Run with --init-baseline first.`);
    process.exit(1);
  }
  return JSON.parse(fs.readFileSync(LEDGER_PATH, 'utf8'));
}

function saveLedger(ledger) {
  fs.mkdirSync(path.dirname(LEDGER_PATH), { recursive: true });
  fs.writeFileSync(LEDGER_PATH, JSON.stringify(ledger, null, 2) + '\n', 'utf8');
}

function initBaseline() {
  if (!fs.existsSync(SCREENSHOTS_DIR)) {
    console.error(`Error: Screenshots directory not found: ${SCREENSHOTS_DIR}`);
    process.exit(1);
  }
  const files = listImageFiles(SCREENSHOTS_DIR);
  let latestFile = null;
  let latestMtimeMs = 0;
  for (const f of files) {
    if (f.mtimeMs > latestMtimeMs) {
      latestMtimeMs = f.mtimeMs;
      latestFile = f.name;
    }
  }
  const cutoffMs = Math.max(Date.now(), latestMtimeMs + 1000);
  const ledger = {
    screenshots_dir: SCREENSHOTS_DIR,
    baseline_cutoff_utc: new Date(cutoffMs).toISOString(),
    baseline_latest_existing_file: latestFile,
    baseline_existing_count: files.length,
    processed: {},
  };
  saveLedger(ledger);
  console.log(JSON.stringify(ledger, null, 2));
}

function markFile(args) {
  const filename = getArgValue(args, '--mark');
  const status = getArgValue(args, '--status');
  const note = getArgValue(args, '--note');
  const filesArg = getArgValue(args, '--files');

  if (!filename) {
    console.error('Error: --mark <filename> is required.');
    process.exit(1);
  }
  if (!status || !VALID_STATUSES.has(status)) {
    console.error(`Error: --status must be one of: ${Array.from(VALID_STATUSES).join(', ')}`);
    process.exit(1);
  }

  const ledger = loadLedger();
  if (!ledger.processed || typeof ledger.processed !== 'object') {
    ledger.processed = {};
  }
  const record = {
    status,
    note: note || '',
    files: filesArg ? filesArg.split(',').map((s) => s.trim()).filter(Boolean) : [],
    processed_at_utc: new Date().toISOString(),
  };
  ledger.processed[filename] = record;
  saveLedger(ledger);
  console.log(JSON.stringify({ marked: filename, record }, null, 2));
}

function scanPending(args) {
  const limitRaw = getArgValue(args, '--limit');
  let limit = 10;
  if (limitRaw !== null) {
    const parsed = Number.parseInt(limitRaw, 10);
    if (!Number.isFinite(parsed) || parsed < 1) {
      console.error('Error: --limit must be a positive integer.');
      process.exit(1);
    }
    limit = parsed;
  }

  const ledger = loadLedger();
  const cutoffMs = Date.parse(ledger.baseline_cutoff_utc);
  if (!Number.isFinite(cutoffMs)) {
    console.error(`Error: Invalid baseline_cutoff_utc in ledger: ${ledger.baseline_cutoff_utc}`);
    process.exit(1);
  }
  if (!fs.existsSync(SCREENSHOTS_DIR)) {
    console.error(`Error: Screenshots directory not found: ${SCREENSHOTS_DIR}`);
    process.exit(1);
  }

  const processed = ledger.processed && typeof ledger.processed === 'object' ? ledger.processed : {};
  const allNew = listImageFiles(SCREENSHOTS_DIR)
    .filter((f) => f.mtimeMs > cutoffMs && !Object.prototype.hasOwnProperty.call(processed, f.name))
    .sort((a, b) => a.mtimeMs - b.mtimeMs);

  const pending = allNew.slice(0, limit).map((f) => ({
    name: f.name,
    path: f.path,
    size_bytes: f.sizeBytes,
    mtime_utc: f.mtimeUtc,
  }));

  console.log(
    JSON.stringify(
      {
        screenshots_dir: SCREENSHOTS_DIR,
        baseline_cutoff_utc: ledger.baseline_cutoff_utc,
        total_new_unprocessed: allNew.length,
        returned_count: pending.length,
        pending,
      },
      null,
      2
    )
  );
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes('--init-baseline')) {
    initBaseline();
  } else if (args.includes('--mark')) {
    markFile(args);
  } else {
    scanPending(args);
  }
}

main();
