/**
 * BunkBuddy 2.0 — Canonical Attendance & Eligibility Threshold Configuration
 * 
 * Invariant Rule: No literal 0.76 or 76 may appear anywhere else in application logic.
 * All eligibility checks, progress caliper positions, and verdict evaluations
 * MUST reference ATTENDANCE_TARGET.
 */

// 75% NMC statutory theory minimum + 1% safety buffer
export const ATTENDANCE_TARGET = 0.76;

// Statutory National Medical Commission (NMC) baseline thresholds
export const NMC_THEORY_STATUTORY = 0.75;      // 75% Theory minimum
export const NMC_PRACTICAL_STATUTORY = 0.80;   // 80% Practical / Clinical Posting minimum
export const NMC_SAFETY_BUFFER = 0.01;         // 1% Cushion margin

// Default display precision
export const PERCENTAGE_DECIMAL_PLACES = 1;
