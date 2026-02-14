'use client';

import React, { useState, useEffect } from 'react';
import { Title, Text } from '@/components/ui/text';
import { Button } from 'rizzui';
import { TStudent } from 'store/fs-manager/types';
import { RiMoneyEuroCircleLine } from 'react-icons/ri';
import MoneyInput from '@/components/ui/money-input';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import studentApi from '@/data/api/fs-manager/students-api';
import { toast } from 'sonner';
import { useCreditTransactionsTranslation } from '@/hooks/use-translation';
import { QUERY_KEYS } from '@/config/query-config';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

interface CreditLimitModalProps {
  student: TStudent;
  onClose: VoidFunction;
  onSuccess?: VoidFunction;
}

/**
 * Modal to update the student's individual credit limit.
 */
const CreditLimitModal = ({
  student,
  onClose,
  onSuccess,
}: CreditLimitModalProps): JSX.Element => {
  const { t: tCredit } = useCreditTransactionsTranslation();
  const { showError } = useFeedbackModal();
  const queryClient = useQueryClient();

  // Default credit limit is 500 if not set
  const currentLimit = student.credit_limit ?? 500;
  const [creditLimit, setCreditLimit] = useState<number>(currentLimit);
  const [error, setError] = useState<string | null>(null);

  // Reset state when student changes
  useEffect(() => {
    setCreditLimit(student.credit_limit ?? 500);
    setError(null);
  }, [student.credit_limit]);

  // Mutation for updating the credit limit
  const updateMutation = useMutation({
    mutationFn: async (newLimit: number) => {
      const response = await studentApi.update(student.id, {
        credit_limit: newLimit,
      });
      return response.data;
    },
    onSuccess: () => {
      // Invalidate student queries to refresh data silently in background
      // React Query will refetch and components will re-render automatically
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STUDENT, student.id],
      });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.STUDENTS] });

      toast.success(tCredit('creditLimit.success'));

      onSuccess?.();
      onClose();
    },
    onError: (err: any) => {
      showError(
        err?.response?.data?.message ||
          err?.message ||
          tCredit('creditLimit.error'),
        { title: tCredit('error') }
      );
    },
  });

  // Check if the value has changed
  const hasChanged = creditLimit !== currentLimit;

  const handleSubmit = () => {
    // Validate
    if (creditLimit === undefined || creditLimit === null) {
      setError(tCredit('creditLimit.validation.required'));
      return;
    }

    if (creditLimit < 0) {
      setError(tCredit('creditLimit.validation.positive'));
      return;
    }

    setError(null);
    updateMutation.mutate(creditLimit);
  };

  return (
    <div className="m-auto w-full max-w-md p-1">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
          <RiMoneyEuroCircleLine className="h-6 w-6 text-primary" />
        </div>
        <div>
          <Title as="h3" className="text-lg">
            {tCredit('creditLimit.title')}
          </Title>
          <Text className="text-sm text-gray-500">
            {student.first_name} {student.last_name}
          </Text>
        </div>
      </div>

      <Text className="mb-4 text-gray-600">
        {tCredit('creditLimit.description')}
      </Text>

      {/* Current limit display */}
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
        <div className="flex items-center justify-between">
          <Text className="text-sm font-medium text-gray-600">
            {tCredit('creditLimit.currentLimit')}
          </Text>
          <Text className="text-lg font-semibold text-gray-900">
            {new Intl.NumberFormat('de-DE', {
              style: 'currency',
              currency: 'EUR',
            }).format(currentLimit)}
          </Text>
        </div>
      </div>

      {/* New limit input */}
      <div className="mb-6 mt-8">
        <MoneyInput
          label={tCredit('creditLimit.newLimit')}
          value={creditLimit}
          onValueChange={(val) => {
            setCreditLimit(val ?? 0);
            setError(null);
          }}
          placeholder={tCredit('creditLimit.placeholder')}
          errorMessage={error || undefined}
          minValue={0}
          maxValue={999999.99}
          isRequired
        />
      </div>

      {/* Action buttons */}
      <div className="mt-6 flex justify-end gap-3">
        <Button
          variant="outline"
          onClick={onClose}
          disabled={updateMutation.isPending}
        >
          {tCredit('benefactorCoverage.cancel')}
        </Button>
        <Button
          color="primary"
          onClick={handleSubmit}
          isLoading={updateMutation.isPending}
          disabled={updateMutation.isPending || !hasChanged}
        >
          {updateMutation.isPending
            ? tCredit('creditLimit.updating')
            : tCredit('creditLimit.update')}
        </Button>
      </div>
    </div>
  );
};

export default CreditLimitModal;
