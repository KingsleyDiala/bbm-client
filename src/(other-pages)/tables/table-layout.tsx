'use client';

import PageHeader, { PageHeaderTypes } from '@/app/shared/page-header';
// import ImportButton from '@/app/shared/import-button';
import ExportButton from '@/app/shared/export-button';
import { Button } from '@/components/ui/button';
import { PiPlusBold } from 'react-icons/pi';
import React, { useCallback } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import useStudentStore from 'store/fs-manager/students';
import { parseISO } from 'date-fns';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { useTranslations } from 'next-intl';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { routes } from '@/config/routes';
import { QUERY_KEYS } from '@/config/query-config';
import type { TStudent } from 'store/fs-manager/types';

// Dynamic import for student registration form
const StudentRegistrationForm = dynamic(
  () => import('@/app/(dashboard)/fs-manager/students/register'),
  { ssr: false }
);

type TableLayoutProps = {
  data?: unknown[];
  header?: string;
  fileName?: string;
} & PageHeaderTypes;

export default function TableLayout({
  children,
  ...props
}: React.PropsWithChildren<TableLayoutProps>) {
  const studentStore = useStudentStore();
  const t = useTranslations('dashboard');
  const router = useRouter();
  const queryClient = useQueryClient();
  const { canCreate } = useEntityPermissions('students');
  const { openModal, closeModal } = useStackedModal();

  // Handle successful student registration
  const handleRegistrationSuccess = useCallback(
    (student: TStudent) => {
      closeModal();
      // Invalidate the students query so the table refreshes when they return
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.STUDENTS] });
      // Navigate to the newly created student's detail page
      router.push(routes.fsManager.students.details(student.id));
    },
    [closeModal, queryClient, router]
  );

  // Open the student registration form in a modal
  const handleOpenCreateModal = useCallback(() => {
    openModal(
      <StudentRegistrationForm
        onSuccess={handleRegistrationSuccess}
        onCancel={closeModal}
      />,
      {
        size: '5xl',
        className: 'max-w-[1710px]',
      }
    );
  }, [openModal, closeModal, handleRegistrationSuccess]);

  const data: any[] = React.useMemo(() => {
    return props.data
      ? props.data
      : studentStore.selectedStudents.map((student) => {
          return {
            id: student.id || '',
            first_name: student.first_name?.replace(/,/g, '') || '',
            last_name: student.last_name?.replace(/,/g, '') || '',
            middle_name: student.middle_name?.replace(/,/g, '') || '',
            gender: student.gender?.replace(/,/g, '') || '',
            birthday: student.birthday
              ? format(parseISO(student.birthday), 'dd.MM.yyyy', { locale: de })
              : '',
            email: student.email?.replace(/,/g, '') || '',
            telephone: student.telephone?.replace(/,/g, '') || '',
            address: student.address?.replace(/,/g, '') || '',
            city: student.city?.replace(/,/g, '') || '',
            postcode: student.postcode?.replace(/,/g, '') || '',
            registered_at: student.registered_at
              ? format(parseISO(student.registered_at), 'dd.MM.yyyy', {
                  locale: de,
                })
              : '',
            branch: student.branch?.name?.replace(/,/g, '') || '',
            branch_id: student.branch_id?.replace(/,/g, '') || '',
            place_of_birth: student.place_of_birth?.replace(/,/g, '') || '',
            salutation: student.salutation?.replace(/,/g, '') || '',
            title: student.title?.replace(/,/g, '') || '',
            issue_type: student.issue_type?.replace(/,/g, '') || '',
            price_list: student.price_list?.name?.replace(/,/g, '') || '',
            price_list_id: student.price_list_id?.replace(/,/g, '') || '',
            language: student.language?.replace(/,/g, '') || '',
            citizenship: student.citizenship?.replace(/,/g, '') || '',
            country: student.country?.replace(/,/g, '') || '',
            application_date: student.application_date
              ? format(parseISO(student.application_date), 'dd.MM.yyyy', {
                  locale: de,
                })
              : '',
            expiration_date: student.expiration_date
              ? format(parseISO(student.expiration_date), 'dd.MM.yyyy', {
                  locale: de,
                })
              : '',
            registration_date: student.registration_date
              ? format(parseISO(student.registration_date), 'dd.MM.yyyy', {
                  locale: de,
                })
              : '',
            return_number: student.return_number?.replace(/,/g, '') || '',
            test_center: student.test_center?.replace(/,/g, '') || '',
            extra_personal_info:
              student.extra_personal_info?.replace(/,/g, '') || '',
            extra_training_info:
              student.extra_training_info?.replace(/,/g, '') || '',
            visual_aid: student.visual_aid || '',
            total: student.total || '',
            to_pay: student.to_pay || '',
            balance: student.balance || '',
            status: student.status?.replace(/,/g, '') || '',
            deleted_at: student.deleted_at
              ? format(parseISO(student.deleted_at), 'dd.MM.yyyy', {
                  locale: de,
                })
              : '',
            eye_aid: student.eye_aid || '',
            tuvs:
              student.tuvs?.map((x) => x.name.replace(/,/g, '')).join(' - ') ||
              '',
            payment_methods:
              student.payment_methods
                ?.map((x) => x.name.replace(/,/g, ''))
                .join(' - ') || '',
            benefactors:
              student.benefactors
                ?.map((x) => x.name.replace(/,/g, ''))
                .join('-  ') || '',
            driving_instructors:
              student.driving_instructors
                ?.map(
                  (x) =>
                    `${x.first_name.replace(/,/g, '')} ${x.last_name.replace(
                      /,/g,
                      ''
                    )}`
                )
                .join(' - ') || '',
            classes:
              student.classes
                ?.map((x) => x.name.replace(/,/g, ''))
                .join(' - ') || '',
            created_at: student.created_at
              ? format(parseISO(student.created_at), 'dd.MM.yyyy', {
                  locale: de,
                })
              : '',
            archived_at: student.archived_at
              ? format(parseISO(student.archived_at), 'dd.MM.yyyy', {
                  locale: de,
                })
              : '',
            image_id: student.image_id?.replace(/,/g, '') || '',
          };
        });
  }, [studentStore.selectedStudents, props.data]);

  const header = Object.keys(data[0] || {}).join(', ');

  return (
    <>
      <PageHeader {...props}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton
            disabled={!data.length}
            data={data}
            fileName={
              props.fileName
                ? props.fileName
                : `${t('students.dataExport')}_${new Date().getTime()}`
            }
            header={props.header ? props.header : header}
          />
          {/* <ImportButton title={'Import File'} /> */}
          {canCreate && (
            <Button color="primary" onClick={handleOpenCreateModal}>
              <PiPlusBold className="me-1.5 h-[17px] w-[17px]" />
              {t('students.create')}
            </Button>
          )}
        </div>
      </PageHeader>

      {children}
    </>
  );
}
