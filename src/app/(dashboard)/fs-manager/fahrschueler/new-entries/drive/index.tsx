'use client';

import { LiaTimesSolid } from 'react-icons/lia';
import { PiWarningCircle } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { useSafeBack } from '@/hooks/use-safe-back';
import React from 'react';
import { FormProvider, SubmitHandler, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BsCalendar2Date } from 'react-icons/bs';
import SelectFields from './select-fields';
import SelectFieldsSchema, {
  AddTestInput as addTestInput,
} from './validatorSchema';
import {
  CreateDriveAppointment,
  trainingAppointmentsApi,
} from '@/data/api/fs-manager/training-appointments';
import { useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { isAxiosError } from 'axios';
import SimpleBar from 'simplebar-react';
import useStudentStore from 'store/fs-manager/students';
import studentApi from '@/data/api/fs-manager/students-api';
import cn from '@/utils/class-names';
import { TStudent } from 'store/fs-manager/types';
import AlertComponent from '@/components/alert';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useCreditTransactionsTranslation } from '@/hooks/use-translation';
import { useCanBook } from '@/hooks/api/use-credit-transactions';
import { isPast } from 'date-fns';
import StudentDetailsView from '../../details/student-details-view';
import { TInstructor } from 'store/fs-manager/types';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';

