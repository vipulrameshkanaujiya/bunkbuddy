#!/usr/bin/env node
/**
 * CI Check: Apple Monochrome HIG Compliance Lint (Security Checkpoint 2)
 * Ensures 0 occurrences of banned colored tokens (#007AFF, var(--orange), red badges) in src/
 */

const fs = require('fs');
const path = require('path');

const SRC_DIR = path.join(process.cwd(), 'src');
const BANNED_PATTERNS = [
  { pattern: /#007AFF/i, name: 'Banned Blue Accent (#007AFF)' },
  { pattern: /var\(--orange\)/i, name: 'Banned Raw Orange Token (var(--orange))' },
  { pattern: /#FF3B30/i, name: 'Banned System Red Accent (#FF3B30)' },
  { pattern: /#E30000/i, name: 'Banned High-Saturation Red (#E30000)' },
];

let hasError = false;

function scan(dir) {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scan(fullPath);
    } else if (entry.name.endsWith('.css') || entry.name.endsWith('.ts') || entry.name.endsWith('.html')) {
      const content = fs.readFileSync(fullPath, 'utf8');
      for (const { pattern, name } of BANNED_PATTERNS) {
        if (pattern.test(content)) {
          console.error(`[MONOCHROME HIG LINT ERROR] Found ${name} in ${fullPath}`);
          hasError = true;
        }
      }
    }
  }
}

console.log('Running CI Monochrome HIG Compliance Lint (Checkpoint 2)...');
scan(SRC_DIR);

if (hasError) {
  process.exit(1);
} else {
  console.log('✓ Monochrome HIG Compliance Lint passed: 0 banned tokens detected across src/.');
}
