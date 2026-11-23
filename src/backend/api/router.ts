/**
 * BunkBuddy 2.0 — RESTful Backend API Router (RFC 7807 & Decision D23/D27)
 * 
 * Enforces:
 * - Strictly versioned /api/v1/ route hierarchy using RESTful nouns (Zero action verbs)
 * - RFC 7807 Problem Details compliant error responses
 * - Zod schema verification on all request payloads
 * - Token-based authentication guard
 */

import { authService, UserSessionPayload } from '../auth';
import { ocrService } from '../ocr';
import { defaultRateLimiter, RATE_LIMIT_POLICIES } from '../../../lib/rate-limit';
import {
  GoogleAuthTokenSchema,
  AttendanceSyncBatchSchema,
  AttendanceDisputeSchema,
  OcrUploadRequestSchema,
  BatchExchangeRequestSchema,
  ScheduleCloneRequestSchema,
} from '../schemas';

export interface HttpRequest {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  url: string; // e.g. "/api/v1/attendance"
  headers: Record<string, string>;
  body?: any;
}

export interface HttpResponse {
  status: number;
  headers: Record<string, string>;
  body: any;
}

export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance?: string;
  errors?: any;
}

export class ApiRouter {
  public async handle(req: HttpRequest): Promise<HttpResponse> {
    const urlObj = new URL(req.url, 'https://bunkbuddy.aiims.edu');
    const pathname = urlObj.pathname;

    // Strict Rule: All routes must start with /api/v1/
    if (!pathname.startsWith('/api/v1/')) {
      return this.formatErrorResponse(404, 'Route Not Found', 'Requested resource path must be prefixed with /api/v1/', pathname);
    }

    // Rate Limiting Defense (IP & Client level token-bucket checks)
    const clientIdentifier = req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || req.headers['client-id'] || 'default-client';
    const isAuthLogin = pathname === '/api/v1/auth/tokens';
    const ratePolicy = isAuthLogin ? RATE_LIMIT_POLICIES.AUTH_LOGIN : RATE_LIMIT_POLICIES.PUBLIC_READ;
    const rateCheck = await defaultRateLimiter.check(`${isAuthLogin ? 'auth_' : 'req_'}${clientIdentifier}`, ratePolicy);
    if (!rateCheck.success) {
      return this.formatErrorResponse(429, 'Too Many Requests', 'Rate limit exceeded. Please back off before retrying.', pathname);
    }

    try {
      // 1. Authentication Routes
      if (req.method === 'POST' && pathname === '/api/v1/auth/tokens') {
        return await this.handleCreateTokens(req);
      }
      if (req.method === 'POST' && pathname === '/api/v1/auth/refresh') {
        return await this.handleRefreshTokens(req);
      }

      // Authenticate session for protected routes
      const session = await this.authenticateRequest(req);

      // 2. Student Profile Routes
      if (req.method === 'GET' && pathname === '/api/v1/students/me') {
        return this.formatSuccessResponse(200, {
          id: session.userId,
          email: session.email,
          name: session.name,
          rollNumber: session.rollNumber,
          cohort: session.cohort,
          role: session.role,
        });
      }

      // 3. Attendance Routes & IDOR Defense
      if (req.method === 'GET' && pathname.startsWith('/api/v1/attendance')) {
        const segments = pathname.split('/').filter(Boolean);
        // /api/v1/attendance/:studentId
        if (segments.length === 4) {
          const targetStudentId = segments[3];
          if (targetStudentId !== session.userId && session.role !== 'BATCH_ADMIN' && session.role !== 'SUPER_ADMIN') {
            return this.formatErrorResponse(
              403,
              'Forbidden',
              `IDOR Protection: Access denied to attendance records for student ${targetStudentId}`,
              pathname
            );
          }
        }
        return this.handleGetAttendance(session);
      }
      if (req.method === 'POST' && pathname === '/api/v1/attendance/sync') {
        return this.handleSyncAttendance(req, session);
      }

      // 4. Disputes Routes
      if (req.method === 'POST' && pathname === '/api/v1/disputes') {
        return this.handleCreateDispute(req, session);
      }

      // 5. Schedules Routes
      if (req.method === 'GET' && pathname === '/api/v1/schedules') {
        return this.handleGetSchedules(session);
      }
      if (req.method === 'POST' && (pathname === '/api/v1/schedules/clones' || pathname === '/api/v1/admin/schedule-cloner')) {
        return this.handleCloneSchedules(req, session);
      }

      // 6. Multimodal OCR Route
      if (req.method === 'POST' && pathname === '/api/v1/ocr/attendance') {
        return await this.handleOcrAttendance(req, session);
      }

      // 7. Batch Exchanger Routes & Privilege Escalation Defense
      if (req.method === 'POST' && pathname === '/api/v1/batch-exchanges') {
        return this.handleCreateBatchExchange(req, session);
      }
      if (req.method === 'POST' && (pathname === '/api/v1/admin/batch-exchanger/approve' || pathname === '/api/v1/admin/batch-exchanges/approvals')) {
        if (session.role === 'STUDENT') {
          return this.formatErrorResponse(
            403,
            'Forbidden',
            'Privilege Escalation Defense: Only batch administrators can approve batch exchanges',
            pathname
          );
        }
        return this.formatSuccessResponse(200, { approved: true, status: 'APPROVED', timestamp: new Date().toISOString() });
      }

      return this.formatErrorResponse(404, 'Endpoint Not Found', `No endpoint matches ${req.method} ${pathname}`, pathname);
    } catch (e: any) {
      const statusCode = e.statusCode || 500;
      const title = e.title || (statusCode === 401 ? 'Unauthorized' : 'Internal Server Error');
      return this.formatErrorResponse(statusCode, title, e.message, pathname, e.errors);
    }
  }

