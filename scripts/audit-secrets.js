#!/usr/bin/env node
/**
 * BunkBuddy 2.0 — Static Secret & Credential Leak Audit (Security Checkpoint 4)
 * 
 * Scans repository source files and git commits for:
 * - Leaked private keys (RSA/EC/OpenSSH)
 * - Hardcoded production API tokens (Google AI, AWS, GitHub, Slack)
 * - Hardcoded plaintext credentials and passwords
 * - Supabase service role secrets
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const SECRET_PATTERNS = [
  { name: 'Private Key Header', regex: /-----BEGIN\s+(RSA|EC|DSA|OPENSSH|PGP)?\s*PRIVATE KEY-----/ },
  { name: 'Google API Key', regex: /AIza[0-9A-Za-z-_]{35}/ },
  { name: 'AWS Access Key ID', regex: /(A3T[A-Z0-9]|AKIA|AGPA|AIDA|AROA|AIPA|ANPA|ANVA|ASIA)[A-Z0-9]{16}/ },
  { name: 'GitHub Personal Token', regex: /gh[pousr]_[A-Za-z0-9_]{36,255}/ },
  { name: 'Slack Token', regex: /xox[baprs]-[0-9a-zA-Z]{10,48}/ },
  { name: 'Generic Hardcoded Bearer Secret', regex: /bearer\s+['"][a-zA-Z0-9_\-\.]{32,}['"]/i },
  { name: 'Plaintext Password Assignment', regex: /(password|passwd|secret_key)\s*[:=]\s*['"][a-zA-Z0-9@#$%^&*!]{8,}['"]/i },
];

const IGNORED_DIRS = ['node_modules', '.git', 'dist', 'android', 'export', 'docs'];
const IGNORED_FILES = ['scripts/audit-secrets.js', 'package-lock.json'];

let hasError = false;

function scanDir(dir) {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    const relPath = path.relative(process.cwd(), fullPath).replace(/\\/g, '/');

    if (entry.isDirectory()) {
      if (!IGNORED_DIRS.includes(entry.name)) {
        scanDir(fullPath);
      }
    } else {
      if (IGNORED_FILES.includes(relPath)) continue;

      // Scan file contents
      try {
        const content = fs.readFileSync(fullPath, 'utf8');
        for (const { name, regex } of SECRET_PATTERNS) {
          const match = content.match(regex);
          if (match) {
            // Verify if it's just a variable name or comment
            console.error(`[SECRET AUDIT ERROR] Potential secret detected (${name}) in ${relPath}: "${match[0].substring(0, 20)}..."`);
            hasError = true;
          }
        }
      } catch {
        // Skip binary files
      }
    }
  }
}

// 1. Scan working tree
console.log('Running Static Secret Scanner on working tree...');
scanDir(process.cwd());

// 2. Scan Git commit history for leaked credentials
console.log('Scanning Git history (last 20 commits)...');
try {
  const gitLog = execSync('git log -p -n 20', { encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 });
  for (const { name, regex } of SECRET_PATTERNS) {
    // Only check added lines (+) in diffs
    const lines = gitLog.split('\n');
    for (const line of lines) {
      if (line.startsWith('+') && !line.startsWith('+++')) {
        const addedContent = line.substring(1);
        if (regex.test(addedContent) && !addedContent.includes('SECRET_PATTERNS')) {
          console.error(`[SECRET AUDIT ERROR] Leaked credential in git history (${name})`);
          hasError = true;
          break;
        }
      }
    }
  }
} catch (e) {
  console.warn('Git history scan skipped:', e.message);
}

if (hasError) {
  console.error('\n❌ Secret audit failed: Remediate detected credentials before release.');
  process.exit(1);
} else {
  console.log('✓ Secret & Credential Leak Audit passed: Zero secrets detected.');
}
