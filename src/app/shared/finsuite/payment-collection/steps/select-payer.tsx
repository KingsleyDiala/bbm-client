'use client';

import { useState, useCallback } from 'react';
import { useAtom } from 'jotai';
import { useTranslations } from 'next-intl';
import cn from '@/utils/class-names';
import { RadioGroup, AdvancedRadio, Input, Loader } from 'rizzui';
import {
  PiUser,
  PiBuildings,
  PiCheck,
  PiWarning,
  PiMagnifyingGlass,
} from 'react-icons/pi';
import { useDebounce } from '@/hooks/use-debounce';
import { usePayerInfo } from '@/hooks/api/use-payment-collection';
import { TPayerType } from '@/data/api/helper/fahrschule/payment-collection-data';
import { paymentWizardAtom, setPayerAtom } from '../store';

// Dummy search hooks - replace with actual implementations
function useStudentSearch(_query: string) {
  // TODO: Replace with actual student search hook
  return {
    data: [] as Array<{
      id: string;
      first_name: string;
      last_name: string;
      email: string;
    }>,
    isLoading: false,
  };
}

function useBenefactorSearch(_query: string) {
  // TODO: Replace with actual benefactor search hook
  return {
    data: [] as Array<{ id: string; name: string; email: string }>,
    isLoading: false,
  };
}

