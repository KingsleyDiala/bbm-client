import { FS_APPOINTMENT_CALENDAR_MODE } from '@/config/constants';
import { LOCAL_STORAGE_KEYS } from '@/config/local-storage';
import { create } from 'zustand';

export type CalendarMode = 'instructor' | 'vehicle';

export interface FsManagerStateType {
  calendarMode: CalendarMode;
  showWeekends: boolean;
  setCalendarMode: (mode: CalendarMode) => void;
  setShowWeekends: (show: boolean) => void;
}

const getInitialCalendarMode = (): CalendarMode => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem(FS_APPOINTMENT_CALENDAR_MODE);
    if (stored === 'vehicle' || stored === 'instructor') return stored;
  }
  return 'instructor';
};

const getInitialShowWeekends = (): boolean => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem(
      LOCAL_STORAGE_KEYS.FS_MANAGER_CALENDAR_SHOW_WEEKENDS
    );
    return stored !== 'false'; // Default to true (show weekends)
  }
  return true;
};

const useFsManagerStore = create<FsManagerStateType>((set) => ({
  calendarMode: getInitialCalendarMode(),
  showWeekends: getInitialShowWeekends(),
  setCalendarMode: (mode: CalendarMode) => {
    localStorage.setItem(FS_APPOINTMENT_CALENDAR_MODE, mode);
    set({ calendarMode: mode });
  },
  setShowWeekends: (show: boolean) => {
    localStorage.setItem(
      LOCAL_STORAGE_KEYS.FS_MANAGER_CALENDAR_SHOW_WEEKENDS,
      String(show)
    );
    set({ showWeekends: show });
  },
}));

export default useFsManagerStore;
