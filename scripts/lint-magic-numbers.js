#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const ALLOWED_FILES = [
  path.normalize('lib/attendance/config.ts'),
  path.normalize('scripts/lint-magic-numbers.js'),
];

const IGNORE_DIRS = ['node_modules', '.git', 'docs', 'export', 'android', 'dist', '.next'];

let hasError = false;

function scanDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const relPath = path.normalize(path.relative(process.cwd(), fullPath));
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      if (!IGNORE_DIRS.includes(file)) {
        scanDir(fullPath);
      }
    } else if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.js')) {
      if (ALLOWED_FILES.some(allowed => relPath.endsWith(allowed))) {
        continue;
      }
      const content = fs.readFileSync(fullPath, 'utf8');

      const matches = content.match(/(===|==|>=|<=|>|<|\*|\/|\+|-)\s*(0\.76|76\b)/g);
      if (matches) {
        console.error(`[MAGIC NUMBER LINT ERROR] Found unauthorized literal threshold in ${relPath}: ${matches.join(', ')}`);
        console.error(` -> Invariant violation: Import ATTENDANCE_TARGET from 'lib/attendance/config' instead.`);
        hasError = true;
      }
    }
  }
}

console.log('Running CI Magic Number Lint (D27)...');
scanDir(process.cwd());

if (hasError) {
  process.exit(1);
} else {
  console.log('✓ Magic Number Lint passed: 0 unauthorized threshold literals found.');
}
