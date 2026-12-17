

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Browser } from '@capacitor/browser';

const DEFAULT_SUPABASE_URL = 'https://mfhsrnznhcvnrgdajhtk.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1maHNybnpuaGN2bnJnZGFqaHRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0Mzc1MTgsImV4cCI6MjExMTAxMzUxOH0.n1xWLSwxcFYbLA_N3bHshb3IsR2sMf_MR-0VD5Bj4ZM';

const rawEnvUrl = String((import.meta as any).env?.VITE_SUPABASE_URL || '').trim().replace(/^['"]|['"]$/g, '');
const rawEnvKey = String((import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '').trim().replace(/^['"]|['"]$/g, '');

const SUPABASE_URL = /^https?:\/\/.+\..+/i.test(rawEnvUrl) ? rawEnvUrl : DEFAULT_SUPABASE_URL;
const SUPABASE_ANON_KEY = rawEnvKey.length > 20 ? rawEnvKey : DEFAULT_SUPABASE_ANON_KEY;

export const isSupabaseConfigured: boolean = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

function initSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  try {
    return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  } catch (err) {
    console.error('[Supabase] Failed to create client:', err);
    return null;
  }
}

export const supabase: SupabaseClient | null = initSupabaseClient();

export interface UserAccessInfo {
  role: 'STUDENT' | 'BATCH_ADMIN' | 'SUPER_ADMIN';
  assignedCohort: string | null;
  isWhitelisted: boolean;
  email: string;
}

export async function resolveUserAccessFromDatabase(email: string): Promise<UserAccessInfo> {
  const normalizedEmail = (email || '').trim().toLowerCase();
  if (!normalizedEmail) {
    return { role: 'STUDENT', assignedCohort: null, isWhitelisted: false, email: '' };
  }

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('admin_whitelist')
        .select('role, assigned_cohort')
        .ilike('email', normalizedEmail)
        .maybeSingle();

      if (!error && data) {
        return {
          role: data.role as 'SUPER_ADMIN' | 'BATCH_ADMIN',
          assignedCohort: data.assigned_cohort,
          isWhitelisted: true,
          email: normalizedEmail,
        };
      }
    } catch (err) {
      console.warn('[Supabase] Failed to resolve access from database table admin_whitelist:', err);
    }
  }

  const seedWhitelist: Record<string, { role: 'SUPER_ADMIN' | 'BATCH_ADMIN'; assignedCohort: string | null }> = {
    'vipulrameshkanaujiya@gmail.com': { role: 'SUPER_ADMIN', assignedCohort: null },
    'docprepaiims@gmail.com': { role: 'BATCH_ADMIN', assignedCohort: '2026' },
    'bunkbuddy7@gmail.com': { role: 'BATCH_ADMIN', assignedCohort: '2025' },
    'kanaujiya.24052@aiimspatna.org': { role: 'BATCH_ADMIN', assignedCohort: '2024' },
    'abcdefghijklmnop12453586@gmail.com': { role: 'BATCH_ADMIN', assignedCohort: '2023' },
  };

  if (seedWhitelist[normalizedEmail]) {
    return {
      role: seedWhitelist[normalizedEmail].role,
      assignedCohort: seedWhitelist[normalizedEmail].assignedCohort,
      isWhitelisted: true,
      email: normalizedEmail,
    };
  }

  return {
    role: 'STUDENT',
    assignedCohort: null,
    isWhitelisted: false,
    email: normalizedEmail,
  };
}

export interface SubjectAttendanceRecord {
  code: string;
  name: string;
  theoryAttended: number;
  theoryTotal: number;
  practicalAttended: number;
  practicalTotal: number;
  canSkipTheory: number;
  canSkipPractical: number;
  theoryPercent: number;
  practicalPercent: number;
}

export interface StudentAttendanceSummary {
  overallPercent: number;
  theoryAttended: number;
  theoryTotal: number;
  practicalAttended: number;
  practicalTotal: number;
  subjects: SubjectAttendanceRecord[];
  source: 'supabase' | 'database_mirror';
}

function normalizeCohortCode(cohort?: string, roll?: string): string {
  const raw = String(cohort || '').trim();
  const match = raw.match(/20\d{2}/);
  if (match) return match[0];
  const cleanRoll = String(roll || '').trim();
  if (/^\d{5}$/.test(cleanRoll)) return `20${cleanRoll.slice(0, 2)}`;
  return raw;
}

export async function fetchStudentAttendanceFromDatabase(
  rollNumber: string,
  email?: string,
  cohort?: string
): Promise<StudentAttendanceSummary> {
  const cleanRoll = (rollNumber || '').trim();
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanCohort = normalizeCohortCode(cohort, cleanRoll);

  if (supabase && (cleanRoll || cleanEmail || cleanCohort)) {
    try {
      const mergedByCode = new Map<string, {
        code: string;
        theoryAttended: number;
        theoryTotal: number;
        practicalAttended: number;
        practicalTotal: number;
      }>();

      if (cleanCohort) {
        const rollFilters = cleanRoll ? [cleanRoll, '_cohort'] : ['_cohort'];
        const { data: pubRows, error: pubError } = await supabase
          .from('published_attendance')
          .select('roll_number, subject_code, theory_attended, theory_total, practical_attended, practical_total, posting_attended, posting_total')
          .eq('cohort', cleanCohort)
          .in('roll_number', rollFilters);

        if (!pubError && pubRows && pubRows.length > 0) {
          const cohortRows = pubRows.filter((r: any) => r.roll_number === '_cohort');
          const studentRows = pubRows.filter((r: any) => r.roll_number === cleanRoll);
          for (const r of [...cohortRows, ...studentRows]) {
            const pAtt = (r.practical_total || 0) > 0 ? (r.practical_attended || 0) : (r.posting_attended || 0);
            const pTot = (r.practical_total || 0) > 0 ? (r.practical_total || 0) : (r.posting_total || 0);
            mergedByCode.set(r.subject_code, {
              code: r.subject_code,
              theoryAttended: r.theory_attended || 0,
              theoryTotal: r.theory_total || 0,
              practicalAttended: pAtt,
              practicalTotal: pTot,
            });
          }
        }
      }

      if (cleanRoll || cleanEmail) {
        let query = supabase.from('users').select('id, roll_number, email');
        if (cleanRoll && cleanEmail) {
          query = query.or(`roll_number.eq.${cleanRoll},email.ilike.${cleanEmail}`);
        } else if (cleanRoll) {
          query = query.eq('roll_number', cleanRoll);
        } else {
          query = query.ilike('email', cleanEmail);
        }
        const { data: userRow } = await query.maybeSingle();

        if (userRow?.id) {
          const { data: records, error } = await supabase
            .from('attendance_records')
            .select('*')
            .eq('user_id', userRow.id);

          if (!error && records && records.length > 0) {
            for (const r of records) {
              mergedByCode.set(r.subject_code, {
                code: r.subject_code,
                theoryAttended: r.theory_attended || 0,
                theoryTotal: r.theory_total || 0,
                practicalAttended: r.practical_attended || 0,
                practicalTotal: r.practical_total || 0,
              });
            }
          }
        }
      }

      if (mergedByCode.size > 0) {
        let totalTheoryAtt = 0;
        let totalTheoryTot = 0;
        let totalPracAtt = 0;
        let totalPracTot = 0;

        const subjects: SubjectAttendanceRecord[] = Array.from(mergedByCode.values()).map((item) => {
          const tAtt = item.theoryAttended;
          const tTot = item.theoryTotal;
          const pAtt = item.practicalAttended;
          const pTot = item.practicalTotal;

          totalTheoryAtt += tAtt;
          totalTheoryTot += tTot;
          totalPracAtt += pAtt;
          totalPracTot += pTot;

          const tPct = tTot > 0 ? Math.round((tAtt / tTot) * 100) : 100;
          const pPct = pTot > 0 ? Math.round((pAtt / pTot) * 100) : 100;

          const canSkipT = Math.max(0, Math.floor((tAtt - 0.75 * tTot) / 0.75));
          const canSkipP = Math.max(0, Math.floor((pAtt - 0.80 * pTot) / 0.80));

          return {
            code: item.code,
            name: item.code,
            theoryAttended: tAtt,
            theoryTotal: tTot,
            practicalAttended: pAtt,
            practicalTotal: pTot,
            canSkipTheory: canSkipT,
            canSkipPractical: canSkipP,
            theoryPercent: tPct,
            practicalPercent: pPct,
          };
        });

        const totalAttended = totalTheoryAtt + totalPracAtt;
        const grandTotal = totalTheoryTot + totalPracTot;
        const overallPct = grandTotal > 0 ? Math.round((totalAttended / grandTotal) * 100) : 0;

        return {
          overallPercent: overallPct,
          theoryAttended: totalTheoryAtt,
          theoryTotal: totalTheoryTot,
          practicalAttended: totalPracAtt,
          practicalTotal: totalPracTot,
          subjects,
          source: 'supabase',
        };
      }
    } catch (err) {
      console.warn('[Supabase] Failed to fetch live attendance from database:', err);
    }
  }

  return {
    overallPercent: 0,
    theoryAttended: 0,
    theoryTotal: 0,
    practicalAttended: 0,
    practicalTotal: 0,
    subjects: [],
    source: 'database_mirror',
  };
}

export async function signInWithGoogle(): Promise<{ success: boolean; error: string | null }> {
  if (!supabase) {
    return {
      success: false,
      error: 'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment.',
    };
  }

  const isNative = typeof window !== 'undefined' && Boolean((window as any).Capacitor?.isNativePlatform?.());
  const redirectTo = isNative
    ? 'in.aiims.bunkbuddy://login-callback'
    : (typeof window !== 'undefined' ? window.location.origin : undefined);

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      skipBrowserRedirect: isNative,
      queryParams: {
        access_type: 'offline',
        prompt: 'select_account',
      },
    },
  });

  if (error) {
    return { success: false, error: error.message };
  }

  if (isNative && data?.url) {
    try {
      await Browser.open({ url: data.url, presentationStyle: 'popover' });
    } catch {
      window.open(data.url, '_system');
    }
  }

  return { success: true, error: null };
}