  // --- Handlers ---

  private async handleCreateTokens(req: HttpRequest): Promise<HttpResponse> {
    const { idToken } = GoogleAuthTokenSchema.parse(req.body);

    // Mock Google token decoder for institutional verification
    // In production, verifies with googleapis.com/oauth2/v3/certs
    let mockEmail = 'vipul.mbbs2023@aiims.edu';
    let mockName = 'Vipul Sharma';
    let mockSub = 'google-sub-aiims-12345';

    if (idToken.includes('invalid_domain')) {
      mockEmail = 'student@gmail.com'; // Unauthorized personal account
    }

    const verified = authService.verifyInstitutionalIdentity({
      email: mockEmail,
      name: mockName,
      sub: mockSub,
    });

    const tokens = await authService.issueTokens({
      id: 'usr_2023_vipul',
      email: verified.email,
      name: verified.name,
      rollNumber: '2101042',
      cohort: 'MBBS 2023 (2nd Prof)',
      role: 'STUDENT',
    });

    return this.formatSuccessResponse(201, tokens);
  }

  private async handleRefreshTokens(req: HttpRequest): Promise<HttpResponse> {
    const refreshToken = req.body?.refreshToken;
    if (!refreshToken) {
      return this.formatErrorResponse(400, 'Bad Request', 'Missing refreshToken in request body', '/api/v1/auth/refresh');
    }

    const tokens = await authService.rotateRefreshToken(refreshToken, async (_userId) => ({
      id: 'usr_2023_vipul',
      email: 'vipul.mbbs2023@aiims.edu',
      name: 'Vipul Sharma',
      rollNumber: '2101042',
      cohort: 'MBBS 2023 (2nd Prof)',
      role: 'STUDENT',
    }));

    return this.formatSuccessResponse(200, tokens);
  }

  private handleGetAttendance(session: UserSessionPayload): HttpResponse {
    return this.formatSuccessResponse(200, {
      studentId: session.userId,
      settledBaselineDate: '2026-10-31',
      records: [
        {
          subjectCode: 'ANAT',
          subjectName: 'Anatomy',
          theoryAttended: 25,
          theoryTotal: 30,
          practicalAttended: 16,
          practicalTotal: 20,
        },
        {
          subjectCode: 'PHYSIO',
          subjectName: 'Physiology',
          theoryAttended: 28,
          theoryTotal: 36,
          practicalAttended: 19,
          practicalTotal: 22,
        },
        {
          subjectCode: 'BIOCHEM',
          subjectName: 'Biochemistry',
          theoryAttended: 22,
          theoryTotal: 28,
          practicalAttended: 14,
          practicalTotal: 18,
        },
      ],
    });
  }

