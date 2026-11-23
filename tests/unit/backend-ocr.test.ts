/**
 * BunkBuddy 2.0 — Unit Tests: Multimodal Gemini OCR Document Parsing
 */

import { describe, it, expect } from 'vitest';
import { GeminiOcrService } from '../../src/backend/ocr';
import {
  OcrUploadRequestSchema,
  OcrResultPayloadSchema,
  MAX_FILE_SIZE_BYTES,
} from '../../src/backend/schemas';

describe('Multimodal Gemini Flash OCR Service (Section 3.3)', () => {
  const ocr = new GeminiOcrService();

  it('validates supported MIME types (JPEG, PNG, WEBP, PDF)', () => {
    const validRequest = {
      fileBase64: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD...',
      mimeType: 'image/jpeg' as const,
      fileSizeBytes: 1024 * 1024, // 1MB
      mode: 'attendance' as const,
      batchLabel: 'MBBS 2023 (2nd Prof)',
    };

    expect(() => OcrUploadRequestSchema.parse(validRequest)).not.toThrow();
  });

  it('rejects unsupported file formats (e.g. text/plain, application/exe)', () => {
    const invalidRequest = {
      fileBase64: 'invalid_base64_content...',
      mimeType: 'application/x-msdownload',
      fileSizeBytes: 2048,
      mode: 'attendance',
      batchLabel: 'MBBS 2023',
    };

    expect(() => OcrUploadRequestSchema.parse(invalidRequest)).toThrow();
  });

  it('enforces 10MB payload size restriction (Security Checkpoint 3)', async () => {
    const oversizedRequest = {
      fileBase64: 'too_large_payload...',
      mimeType: 'application/pdf' as const,
      fileSizeBytes: MAX_FILE_SIZE_BYTES + 1024, // 10MB + 1KB
      mode: 'attendance' as const,
      batchLabel: 'MBBS 2023',
    };

    await expect(ocr.parseAttendanceDocument(oversizedRequest)).rejects.toThrow(
      /File payload exceeds maximum permitted 10MB/
    );
  });

  it('parses attendance document returning strictly typed entries', async () => {
    const request = {
      fileBase64: 'valid_base64_mock_data_for_ocr_processing_string...',
      mimeType: 'image/png' as const,
      fileSizeBytes: 500 * 1024,
      mode: 'attendance' as const,
      batchLabel: 'MBBS 2023',
    };

    const result = await ocr.parseAttendanceDocument(request);
    expect(result.batch_name).toBe('MBBS 2023');
    expect(result.entries.length).toBeGreaterThan(0);

    for (const entry of result.entries) {
      expect(entry.roll_no).toBeDefined();
      expect(entry.name).toBeDefined();
      expect(entry.subject).toBeDefined();
      expect(['theory', 'practical']).toContain(entry.type);
      expect(entry.attended).toBeLessThanOrEqual(entry.total);
    }
  });

  it('validates schema conformity with OcrResultPayloadSchema', () => {
    const validPayload = {
      batch_name: 'MBBS 2023',
      academic_year: '2026-2027',
      entries: [
        {
          roll_no: '2101001',
          name: 'Aarav Sharma',
          subject: 'Pathology',
          type: 'theory',
          attended: 20,
          total: 25,
        },
      ],
    };

    expect(() => OcrResultPayloadSchema.parse(validPayload)).not.toThrow();
  });
});
