import { LOCAL_STORAGE_KEYS } from '@/config/local-storage';
import { create } from 'zustand';
import type { View } from 'react-big-calendar';

export type CalendarMode = 'instructor' | 'vehicle';
export type TimeSlotInterval = 15 | 30 | 60;

export interface FsManagerStateType {
  calendarMode: CalendarMode;
  showWeekends: boolean;
  showCancelled: boolean;
  showPendingRequests: boolean;
  defaultView: View;
  startHour: number;
  timeSlotInterval: TimeSlotInterval;
  setCalendarMode: (mode: CalendarMode) => void;
  setShowWeekends: (show: boolean) => void;
  setShowCancelled: (show: boolean) => void;
  setShowPendingRequests: (show: boolean) => void;
  setDefaultView: (view: View) => void;
  setStartHour: (hour: number) => void;
  setTimeSlotInterval: (interval: TimeSlotInterval) => void;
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

const getInitialBoolean = (key: string, defaultValue: boolean): boolean => {
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem(key);
      if (stored === null) return defaultValue;
      return stored !== 'false';
    } catch {
      // localStorage may throw in private browsing
    }
  }
  return defaultValue;
};

const getInitialDefaultView = (): View => {
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem(
        LOCAL_STORAGE_KEYS.FS_MANAGER_CALENDAR_DEFAULT_VIEW
      );
      if (
        stored === 'month' ||
        stored === 'week' ||
        stored === 'work_week' ||
        stored === 'day' ||
        stored === 'agenda'
      )
        return stored;
    } catch {
      // localStorage may throw in private browsing
    }
  }
  return 'week';
};

const getInitialStartHour = (): number => {
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem(
        LOCAL_STORAGE_KEYS.FS_MANAGER_CALENDAR_START_HOUR
      );
      if (stored !== null) {
        const num = parseInt(stored, 10);
        if (!isNaN(num) && num >= 0 && num <= 12) return num;
      }
    } catch {
      // localStorage may throw in private browsing
    }
  }
  return 8;
};

const getInitialTimeSlotInterval = (): TimeSlotInterval => {
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem(
        LOCAL_STORAGE_KEYS.FS_MANAGER_CALENDAR_TIME_SLOT
      );
      if (stored !== null) {
        const num = parseInt(stored, 10);
        if (num === 15 || num === 30 || num === 60) return num;
      }
    } catch {
      // localStorage may throw in private browsing
    }
  }
  return 15;
};

const persistToStorage = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // localStorage may throw in private browsing or quota exceeded
  }
};

const useFsManagerStore = create<FsManagerStateType>((set) => ({
  calendarMode: getInitialCalendarMode(),
  showWeekends: getInitialShowWeekends(),
  showCancelled: getInitialBoolean(
    LOCAL_STORAGE_KEYS.FS_MANAGER_CALENDAR_SHOW_CANCELLED,
    false
  ),
  showPendingRequests: getInitialBoolean(
    LOCAL_STORAGE_KEYS.FS_MANAGER_CALENDAR_SHOW_PENDING,
    true
  ),
  defaultView: getInitialDefaultView(),
  startHour: getInitialStartHour(),
  timeSlotInterval: getInitialTimeSlotInterval(),
  setCalendarMode: (mode: CalendarMode) => {
    persistToStorage(LOCAL_STORAGE_KEYS.FS_MANAGER_CALENDAR_MODE, mode);
    set({ calendarMode: mode });
  },
  setShowWeekends: (show: boolean) => {
    persistToStorage(
      LOCAL_STORAGE_KEYS.FS_MANAGER_CALENDAR_SHOW_WEEKENDS,
      String(show)
    );
    set({ showWeekends: show });
  },
  setShowCancelled: (show: boolean) => {
    persistToStorage(
      LOCAL_STORAGE_KEYS.FS_MANAGER_CALENDAR_SHOW_CANCELLED,
      String(show)
    );
    set({ showCancelled: show });
  },
  setShowPendingRequests: (show: boolean) => {
    persistToStorage(
      LOCAL_STORAGE_KEYS.FS_MANAGER_CALENDAR_SHOW_PENDING,
      String(show)
    );
    set({ showPendingRequests: show });
  },
  setDefaultView: (view: View) => {
    persistToStorage(
      LOCAL_STORAGE_KEYS.FS_MANAGER_CALENDAR_DEFAULT_VIEW,
      view
    );
    set({ defaultView: view });
  },
  setStartHour: (hour: number) => {
    persistToStorage(
      LOCAL_STORAGE_KEYS.FS_MANAGER_CALENDAR_START_HOUR,
      String(hour)
    );
    set({ startHour: hour });
  },
  setTimeSlotInterval: (interval: TimeSlotInterval) => {
    persistToStorage(
      LOCAL_STORAGE_KEYS.FS_MANAGER_CALENDAR_TIME_SLOT,
      String(interval)
    );
    set({ timeSlotInterval: interval });
  },
}));

export default useFsManagerStore;