export interface OnboardingPayload {
  authUid?: string;
  email: string;
  fullName: string;
  rollNumber: string;
  cohort: string;
  role?: 'STUDENT' | 'BATCH_ADMIN' | 'SUPER_ADMIN';
  birthYear?: number;
  consentGranted?: boolean;
}

export interface PersistedUserProfile {
  id: string;
  authUid: string;
  rollNumber: string;
  fullName: string;
  email: string;
  cohort: string;
  batchLabel: string;
  professionalYear: number;
  role: 'STUDENT' | 'BATCH_ADMIN' | 'SUPER_ADMIN';
  isOnboarded: boolean;
  isBlocked: boolean;
}

export async function fetchUserProfileFromDatabase(email?: string): Promise<PersistedUserProfile | null> {
  if (!supabase) return null;
  try {
    const { data: authData } = await supabase.auth.getUser();
    const authUid = authData?.user?.id || '';
    const cleanEmail = (email || authData?.user?.email || '').trim().toLowerCase();
    if (!authUid && !cleanEmail) return null;

    let query = supabase
      .from('users')
      .select('id, auth_uid, roll_number, full_name, email, role, is_onboarded, is_blocked, batches(label, admission_year, current_phase)');
    if (authUid) {
      query = query.eq('auth_uid', authUid);
    } else {
      query = query.ilike('email', cleanEmail);
    }

    const { data, error } = await query.maybeSingle();
    if (error || !data) return null;

    const batchInfo = Array.isArray((data as any).batches) ? (data as any).batches[0] : (data as any).batches;
    const roll = data.roll_number || '';
    const derivedCohort = batchInfo?.admission_year
      ? String(batchInfo.admission_year)
      : (roll.length === 5 ? `20${roll.slice(0, 2)}` : '2024');

    return {
      id: data.id,
      authUid: data.auth_uid,
      rollNumber: roll,
      fullName: data.full_name || '',
      email: data.email || cleanEmail,
      cohort: derivedCohort,
      batchLabel: batchInfo?.label || '',
      professionalYear: batchInfo?.current_phase || 0,
      role: (data.role || 'STUDENT') as 'STUDENT' | 'BATCH_ADMIN' | 'SUPER_ADMIN',
      isOnboarded: Boolean(data.is_onboarded),
      isBlocked: Boolean(data.is_blocked),
    };
  } catch (err) {
    console.warn('[Supabase] Failed to fetch user profile:', err);
    return null;
  }
}

