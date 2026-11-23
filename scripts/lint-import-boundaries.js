#!/usr/bin/env node
/**
 * CI Check: Import Boundary Lint (D27)
 * Blocks lib/attendance/engine.ts from being imported into any file under components/
 * Enforces server-only calculation invariants.
 */

const fs = require('fs');
const path = require('path');

const COMPONENTS_DIR = path.join(process.cwd(), 'components');
const SRC_COMPONENTS_DIR = path.join(process.cwd(), 'src', 'components');

let hasError = false;

function scanDir(dir) {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      scanDir(fullPath);
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx') || entry.name.endsWith('.js') || entry.name.endsWith('.jsx')) {
      const content = fs.readFileSync(fullPath, 'utf8');
      if (content.match(/from\s+['"][^'"]*attendance\/engine['"]/)) {
        console.error(`[IMPORT BOUNDARY ERROR] Client component illegally imports calculation engine in ${fullPath}`);
        console.error(` -> Invariant violation: lib/attendance/engine.ts is strictly server-only. Fetch attendance summaries via API.`);
        hasError = true;
      }
    }
  }
}

console.log('Running CI Import Boundary Lint (D27)...');
scanDir(COMPONENTS_DIR);
scanDir(SRC_COMPONENTS_DIR);

if (hasError) {
  process.exit(1);
} else {
  console.log('✓ Import Boundary Lint passed: Attendance math engine is isolated from client components.');
}
