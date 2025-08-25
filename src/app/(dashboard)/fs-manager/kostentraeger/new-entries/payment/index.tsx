'use client';

import { LiaTimesSolid } from 'react-icons/lia';
import { Button } from '@/components/ui/button';
import { useSafeBack } from '@/hooks/use-safe-back';
import React from 'react';
import { FormProvider, SubmitHandler, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import InputFields from './input-fields';
import SelectFieldsSchema, { AddCreditInput } from './validatorSchema';
import toast from 'react-hot-toast';
import { isAxiosError } from 'axios';
import SimpleBar from 'simplebar-react';
import cn from '@/utils/class-names';
import creditTransactionApi from '@/data/api/fs-manager/credit-transaction-api';
import {
  CreateCreditTransactionType,
  CreditTransactionType,
  TCreditTransaction,
} from '@/data/api/helper/fahrschule/credit-transaction-data';
import { GiTakeMyMoney } from 'react-icons/gi';
import { parseISO } from 'date-fns';
import { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import benefactorApi from '@/data/api/fs-manager/benefactors-api';
import useBenefactorStore from 'store/fs-manager/benefactors';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useCommonTranslation } from '@/hooks/use-translation';

interface ViewProps {
  closeModal?: VoidFunction;
  benefactor?: TBenefactor;
  credit_transaction?: TCreditTransaction;
}
const PaymentView: React.FC<ViewProps> = (props) => {
  const safeBack = useSafeBack();
  const { closeModal } = useStackedModal();
  const store = useBenefactorStore();
  const { t } = useCommonTranslation();
  const transaction = props.credit_transaction;

  const defaultValues = {
    date: transaction?.date ? parseISO(transaction.date) : new Date(),
    payment_method_id: transaction?.payment_method_id ?? '',
    benefactor_id: transaction?.benefactor_id ?? props.benefactor?.id ?? '',
    amount: transaction?.amount ? JSON.parse(transaction.amount) : null,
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

  const handleSubmit: SubmitHandler<AddCreditInput> = async (data) => {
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

        const benefactor = await benefactorApi.getOne(
          props.benefactor?.id ?? ''
        );

        store.updateBenefactor(benefactor.data);

        // Display success message
        toast.success('Gutschrift wurde erfolgreich aktualisiert');
        // Push to details view
        closeModal();
      } catch (error) {
        if (isAxiosError(error) && error.status === 409) {
        } else {
          toast.error('Fehler bei der Datenspeicherung.');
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

        const benefactor = await benefactorApi.getOne(
          props.benefactor?.id ?? ''
        );

        store.updateBenefactor(benefactor.data);

        // Display success message
        toast.success('Konto wurde erfolgreich gutgeschrieben');
        closeModal();
      } catch (error) {
        if (isAxiosError(error) && error.status === 409) {
        } else {
          toast.error('Fehler bei der Datenspeicherung.');
        }
      }
    }
  };
  const isDisabled = Boolean(
    methods.formState.isDirty && methods.formState.isValid
  );

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={methods.handleSubmit(handleSubmit as any)}
        autoComplete="none"
        autoSave="off"
      >
        <div className="flex h-fit min-h-[400px] w-full flex-col items-center justify-start gap-2 rounded-2xl dark:bg-gray-50">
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
                <h3>Guthaben bearbeiten.</h3>
              ) : (
                <h3>Guthaben aufladen.</h3>
              )}
              <p className="w-[100%] md:w-[90%]">
                Füg Guthaben hinzu, um zukünftige Fahrstunden oder Prüfungen zu
                bezahlen. Der Betrag wird das Konto von dem Kostenträger
                gutgeschrieben und kann bei Buchungen verwendet werden.
              </p>
              <div className="mt-6 h-fit w-full rounded-lg px-0 py-5">
                <InputFields
                  benefactor={props.benefactor}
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
              title={'Buchen'}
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