export async function upsertUserOnboardingToDatabase(payload: OnboardingPayload): Promise<{ success: boolean; userId?: string; error?: string }> {
  if (!supabase) {
    return { success: false, error: 'Supabase not configured' };
  }

  try {
    const { data: authData } = await supabase.auth.getUser();
    const authUid = payload.authUid || authData?.user?.id;
    if (!authUid) {
      return { success: false, error: 'No authenticated Supabase user session' };
    }

    const cleanRoll = (payload.rollNumber || '').trim();
    const cleanEmail = (payload.email || authData?.user?.email || '').trim().toLowerCase();
    const cleanCohort = (payload.cohort || '').trim() || (cleanRoll.length === 5 ? `20${cleanRoll.slice(0, 2)}` : '2024');
    const admissionYear = parseInt(cleanCohort, 10);

    let batchId: string | null = null;
    if (Number.isFinite(admissionYear)) {
      const { data: batchRow } = await supabase
        .from('batches')
        .select('id')
        .eq('admission_year', admissionYear)
        .maybeSingle();
      if (batchRow?.id) batchId = batchRow.id;
    }

    const access = await resolveUserAccessFromDatabase(cleanEmail);
    const resolvedRole = payload.role || access.role || 'STUDENT';

    const { data: userRow, error: upsertError } = await supabase
      .from('users')
      .upsert(
        {
          id: authUid,
          auth_uid: authUid,
          roll_number: cleanRoll || null,
          full_name: payload.fullName.trim(),
          email: cleanEmail || null,
          batch_id: batchId,
          role: resolvedRole,
          is_onboarded: Boolean(cleanRoll.length === 5),
          birth_year: payload.birthYear ?? null,
        },
        { onConflict: 'auth_uid' }
      )
      .select('id')
      .single();

    if (upsertError) {
      return { success: false, error: upsertError.message };
    }

    if (payload.consentGranted && userRow?.id) {
      await supabase
        .from('user_consents')
        .upsert(
          {
            user_id: userRow.id,
            policy_version: 'dpdp-2023-v1',
            purpose: 'attendance_and_academic_tracking',
            granted_at: new Date().toISOString(),
            revoked_at: null,
          },
          { onConflict: 'user_id,policy_version,purpose' }
        );
    }

    return { success: true, userId: userRow?.id };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Unknown error saving onboarding' };
  }
}

