'use client';

import { useTranslations } from 'next-intl';
import PageHeader from '@/app/shared/page-header';
import ModalButton from '@/app/shared/modal-button';
import RolesGrid from '@/app/shared/roles-permissions/roles-grid';
import UsersTable from '@/app/shared/roles-permissions/users-table';
import CreateRole from '@/app/shared/roles-permissions/create-role';
import { PermissionGate } from '@/hooks/with-auth';
import ApiError from '@/components/ui/api-error';

export default function RolesPermissionsContent() {
  const t = useTranslations('roles');

  const pageHeader = {
    title: t('pageHeader.title'),
    breadcrumb: [
      {
        href: '/',
        name: t('pageHeader.breadcrumbHome'),
      },
      {
        name: t('pageHeader.breadcrumbCurrent'),
      },
    ],
  };

  return (
    <PermissionGate
      permission="MANAGE_ROLES"
      fallback={<ApiError error={{ status: 403 }} />}
    >
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <ModalButton
          label={t('pageHeader.addRole')}
          view={<CreateRole />}
          customSize="1200px"
        />
      </PageHeader>
      <RolesGrid />
      <UsersTable />
    </PermissionGate>
  );
}
