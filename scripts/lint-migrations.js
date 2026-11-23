#!/usr/bin/env node
/**
 * CI Check: Migration Lint (D27)
 * Rejects any SQL migration that uses backslash escapes (\) instead of clean $$ delimiters.
 */

const fs = require('fs');
const path = require('path');

const MIGRATIONS_DIR = path.join(process.cwd(), 'supabase', 'migrations');

let hasError = false;

function scanMigrations(dir) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);

  for (const file of files) {
    if (file.endsWith('.sql')) {
      const fullPath = path.join(dir, file);
      const content = fs.readFileSync(fullPath, 'utf8');

      // Check for backslash escaped quotes or functions instead of $$ delimiters
      if (content.match(/\\['"]/g) || content.match(/\\[a-zA-Z]/g)) {
        console.error(`[MIGRATION LINT ERROR] Found backslash escape in migration: ${file}`);
        console.error(` -> Invariant violation: Use clean $$ delimiters in PostgreSQL functions and triggers.`);
        hasError = true;
      }
    }
  }
}

console.log('Running CI Migration Lint (D27)...');
scanMigrations(MIGRATIONS_DIR);

if (hasError) {
  process.exit(1);
} else {
  console.log('✓ Migration Lint passed: All migrations use clean PostgreSQL $$ delimiters.');
}
