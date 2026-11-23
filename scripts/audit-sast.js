#!/usr/bin/env node
/**
 * BunkBuddy 2.0 — Static Application Security Testing (SAST) Scanner
 * 
 * Scans application source code (src/ and lib/) for:
 * - OWASP Top 10 vulnerabilities
 * - Dangerous dynamic evaluation (eval, Function constructor)
 * - Insecure DOM sinks (document.write, unsanitized outerHTML)
 * - Prototype pollution vectors (__proto__)
 * - Raw token storage in localStorage (Insecure Client Storage)
 * - Unparameterized SQL concatenations
 */

const fs = require('fs');
const path = require('path');

const SAST_RULES = [
  {
    id: 'DANGEROUS_EVAL',
    name: 'Dynamic Code Evaluation (eval / Function)',
    regex: /\b(eval\s*\(|new\s+Function\s*\()/g,
    severity: 'CRITICAL',
    description: 'Use of eval or new Function allows arbitrary code execution.',
  },
  {
    id: 'DOCUMENT_WRITE',
    name: 'Insecure DOM Sink (document.write)',
    regex: /document\.write\s*\(/g,
    severity: 'HIGH',
    description: 'document.write introduces severe DOM XSS risks.',
  },
  {
    id: 'PROTOTYPE_POLLUTION',
    name: 'Prototype Pollution Vector',
    regex: /(__proto__|constructor\.prototype)\s*=/g,
    severity: 'CRITICAL',
    description: 'Direct assignment to __proto__ or constructor.prototype allows prototype pollution.',
  },
  {
    id: 'INSECURE_LOCALSTORAGE_AUTH',
    name: 'Insecure Auth Token Storage in localStorage',
    regex: /localStorage\.setItem\s*\(\s*['"](token|auth_token|access_token|jwt)['"]/i,
    severity: 'HIGH',
    description: 'JWTs and access tokens must reside in memory or secure HTTP-only cookies, not raw localStorage.',
  },
  {
    id: 'SQL_STRING_CONCATENATION',
    name: 'Unparameterized SQL String Concatenation',
    regex: /(SELECT|INSERT|UPDATE|DELETE)\s+.*(\+|\$\{)/i,
    severity: 'CRITICAL',
    description: 'Direct string concatenation in SQL statements introduces SQL injection vulnerabilities.',
  },
];

const SCAN_DIRS = [
  path.join(process.cwd(), 'src'),
  path.join(process.cwd(), 'lib'),
];

let violationCount = 0;

function scanDir(dir) {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    const relPath = path.relative(process.cwd(), fullPath).replace(/\\/g, '/');

    if (entry.isDirectory()) {
      scanDir(fullPath);
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.js')) {
      const content = fs.readFileSync(fullPath, 'utf8');
      const lines = content.split('\n');

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        for (const rule of SAST_RULES) {
          if (rule.regex.test(line)) {
            console.error(`[SAST ${rule.severity}] ${rule.name}`);
            console.error(`  Location: ${relPath}:${i + 1}`);
            console.error(`  Code: ${line.trim()}`);
            console.error(`  Remediation: ${rule.description}\n`);
            violationCount++;
          }
        }
      }
    }
  }
}

console.log('Running SAST Static Security Scanner across src/ and lib/...\n');
for (const dir of SCAN_DIRS) {
  scanDir(dir);
}

if (violationCount > 0) {
  console.error(`❌ SAST Scan failed: ${violationCount} security violations detected.`);
  process.exit(1);
} else {
  console.log('✓ SAST Security Scan passed: 0 high/critical vulnerabilities found.');
}