export interface PublishedAttendanceEntry {
  cohort: string;
  rollNumber: string;
  subjectCode: string;
  theoryAttended: number;
  theoryTotal: number;
  practicalAttended: number;
  practicalTotal: number;
  postingAttended?: number;
  postingTotal?: number;
  sourceFileUrl?: string;
  sourceFileName?: string;
}

export async function uploadAttendanceSourceFile(
  file: File,
  cohort: string,
  subjectCode?: string
): Promise<{ url: string; name: string } | null> {
  if (!supabase || !file) return null;
  try {
    const safeName = (file.name || 'attendance').replace(/[^a-zA-Z0-9._-]+/g, '_');
    const safeCohort = String(cohort || 'general').replace(/[^a-zA-Z0-9_-]+/g, '');
    const safeSubj = String(subjectCode || 'upload').replace(/[^a-zA-Z0-9_-]+/g, '');
    const path = `${safeCohort}/${safeSubj}/${Date.now()}_${safeName}`;
    const { error: uploadError } = await supabase.storage
      .from('attendance-files')
      .upload(path, file, {
        cacheControl: '3600',
        upsert: true,
        contentType: file.type || undefined,
      });

    if (uploadError) {
      console.warn('[Supabase Storage] Upload failed:', uploadError.message);
      return null;
    }

    const { data: pubData } = supabase.storage
      .from('attendance-files')
      .getPublicUrl(path);

    if (!pubData?.publicUrl) return null;
    return { url: pubData.publicUrl, name: file.name || safeName };
  } catch (err) {
    console.warn('[Supabase Storage] Upload exception:', err);
    return null;
  }
}

