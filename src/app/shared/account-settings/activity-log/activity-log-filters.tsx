'use client';

import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Select from '@/components/ui/select';
import DateFiled from '@/components/controlled-table/date-field';
import { getDateRangeStateValues } from '@/utils/get-formatted-date';
import {
  PiMagnifyingGlassBold,
  PiXBold,
  PiTrashDuotone,
  PiFunnelBold,
} from 'react-icons/pi';
import cn from '@/utils/class-names';

export type ViewMode = 'simple' | 'detailed';

interface ActivityLogFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  action: string;
  onActionChange: (value: string) => void;
  entity: string;
  onEntityChange: (value: string) => void;
  dateRange: [Date | null, Date | null];
  onDateRangeChange: (range: [Date | null, Date | null]) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  isFiltered: boolean;
  onReset: () => void;
}

const ACTION_OPTIONS = [
  'CREATE',
  'UPDATE',
  'DELETE',
  'DOWNLOAD',
  'EXPORT',
  'ACTIVATE',
  'DISABLE',
  'REACTIVATE',
  'LOGIN_SUCCESS',
  'LOGIN_TRUSTED_DEVICE',
  'LOGOUT_SUCCESS',
  'LOGOUT_OTHER_DEVICES',
  'LOGIN_FAILED',
  'LOGIN_2FA_REQUIRED',
  'TWO_FACTOR_VERIFIED',
  'TWO_FACTOR_EMAIL_VERIFIED',
  '2FA_ENABLED',
  '2FA_DISABLED',
  '2FA_SETUP_INITIATED',
  '2FA_EMAIL_SENT',
  'TOKEN_REFRESH_SUCCESS',
  'PASSWORD_CHANGED',
  'PASSWORD_RESET_REQUESTED',
  'ACCOUNT_LOCKED',
  'ACCOUNT_UNLOCKED',
  'SESSION_REVOKED',
  'TRUSTED_DEVICE_REVOKED',
  'STATUS_CHANGED',
  'PAYMENT_RECORDED',
  'FINALIZED',
  'VOIDED',
] as const;

const ENTITY_OPTIONS = [
  'Student',
  'Lesson',
  'BookingRequest',
  'DrivingInstructor',
  'CompanySettings',
  'Vehicle',
  'DocumentTemplate',
  'Class',
  'Branch',
  'User',
  'PaymentRecord',
  'LicenseApplication',
  'Account',
  'TwoFactorAuth',
  'RefreshToken',
  'Session',
  'TrustedDevice',
  'LoginLog',
  'Notification',
  'CostEstimate',
  'TrainingCourse',
  'TrainingInvoice',
  'Role',
  'StandaloneInvoice',
] as const;

export default function ActivityLogFilters({
  search,
  onSearchChange,
  action,
  onActionChange,
  entity,
  onEntityChange,
  dateRange,
  onDateRangeChange,
  viewMode,
  onViewModeChange,
  isFiltered,
  onReset,
}: ActivityLogFiltersProps) {
  const t = useTranslations('common.activityLog');

  const safeT = (key: string, fallback: string) => {
    if (!t.has(key as any)) return fallback;
    return t(key as any);
  };

  const humanize = (str: string) =>
    str
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/^\w/, (c) => c.toUpperCase());

  const actionOptions = [
    { name: t('filters.allActions'), value: '' },
    ...ACTION_OPTIONS.map((a) => ({
      name: safeT(`actions.${a}`, humanize(a)),
      value: a,
    })),
  ];

  const entityOptions = [
    { name: t('filters.allEntities'), value: '' },
    ...ENTITY_OPTIONS.map((e) => ({
      name: safeT(`entities.${e}`, e.replace(/([A-Z])/g, ' $1').trim()),
      value: e,
    })),
  ];

  return (
    <div className="space-y-3">
      {/* Search + filters row */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="w-full sm:w-auto sm:max-w-xs sm:flex-1">
          <Input
            color="primary"
            type="search"
            placeholder={t('search.placeholder')}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            prefix={<PiMagnifyingGlassBold className="h-4 w-4 text-gray-400" />}
            suffix={
              search ? (
                <button
                  onClick={() => onSearchChange('')}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <PiXBold className="h-3.5 w-3.5" />
                </button>
              ) : null
            }
            inputClassName="h-9"
          />
        </div>

        {/* Date range */}
        <DateFiled
          selected={getDateRangeStateValues(
            dateRange[0]?.toISOString() ?? null
          )}
          startDate={getDateRangeStateValues(
            dateRange[0]?.toISOString() ?? null
          )}
          endDate={getDateRangeStateValues(dateRange[1]?.toISOString() ?? null)}
          onChange={(date: any) => {
            onDateRangeChange(date);
          }}
          placeholderText={t('filters.dateRange')}
          inputProps={{
            inputClassName: 'h-9',
          }}
        />

        {/* Action type filter */}
        <Select
          color="primary"
          options={actionOptions}
          value={action}
          onChange={(value: any) => onActionChange(value)}
          getOptionValue={({ value }: any) => value}
          displayValue={(selected: any) => {
            const found = actionOptions.find((o) => o.value === selected);
            return found?.name || t('filters.allActions');
          }}
          selectClassName="h-9 min-w-[140px]"
          dropdownClassName="p-1.5 !z-[9999]"
          optionClassName="h-9"
          prefix={<PiFunnelBold className="h-3.5 w-3.5 text-gray-400" />}
        />

        {/* Entity type filter */}
        <Select
          color="primary"
          options={entityOptions}
          value={entity}
          onChange={(value: any) => onEntityChange(value)}
          getOptionValue={({ value }: any) => value}
          displayValue={(selected: any) => {
            const found = entityOptions.find((o) => o.value === selected);
            return found?.name || t('filters.allEntities');
          }}
          selectClassName="h-9 min-w-[240px]"
          dropdownClassName="p-1.5 !z-[9999]"
          optionClassName="h-9"
        />

        {/* Clear filters */}
        {isFiltered && (
          <Button
            size="sm"
            onClick={onReset}
            className="h-9 bg-gray-200/70 text-gray-600"
            variant="flat"
          >
            <PiTrashDuotone className="me-1.5 h-4 w-4" />
            {t('filters.clear')}
          </Button>
        )}
      </div>

      {/* View mode toggle */}
      <div className="flex justify-end">
        <div className="inline-flex rounded-lg bg-gray-100 p-0.5">
          <button
            type="button"
            onClick={() => onViewModeChange('simple')}
            className={cn(
              'rounded-md px-3 py-1.5 text-xs font-medium transition-all',
              viewMode === 'simple'
                ? 'bg-gray-0 text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            )}
          >
            {t('view.simple')}
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('detailed')}
            className={cn(
              'rounded-md px-3 py-1.5 text-xs font-medium transition-all',
              viewMode === 'detailed'
                ? 'bg-gray-0 text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            )}
          >
            {t('view.detailed')}
          </button>
        </div>
      </div>
    </div>
  );
}