interface ViewProps {
  closeModal?: VoidFunction;
  student?: TStudent;
  instructor?: TInstructor;
}
const DriveView: React.FC<ViewProps> = (props) => {
  const safeBack = useSafeBack();
  const params = useParams();
  const { openModal, closeModal } = useStackedModal();
  const studentStore = useStudentStore();
  const { t } = useCommonTranslation();
  const { t: tCredit } = useCreditTransactionsTranslation();
  const id = props.student?.id ?? params?.id?.[0];

  const student = useStudentStore().getStudent(id);

  // Check booking eligibility for the student
  const { data: canBookData } = useCanBook(id, {
    enabled: !!id,
  });

  const isBookingRestricted = canBookData?.canBook === false;
  const restrictionReason = canBookData?.reason;

  const methods = useForm<addTestInput>({
    mode: 'all',
    reValidateMode: 'onSubmit',
    resolver: zodResolver(SelectFieldsSchema),
    defaultValues: {
      start: undefined,
      end: undefined,
      product_id: undefined,
      instructor: props.instructor?.id ?? undefined,
      student: undefined,
      vehicle: undefined,
      class: student?.classes
        ? student?.classes.length === 1
          ? student?.classes[0].id
          : ''
        : '',
      email_invoice: true,
      date: new Date(),
    },
  });

  const handleSubmit: SubmitHandler<addTestInput> = async (data) => {
    try {
      // Validate that student is selected
      const studentId = data.student ?? id;
      if (!studentId) {
        return methods.setError(
          'student',
          {
            message: t('forms.validation.required'),
          },
          { shouldFocus: true }
        );
      }

      const combineDateAndTime = (date: Date, time: Date): Date => {
        return new Date(
          date.getFullYear(),
          date.getMonth(),
          date.getDate(),
          time.getHours(),
          time.getMinutes(),
          time.getSeconds()
        );
      };

      const start = combineDateAndTime(data.date, data.start);
      const end = combineDateAndTime(data.date, data.end);

      // Validate intervals
      if (isPast(start)) {
        return methods.setError(
          'start',
          {
            message: t('studentEntries.startTimeMustBeFuture'),
          },
          { shouldFocus: true }
        );
      }
      const payload: CreateDriveAppointment = {
        start: start.toISOString(),
        end: end.toISOString(),
        product_id: data.product_id,
        units: data.units,
        vehicle: data.vehicle,
        instructor: (data.instructor ?? props.instructor?.id) as string,
        student: studentId,
        email_invoice: data.email_invoice,
        class: data.class,
      };

      await trainingAppointmentsApi.createNewDriveAppointment(payload);

      // Display success message
      toast.success(t('studentEntries.successfullyBooked'));

      // Fetch and display student details only if we have a valid student ID
      try {
        const students = await studentApi.getOne(studentId);
        studentStore.updateStudent(students.data);

        // Push to details view
        openModal(
          <StudentDetailsView onClose={closeModal} student={students.data} />,
          {
            className: 'max-w-[1900px]',
          }
        );
      } catch (fetchError) {
        // If student fetch fails, just close the modal
        if (props.closeModal) {
          props.closeModal();
        } else {
          safeBack();
        }
      }
    } catch (error) {
      if (isAxiosError(error) && error.status === 409) {
        const message =
          error.response?.data.message ||
          t('studentEntries.appointmentConflict');
        openModal(
          <AlertComponent
            description={message}
            title={t('studentEntries.appointmentConflictTitle')}
            cancelButton={{
              variant: 'solid',
              color: 'primary',
              onClick: () => closeModal(),
              label: t('dialogs.buttons.close'),
            }}
          />,
          {
            size: 'xl',
          }
        );
      }
      // Error with request
      else if (isAxiosError(error) && error.status === 400) {
        const message =
          error.response?.data.message ||
          t('studentEntries.invalidRequestMessage');
        openModal(
          <AlertComponent
            description={message}
            title={t('studentEntries.invalidRequestTitle')}
            cancelButton={{
              variant: 'solid',
              color: 'primary',
              onClick: () => closeModal(),
              label: t('dialogs.buttons.close'),
            }}
          />,
          {
            size: 'xl',
          }
        );
      }
      // Fallback
      else {
        toast.error(t('studentEntries.bookingErrorGeneral'));
      }
    }
  };

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={methods.handleSubmit(handleSubmit)}
        autoComplete="none"
        autoSave="off"
      >
        <div className="flex max-h-[85vh] min-h-[400px] w-full flex-col overflow-hidden rounded-2xl bg-gray-50 dark:bg-gray-0">
          {/* Header */}
          <div className="flex w-full flex-shrink-0 items-center justify-end p-6 pb-0">
            <Button
              className="dark:text-primary-900"
              title={t('dialogs.buttons.cancel')}
              variant="text"
              onClick={() =>
                props.closeModal ? props.closeModal() : safeBack()
              }
            >
              <LiaTimesSolid className="cursor-pointer text-[1.6rem] text-gray-900" />
            </Button>
          </div>
          {/* Body */}
          <div className="min-h-0 flex-1 overflow-hidden">
            <SimpleBar className="h-full w-full">
              <div className="flex min-h-[400px] w-full  flex-col items-center justify-center gap-4 px-6 pb-6 text-center">
              <BsCalendar2Date className="text-[3.5rem] text-gray-400" />
              <h3>{t('studentEntries.bookDriveAppointment')}</h3>
              <p>{t('studentEntries.driveBookingDescription')}</p>

              {/* Booking restriction warning */}
              {isBookingRestricted && (
                <div className="flex w-full items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 p-3 text-left dark:border-orange-800 dark:bg-orange-900/20">
                  <PiWarningCircle className="h-5 w-5 flex-shrink-0 text-orange-500" />
                  <div className="text-sm">
                    <p className="font-medium text-orange-800 dark:text-orange-200">
                      {tCredit('booking.restricted')}
                    </p>
                    {restrictionReason && (
                      <p className="mt-1 text-orange-600 dark:text-orange-300">
                        {restrictionReason}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="mt-6 h-fit w-full rounded-lg px-0 py-5">
                <SelectFields
                  student={props.student}
                  instructor={props.instructor}
                />
              </div>
            </div>
            </SimpleBar>
          </div>
          {/* Footer */}
          <div className="flex w-full flex-shrink-0 items-center justify-end gap-4 border-t-1 border-solid border-gray-300 p-6">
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
              disabled={!methods.formState.isValid || isBookingRestricted}
              isLoading={
                methods.formState.isSubmitting || methods.formState.isValidating
              }
              className={cn(`w-auto`)}
            >
              {t('studentEntries.book')}
            </Button>
          </div>
        </div>
      </form>
    </FormProvider>
  );
};

export default DriveView;
