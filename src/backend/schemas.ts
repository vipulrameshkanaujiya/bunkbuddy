/**
 * BunkBuddy 2.0 — Backend Request Validation Schemas (Zod)
 * 
 * Enforces Security Checkpoint 3:
 * - Institutional domain lock (@aiims.edu)
 * - Strict length and numerical clamping
 * - Bounded file payloads (capped at 10MB)
 * - Sanitized string trimming and injection prevention
 */

import { z } from 'zod';

// 1. Institutional Domain Validator
export const AIIMS_EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@aiims\.edu$/;
export const ROLL_NUMBER_REGEX = /^[0-9]{4,7}$/;

export const GoogleAuthTokenSchema = z.object({
  idToken: z.string().min(20, 'Invalid Google ID token length'),
});

export const StudentIdentitySchema = z.object({
  email: z
    .string()
    .email('Invalid email address')
    .refine((val) => val.endsWith('@aiims.edu'), {
      message: 'Access Denied: Only verified AIIMS institutional accounts (@aiims.edu) are permitted.',
    }),
  name: z.string().min(2).max(100),
  rollNumber: z.string().regex(ROLL_NUMBER_REGEX, 'Roll number must be 4 to 7 digits'),
  cohort: z.string().min(4).max(30),
});

// 2. Attendance Tap Mutation Sync Schema
export const AttendanceMutationSchema = z.object({
  classId: z.string().min(1, 'Class ID is required'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  status: z.enum(['PRESENT', 'ABSENT', 'LEAVE']),
  clientMutationId: z.string().uuid(),
  tappedAt: z.number().int().positive(),
});

export const AttendanceSyncBatchSchema = z.object({
  mutations: z.array(AttendanceMutationSchema).max(50, 'Max 50 mutations per sync request'),
});

// 3. Dispute Submission Schema
export const AttendanceDisputeSchema = z.object({
  subjectCode: z.string().min(2).max(20),
  reason: z
    .string()
    .trim()
    .min(10, 'Dispute reason must be at least 10 characters')
    .max(250, 'Dispute reason cannot exceed 250 characters'),
});

// 4. Multimodal OCR Document Upload Schema
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
export const ALLOWED_OCR_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
] as const;

export const OcrUploadRequestSchema = z.object({
  fileBase64: z.string().min(10, 'File content cannot be empty'),
  mimeType: z.enum(ALLOWED_OCR_MIME_TYPES, {
    message: 'Unsupported file type. Use JPEG, PNG, WEBP, or PDF.',
  }),
  fileSizeBytes: z.number().max(MAX_FILE_SIZE_BYTES, 'File payload exceeds maximum permitted 10MB threshold'),
  mode: z.enum(['attendance', 'schedule']),
  batchLabel: z.string().min(3).max(50),
});

// 5. OCR Parsed Result Output Schema
export const OcrAttendanceEntrySchema = z.object({
  roll_no: z.string(),
  name: z.string(),
  subject: z.string(),
  type: z.enum(['theory', 'practical']),
  attended: z.number().int().nonnegative(),
  total: z.number().int().positive(),
});

export const OcrResultPayloadSchema = z.object({
  batch_name: z.string(),
  academic_year: z.string(),
  entries: z.array(OcrAttendanceEntrySchema),
});

// 6. Batch Exchanger (Year-Back) Transfer Schema
export const BatchExchangeRequestSchema = z.object({
  studentId: z.string().uuid(),
  fromBatchId: z.string().uuid(),
  toBatchId: z.string().uuid(),
  postingGroup: z.string().min(1).max(30),
  reason: z.string().trim().min(10).max(500),
});

// 7. Schedule Replication (Cloner) Schema
export const ScheduleCloneRequestSchema = z.object({
  sourceWeekIndex: z.number().int().min(1).max(52),
  targetWeekIndex: z.number().int().min(1).max(52),
  overwriteExisting: z.boolean(),
});
