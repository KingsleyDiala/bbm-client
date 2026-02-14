import CouponTable from '@/app/shared/finsuite/coupons-template/table';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Gutscheine'),
};

export default function CouponsPage() {
  return (
    <div className="@container">
      <CouponTable className="mt-4" />
    </div>
  );
}