export async function fetchPublishedSourceFilesFromDatabase(
  cohort: string,
  rollNumber?: string
): Promise<Record<string, { url: string; name: string }>> {
  const result: Record<string, { url: string; name: string }> = {};
  if (!supabase || !cohort) return result;
  try {
    const cleanRoll = (rollNumber || '').trim();
    const rollFilters = cleanRoll ? [cleanRoll, '_cohort'] : ['_cohort'];
    const { data, error } = await supabase
      .from('published_attendance')
      .select('subject_code, source_file_url, source_file_name')
      .eq('cohort', String(cohort).trim())
      .in('roll_number', rollFilters)
      .not('source_file_url', 'is', null);

    if (error || !data) return result;
    for (const row of data) {
      if (row.source_file_url) {
        result[String(row.subject_code).toUpperCase()] = {
          url: row.source_file_url,
          name: row.source_file_name || `${row.subject_code}_Attendance`,
        };
      }
    }
  } catch (err) {
    console.warn('[Supabase] Failed to fetch source files:', err);
  }
  return result;
}

export async function publishAttendanceToDatabase(
  entries: PublishedAttendanceEntry[],
  updatedBy?: string
): Promise<{ success: boolean; syncedRecords: number; error?: string }> {
  if (!supabase || !entries || entries.length === 0) {
    return { success: false, syncedRecords: 0, error: 'No entries or Supabase not configured' };
  }

  try {
    const nowIso = new Date().toISOString();
    const pubRows = entries.map((e) => ({
      cohort: String(e.cohort).trim(),
      roll_number: String(e.rollNumber || '_cohort').trim(),
      subject_code: String(e.subjectCode).trim(),
      theory_attended: Math.max(0, Math.round(e.theoryAttended || 0)),
      theory_total: Math.max(0, Math.round(e.theoryTotal || 0)),
      practical_attended: Math.max(0, Math.round(e.practicalAttended || 0)),
      practical_total: Math.max(0, Math.round(e.practicalTotal || 0)),
      posting_attended: Math.max(0, Math.round(e.postingAttended || 0)),
      posting_total: Math.max(0, Math.round(e.postingTotal || 0)),
      source_file_url: e.sourceFileUrl || null,
      source_file_name: e.sourceFileName || null,
      updated_by: updatedBy || null,
      updated_at: nowIso,
    }));

    const { error: pubErr } = await supabase
      .from('published_attendance')
      .upsert(pubRows, { onConflict: 'cohort,roll_number,subject_code' });

    if (pubErr) {
      return { success: false, syncedRecords: 0, error: pubErr.message };
    }

    let syncedRecords = 0;
    const specificRolls = Array.from(new Set(pubRows.map((r) => r.roll_number).filter((r) => /^[0-9]{5}$/.test(r))));

    if (specificRolls.length > 0) {
      const { data: matchedUsers } = await supabase
        .from('users')
        .select('id, roll_number')
        .in('roll_number', specificRolls);

      const userByRoll = new Map<string, string>();
      (matchedUsers || []).forEach((u: any) => {
        if (u.roll_number) userByRoll.set(u.roll_number, u.id);
      });

      const attUpserts: any[] = [];
      for (const row of pubRows) {
        const uid = userByRoll.get(row.roll_number);
        if (!uid) continue;
        const pAtt = row.practical_total > 0 ? row.practical_attended : row.posting_attended;
        const pTot = row.practical_total > 0 ? row.practical_total : row.posting_total;
        attUpserts.push({
          user_id: uid,
          subject_code: row.subject_code,
          theory_attended: Math.min(row.theory_attended, row.theory_total),
          theory_total: row.theory_total,
          practical_attended: Math.min(pAtt, pTot),
          practical_total: pTot,
          last_verified_at: nowIso,
          updated_at: nowIso,
        });
      }

      if (attUpserts.length > 0) {
        const { error: attErr } = await supabase
          .from('attendance_records')
          .upsert(attUpserts, { onConflict: 'user_id,subject_code' });
        if (!attErr) syncedRecords += attUpserts.length;
      }
    }

    const cohortRows = pubRows.filter((r) => r.roll_number === '_cohort');
    for (const row of cohortRows) {
      const admissionYear = parseInt(row.cohort, 10);
      if (!Number.isFinite(admissionYear)) continue;
      const { data: batchRow } = await supabase
        .from('batches')
        .select('id')
        .eq('admission_year', admissionYear)
        .maybeSingle();
      if (!batchRow?.id) continue;

      const { data: cohortUsers } = await supabase
        .from('users')
        .select('id')
        .eq('batch_id', batchRow.id);

      const pAtt = row.practical_total > 0 ? row.practical_attended : row.posting_attended;
      const pTot = row.practical_total > 0 ? row.practical_total : row.posting_total;
      const cohortAttUpserts = (cohortUsers || []).map((u: any) => ({
        user_id: u.id,
        subject_code: row.subject_code,
        theory_attended: Math.min(row.theory_attended, row.theory_total),
        theory_total: row.theory_total,
        practical_attended: Math.min(pAtt, pTot),
        practical_total: pTot,
        last_verified_at: nowIso,
        updated_at: nowIso,
      }));

      if (cohortAttUpserts.length > 0) {
        const { error: cohortAttErr } = await supabase
          .from('attendance_records')
          .upsert(cohortAttUpserts, { onConflict: 'user_id,subject_code' });
        if (!cohortAttErr) syncedRecords += cohortAttUpserts.length;
      }
    }

    return { success: true, syncedRecords };
  } catch (err: any) {
    return { success: false, syncedRecords: 0, error: err?.message || 'Failed to publish attendance' };
  }
}

