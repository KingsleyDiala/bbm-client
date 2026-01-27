import PaymentMethodView from '@/app/shared/master-data/payment-method-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Payment Methods'),
};

export default function BranchesFormPage() {
  return <PaymentMethodView />;
}
