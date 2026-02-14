'use client';

import { useState, useRef, useCallback, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import {
  PiClock,
  PiCalendarBlank,
  PiCheck,
  PiCaretDown,
  PiX,
} from 'react-icons/pi';
import {
  addDays,
  setHours,
  setMinutes,
  nextMonday,
  format,
  isBefore,
} from 'date-fns';
import { de } from 'date-fns/locale';
import cn from '@/utils/class-names';
import { Popover } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/datepicker';

interface SchedulePickerProps {
  /** Current scheduled date (null if not scheduled) */
  value: Date | null;
  /** Callback when schedule changes */
  onChange: (date: Date | null) => void;
  /** Minimum selectable date (default: now) */
  minDate?: Date;
  /** Disabled state */
  disabled?: boolean;
  /** CSS class name */
  className?: string;
  /** Show as inline picker instead of popover */
  inline?: boolean;
}

interface SchedulePreset {
  id: string;
  label: string;
  getDate: () => Date;
}

/**
 * Get schedule presets based on current time
 */
function getSchedulePresets(
  t: ReturnType<typeof useTranslations>
): SchedulePreset[] {
  const now = new Date();

  return [
    {
      id: 'tomorrow-9am',
      label: t('scheduling.tomorrow9am'),
      getDate: () => setMinutes(setHours(addDays(now, 1), 9), 0),
    },
    {
      id: 'tomorrow-1pm',
      label: t('scheduling.tomorrow1pm'),
      getDate: () => setMinutes(setHours(addDays(now, 1), 13), 0),
    },
    {
      id: 'monday-9am',
      label: t('scheduling.monday9am'),
      getDate: () => {
        const monday = nextMonday(now);
        return setMinutes(setHours(monday, 9), 0);
      },
    },
  ];
}

/**
 * Time input component
 */
function TimeInput({
  value,
  onChange,
  disabled,
}: {
  value: { hours: number; minutes: number };
  onChange: (value: { hours: number; minutes: number }) => void;
  disabled?: boolean;
}) {
  const handleHoursChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const hours = Math.min(23, Math.max(0, parseInt(e.target.value, 10) || 0));
    onChange({ ...value, hours });
  };

  const handleMinutesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const minutes = Math.min(
      59,
      Math.max(0, parseInt(e.target.value, 10) || 0)
    );
    onChange({ ...value, minutes });
  };

  return (
    <div className="flex items-center gap-1">
      <input
        type="number"
        value={value.hours.toString().padStart(2, '0')}
        onChange={handleHoursChange}
        min={0}
        max={23}
        disabled={disabled}
        className={cn(
          'w-12 rounded-md border border-gray-300 bg-gray-0 px-2 py-1.5 text-center text-sm text-gray-900',
          'focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/30',
          disabled && 'cursor-not-allowed opacity-50'
        )}
      />
      <span className="text-gray-900">:</span>
      <input
        type="number"
        value={value.minutes.toString().padStart(2, '0')}
        onChange={handleMinutesChange}
        min={0}
        max={59}
        step={5}
        disabled={disabled}
        className={cn(
          'w-12 rounded-md border border-gray-300 bg-gray-0 px-2 py-1.5 text-center text-sm text-gray-900',
          'focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/30',
          disabled && 'cursor-not-allowed opacity-50'
        )}
      />
    </div>
  );
}

/**
 * Schedule picker content
 */
