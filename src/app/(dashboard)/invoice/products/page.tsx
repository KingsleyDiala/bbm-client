'use client';

import { useTranslations } from 'next-intl';
import { routes } from '@/config/routes';
import { Button } from '@/components/ui/button';
import PageHeader from '@/app/shared/page-header';
import ProductTable from '@/app/shared/standalone/products/product-table';
import { PiPlusBold, PiFolders } from 'react-icons/pi';
import { useAuth } from '@/lib/auth-context';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import CreateProductModal from '@/app/shared/invoice/products/create-product-modal';
import CategoriesPanel from '@/app/shared/invoice/products/categories-panel';

export default function ProductsPage() {
  const t = useTranslations('standalone-invoice');
  const { user } = useAuth();
  const { openModal } = useStackedModal();
  const businessId = user?.entityId;

  const pageHeader = {
    title: t('product.title'),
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
        name: t('product.title'),
      },
    ],
  };

  const handleCreateProduct = () => {
    if (businessId) {
      openModal(<CreateProductModal businessId={businessId} />, {
        size: '4xl',
        className: 'max-w-[820px]',
      });
    }
  };

  const handleOpenCategories = () => {
    if (businessId) {
      openModal(<CategoriesPanel businessId={businessId} />, {
        size: 'lg',
        className: 'max-w-[600px]',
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
            variant="outline"
            className="w-full @lg:w-auto"
            onClick={handleOpenCategories}
          >
            <PiFolders className="me-1.5 h-[17px] w-[17px]" />
            {t('category.title')}
          </Button>
          <Button
            color="primary"
            className="w-full @lg:w-auto"
            onClick={handleCreateProduct}
          >
            <PiPlusBold className="me-1.5 h-[17px] w-[17px]" />
            {t('product.create')}
          </Button>
        </div>
      </PageHeader>

      <ProductTable businessId={businessId} />
    </>
  );
}
