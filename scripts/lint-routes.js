#!/usr/bin/env node
/**
 * CI Check: Route Lint (D23, D27)
 * Ensures all public API routes are prefixed with /api/v1/ and use nouns (never verbs).
 */

const fs = require('fs');
const path = require('path');

const BANNED_VERBS = ['toggle', 'extract', 'get', 'post', 'mark', 'fetch', 'update', 'delete', 'create', 'set'];
const API_ROOT = path.join(process.cwd(), 'app', 'api');

let hasError = false;

function scanRoutes(dir) {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    const relFromApi = path.relative(API_ROOT, fullPath);

    // Rule 1: Every route must be under v1/
    const topSegment = relFromApi.split(path.sep)[0];
    if (topSegment && !topSegment.startsWith('v1')) {
      console.error(`[ROUTE LINT ERROR] API route must be prefixed with v1/: ${relFromApi}`);
      hasError = true;
    }

    // Rule 2: Segments must not contain action verbs
    const segments = relFromApi.split(path.sep);
    for (const seg of segments) {
      const lower = seg.toLowerCase();
      for (const verb of BANNED_VERBS) {
        if (lower === verb || lower.startsWith(verb + '-')) {
          console.error(`[ROUTE LINT ERROR] Forbidden verb '${verb}' in API route: ${relFromApi}`);
          console.error(` -> Invariant violation: Use RESTful nouns (e.g., /api/v1/attendance instead of /api/v1/markAttendance).`);
          hasError = true;
        }
      }
    }

    if (entry.isDirectory()) {
      scanRoutes(fullPath);
    }
  }
}

console.log('Running CI Route Lint (D23, D27)...');
scanRoutes(API_ROOT);

if (hasError) {
  process.exit(1);
} else {
  console.log('✓ Route Lint passed: All API routes conform to REST naming and /v1/ versioning.');
}
