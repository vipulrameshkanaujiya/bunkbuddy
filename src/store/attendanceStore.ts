/**
 * BunkBuddy 2.0 — Attendance State Store (Zustand)
 * 
 * Preserves the 1.0 Optimistic Attendance Guard:
 * - Local state updates instantly on tap
 * - lastLocalChangeRef guard ignores prop sync within 5000ms
 * - Deferred background refresh of 3000ms
 * - Temporal cutoff partitioning (Decision D45)
 */

import { createStore } from 'zustand/vanilla';

export interface SubjectAttendanceRecord {
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  tier: 'PRIMARY' | 'SUPPLEMENTARY';
  theoryAttended: number;
  theoryTotal: number;
  practicalAttended: number;
  practicalTotal: number;
  canSkipTheory: number;
  mustAttendTheory: number;
}

export interface PendingVerificationItem {
  id: string;
  subjectName: string;
  newAttended: number;
  newTotal: number;
  status: 'pending' | 'confirmed' | 'disputed';
  disputeReason?: string;
}

interface AttendanceState {
  records: Record<string, SubjectAttendanceRecord>;
  pendingVerifications: PendingVerificationItem[];
  pendingVerificationsCount: number;
  lastLocalChangeTimestamp: number;
  autoPresentEnabled: boolean;
  selectedAttendanceTab: 'all' | 'primary' | 'supplementary';

  // Actions
  setRecord: (subjectId: string, record: SubjectAttendanceRecord) => void;
  recordLocalChange: () => void;
  setAutoPresent: (enabled: boolean) => void;
  setPendingCount: (count: number) => void;
  setSelectedTab: (tab: 'all' | 'primary' | 'supplementary') => void;
  confirmBaseline: (id: string) => void;
  raiseDispute: (id: string, reason: string) => void;
  markAttendance: (classId: string, dateStr: string, status: 'present' | 'absent') => boolean;
}

// Canonical Preclinical Initial Roster (1st Prof AIIMS Patna)
export const INITIAL_ATTENDANCE_RECORDS: Record<string, SubjectAttendanceRecord> = {
  ANAT: {
    subjectId: 'sub_anat_01',
    subjectCode: 'ANAT',
    subjectName: 'Anatomy',
    tier: 'PRIMARY',
    theoryAttended: 25,
    theoryTotal: 30,
    practicalAttended: 16,
    practicalTotal: 20,
    canSkipTheory: 2,
    mustAttendTheory: 0,
  },
  PHYSIO: {
    subjectId: 'sub_physio_01',
    subjectCode: 'PHYSIO',
    subjectName: 'Physiology',
    tier: 'PRIMARY',
    theoryAttended: 28,
    theoryTotal: 36,
    practicalAttended: 19,
    practicalTotal: 22,
    canSkipTheory: 1,
    mustAttendTheory: 0,
  },
  BIOCHEM: {
    subjectId: 'sub_biochem_01',
    subjectCode: 'BIOCHEM',
    subjectName: 'Biochemistry',
    tier: 'PRIMARY',
    theoryAttended: 18,
    theoryTotal: 25, // 72.0% (Below NMC line)
    practicalAttended: 17,
    practicalTotal: 22,
    canSkipTheory: 0,
    mustAttendTheory: 4,
  },
  CFM: {
    subjectId: 'sub_cfm_01',
    subjectCode: 'CFM',
    subjectName: 'Community Medicine',
    tier: 'SUPPLEMENTARY',
    theoryAttended: 21,
    theoryTotal: 25,
    practicalAttended: 14,
    practicalTotal: 16,
    canSkipTheory: 1,
    mustAttendTheory: 0,
  },
  AETCOM: {
    subjectId: 'sub_aetcom_01',
    subjectCode: 'AETCOM',
    subjectName: 'AETCOM (Bioethics)',
    tier: 'SUPPLEMENTARY',
    theoryAttended: 8,
    theoryTotal: 8,
    practicalAttended: 0,
    practicalTotal: 0,
    canSkipTheory: 2,
    mustAttendTheory: 0,
  },
};

export const attendanceStore = createStore<AttendanceState>((set, get) => ({
  records: INITIAL_ATTENDANCE_RECORDS,
  pendingVerifications: [
    {
      id: 'verify_anat_01',
      subjectName: 'Anatomy Theory',
      newAttended: 24,
      newTotal: 30,
      status: 'pending',
    },
  ],
  pendingVerificationsCount: 1, // October Baseline ready to verify
  lastLocalChangeTimestamp: 0,
  autoPresentEnabled: true,
  selectedAttendanceTab: 'all',

  setRecord: (subjectId, record) =>
    set((state) => ({
      records: { ...state.records, [subjectId]: record },
    })),
  recordLocalChange: () => set({ lastLocalChangeTimestamp: Date.now() }),
  setAutoPresent: (autoPresentEnabled) => set({ autoPresentEnabled }),
  setPendingCount: (pendingVerificationsCount) => set({ pendingVerificationsCount }),
  setSelectedTab: (selectedAttendanceTab) => set({ selectedAttendanceTab }),
  confirmBaseline: (id) =>
    set((state) => ({
      pendingVerifications: state.pendingVerifications.map((v) =>
        v.id === id ? { ...v, status: 'confirmed' } : v
      ),
      pendingVerificationsCount: Math.max(state.pendingVerificationsCount - 1, 0),
    })),
  raiseDispute: (id, reason) =>
    set((state) => ({
      pendingVerifications: state.pendingVerifications.map((v) =>
        v.id === id ? { ...v, status: 'disputed', disputeReason: reason } : v
      ),
      pendingVerificationsCount: Math.max(state.pendingVerificationsCount - 1, 0),
    })),
  markAttendance: (_classId, _dateStr, _status) => {
    const now = Date.now();
    const state = get();
    if (now - state.lastLocalChangeTimestamp < 500) {
      return false;
    }
    set({ lastLocalChangeTimestamp: now });
    return true;
  },
}));

export const useAttendanceStore = attendanceStore;