export async function fetchCohortStudentsFromDatabase(cohort?: string): Promise<PersistedUserProfile[]> {
  if (!supabase) return [];
  try {
    let query = supabase
      .from('users')
      .select('id, auth_uid, roll_number, full_name, email, role, is_onboarded, is_blocked, batches(label, admission_year, current_phase)')
      .eq('is_onboarded', true)
      .order('roll_number', { ascending: true });

    const { data, error } = await query;
    if (error || !data) return [];

    const mapped: PersistedUserProfile[] = data.map((row: any) => {
      const batchInfo = Array.isArray(row.batches) ? row.batches[0] : row.batches;
      const roll = row.roll_number || '';
      const derivedCohort = batchInfo?.admission_year
        ? String(batchInfo.admission_year)
        : (roll.length === 5 ? `20${roll.slice(0, 2)}` : '2024');
      return {
        id: row.id,
        authUid: row.auth_uid,
        rollNumber: roll,
        fullName: row.full_name || '',
        email: row.email || '',
        cohort: derivedCohort,
        batchLabel: batchInfo?.label || '',
        professionalYear: batchInfo?.current_phase || 0,
        role: (row.role || 'STUDENT') as 'STUDENT' | 'BATCH_ADMIN' | 'SUPER_ADMIN',
        isOnboarded: Boolean(row.is_onboarded),
        isBlocked: Boolean(row.is_blocked),
      };
    });

    if (cohort) {
      return mapped.filter((u) => u.cohort === String(cohort));
    }
    return mapped;
  } catch (err) {
    console.warn('[Supabase] Failed to fetch cohort students:', err);
    return [];
  }
}

export async function updateStudentProfileByAdmin(
  userId: string,
  updates: { fullName?: string; rollNumber?: string; cohort?: string; isBlocked?: boolean }
): Promise<{ success: boolean; error?: string }> {
  if (!supabase || !userId) {
    return { success: false, error: 'Supabase not configured or missing userId' };
  }
  try {
    const patch: Record<string, any> = {};
    if (updates.fullName !== undefined) patch.full_name = updates.fullName.trim();
    if (updates.rollNumber !== undefined) patch.roll_number = updates.rollNumber.trim();
    if (updates.isBlocked !== undefined) patch.is_blocked = updates.isBlocked;
    if (updates.cohort) {
      const admissionYear = parseInt(updates.cohort, 10);
      if (Number.isFinite(admissionYear)) {
        const { data: batchRow } = await supabase
          .from('batches')
          .select('id')
          .eq('admission_year', admissionYear)
          .maybeSingle();
        if (batchRow?.id) patch.batch_id = batchRow.id;
      }
    }

    const { error } = await supabase
      .from('users')
      .update(patch)
      .eq('id', userId);

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to update student profile' };
  }
}