export default function SelectPayerStep() {
  const t = useTranslations('paymentCollection');
  const [state] = useAtom(paymentWizardAtom);
  const [, setPayer] = useAtom(setPayerAtom);

  const [payerType, setPayerType] = useState<TPayerType | null>(
    state.payerType
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPayerId, setSelectedPayerId] = useState<string | null>(
    state.payerId
  );

  const debouncedQuery = useDebounce(searchQuery, 300);

  // Search hooks
  const studentSearch = useStudentSearch(
    payerType === 'student' ? debouncedQuery : ''
  );
  const benefactorSearch = useBenefactorSearch(
    payerType === 'benefactor' ? debouncedQuery : ''
  );

  // Fetch payer info when selected
  const { data: payerInfo, isLoading: isLoadingPayer } = usePayerInfo(
    payerType,
    selectedPayerId
  );

  // Update store when payer info is loaded
  const handlePayerSelect = useCallback((id: string) => {
    setSelectedPayerId(id);
  }, []);

  // Update store when payer info changes
  if (
    payerInfo &&
    payerType &&
    selectedPayerId &&
    payerInfo.id === selectedPayerId
  ) {
    if (!state.payerInfo || state.payerInfo.id !== selectedPayerId) {
      setPayer({
        payerType,
        payerId: selectedPayerId,
        payerInfo,
      });
    }
  }

  const handlePayerTypeChange = (value: TPayerType) => {
    setPayerType(value);
    setSelectedPayerId(null);
    setSearchQuery('');
  };

  const searchResults =
    payerType === 'student' ? studentSearch.data : benefactorSearch.data;
  const isSearching =
    payerType === 'student'
      ? studentSearch.isLoading
      : benefactorSearch.isLoading;

  return (
    <div className="space-y-6">
      {/* Step Title */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900">
          {t('payer.title')}
        </h2>
        <p className="mt-1 text-sm text-gray-500">{t('payer.description')}</p>
      </div>

      {/* Payer Type Selection - Modern Radio Buttons */}
      <div className="space-y-3">
        <RadioGroup
          value={payerType ?? ''}
          setValue={(value) => handlePayerTypeChange(value as TPayerType)}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <AdvancedRadio
            value="student"
            className={cn(
              'flex cursor-pointer items-center gap-4 rounded-xl border-2 p-4 transition-all',
              payerType === 'student'
                ? 'border-primary bg-primary/5'
                : 'border-gray-200 hover:border-primary/50'
            )}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <PiUser className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <span className="block font-semibold text-gray-900">
                {t('payer.student')}
              </span>
              <span className="block text-sm text-gray-500">
                {t('payer.studentDescription')}
              </span>
            </div>
            {payerType === 'student' && (
              <PiCheck className="h-5 w-5 text-primary" />
            )}
          </AdvancedRadio>

          <AdvancedRadio
            value="benefactor"
            className={cn(
              'flex cursor-pointer items-center gap-4 rounded-xl border-2 p-4 transition-all',
              payerType === 'benefactor'
                ? 'border-primary bg-primary/5'
                : 'border-gray-200 hover:border-primary/50'
            )}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-100">
              <PiBuildings className="h-6 w-6 text-orange-600" />
            </div>
            <div className="flex-1">
              <span className="block font-semibold text-gray-900">
                {t('payer.benefactor')}
              </span>
              <span className="block text-sm text-gray-500">
                {t('payer.benefactorDescription')}
              </span>
            </div>
            {payerType === 'benefactor' && (
              <PiCheck className="h-5 w-5 text-primary" />
            )}
          </AdvancedRadio>
        </RadioGroup>
      </div>

      {/* Search Field */}
      {payerType && (
        <div className="space-y-4">
          <Input
            type="text"
            placeholder={t('payer.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            prefix={<PiMagnifyingGlass className="h-4 w-4 text-gray-400" />}
            suffix={isSearching ? <Loader size="sm" /> : null}
          />

          {/* Search Results */}
          {searchQuery && searchResults.length > 0 && (
            <div className="max-h-48 overflow-y-auto rounded-lg border border-gray-200">
              {searchResults.map((item: any) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handlePayerSelect(item.id)}
                  className={cn(
                    'flex w-full items-center gap-3 border-b border-gray-100 p-3 text-left transition-colors last:border-b-0 hover:bg-gray-50',
                    selectedPayerId === item.id && 'bg-primary/5'
                  )}
                >
                  <div className="flex-1">
                    <span className="block font-medium text-gray-900">
                      {payerType === 'student'
                        ? `${item.first_name} ${item.last_name}`
                        : item.name}
                    </span>
                    <span className="block text-sm text-gray-500">
                      {item.email}
                    </span>
                  </div>
                  {selectedPayerId === item.id && (
                    <PiCheck className="h-5 w-5 text-primary" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Payer Info Card */}
      {selectedPayerId && (
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          {isLoadingPayer ? (
            <div className="flex items-center justify-center py-8">
              <Loader size="lg" />
            </div>
          ) : payerInfo ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">
                  {payerInfo.name}
                </h3>
                {payerInfo.bookingRestricted && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-1 text-xs font-medium text-red-700">
                    <PiWarning className="h-3 w-3" />
                    {t('payer.bookingRestricted')}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="block text-gray-500">
                    {t('payer.currentBalance')}
                  </span>
                  <span
                    className={cn(
                      'block font-semibold',
                      payerInfo.balance > 0 ? 'text-red-600' : 'text-green-600'
                    )}
                  >
                    {Number(payerInfo.balance).toFixed(2)} €
                  </span>
                </div>
                <div>
                  <span className="block text-gray-500">
                    {t('payer.availableCredit')}
                  </span>
                  <span className="block font-semibold text-green-600">
                    {Number(payerInfo.availableCredit).toFixed(2)} €
                  </span>
                </div>
                <div>
                  <span className="block text-gray-500">
                    {t('payer.outstandingAmount')}
                  </span>
                  <span className="block font-semibold text-gray-900">
                    {Number(payerInfo.toPayAmount).toFixed(2)} €
                  </span>
                </div>
                <div>
                  <span className="block text-gray-500">
                    {t('payer.creditLimit')}
                  </span>
                  <span className="block font-semibold text-gray-900">
                    {Number(payerInfo.creditLimit).toFixed(2)} €
                  </span>
                </div>
              </div>

              {payerInfo.bookingRestricted && payerInfo.restrictionReason && (
                <div className="rounded-lg bg-red-50 p-3">
                  <span className="block text-xs font-medium text-red-700">
                    {t('payer.restrictionReason')}:{' '}
                    {payerInfo.restrictionReason}
                  </span>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
