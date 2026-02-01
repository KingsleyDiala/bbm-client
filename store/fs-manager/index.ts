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
    try {
      const stored = localStorage.getItem(
        LOCAL_STORAGE_KEYS.FS_MANAGER_CALENDAR_MODE
      );
      if (stored === 'vehicle' || stored === 'instructor') return stored;
    } catch {
      // localStorage may throw in private browsing
    }
  }
  return 'instructor';
};

const getInitialShowWeekends = (): boolean => {
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem(
        LOCAL_STORAGE_KEYS.FS_MANAGER_CALENDAR_SHOW_WEEKENDS
      );
      return stored !== 'false'; // Default to true (show weekends)
    } catch {
      // localStorage may throw in private browsing
    }
  }
  return true;
};

const useFsManagerStore = create<FsManagerStateType>((set) => ({
  calendarMode: getInitialCalendarMode(),
  showWeekends: getInitialShowWeekends(),
  setCalendarMode: (mode: CalendarMode) => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.FS_MANAGER_CALENDAR_MODE, mode);
    } catch {
      // localStorage may throw in private browsing or quota exceeded
    }
    set({ calendarMode: mode });
  },
  setShowWeekends: (show: boolean) => {
    try {
      localStorage.setItem(
        LOCAL_STORAGE_KEYS.FS_MANAGER_CALENDAR_SHOW_WEEKENDS,
        String(show)
      );
    } catch {
      // localStorage may throw in private browsing or quota exceeded
    }
    set({ showWeekends: show });
  },
}));

export default useFsManagerStore;
