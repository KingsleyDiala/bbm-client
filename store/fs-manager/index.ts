import { FS_APPOINTMENT_CALENDAR_MODE } from '@/config/constants';
import { create } from 'zustand';

export type CalendarMode = 'instructor' | 'vehicle';

export interface FsManagerStateType {
  calendarMode: CalendarMode;
  setCalendarMode: (mode: CalendarMode) => void;
}

const getInitialCalendarMode = (): CalendarMode => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem(FS_APPOINTMENT_CALENDAR_MODE);
    if (stored === 'vehicle' || stored === 'instructor') return stored;
  }
  return 'instructor';
};

const useFsManagerStore = create<FsManagerStateType>((set) => ({
  calendarMode: getInitialCalendarMode(),
  setCalendarMode: (mode: CalendarMode) => {
    localStorage.setItem(FS_APPOINTMENT_CALENDAR_MODE, mode);
    set({ calendarMode: mode });
  },
}));

export default useFsManagerStore;
