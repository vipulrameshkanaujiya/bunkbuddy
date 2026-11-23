/**
 * BunkBuddy 2.0 — National Medical Commission (NMC) Compliance Engine
 * 
 * Statutory Baselines:
 * - NMC Guidelines 2023 (Competency-Based Medical Education - CBME)
 * - Theory Minimum: 75%
 * - Practical / Clinical Postings Minimum: 80%
 * - Separate evaluation: Deficit in either track triggers university exam debarment.
 * - Audit retention: 5 years minimum for institutional verification.
 */

import { NMC_THEORY_STATUTORY, NMC_PRACTICAL_STATUTORY, ATTENDANCE_TARGET } from '../attendance/config';

export const NMC_AUDIT_RETENTION_YEARS = 5;

export interface TrackAttendance {
  attended: number;
  total: number;
}

export interface NMCEligibilityResult {
  theoryEligible: boolean;
  practicalEligible: boolean;
  overallEligible: boolean;
  theoryPercentage: number;
  practicalPercentage: number;
  theoryTargetMet: boolean;   // Evaluated against ATTENDANCE_TARGET (0.76)
  practicalTargetMet: boolean;// Evaluated against NMC_PRACTICAL_STATUTORY (0.80)
  verdict: 'ELIGIBLE' | 'DEBARRED_THEORY' | 'DEBARRED_PRACTICAL' | 'DEBARRED_BOTH';
}

/**
 * Calculates percentage rounded to 1 decimal place with zero-total guard.
 */
export function calculateTrackPercentage(track: TrackAttendance): number {
  if (!track || track.total <= 0) return 100.0;
  return Math.round((track.attended / track.total) * 1000) / 10;
}

/**
 * Evaluates a student's subject track records against NMC 2023 regulations.
 */
export function evaluateNMCEligibility(
  theory: TrackAttendance,
  practical: TrackAttendance
): NMCEligibilityResult {
  const theoryPercentage = calculateTrackPercentage(theory);
  const practicalPercentage = calculateTrackPercentage(practical);

  const theoryRatio = theory.total > 0 ? theory.attended / theory.total : 1.0;
  const practicalRatio = practical.total > 0 ? practical.attended / practical.total : 1.0;

  const theoryEligible = theoryRatio >= NMC_THEORY_STATUTORY;
  const practicalEligible = practicalRatio >= NMC_PRACTICAL_STATUTORY;
  const overallEligible = theoryEligible && practicalEligible;

  let verdict: NMCEligibilityResult['verdict'];
  if (overallEligible) {
    verdict = 'ELIGIBLE';
  } else if (!theoryEligible && !practicalEligible) {
    verdict = 'DEBARRED_BOTH';
  } else if (!theoryEligible) {
    verdict = 'DEBARRED_THEORY';
  } else {
    verdict = 'DEBARRED_PRACTICAL';
  }

  return {
    theoryEligible,
    practicalEligible,
    overallEligible,
    theoryPercentage,
    practicalPercentage,
    theoryTargetMet: theoryRatio >= ATTENDANCE_TARGET,
    practicalTargetMet: practicalRatio >= NMC_PRACTICAL_STATUTORY,
    verdict,
  };
}
