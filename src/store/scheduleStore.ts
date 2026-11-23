/**
 * BunkBuddy 2.0 — Schedule State Store (Zustand)
 * 
 * Manages daily classes, week auto-centering, and calendar navigation.
 */

import { createStore } from 'zustand/vanilla';

export interface ClassSession {
  id: string;
  subjectCode: string;
  subjectName: string;
  topic: string;
  classType: 'Lecture' | 'SDL' | 'Integration' | 'Tutorial' | 'Practical' | 'Clinical Posting';
  startTime: string; // 12-hour format e.g. "8:00 AM"
  endTime: string;   // e.g. "9:00 AM"
  room: string;
  faculty: string;
  status: 'SCHEDULED' | 'CANCELLED' | 'PREDICTED';
  userStatus: 'PRESENT' | 'ABSENT' | null;
}

interface ScheduleState {
  selectedDate: string; // ISO date string "YYYY-MM-DD"
  calendarMode: 'week' | 'month';
  searchQuery: string;
  classes: ClassSession[];

  // Actions
  setSelectedDate: (date: string) => void;
  setCalendarMode: (mode: 'week' | 'month') => void;
  setSearchQuery: (query: string) => void;
  setClassAttendance: (classId: string, status: 'PRESENT' | 'ABSENT' | null) => void;
}

export const TODAY_SESSIONS_INITIAL: ClassSession[] = [
  {
    id: 'cls_01',
    subjectCode: 'ANAT',
    subjectName: 'Anatomy',
    topic: 'Pulmonary Vascular Diseases & Segmental Anatomy',
    classType: 'Lecture',
    startTime: '8:00 AM',
    endTime: '9:00 AM',
    room: 'LT-1',
    faculty: 'Dr. P. Sharma',
    status: 'SCHEDULED',
    userStatus: 'PRESENT',
  },
  {
    id: 'cls_02',
    subjectCode: 'PHYSIO',
    subjectName: 'Physiology',
    topic: 'Alveolar Gas Exchange & Ventilation-Perfusion Ratio',
    classType: 'Lecture',
    startTime: '9:00 AM',
    endTime: '10:00 AM',
    room: 'LT-1',
    faculty: 'Dr. K. Verma',
    status: 'SCHEDULED',
    userStatus: 'PRESENT',
  },
  {
    id: 'cls_03',
    subjectCode: 'BIOCHEM',
    subjectName: 'Biochemistry',
    topic: 'Metabolism of Lipoproteins & Hyperlipidemia',
    classType: 'Lecture',
    startTime: '11:00 AM',
    endTime: '12:00 PM',
    room: 'LT-2',
    faculty: 'Dr. S. Roy',
    status: 'SCHEDULED',
    userStatus: null,
  },
  {
    id: 'cls_04',
    subjectCode: 'ANAT',
    subjectName: 'Anatomy',
    topic: 'Thorax Dissection: Mediastinum & Root of Lungs',
    classType: 'Practical',
    startTime: '2:00 PM',
    endTime: '4:00 PM',
    room: 'DH-1',
    faculty: 'Dr. P. Sharma',
    status: 'SCHEDULED',
    userStatus: null,
  },
];

export const scheduleStore = createStore<ScheduleState>((set) => ({
  selectedDate: '2026-11-12',
  calendarMode: 'week',
  searchQuery: '',
  classes: TODAY_SESSIONS_INITIAL,

  setSelectedDate: (selectedDate) => set({ selectedDate }),
  setCalendarMode: (calendarMode) => set({ calendarMode }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setClassAttendance: (classId, status) =>
    set((state) => ({
      classes: state.classes.map((cls) =>
        cls.id === classId ? { ...cls, userStatus: status } : cls
      ),
    })),
}));

export const useScheduleStore = scheduleStore;
