

import { describe, it, expect } from 'vitest';
import {
  calculateSafeBunks,
  calculateClassesNeeded,
  calculatePercentage,
  calculateTrackRatio,
  evaluateTrackLineState,
  computeEligibilityLine,
} from '../../lib/attendance/engine';
import {
  ATTENDANCE_TARGET,
  NMC_THEORY_STATUTORY,
  NMC_PRACTICAL_STATUTORY,
} from '../../lib/attendance/config';

describe('Phase 5.1: Calculation Engine — Zero-Division & Edge Protections', () => {
  it('handles zero total classes without NaN or division by zero errors', () => {
    expect(calculateTrackRatio(0, 0)).toBe(1.0);
    expect(calculatePercentage(0, 0)).toBe(100.0);
    expect(calculateSafeBunks(0, 0, ATTENDANCE_TARGET)).toBe(0);
    expect(calculateClassesNeeded(0, 0, ATTENDANCE_TARGET)).toBe(0);
    expect(evaluateTrackLineState(0, 0, ATTENDANCE_TARGET)).toBe('ABOVE_LINE');
  });

  it('correctly rounds percentage to 1 decimal place with rigorous floating precision', () => {
    expect(calculatePercentage(25, 30)).toBe(83.3);
    expect(calculatePercentage(1, 3)).toBe(33.3);
    expect(calculatePercentage(2, 3)).toBe(66.7);
    expect(calculatePercentage(75, 100)).toBe(75.0);
    expect(calculatePercentage(76, 100)).toBe(76.0);
  });

  it('handles zero attendance with non-zero total classes', () => {
    expect(calculateTrackRatio(0, 10)).toBe(0.0);
    expect(calculatePercentage(0, 10)).toBe(0.0);
    expect(calculateSafeBunks(0, 10, ATTENDANCE_TARGET)).toBe(0);

    expect(calculateClassesNeeded(0, 10, ATTENDANCE_TARGET)).toBe(32);
    expect(evaluateTrackLineState(0, 10, ATTENDANCE_TARGET)).toBe('BELOW_REACHABLE');
  });

  it('safely clamps when target is 0 or 1.0', () => {
    expect(calculateSafeBunks(10, 10, 0)).toBe(0);
    expect(calculateSafeBunks(10, 10, 1.0)).toBe(0);
    expect(calculateClassesNeeded(5, 10, 0)).toBe(0);
    expect(calculateClassesNeeded(5, 10, 1.0)).toBe(0);
  });
});

describe('Phase 5.1: Safe Bunk Formula Verification', () => {
  it('correctly calculates safe bunks for high attendance surplus', () => {

    const bunks = calculateSafeBunks(90, 100, ATTENDANCE_TARGET);
    expect(bunks).toBe(18);

    const ratioAfterBunk = 90 / (100 + bunks);
    expect(ratioAfterBunk).toBeGreaterThanOrEqual(ATTENDANCE_TARGET);
  });

  it('yields 0 safe bunks when attendance is below or exactly at target', () => {

    expect(calculateSafeBunks(76, 100, ATTENDANCE_TARGET)).toBe(0);

    expect(calculateSafeBunks(75, 100, ATTENDANCE_TARGET)).toBe(0);

    expect(calculateSafeBunks(70, 100, ATTENDANCE_TARGET)).toBe(0);
    expect(calculateSafeBunks(10, 100, ATTENDANCE_TARGET)).toBe(0);
  });

  it('calculates practical safe bunks against 75% statutory threshold', () => {

    const bunks = calculateSafeBunks(25, 25, NMC_PRACTICAL_STATUTORY);
    expect(bunks).toBe(8);

    expect(25 / (25 + bunks)).toBeGreaterThanOrEqual(NMC_PRACTICAL_STATUTORY);
  });
});

