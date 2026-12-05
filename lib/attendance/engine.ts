

import {
  ATTENDANCE_TARGET,
  NMC_THEORY_STATUTORY,
  NMC_PRACTICAL_STATUTORY,
} from './config';

export type LineState = 'ABOVE_LINE' | 'ON_LINE' | 'BELOW_REACHABLE' | 'UNREACHABLE';
export type VerdictTag = 'safe' | 'tight' | 'critical';

export interface TrackData {
  attended: number;
  total: number;
}

export interface EligibilityEvaluation {
  theoryPercentage: number;
  practicalPercentage: number;
  theorySafeBunks: number;
  practicalSafeBunks: number;
  theoryClassesNeeded: number;
  practicalClassesNeeded: number;
  theoryState: LineState;
  practicalState: LineState;
  overallState: LineState;
  verdictTag: VerdictTag;
  theoryDebarred: boolean;
  practicalDebarred: boolean;
  isEligibleForExams: boolean;
}

export interface EngineCalculationOptions {
  remainingTheoryClasses?: number;
  remainingPracticalClasses?: number;
}

export function calculateTrackRatio(attended: number, total: number): number {
  if (total <= 0) return 1.0;
  if (attended <= 0) return 0.0;
  return Math.min(1.0, attended / total);
}

export function calculatePercentage(attended: number, total: number): number {
  if (total <= 0) return 100.0;
  if (attended <= 0) return 0.0;
  return Math.round((attended / total) * 1000) / 10;
}

export function calculateSafeBunks(
  attended: number,
  total: number,
  target: number = ATTENDANCE_TARGET
): number {
  if (total <= 0 || target <= 0 || target >= 1.0) {
    return 0;
  }
  const minRequired = total * target;
  const surplus = attended - minRequired;
  if (surplus <= 0) {
    return 0;
  }
  return Math.floor(surplus / target);
}

export function calculateClassesNeeded(
  attended: number,
  total: number,
  target: number = ATTENDANCE_TARGET
): number {
  if (total <= 0 || target <= 0 || target >= 1.0) {
    return 0;
  }
  const deficit = (target * total) - attended;
  if (deficit <= 0) {
    return 0;
  }
  const divisor = 1.0 - target;
  return Math.ceil(deficit / divisor);
}

export function evaluateTrackLineState(
  attended: number,
  total: number,
  target: number,
  remainingClasses: number = 0
): LineState {
  if (total <= 0) {
    return 'ABOVE_LINE';
  }

  const ratio = attended / total;
  const EPSILON = 1e-6;

  if (Math.abs(ratio - target) < EPSILON) {
    return 'ON_LINE';
  }

  if (ratio > target) {
    return 'ABOVE_LINE';
  }

  const needed = calculateClassesNeeded(attended, total, target);
  if (remainingClasses > 0) {
    if (needed > remainingClasses) {
      return 'UNREACHABLE';
    }
    return 'BELOW_REACHABLE';
  }

  return 'BELOW_REACHABLE';
}

export function computeEligibilityLine(
  theory: TrackData,
  practical: TrackData,
  options: EngineCalculationOptions = {}
): EligibilityEvaluation {
  const remainingTheory = options.remainingTheoryClasses ?? 0;
  const remainingPractical = options.remainingPracticalClasses ?? 0;

  const theoryPercentage = calculatePercentage(theory.attended, theory.total);
  const practicalPercentage = calculatePercentage(practical.attended, practical.total);

  const theoryRatio = calculateTrackRatio(theory.attended, theory.total);
  const practicalRatio = calculateTrackRatio(practical.attended, practical.total);

  const theorySafeBunks = calculateSafeBunks(theory.attended, theory.total, ATTENDANCE_TARGET);
  const practicalSafeBunks = calculateSafeBunks(practical.attended, practical.total, NMC_PRACTICAL_STATUTORY);

  const theoryClassesNeeded = calculateClassesNeeded(theory.attended, theory.total, ATTENDANCE_TARGET);
  const practicalClassesNeeded = calculateClassesNeeded(practical.attended, practical.total, NMC_PRACTICAL_STATUTORY);

  const theoryState = evaluateTrackLineState(theory.attended, theory.total, ATTENDANCE_TARGET, remainingTheory);
  const practicalState = evaluateTrackLineState(practical.attended, practical.total, NMC_PRACTICAL_STATUTORY, remainingPractical);

  let overallState: LineState = 'ABOVE_LINE';
  if (theoryState === 'UNREACHABLE' || practicalState === 'UNREACHABLE') {
    overallState = 'UNREACHABLE';
  } else if (theoryState === 'BELOW_REACHABLE' || practicalState === 'BELOW_REACHABLE') {
    overallState = 'BELOW_REACHABLE';
  } else if (theoryState === 'ON_LINE' || practicalState === 'ON_LINE') {
    overallState = 'ON_LINE';
  }

  const theoryDebarred = theory.total > 0 && theoryRatio < NMC_THEORY_STATUTORY;
  const practicalDebarred = practical.total > 0 && practicalRatio < NMC_PRACTICAL_STATUTORY;
  const isEligibleForExams = !theoryDebarred && !practicalDebarred;

  let verdictTag: VerdictTag = 'safe';
  if (!isEligibleForExams) {
    verdictTag = 'critical';
  } else if (theoryRatio < ATTENDANCE_TARGET || practicalRatio <= NMC_PRACTICAL_STATUTORY) {
    verdictTag = 'tight';
  } else {
    verdictTag = 'safe';
  }

  return {
    theoryPercentage,
    practicalPercentage,
    theorySafeBunks,
    practicalSafeBunks,
    theoryClassesNeeded,
    practicalClassesNeeded,
    theoryState,
    practicalState,
    overallState,
    verdictTag,
    theoryDebarred,
    practicalDebarred,
    isEligibleForExams,
  };
}
