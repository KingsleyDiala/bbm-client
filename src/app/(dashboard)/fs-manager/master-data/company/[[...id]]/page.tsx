import CompanySettingsView from '@/app/shared/master-data/company-settings-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Unternehmenseinstellungen'),
};

interface PageProps {
  params: Promise<{ id?: string[] }>;
}

export default async function CompanySettingsPage({ params }: PageProps) {
  const { id } = await params;
  // Extract tab from the optional catch-all route: /company/[tab]
  const tab = id?.[0] || 'basic';

  return <CompanySettingsView initialTab={tab} />;
}
