#!/usr/bin/env node
/**
 * BunkBuddy 2.0 — Mutation Verification Runner (Phase 5.2 & Constraints #15)
 * 
 * Verifies test suite efficacy against lib/attendance/engine.ts.
 * Introduces deliberate AST/operator mutations and asserts that the unit test
 * suite catches the corrupted logic (Mutant Killed).
 * 
 * Strict Invariant: Minimum 85% mutation score required.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const TARGET_FILE = path.join(process.cwd(), 'lib', 'attendance', 'engine.ts');
const TEST_CMD = 'npx vitest run tests/unit/calculation-engine.test.ts';

if (!fs.existsSync(TARGET_FILE)) {
  console.error(`Error: Target file not found: ${TARGET_FILE}`);
  process.exit(1);
}

const originalContent = fs.readFileSync(TARGET_FILE, 'utf8');

// Define 20 deliberate mutations covering math operators, logic gates, zero guards, and return values
const MUTATIONS = [
  {
    id: 'MUT_01_RATIO_ZERO_GUARD',
    desc: 'Remove zero-total guard in calculateTrackRatio (return 0 instead of 1.0)',
    find: 'if (total <= 0) return 1.0;',
    replace: 'if (total <= 0) return 0.0;',
  },
  {
    id: 'MUT_02_PERCENTAGE_ZERO_GUARD',
    desc: 'Corrupt zero-total percentage (return 0.0 instead of 100.0)',
    find: 'if (total <= 0) return 100.0;',
    replace: 'if (total <= 0) return 0.0;',
  },
  {
    id: 'MUT_03_SAFE_BUNK_ZERO_CHECK',
    desc: 'Invert total <= 0 check in calculateSafeBunks',
    find: 'if (total <= 0 || target <= 0 || target >= 1.0)',
    replace: 'if (total < 0 || target < 0 || target > 1.0)',
  },
  {
    id: 'MUT_04_SAFE_BUNK_SURPLUS_CLAMP',
    desc: 'Remove surplus check in calculateSafeBunks',
    find: 'if (surplus <= 0) {\n    return 0;\n  }',
    replace: '// surplus check removed',
  },
  {
    id: 'MUT_05_SAFE_BUNK_FLOOR_TO_CEIL',
    desc: 'Replace Math.floor with Math.ceil in safe bunk formula (unsafe optimism)',
    find: 'return Math.floor(surplus / target);',
    replace: 'return Math.ceil(surplus / target);',
  },
  {
    id: 'MUT_06_SAFE_BUNK_FORMULA_OPERATOR',
    desc: 'Corrupt safe bunk division operator to multiplication',
    find: 'return Math.floor(surplus / target);',
    replace: 'return Math.floor(surplus * target);',
  },
  {
    id: 'MUT_07_CLASSES_NEEDED_CEIL_TO_FLOOR',
    desc: 'Replace Math.ceil with Math.floor in classes needed formula (underestimates needed)',
    find: 'return Math.ceil(deficit / divisor);',
    replace: 'return Math.floor(deficit / divisor);',
  },
  {
    id: 'MUT_08_CLASSES_NEEDED_DIVISOR',
    desc: 'Corrupt recovery divisor from (1 - target) to target',
    find: 'const divisor = 1.0 - target;',
    replace: 'const divisor = target;',
  },
  {
    id: 'MUT_09_CLASSES_NEEDED_DEFICIT_CHECK',
    desc: 'Remove deficit <= 0 guard in calculateClassesNeeded',
    find: 'if (deficit <= 0) {\n    return 0;\n  }',
    replace: '// deficit check removed',
  },
  {
    id: 'MUT_10_EVAL_TRACK_LINE_EPSILON',
    desc: 'Invert ON_LINE equality check in evaluateTrackLineState',
    find: 'if (Math.abs(ratio - target) < EPSILON)',
    replace: 'if (Math.abs(ratio - target) > EPSILON)',
  },
  {
    id: 'MUT_11_UNREACHABLE_PROPAGATION',
    desc: 'Fail to detect UNREACHABLE state when needed > remainingClasses',
    find: 'if (needed > remainingClasses) {\n      return \'UNREACHABLE\';\n    }',
    replace: 'if (needed < remainingClasses) {\n      return \'UNREACHABLE\';\n    }',
  },
  {
    id: 'MUT_12_OVERALL_ELIGIBLE_OPERATOR',
    desc: 'Change && to || in isEligibleForExams (allows debarred student to sit exams)',
    find: 'const isEligibleForExams = !theoryDebarred && !practicalDebarred;',
    replace: 'const isEligibleForExams = !theoryDebarred || !practicalDebarred;',
  },
  {
    id: 'MUT_13_THEORY_DEBARRED_THRESHOLD',
    desc: 'Lower theory debarment threshold from NMC_THEORY_STATUTORY (0.75) to 0.5',
    find: 'theoryRatio < NMC_THEORY_STATUTORY',
    replace: 'theoryRatio < 0.5',
  },
  {
    id: 'MUT_14_PRACTICAL_DEBARRED_THRESHOLD',
    desc: 'Lower practical debarment threshold from NMC_PRACTICAL_STATUTORY (0.80) to 0.5',
    find: 'practicalRatio < NMC_PRACTICAL_STATUTORY',
    replace: 'practicalRatio < 0.5',
  },
  {
    id: 'MUT_15_VERDICT_CRITICAL_INVERSION',
    desc: 'Corrupt verdict assignment when student is debarred',
    find: 'if (!isEligibleForExams) {\n    verdictTag = \'critical\';\n  }',
    replace: 'if (!isEligibleForExams) {\n    verdictTag = \'safe\';\n  }',
  },
  {
    id: 'MUT_16_VERDICT_TIGHT_INVERSION',
    desc: 'Invert tight boundary condition check',
    find: 'else if (theoryRatio < ATTENDANCE_TARGET || practicalRatio <= NMC_PRACTICAL_STATUTORY)',
    replace: 'else if (theoryRatio > ATTENDANCE_TARGET && practicalRatio > NMC_PRACTICAL_STATUTORY)',
  },
  {
    id: 'MUT_17_ROUNDING_PRECISION',
    desc: 'Corrupt percentage rounding precision multiplier from 1000/10 to 100/10',
    find: 'return Math.round((attended / total) * 1000) / 10;',
    replace: 'return Math.round((attended / total) * 100) / 10;',
  },
  {
    id: 'MUT_18_TARGET_PARAM_SWAP',
    desc: 'Swap theory and practical targets in computeEligibilityLine',
    find: 'const practicalSafeBunks = calculateSafeBunks(practical.attended, practical.total, NMC_PRACTICAL_STATUTORY);',
    replace: 'const practicalSafeBunks = calculateSafeBunks(practical.attended, practical.total, 0.5);',
  },
  {
    id: 'MUT_19_THEORY_SAFE_BUNK_TARGET',
    desc: 'Corrupt theory target in computeEligibilityLine',
    find: 'const theorySafeBunks = calculateSafeBunks(theory.attended, theory.total, ATTENDANCE_TARGET);',
    replace: 'const theorySafeBunks = calculateSafeBunks(theory.attended, theory.total, 0.5);',
  },
  {
    id: 'MUT_20_LINE_STATE_OVERALL_RESOLUTION',
    desc: 'Corrupt overallState resolution to return ABOVE_LINE even when UNREACHABLE',
    find: 'overallState = \'UNREACHABLE\';',
    replace: 'overallState = \'ABOVE_LINE\';',
  },
];

console.log('='.repeat(72));
console.log('BunkBuddy 2.0 — Mutation Verification Suite (lib/attendance/engine.ts)');
console.log('='.repeat(72));

let killedCount = 0;
let survivedCount = 0;
const results = [];

try {
  for (let i = 0; i < MUTATIONS.length; i++) {
    const mut = MUTATIONS[i];
    if (!originalContent.includes(mut.find)) {
      console.warn(`[WARN] Mutant target not found in source: ${mut.id}`);
      continue;
    }

    const mutatedContent = originalContent.replace(mut.find, mut.replace);
    fs.writeFileSync(TARGET_FILE, mutatedContent, 'utf8');

    let killed = false;
    try {
      execSync(TEST_CMD, { stdio: 'pipe' });
      // If tests pass on mutated code, the mutant survived (bad!)
      killed = false;
      survivedCount++;
    } catch {
      // If tests failed on mutated code, the mutant was killed (good!)
      killed = true;
      killedCount++;
    }

    results.push({
      id: mut.id,
      desc: mut.desc,
      status: killed ? 'KILLED' : 'SURVIVED',
    });

    const statusSymbol = killed ? '✓ KILLED' : '✗ SURVIVED';
    console.log(`[${i + 1}/${MUTATIONS.length}] ${mut.id.padEnd(35)} : ${statusSymbol}`);
  }
} finally {
  // Always restore original file
  fs.writeFileSync(TARGET_FILE, originalContent, 'utf8');
}

const totalMutations = killedCount + survivedCount;
const score = totalMutations > 0 ? Math.round((killedCount / totalMutations) * 100) : 0;

console.log('\n' + '='.repeat(72));
console.log(`Mutation Test Results: ${killedCount}/${totalMutations} Mutants Killed`);
console.log(`Mutation Score: ${score}% (Requirement: >= 85%)`);
console.log('='.repeat(72));

if (score >= 85) {
  console.log(`✓ Mutation Verification PASSED: Score ${score}% meets strict >= 85% requirement.`);
  process.exit(0);
} else {
  console.error(`✗ Mutation Verification FAILED: Score ${score}% is below required 85%.`);
  process.exit(1);
}
