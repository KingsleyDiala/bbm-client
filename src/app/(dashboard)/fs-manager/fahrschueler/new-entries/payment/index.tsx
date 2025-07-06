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
import useStudentStore from 'store/fs-manager/students';
import studentApi from '@/data/api/fs-manager/students-api';
import cn from '@/utils/class-names';
import { TStudent } from 'store/fs-manager/types';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';
import { StudentDetailsView } from '../../details';
import creditTransactionApi from '@/data/api/fs-manager/credit-transaction-api';
import {
  CreateCreditTransactionType,
  CreditTransactionType,
  TCreditTransaction,
} from '@/data/api/helper/fahrschule/credit-transaction-data';
import { GiTakeMyMoney } from 'react-icons/gi';
import { useTheme } from 'next-themes';
import { parseISO } from 'date-fns';

interface ViewProps {
  closeModal?: VoidFunction;
  student?: TStudent;
  credit_transaction?: TCreditTransaction;
}
const PaymentView: React.FC<ViewProps> = (props) => {
  const safeBack = useSafeBack();
  const { openModal, closeModal } = useCustomModal();
  const studentStore = useStudentStore();
  const theme = useTheme();
  const transaction = props.credit_transaction;

  const defaultValues = {
    date: transaction?.date ? parseISO(transaction.date) : new Date(),
    payment_method_id: transaction?.payment_method_id ?? '',
    student_id: transaction?.student_id ?? props.student?.id ?? '',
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

        const students = await studentApi.getOne(props.student?.id ?? '');

        studentStore.updateStudent(students.data);

        // Display success message
        toast.success('Gutschrift wurde erfolgreich bearbeitet');
        // Push to details view
        closeModal();
        openModal({
          view: (
            <StudentDetailsView student={students.data} onClose={closeModal} />
          ),
          backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
          className: 'max-w-[1900px] dark:bg-gray-30',
        });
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

        const students = await studentApi.getOne(props.student?.id ?? '');

        studentStore.updateStudent(students.data);

        // Display success message
        toast.success('Konto wurde erfolgreich gutgeschrieben');
        // Push to details view
        closeModal();
        openModal({
          view: (
            <StudentDetailsView student={students.data} onClose={closeModal} />
          ),
          backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
          className: 'max-w-[1900px] dark:bg-gray-30',
        });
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

  const openStudent = () => {
    closeModal();
    openModal({
      view: <StudentDetailsView student={props.student} onClose={closeModal} />,
      backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
      className: 'max-w-[1900px] dark:bg-gray-30',
    });
  };

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={methods.handleSubmit(handleSubmit)}
        autoComplete="none"
        autoSave="off"
      >
        <div className="flex h-fit min-h-[400px] w-full flex-col items-center justify-start gap-2 rounded-2xl dark:bg-gray-50">
          {/* Header */}
          <div className="flex w-full items-center justify-end pb-0">
            <Button
              className="dark:text-primary-900"
              title="Abbrechen"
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
                bezahlen. Der Betrag wird das Konto von dem Schüler
                gutgeschrieben und kann bei Buchungen verwendet werden.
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
              title="Abbrechen"
              variant="flat"
              onClick={() => (props.closeModal ? openStudent() : safeBack())}
            >
              Abbrechen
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
              Speichern
            </Button>
          </div>
        </div>
      </form>
    </FormProvider>
  );
};

export default PaymentView;
