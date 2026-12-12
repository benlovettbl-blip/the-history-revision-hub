const { execFileSync } = require('child_process');
const path = require('path');

const enginePath = path.join(__dirname, 'cold_open_engine.cjs');
const extraArgs = process.argv.slice(2);
execFileSync('node', [enginePath, '--audit', '--strict', ...extraArgs], { stdio: 'inherit' });
