import { metaObject } from '@/config/site.config';
import { getLocale, getTranslations } from 'next-intl/server';
import dynamic from 'next/dynamic';

export async function generateMetadata() {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: 'common' });

  return {
    ...metaObject(t('activityLog.title')),
  };
}

const ActivityLogView = dynamic(
  () => import('@/app/shared/account-settings/activity-log/activity-log-view'),
  { ssr: false }
);

export default function ActivityLogPage() {
  return <ActivityLogView />;
}
