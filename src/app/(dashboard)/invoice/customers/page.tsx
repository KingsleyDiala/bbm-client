'use client';

import { useTranslations } from 'next-intl';
import { routes } from '@/config/routes';
import { Button } from '@/components/ui/button';
import PageHeader from '@/app/shared/page-header';
import CustomerTable from '@/app/shared/standalone/customers/customer-table';
import { PiPlusBold } from 'react-icons/pi';
import { useAuth } from '@/lib/auth-context';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import CreateCustomerModal from '@/app/shared/invoice/customers/create-customer-modal';

export default function CustomersPage() {
  const t = useTranslations('standalone-invoice');
  const { user } = useAuth();
  const { openModal } = useStackedModal();
  const businessId = user?.entityId;

  const pageHeader = {
    title: t('customer.title'),
    breadcrumb: [
      {
        href: routes.eCommerce.dashboard,
        name: t('breadcrumb.home'),
      },
      {
        href: routes.invoice.home,
        name: t('title'),
      },
      {
        name: t('customer.title'),
      },
    ],
  };

  const handleCreateCustomer = () => {
    if (businessId) {
      openModal(<CreateCustomerModal businessId={businessId} />, {
        size: '4xl',
        className: 'max-w-[820px]',
      });
    }
  };

  if (!businessId) {
    return <div>{t('loading')}</div>;
  }

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <Button
            color="primary"
            onClick={handleCreateCustomer}
            className="w-full @lg:w-auto"
          >
            <PiPlusBold className="me-1.5 h-[17px] w-[17px]" />
            {t('customer.create')}
          </Button>
        </div>
      </PageHeader>

      <CustomerTable businessId={businessId} />
    </>
  );
}
