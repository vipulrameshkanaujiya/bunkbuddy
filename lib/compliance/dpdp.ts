

export const DPDP_BREACH_NOTIFICATION_WINDOW_HOURS = 72;
export const DPDP_ERASURE_TIMELINE_DAYS = 30;

export const PERMITTED_DATA_FIELDS = [
  'full_name',
  'aiims_email',
  'roll_number',
  'cohort_year',
  'practical_group',
  'subject_attendance_counts',
  'birth_year',
] as const;

export const PROHIBITED_DATA_FIELDS = [
  'biometric_data',
  'device_precise_location',
  'personal_phone_contacts',
  'financial_credentials',
  'audio_microphone_recordings',
  'personal_photos_unrelated_to_avatar',
] as const;

export interface ErasureRequest {
  id: string;
  userId: string;
  requestedAt: Date;
  status: 'PENDING' | 'APPROVED' | 'COMPLETED' | 'REJECTED';
  reason?: string;
  processedAt?: Date;
  processedBy?: string;
}

export function validateDataMinimization(payload: Record<string, unknown>): {
  compliant: boolean;
  violations: string[];
} {
  const violations: string[] = [];
  const keys = Object.keys(payload);

  for (const key of keys) {
    if ((PROHIBITED_DATA_FIELDS as readonly string[]).includes(key)) {
      violations.push(`Prohibited DPDP field detected: '${key}'`);
    }
  }

  return {
    compliant: violations.length === 0,
    violations,
  };
}

export function generateBreachNotificationTemplate(params: {
  incidentId: string;
  detectedAt: Date;
  affectedAccountsCount: number;
  dataCategoriesAffected: string[];
  remedialActionsTaken: string[];
}): string {
  return [
    `FORM OF NOTIFICATION TO DATA PROTECTION BOARD OF INDIA (DPBI)`,
    `Incident Reference: ${params.incidentId}`,
    `Detection Timestamp: ${params.detectedAt.toISOString()}`,
    `Notification Deadline: Within ${DPDP_BREACH_NOTIFICATION_WINDOW_HOURS} hours of detection`,
    `Total Data Principals Affected: ${params.affectedAccountsCount}`,
    `Affected Data Categories: ${params.dataCategoriesAffected.join(', ')}`,
    `Mitigation & Containment Measures:`,
    ...params.remedialActionsTaken.map(a => ` - ${a}`),
  ].join('\n');
}