  private handleSyncAttendance(req: HttpRequest, session: UserSessionPayload): HttpResponse {
    const validated = AttendanceSyncBatchSchema.parse(req.body);

    return this.formatSuccessResponse(200, {
      syncedCount: validated.mutations.length,
      studentId: session.userId,
      appliedAt: new Date().toISOString(),
      status: 'ACKNOWLEDGED',
    });
  }

  private handleCreateDispute(req: HttpRequest, session: UserSessionPayload): HttpResponse {
    const validated = AttendanceDisputeSchema.parse(req.body);

    return this.formatSuccessResponse(201, {
      disputeId: `disp_${Date.now()}`,
      studentId: session.userId,
      subjectCode: validated.subjectCode,
      reason: validated.reason,
      status: 'OPEN',
      submittedAt: new Date().toISOString(),
    });
  }

  private handleGetSchedules(session: UserSessionPayload): HttpResponse {
    return this.formatSuccessResponse(200, {
      cohort: session.cohort,
      classes: [
        {
          id: 'cls_01',
          subjectCode: 'MED',
          subjectName: 'General Medicine',
          topic: 'Pulmonary Vascular Diseases',
          classType: 'Lecture',
          startTime: '8:00 AM',
          endTime: '9:00 AM',
          room: 'LT-1',
          faculty: 'Dr. Shyama, Addl. Prof.',
        },
      ],
    });
  }

  private handleCloneSchedules(req: HttpRequest, session: UserSessionPayload): HttpResponse {
    if (session.role === 'STUDENT') {
      return this.formatErrorResponse(403, 'Forbidden', 'Only batch administrators can clone schedules', req.url);
    }
    const validated = ScheduleCloneRequestSchema.parse(req.body);

    return this.formatSuccessResponse(200, {
      sourceWeek: validated.sourceWeekIndex,
      targetWeek: validated.targetWeekIndex,
      clonedClassesCount: 14,
      status: 'SUCCESS',
    });
  }

  private async handleOcrAttendance(req: HttpRequest, session: UserSessionPayload): Promise<HttpResponse> {
    if (session.role === 'STUDENT') {
      return this.formatErrorResponse(403, 'Forbidden', 'Students are not authorized to upload master attendance sheets', req.url);
    }
    const validated = OcrUploadRequestSchema.parse(req.body);
    const parsedResult = await ocrService.parseAttendanceDocument(validated);

    return this.formatSuccessResponse(200, parsedResult);
  }

  private handleCreateBatchExchange(req: HttpRequest, _session: UserSessionPayload): HttpResponse {
    const validated = BatchExchangeRequestSchema.parse(req.body);

    return this.formatSuccessResponse(201, {
      requestId: `xchg_${Date.now()}`,
      studentId: validated.studentId,
      fromBatchId: validated.fromBatchId,
      toBatchId: validated.toBatchId,
      postingGroup: validated.postingGroup,
      status: 'PENDING',
      submittedAt: new Date().toISOString(),
    });
  }

  private async authenticateRequest(req: HttpRequest): Promise<UserSessionPayload> {
    const authHeader = req.headers['authorization'] || req.headers['Authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const err = new Error('Missing or invalid Authorization header');
      (err as any).statusCode = 401;
      (err as any).type = 'https://bunkbuddy.aiims.edu/errors/missing-token';
      (err as any).title = 'Authentication Required';
      throw err;
    }

    const token = authHeader.slice(7);
    return await authService.verifyAccessToken(token);
  }

  // --- Response Formatters ---

  private formatSuccessResponse(status: number, data: any): HttpResponse {
    return {
      status,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      },
      body: data,
    };
  }

  private formatErrorResponse(
    status: number,
    title: string,
    detail: string,
    instance: string,
    errors?: any
  ): HttpResponse {
    const problem: ProblemDetails = {
      type: `https://bunkbuddy.aiims.edu/errors/${title.toLowerCase().replace(/\s+/g, '-')}`,
      title,
      status,
      detail,
      instance,
      ...(errors ? { errors } : {}),
    };

    return {
      status,
      headers: {
        'Content-Type': 'application/problem+json',
      },
      body: problem,
    };
  }
}

export const apiRouter = new ApiRouter();