function SchedulePickerContent({
  value,
  onChange,
  onClose,
  minDate = new Date(),
  disabled = false,
}: {
  value: Date | null;
  onChange: (date: Date | null) => void;
  onClose: () => void;
  minDate?: Date;
  disabled?: boolean;
}) {
  const t = useTranslations('email.compose');
  const presets = useMemo(() => getSchedulePresets(t), [t]);

  const [showCustom, setShowCustom] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(
    value || addDays(new Date(), 1)
  );
  const [time, setTime] = useState({
    hours: value ? value.getHours() : 9,
    minutes: value ? value.getMinutes() : 0,
  });

  const handlePresetClick = useCallback(
    (preset: SchedulePreset) => {
      const date = preset.getDate();
      onChange(date);
      onClose();
    },
    [onChange, onClose]
  );

  const handleCustomClick = useCallback(() => {
    setShowCustom(true);
  }, []);

  const handleDateChange = useCallback((date: Date | null) => {
    if (date) {
      setSelectedDate(date);
    }
  }, []);

  const handleConfirmCustom = useCallback(() => {
    if (selectedDate) {
      const scheduled = setMinutes(
        setHours(selectedDate, time.hours),
        time.minutes
      );
      // Validate that the date is in the future
      if (!isBefore(scheduled, minDate)) {
        onChange(scheduled);
        onClose();
      }
    }
  }, [selectedDate, time, minDate, onChange, onClose]);

  const handleClearSchedule = useCallback(() => {
    onChange(null);
    onClose();
  }, [onChange, onClose]);

  return (
    <div className="w-72">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between border-b border-gray-200 pb-3">
        <div className="flex items-center gap-2">
          <PiClock className="h-5 w-5 text-gray-900" />
          <span className="font-medium text-gray-900">
            {t('scheduling.title')}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-1 text-gray-900 transition-colors hover:bg-gray-100"
        >
          <PiX className="h-4 w-4" />
        </button>
      </div>

      {/* Current schedule */}
      {value && (
        <div className="mb-3 flex items-center justify-between rounded-lg bg-primary/10 p-3">
          <div className="text-sm">
            <div className="font-medium text-primary-dark">
              {t('scheduling.scheduledFor')}
            </div>
            <div className="text-primary-dark/80">
              {format(value, "EEEE, d. MMMM yyyy 'um' HH:mm", { locale: de })}
            </div>
          </div>
          <button
            type="button"
            onClick={handleClearSchedule}
            className="rounded-md p-1.5 text-primary-dark transition-colors hover:bg-primary/20"
            title={t('scheduling.clearSchedule')}
          >
            <PiX className="h-4 w-4" />
          </button>
        </div>
      )}

      {!showCustom ? (
        <>
          {/* Presets */}
          <div className="space-y-1">
            {presets.map((preset) => {
              const presetDate = preset.getDate();
              const isSelected =
                value && value.getTime() === presetDate.getTime();
              const isPast = isBefore(presetDate, minDate);

              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handlePresetClick(preset)}
                  disabled={disabled || isPast}
                  className={cn(
                    'flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition-colors',
                    isSelected ? 'bg-primary text-gray-0' : 'hover:bg-gray-100',
                    (disabled || isPast) && 'cursor-not-allowed opacity-50'
                  )}
                >
                  <div>
                    <div
                      className={cn(
                        'text-sm font-medium',
                        !isSelected && 'text-gray-900'
                      )}
                    >
                      {preset.label}
                    </div>
                    <div
                      className={cn(
                        'text-xs',
                        isSelected ? 'text-gray-0/80' : 'text-gray-500'
                      )}
                    >
                      {format(presetDate, 'EEEE, d. MMMM', { locale: de })}
                    </div>
                  </div>
                  {isSelected && <PiCheck className="h-5 w-5" />}
                </button>
              );
            })}
          </div>

          {/* Custom option */}
          <button
            type="button"
            onClick={handleCustomClick}
            disabled={disabled}
            className={cn(
              'mt-2 flex w-full items-center gap-2 rounded-lg border border-dashed border-gray-300 px-3 py-2.5 text-left transition-colors',
              'hover:border-gray-400 hover:bg-gray-100',
              disabled && 'cursor-not-allowed opacity-50'
            )}
          >
            <PiCalendarBlank className="h-5 w-5 text-gray-900" />
            <span className="text-sm text-gray-900">
              {t('scheduling.custom')}
            </span>
          </button>
        </>
      ) : (
        /* Custom date/time picker */
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-900">
              {t('scheduling.date')}
            </label>
            <DatePicker
              selected={selectedDate}
              onChange={handleDateChange}
              minDate={minDate}
              disabled={disabled}
              inputProps={{
                className: 'w-full',
              }}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-900">
              {t('scheduling.time')}
            </label>
            <TimeInput value={time} onChange={setTime} disabled={disabled} />
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowCustom(false)}
              className="flex-1"
            >
              {t('scheduling.back')}
            </Button>
            <Button
              color="primary"
              size="sm"
              onClick={handleConfirmCustom}
              disabled={disabled || !selectedDate}
              className="flex-1"
            >
              {t('scheduling.confirm')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * SchedulePicker - Schedule send popup for emails
 */
export function SchedulePicker({
  value,
  onChange,
  minDate = new Date(),
  disabled = false,
  className,
  inline = false,
}: SchedulePickerProps) {
  const t = useTranslations('email.compose');
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  // If inline mode, render content directly
  if (inline) {
    return (
      <div className={className}>
        <SchedulePickerContent
          value={value}
          onChange={onChange}
          onClose={() => {}}
          minDate={minDate}
          disabled={disabled}
        />
      </div>
    );
  }

  return (
    <div className={cn('relative', className)}>
      <Popover
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        placement="top-end"
        content={() => (
          <SchedulePickerContent
            value={value}
            onChange={onChange}
            onClose={handleClose}
            minDate={minDate}
            disabled={disabled}
          />
        )}
        className="z-50 p-4"
      >
        <Button
          ref={buttonRef}
          variant="outline"
          size="sm"
          onClick={() => setIsOpen(!isOpen)}
          disabled={disabled}
          className={cn(
            'gap-1.5',
            value && 'border-primary/30 bg-primary/5 text-primary'
          )}
        >
          <PiClock className="h-4 w-4" />
          <span>{value ? format(value, 'dd.MM. HH:mm') : t('schedule')}</span>
          <PiCaretDown
            className={cn(
              'h-3.5 w-3.5 transition-transform',
              isOpen && 'rotate-180'
            )}
          />
        </Button>
      </Popover>
    </div>
  );
}

export default SchedulePicker;