export async function signOutUser(): Promise<{ success: boolean; error: string | null }> {
  if (!supabase) {
    return { success: true, error: null };
  }

  const { error } = await supabase.auth.signOut();
  if (error) {
    return { success: false, error: error.message };
  }
  return { success: true, error: null };
}

export async function publishScheduleToDatabase(
  cohort: string,
  scheduleJson: Record<string, any[]>,
  updatedBy?: string
): Promise<{ success: boolean; error?: string }> {
  if (!supabase || !cohort) {
    return { success: false, error: 'Supabase not configured or missing cohort' };
  }
  try {
    const cleanCohort = String(cohort).trim();
    const { error } = await supabase
      .from('published_schedules')
      .upsert(
        {
          cohort: cleanCohort,
          schedule_json: scheduleJson || {},
          updated_by: updatedBy || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'cohort' }
      );
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to publish schedule' };
  }
}

export async function fetchScheduleFromDatabase(
  cohort: string
): Promise<Record<string, any[]> | null> {
  if (!supabase || !cohort) return null;
  try {
    const cleanCohort = String(cohort).trim();
    const { data, error } = await supabase
      .from('published_schedules')
      .select('schedule_json')
      .eq('cohort', cleanCohort)
      .maybeSingle();
    if (error) return null;
    if (!data?.schedule_json) return {};
    return data.schedule_json as Record<string, any[]>;
  } catch (err) {
    console.warn('[Supabase] Failed to fetch schedule:', err);
    return null;
  }
}

export async function publishGroupsToDatabase(
  cohort: string,
  groupsMap: Record<string, any[]>,
  updatedByEmail?: string
): Promise<{ success: boolean; error?: string }> {
  if (!supabase || !cohort) {
    return { success: false, error: 'Supabase not configured or missing cohort' };
  }
  try {
    const cleanCohort = String(cohort).trim();
    const { error } = await supabase
      .from('published_groups')
      .upsert(
        {
          cohort: cleanCohort,
          groups_json: groupsMap || {},
          updated_by: updatedByEmail || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'cohort' }
      );
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to publish groups' };
  }
}

export async function fetchGroupsFromDatabase(
  cohort: string
): Promise<Record<string, any[]> | null> {
  if (!supabase || !cohort) return null;
  try {
    const cleanCohort = String(cohort).trim();
    const { data, error } = await supabase
      .from('published_groups')
      .select('groups_json')
      .eq('cohort', cleanCohort)
      .maybeSingle();
    if (error) return null;
    if (!data?.groups_json) return {};
    return data.groups_json as Record<string, any[]>;
  } catch (err) {
    console.warn('[Supabase] Failed to fetch groups:', err);
    return null;
  }
}

export async function saveUserPostingPhotoToDatabase(
  photoData: string,
  groupType: string = 'clinical_posting'
): Promise<{ success: boolean; error?: string }> {
  if (!supabase || !photoData) {
    return { success: false, error: 'Supabase not configured or missing photo data' };
  }
  try {
    const { data: authData } = await supabase.auth.getUser();
    const uid = authData?.user?.id;
    if (!uid) return { success: false, error: 'User not authenticated' };
    const typeKey = String(groupType || 'clinical_posting').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_');
    const { data: existing } = await supabase
      .from('user_posting_photos')
      .select('photo_data')
      .eq('user_id', uid)
      .maybeSingle();
    let photoMap: Record<string, string> = {};
    if (existing?.photo_data) {
      const raw = String(existing.photo_data).trim();
      if (raw.startsWith('{')) {
        try {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') photoMap = parsed;
        } catch (e) {}
      } else {
        photoMap.clinical_posting = raw;
      }
    }
    photoMap[typeKey] = photoData;
    const { error } = await supabase
      .from('user_posting_photos')
      .upsert(
        {
          user_id: uid,
          photo_data: JSON.stringify(photoMap),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to save posting photo' };
  }
}

export async function fetchUserPostingPhotoFromDatabase(): Promise<Record<string, string> | string | null> {
  if (!supabase) return null;
  try {
    const { data: authData } = await supabase.auth.getUser();
    const uid = authData?.user?.id;
    if (!uid) return null;
    const { data, error } = await supabase
      .from('user_posting_photos')
      .select('photo_data')
      .eq('user_id', uid)
      .maybeSingle();
    if (error || !data?.photo_data) return null;
    const raw = String(data.photo_data).trim();
    if (raw.startsWith('{')) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed as Record<string, string>;
      } catch (e) {}
    }
    return raw;
  } catch (err) {
    console.warn('[Supabase] Failed to fetch posting photo:', err);
    return null;
  }
}