describe('Phase 5.1: Classes Needed & Recovery Feasibility', () => {
  it('returns 0 classes needed when student already meets target', () => {
    expect(calculateClassesNeeded(80, 100, ATTENDANCE_TARGET)).toBe(0);
    expect(calculateClassesNeeded(76, 100, ATTENDANCE_TARGET)).toBe(0);
  });

  it('calculates exact consecutive classes required to escape deficit', () => {

    const needed = calculateClassesNeeded(70, 100, ATTENDANCE_TARGET);
    expect(needed).toBe(25);

    const newRatio = (70 + needed) / (100 + needed);
    expect(newRatio).toBeGreaterThanOrEqual(ATTENDANCE_TARGET);
  });
});

describe('Phase 5.1: NMC Statutory Boundary & Verdict Tag Matrix', () => {
  it('evaluates comfortable attendance as verdict "safe"', () => {
    const result = computeEligibilityLine(
      { attended: 85, total: 100 },
      { attended: 22, total: 25 }
    );

    expect(result.isEligibleForExams).toBe(true);
    expect(result.theoryDebarred).toBe(false);
    expect(result.practicalDebarred).toBe(false);
    expect(result.verdictTag).toBe('safe');
    expect(result.overallState).toBe('ABOVE_LINE');
    expect(result.theorySafeBunks).toBe(11);
    expect(result.practicalSafeBunks).toBe(4);
  });

  it('evaluates border-line eligible attendance as verdict "tight"', () => {

    const result = computeEligibilityLine(
      { attended: 75, total: 100 },
      { attended: 20, total: 25 }
    );

    expect(result.isEligibleForExams).toBe(true);
    expect(result.theoryDebarred).toBe(false);
    expect(result.practicalDebarred).toBe(false);
    expect(result.verdictTag).toBe('tight');
    expect(result.theoryClassesNeeded).toBeGreaterThan(0);
  });

  it('evaluates Theory < 75% as verdict "critical" with statutory debarment', () => {
    const result = computeEligibilityLine(
      { attended: 74, total: 100 },
      { attended: 25, total: 25 }
    );

    expect(result.isEligibleForExams).toBe(false);
    expect(result.theoryDebarred).toBe(true);
    expect(result.practicalDebarred).toBe(false);
    expect(result.verdictTag).toBe('critical');
  });

  it('evaluates Practical < 75% as verdict "critical" with statutory debarment', () => {
    const result = computeEligibilityLine(
      { attended: 95, total: 100 },
      { attended: 14, total: 20 }
    );

    expect(result.isEligibleForExams).toBe(false);
    expect(result.theoryDebarred).toBe(false);
    expect(result.practicalDebarred).toBe(true);
    expect(result.verdictTag).toBe('critical');
  });
});

describe('Phase 5.1: Eligibility Line States (ABOVE_LINE, ON_LINE, BELOW_REACHABLE, UNREACHABLE)', () => {
  it('classifies ABOVE_LINE when ratio exceeds target', () => {
    expect(evaluateTrackLineState(80, 100, ATTENDANCE_TARGET)).toBe('ABOVE_LINE');
  });

  it('classifies ON_LINE when ratio exactly matches target', () => {
    expect(evaluateTrackLineState(76, 100, ATTENDANCE_TARGET)).toBe('ON_LINE');
  });

  it('classifies BELOW_REACHABLE when deficit can be overcome with remaining classes', () => {

    const state = evaluateTrackLineState(70, 100, ATTENDANCE_TARGET, 30);
    expect(state).toBe('BELOW_REACHABLE');
  });

  it('classifies UNREACHABLE when remaining classes are insufficient to recover', () => {

    const state = evaluateTrackLineState(50, 100, ATTENDANCE_TARGET, 10);
    expect(state).toBe('UNREACHABLE');
  });

  it('propagates UNREACHABLE to overall evaluation', () => {
    const result = computeEligibilityLine(
      { attended: 50, total: 100 },
      { attended: 25, total: 25 },
      { remainingTheoryClasses: 10, remainingPracticalClasses: 5 }
    );

    expect(result.theoryState).toBe('UNREACHABLE');
    expect(result.overallState).toBe('UNREACHABLE');
    expect(result.verdictTag).toBe('critical');
  });
});
