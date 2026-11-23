import { describe, it, expect } from 'vitest';
import { evaluateNMCEligibility, calculateTrackPercentage } from '../../lib/compliance/nmc';
import { validateDataMinimization } from '../../lib/compliance/dpdp';

describe('NMC Compliance Engine', () => {
  it('should correctly calculate percentages with 1 decimal precision', () => {
    expect(calculateTrackPercentage({ attended: 25, total: 30 })).toBe(83.3);
    expect(calculateTrackPercentage({ attended: 0, total: 0 })).toBe(100.0);
    expect(calculateTrackPercentage({ attended: 0, total: 10 })).toBe(0.0);
  });

  it('should mark student eligible when Theory >= 75% and Practical >= 80%', () => {
    // Theory: 76.0%, Practical: 80.0%
    const result = evaluateNMCEligibility(
      { attended: 76, total: 100 },
      { attended: 80, total: 100 }
    );
    expect(result.overallEligible).toBe(true);
    expect(result.verdict).toBe('ELIGIBLE');
    expect(result.theoryEligible).toBe(true);
    expect(result.practicalEligible).toBe(true);
  });

  it('should debar student if Theory drops below 75% even if Practical is 100%', () => {
    const result = evaluateNMCEligibility(
      { attended: 74, total: 100 },
      { attended: 20, total: 20 }
    );
    expect(result.overallEligible).toBe(false);
    expect(result.theoryEligible).toBe(false);
    expect(result.practicalEligible).toBe(true);
    expect(result.verdict).toBe('DEBARRED_THEORY');
  });

  it('should debar student if Practical drops below 80% even if Theory is 90%', () => {
    const result = evaluateNMCEligibility(
      { attended: 90, total: 100 },
      { attended: 15, total: 20 } // 75% in practical (< 80%)
    );
    expect(result.overallEligible).toBe(false);
    expect(result.theoryEligible).toBe(true);
    expect(result.practicalEligible).toBe(false);
    expect(result.verdict).toBe('DEBARRED_PRACTICAL');
  });

  it('should mark debarred both when both tracks fall below statutory thresholds', () => {
    const result = evaluateNMCEligibility(
      { attended: 70, total: 100 },
      { attended: 14, total: 20 }
    );
    expect(result.overallEligible).toBe(false);
    expect(result.verdict).toBe('DEBARRED_BOTH');
  });
});

describe('DPDP Act Data Minimization', () => {
  it('should pass payloads containing only permitted academic attributes', () => {
    const payload = {
      full_name: 'Vipul',
      aiims_email: 'vipul@aiims.edu',
      roll_number: '24082',
      birth_year: 2005,
    };
    const check = validateDataMinimization(payload);
    expect(check.compliant).toBe(true);
    expect(check.violations.length).toBe(0);
  });

  it('should strictly reject prohibited data categories', () => {
    const payload = {
      full_name: 'Vipul',
      biometric_data: 'fingerprint_hash',
      device_precise_location: { lat: 25.6, lng: 85.1 },
    };
    const check = validateDataMinimization(payload);
    expect(check.compliant).toBe(false);
    expect(check.violations.length).toBe(2);
  });
});
