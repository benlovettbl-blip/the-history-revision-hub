#!/usr/bin/env node
/**
 * scripts/audit_script_reachability.cjs
 *
 * Static reachability analyzer for top-level files in `scripts/`.
 * Roots:
 *   - package.json
 *   - vite.config.js
 *   - scripts/CANONICAL_ENTRYPOINTS.md
 *   - .agents/AGENTS.md
 *   - .agents/skills/* (Markdown/JSON)
 *   - .github/*
 *   - .husky/*
 *   - src/*
 *   - non-archive subdirectories of scripts/
 *   - Active compiler/audit prefixes:
 *     render_, compile_, generate_, audit_, verify_, sync_, e2e_, build_,
 *     check_, lint_, upload_, export_
 *   - Recursive require/import/exec/string references inside reachable scripts
 *
 * Usage:
 *   node scripts/audit_script_reachability.cjs           # report summary + unreachable list
 *   node scripts/audit_script_reachability.cjs --verify  # fail if any root reference points to a missing script
 */

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const SCRIPTS_DIR = path.join(ROOT, 'scripts');

const KEEP_PREFIXES = [
  'render_',
  'compile_',
  'generate_',
  'audit_',
  'verify_',
  'sync_',
  'e2e_',
  'build_',
  'check_',
  'lint_',
  'upload_',
  'export_',
];

const SCRIPT_EXTS = new Set(['.js', '.cjs', '.mjs', '.py', '.ps1', '.sh']);

function walkDir(dir, out, pred) {
  if (!fs.existsSync(dir)) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      walkDir(full, out, pred);
    } else if (!pred || pred(full, ent.name)) {
      out.push(full);
    }
  }
}

function collectSeedFiles() {
  const seeds = [];
  for (const rel of ['package.json', 'vite.config.js', 'scripts/CANONICAL_ENTRYPOINTS.md', '.agents/AGENTS.md']) {
    const full = path.join(ROOT, rel);
    if (fs.existsSync(full)) seeds.push(full);
  }
  walkDir(path.join(ROOT, '.agents', 'skills'), seeds, (_, n) => n.endsWith('.md') || n.endsWith('.json'));
  walkDir(path.join(ROOT, '.github'), seeds);
  walkDir(path.join(ROOT, '.husky'), seeds);
  walkDir(path.join(ROOT, 'src'), seeds, (_, n) => /\.(js|cjs|mjs)$/.test(n));
  for (const ent of fs.readdirSync(SCRIPTS_DIR, { withFileTypes: true })) {
    if (!ent.isDirectory() || ent.name === 'archive' || ent.name === 'qa_screenshots') continue;
    walkDir(path.join(SCRIPTS_DIR, ent.name), seeds, (_, n) => /\.(cjs|mjs|js|py|ps1|sh)$/.test(n));
  }
  return seeds;
}

