'use strict';

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');

function stripBom(text) {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

function checkPair(pkg, lock, label) {
  const issues = [];
  const lockRoot = lock && lock.packages && lock.packages[''];
  if (!lockRoot || typeof lockRoot !== 'object') {
    issues.push(`[${label}] Missing lock.packages[""] root entry in package-lock.json`);
    return { issues, count: 0 };
  }

  let count = 0;
  for (const section of ['dependencies', 'devDependencies']) {
    const pkgDeps = pkg[section] || {};
    const lockDeps = lockRoot[section] || {};

    for (const [name, spec] of Object.entries(pkgDeps)) {
      count += 1;
      if (!(name in lockDeps)) {
        issues.push(`[${label}] Missing ${section} entry in lock.packages[""]: ${name}@${spec}`);
      } else if (lockDeps[name] !== spec) {
        issues.push(
          `[${label}] Version spec mismatch in ${section} for ${name}: package.json="${spec}" vs lockfile="${lockDeps[name]}"`
        );
      }

      const modKey = `node_modules/${name}`;
      if (!lock.packages[modKey]) {
        issues.push(`[${label}] Missing resolved package entry in lockfile: ${modKey}`);
      }
    }

    for (const name of Object.keys(lockDeps)) {
      if (!(name in pkgDeps)) {
        issues.push(
          `[${label}] Extra ${section} entry in lock.packages[""] not in package.json: ${name}@${lockDeps[name]}`
        );
      }
    }
  }

  return { issues, count };
}

function main() {
  const pkgPath = path.join(ROOT, 'package.json');
  const lockPath = path.join(ROOT, 'package-lock.json');

  const diskPkg = JSON.parse(stripBom(fs.readFileSync(pkgPath, 'utf8')));
  const diskLock = JSON.parse(stripBom(fs.readFileSync(lockPath, 'utf8')));

  const diskResult = checkPair(diskPkg, diskLock, 'disk');
  const allIssues = [...diskResult.issues];
  let scope = 'disk';

  let indexPair = null;
  try {
    const idxPkgRaw = execSync('git show :package.json', {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 20 * 1024 * 1024,
    });
    const idxLockRaw = execSync('git show :package-lock.json', {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 50 * 1024 * 1024,
    });
    indexPair = {
      pkg: JSON.parse(stripBom(idxPkgRaw)),
      lock: JSON.parse(stripBom(idxLockRaw)),
    };
  } catch {
    indexPair = null;
  }

  if (indexPair) {
    const indexResult = checkPair(indexPair.pkg, indexPair.lock, 'git index');
    allIssues.push(...indexResult.issues);
    scope = 'disk + git index';
  }

  if (allIssues.length > 0) {
    console.error('[verify_lockfile_sync] FAIL: package.json and package-lock.json are out of sync:');
    for (const issue of allIssues) {
      console.error(`  - ${issue}`);
    }
    process.exit(1);
  }

  console.log(
    `[verify_lockfile_sync] PASS: package.json and package-lock.json in sync (${scope}, ${diskResult.count} packages).`
  );
}

main();
