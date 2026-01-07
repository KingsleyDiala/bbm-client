'use client';

import { LiaTimesSolid } from 'react-icons/lia';
import { Button } from '@/components/ui/button';
import { useSafeBack } from '@/hooks/use-safe-back';
import React from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import InputFields from './input-fields';
import SelectFieldsSchema, { AddCreditInput } from './validatorSchema';
import toast from 'react-hot-toast';
import { isAxiosError } from 'axios';
import SimpleBar from 'simplebar-react';
import useStudentStore from 'store/fs-manager/students';
import studentApi from '@/data/api/fs-manager/students-api';
import cn from '@/utils/class-names';
import { TStudent } from 'store/fs-manager/types';
import creditTransactionApi from '@/data/api/fs-manager/credit-transaction-api';
import {
  CreateCreditTransactionType,
  CreditTransactionType,
  TCreditTransaction,
} from '@/data/api/helper/fahrschule/credit-transaction-data';
import { GiTakeMyMoney } from 'react-icons/gi';
import { parseISO } from 'date-fns';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { PiShieldWarning } from 'react-icons/pi';

interface ViewProps {
  closeModal?: VoidFunction;
  student?: TStudent;
  credit_transaction?: TCreditTransaction;
}
const PaymentView: React.FC<ViewProps> = (props) => {
  const safeBack = useSafeBack();
  const studentStore = useStudentStore();
  const { t } = useCommonTranslation();
  const transaction = props.credit_transaction;

  // RBAC permissions - defensive check for form-level protection
  const { canUpdate, isLoading: isLoadingPermissions } =
    useEntityPermissions('students');

  const defaultValues = {
    date: transaction?.date ? parseISO(transaction.date) : new Date(),
    payment_method_id: transaction?.payment_method_id ?? '',
    student_id: transaction?.student_id ?? props.student?.id ?? '',
    amount: transaction?.amount ?? null,
    email_invoice: true,
    description: transaction?.description ?? '',
  };

  const methods = useForm<AddCreditInput>({
    mode: 'all',
    reValidateMode: 'onSubmit',
    resolver: zodResolver(SelectFieldsSchema),
    // @ts-ignore
    defaultValues: defaultValues,
  });

  const handleSubmit = async (data: AddCreditInput) => {
    // Validate that student_id exists
    const studentId = data.student_id || props.student?.id;
    if (!studentId) {
      toast.error(t('forms.validation.required'));
      return;
    }

    // UPDATE DATA
    if (!!props.credit_transaction) {
      try {
        const changedFields: Partial<AddCreditInput> = Object.keys(
          methods.formState.dirtyFields
        ).reduce((acc: any, key) => {
          if ((methods.formState.dirtyFields as any)[key]) {
            acc[key] =
              key === 'date' && data[key]
                ? (data[key] as Date).toISOString()
                : (data as any)[key];
          }
          return acc;
        }, {} as Partial<AddCreditInput>);

        await creditTransactionApi.update(
          props.credit_transaction.id,
          changedFields
        );

        const students = await studentApi.getOne(studentId);

        studentStore.updateStudent(students.data);

        // Display success message
        toast.success(t('studentEntries.creditProcessedSuccessfully'));
        // Push to details view
        props.closeModal && props.closeModal();
      } catch (error) {
        if (isAxiosError(error) && error.status === 409) {
        } else {
          toast.error(t('studentEntries.dataSaveError'));
        }
      }
    }

    // CREATE NEW DATA
    else {
      try {
        const payload: CreateCreditTransactionType = {
          ...data,
          date: data.date.toISOString(),
          type: CreditTransactionType.TOP_UP, // TODO implement type selection
        };

        await creditTransactionApi.create(payload);

        const students = await studentApi.getOne(studentId);

        studentStore.updateStudent(students.data);

        // Display success message
        toast.success(t('studentEntries.accountCreditedSuccessfully'));
        // Push to details view
        props.closeModal && props.closeModal();
      } catch (error) {
        if (isAxiosError(error) && error.status === 409) {
        } else {
          toast.error(t('studentEntries.dataSaveError'));
        }
      }
    }
  };
  const isDisabled = Boolean(
    methods.formState.isDirty && methods.formState.isValid
  );

  // Loading state for permissions
  if (isLoadingPermissions) {
    return (
      <div className="flex min-h-[400px] w-full flex-col items-center justify-center gap-4 rounded-2xl p-6 text-center">
        <p className="text-gray-600">{t('loading')}</p>
      </div>
    );
  }

  // RBAC guard - show permission denied message if user lacks update permission
  if (!canUpdate) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl p-8 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
          <PiShieldWarning className="h-8 w-8 text-red-600" />
        </div>
        <h3 className="mb-2 text-lg font-semibold text-gray-900">
          {t('permissions.accessDenied')}
        </h3>
        <p className="mb-6 max-w-md text-sm text-gray-500">
          {t('permissions.noUpdatePermission')}
        </p>
        {props.closeModal && (
          <Button variant="outline" onClick={props.closeModal}>
            {t('dialogs.buttons.close')}
          </Button>
        )}
      </div>
    );
  }

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={methods.handleSubmit(handleSubmit as any)}
        autoComplete="none"
        autoSave="off"
      >
        <div className="flex h-fit min-h-[400px] w-full flex-col items-center justify-start gap-2 rounded-2xl">
          {/* Header */}
          <div className="flex w-full items-center justify-end pb-0">
            <Button
              className="dark:text-primary-900"
              title={t('cancel')}
              variant="text"
              onClick={() =>
                props.closeModal ? props.closeModal() : safeBack()
              }
            >
              <LiaTimesSolid className="cursor-pointer text-[1.6rem] text-gray-900" />
            </Button>
          </div>
          {/* Body */}
          <SimpleBar className="max-h-[700px] w-full">
            <div className="flex min-h-[400px] w-full  flex-col items-center justify-center gap-4 px-2 text-center">
              <GiTakeMyMoney size={70} className=" text-gray-400" />
              {props.credit_transaction ? (
                <h3>{t('studentEntries.editCredit')}</h3>
              ) : (
                <h3>{t('studentEntries.topUpCredit')}</h3>
              )}
              <p className="w-[100%] md:w-[90%]">
                {t('studentEntries.creditDescription')}
              </p>
              <div className="mt-6 h-fit w-full rounded-lg px-0 py-5">
                <InputFields
                  student={props.student}
                  isEdit={!!props.credit_transaction}
                />
              </div>
            </div>
          </SimpleBar>
          {/* Footer */}
          <div className="flex w-full items-center justify-end gap-4 border-t-1 border-solid border-gray-300 pt-5">
            <Button
              title={t('cancel')}
              variant="flat"
              onClick={() =>
                props.closeModal ? props.closeModal() : safeBack()
              }
            >
              {t('cancel')}
            </Button>
            <Button
              title={t('studentEntries.book')}
              variant="solid"
              type={'submit'} // Automatically set the type based on index
              disabled={
                !methods.formState.isValid || !methods.formState.isDirty
              }
              isLoading={
                methods.formState.isSubmitting || methods.formState.isValidating
              }
              className={cn(
                `w-auto ${
                  !isDisabled
                    ? 'bg-primary-lighter dark:bg-primary-light'
                    : 'bg-primary'
                } ${isDisabled && 'hover:bg-primary-dark'} dark:text-gray-1000`
              )}
            >
              {t('save')}
            </Button>
          </div>
        </div>
      </form>
    </FormProvider>
  );
};

export default PaymentView;
