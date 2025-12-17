import dynamic from 'next/dynamic';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import FileStats from '@/app/shared/file/manager/file-stats';
import { metaObject } from '@/config/site.config';
import UploadButton from '@/app/shared/upload-button';
import PageLayout from '@/app/(dashboard)/file-manager/page-layout';
import { getTranslations } from 'next-intl/server';
const FileUpload = dynamic(() => import('@/app/shared/file-upload'), {
  ssr: false,
});

export async function generateMetadata() {
  const t = await getTranslations('common');
  return metaObject(t('fileManager.title'));
}

const getPageHeader = async () => {
  const t = await getTranslations('common');
  return {
    title: t('fileManager.title'),
    breadcrumb: [
      {
        href: routes.eCommerce.dashboard,
        name: 'Home',
      },
      {
        href: routes.file.dashboard,
        name: t('fileManager.title'),
      },
      {
        name: t('fileManager.list'),
      },
    ],
  };
};

export default async function FileListPage() {
  const pageHeader = await getPageHeader();
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <UploadButton modalView={<FileUpload accept="all" />} />
      </PageHeader>

      <FileStats className="mb-6 @5xl:mb-8 @7xl:mb-11" />
      <PageLayout />
    </>
  );
}