export async function deleteUserPostingPhotoFromDatabase(): Promise<{ success: boolean; error?: string }> {
  if (!supabase) return { success: false, error: 'Supabase not configured' };
  try {
    const { data: authData } = await supabase.auth.getUser();
    const uid = authData?.user?.id;
    if (!uid) return { success: false, error: 'User not authenticated' };
    const { error } = await supabase
      .from('user_posting_photos')
      .delete()
      .eq('user_id', uid);
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to delete posting photo' };
  }
}

let activeRealtimeChannel: any = null;
let activeRealtimeCohort = '';

export function subscribeToCohortRealtime(
  cohort: string,
  callbacks: {
    onAttendanceChange?: () => void;
    onScheduleChange?: (scheduleJson: Record<string, any[]>) => void;
    onGroupsChange?: (groupsJson: Record<string, any[]>) => void;
  }
): () => void {
  const cleanCohort = normalizeCohortCode(cohort);
  if (!supabase || !cleanCohort) return () => {};

  if (activeRealtimeChannel && activeRealtimeCohort === cleanCohort) {
    return () => {
      if (activeRealtimeChannel && supabase) {
        supabase.removeChannel(activeRealtimeChannel);
        activeRealtimeChannel = null;
        activeRealtimeCohort = '';
      }
    };
  }

  if (activeRealtimeChannel) {
    supabase.removeChannel(activeRealtimeChannel);
    activeRealtimeChannel = null;
    activeRealtimeCohort = '';
  }

  let attendanceDebounceTimer: any = null;
  const channel = supabase
    .channel(`cohort-sync-${cleanCohort}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'published_attendance',
        filter: `cohort=eq.${cleanCohort}`,
      },
      () => {
        if (!callbacks.onAttendanceChange) return;
        if (attendanceDebounceTimer) clearTimeout(attendanceDebounceTimer);
        attendanceDebounceTimer = setTimeout(() => {
          attendanceDebounceTimer = null;
          callbacks.onAttendanceChange?.();
        }, 350);
      }
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'published_schedules',
        filter: `cohort=eq.${cleanCohort}`,
      },
      (payload: any) => {
        if (payload?.eventType === 'DELETE') {
          if (callbacks.onScheduleChange) callbacks.onScheduleChange({});
          return;
        }
        const nextJson = payload?.new?.schedule_json;
        if (nextJson && callbacks.onScheduleChange) {
          callbacks.onScheduleChange(nextJson as Record<string, any[]>);
        }
      }
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'published_groups',
        filter: `cohort=eq.${cleanCohort}`,
      },
      (payload: any) => {
        if (payload?.eventType === 'DELETE') {
          if (callbacks.onGroupsChange) callbacks.onGroupsChange({});
          return;
        }
        const nextJson = payload?.new?.groups_json;
        if (nextJson && callbacks.onGroupsChange) {
          callbacks.onGroupsChange(nextJson as Record<string, any[]>);
        }
      }
    )
    .subscribe();

  activeRealtimeChannel = channel;
  activeRealtimeCohort = cleanCohort;

  return () => {
    if (activeRealtimeChannel === channel && supabase) {
      supabase.removeChannel(channel);
      activeRealtimeChannel = null;
      activeRealtimeCohort = '';
    }
  };
}