function analyze() {
  const topFiles = fs
    .readdirSync(SCRIPTS_DIR, { withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => d.name)
    .sort();
  const topFileSet = new Set(topFiles);
  const seeds = collectSeedFiles();

  const reachable = new Set();
  const reachReason = new Map();
  const queue = [];

  function mark(fname, reason) {
    if (!topFileSet.has(fname)) return;
    if (!reachable.has(fname)) {
      reachable.add(fname);
      reachReason.set(fname, reason);
      queue.push(fname);
    }
  }

  for (const fname of topFiles) {
    const ext = path.extname(fname).toLowerCase();
    if (!SCRIPT_EXTS.has(ext)) {
      mark(fname, 'non-script data/doc');
      continue;
    }
    if (KEEP_PREFIXES.some((p) => fname.startsWith(p))) {
      mark(fname, 'active compiler/audit prefix');
    }
  }

  const refRe = /([A-Za-z0-9_.-]+\.(?:cjs|mjs|js|py|ps1|sh))(?![A-Za-z0-9_])/g;
  function scan(text, label) {
    let m;
    refRe.lastIndex = 0;
    while ((m = refRe.exec(text)) !== null) {
      if (topFileSet.has(m[1])) mark(m[1], label);
    }
  }

  for (const sf of seeds) {
    try {
      scan(fs.readFileSync(sf, 'utf8'), path.relative(ROOT, sf).replace(/\\/g, '/'));
    } catch {
      // ignore unreadable binary
    }
  }

  while (queue.length) {
    const fname = queue.shift();
    try {
      scan(fs.readFileSync(path.join(SCRIPTS_DIR, fname), 'utf8'), `scripts/${fname}`);
    } catch {
      // ignore
    }
  }

  const unreachable = topFiles.filter((f) => !reachable.has(f));

  // Verify explicit scripts/<path> references across all root configuration, skills, workflows & src files
  const missingRefs = [];
  const verifyTargets = [];
  for (const rel of ['package.json', 'scripts/CANONICAL_ENTRYPOINTS.md', '.agents/AGENTS.md', 'vite.config.js']) {
    const full = path.join(ROOT, rel);
    if (fs.existsSync(full)) verifyTargets.push(full);
  }
  walkDir(path.join(ROOT, '.agents', 'skills'), verifyTargets, (_, n) => n.endsWith('.md'));
  walkDir(path.join(ROOT, '.github'), verifyTargets);
  walkDir(path.join(ROOT, '.husky'), verifyTargets);
  walkDir(path.join(ROOT, 'src'), verifyTargets, (_, n) => /\.(js|cjs|mjs)$/.test(n));

  const explicitRe = /scripts\/([A-Za-z0-9_\/.-]+\.(?:cjs|mjs|js|py|ps1|sh))(?![A-Za-z0-9_])/g;
  const seenMissing = new Set();
  for (const absSource of verifyTargets) {
    const relSource = path.relative(ROOT, absSource).replace(/\\/g, '/');
    const isMarkdown = relSource.endsWith('.md');
    const lines = fs.readFileSync(absSource, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      if (isMarkdown && /deprecated|permanently\s+banned|never\s+use|retired\s+monolith/i.test(line)) continue;
      let m;
      explicitRe.lastIndex = 0;
      while ((m = explicitRe.exec(line)) !== null) {
        const target = m[1];
        if (target.includes('*') || target.includes('<') || target.includes('archive/')) continue;
        // Skip illustrative placeholder names in documentation (e.g. scripts/foo.js, scripts/sync_<unit>.cjs)
        if (/^(?:foo|bar|example|your_)/i.test(target)) continue;
        const abs = path.join(SCRIPTS_DIR, target);
        const key = `${relSource}::${target}`;
        if (!fs.existsSync(abs) && !seenMissing.has(key)) {
          seenMissing.add(key);
          missingRefs.push({ source: relSource, target: `scripts/${target}` });
        }
      }
    }
  }

  return { topFiles, reachable, unreachable, reachReason, missingRefs, seedCount: seeds.length };
}

if (require.main === module) {
  const verify = process.argv.includes('--verify');
  const withStems = process.argv.includes('--check-stems');
  const res = analyze();

  console.log(`=== SCRIPTS REACHABILITY AUDIT ===`);
  console.log(`Seed files scanned:   ${res.seedCount}`);
  console.log(`Top-level files:      ${res.topFiles.length}`);
  console.log(`Reachable / kept:     ${res.reachable.size}`);
  console.log(`Strictly unreachable: ${res.unreachable.length}`);
  console.log(`Broken root refs:     ${res.missingRefs.length}`);

  if (res.missingRefs.length) {
    console.error('\nBROKEN ROOT REFERENCES:');
    for (const mr of res.missingRefs) {
      console.error(`  - ${mr.source} -> ${mr.target}`);
    }
  }

  if (!verify && res.unreachable.length) {
    console.log('\nSTRICTLY UNREACHABLE CANDIDATES:');
    res.unreachable.forEach((f, idx) => {
      let extra = '';
      if (withStems) {
        const stem = f.replace(/\.(cjs|mjs|js|py|ps1|sh)$/, '');
        try {
          const hits = execFileSync(
            'git',
            ['grep', '-l', stem, '--', '.', `:!scripts/${f}`, ':!.agents/task.md', ':!.agents/pre_term_hardening*'],
            { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
          )
            .trim()
            .split(/\r?\n/)
            .filter(Boolean);
          if (hits.length) extra = `  [STEM_REF: ${hits.join(', ')}]`;
        } catch {
          // no grep matches
        }
      }
      const header = fs
        .readFileSync(path.join(SCRIPTS_DIR, f), 'utf8')
        .split(/\r?\n/)
        .slice(0, 6)
        .join(' ')
        .replace(/\s+/g, ' ')
        .slice(0, 90);
      console.log(`  ${String(idx + 1).padStart(3)}. ${f.padEnd(46)} | ${header}${extra}`);
    });
  }

  if (verify && res.missingRefs.length > 0) {
    process.exit(1);
  }
}

module.exports = { analyze };
