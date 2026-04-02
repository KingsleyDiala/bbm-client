import RegistrationLeadsView from '@/app/shared/website/leads/leads-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Registrierungsanfragen'),
};

export default function RegistrationLeadsPage() {
  return <RegistrationLeadsView />;
}
