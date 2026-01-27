'use client';

import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Title, Text } from 'rizzui';
import { Button } from '@/components/ui/button';
import { PiPlus } from 'react-icons/pi';
import { routes } from '@/config/routes';
import { useAuth } from '@/hooks/use-auth';
import CostEstimatesTable from './table';

export default function CostEstimatesView() {
  const router = useRouter();
  const t = useTranslations('costEstimate');
  const { can } = useAuth();

  return (
    <div className="mt-4 @container">
      {/* Header */}
      <div className="mb-9 flex items-center justify-between">
        <div>
          <Title as="h1" className="text-xl font-semibold">
            {t('title')}
          </Title>
          <Text className="text-sm text-gray-500">{t('description')}</Text>
        </div>
        {can.createCostEstimate() && (
          <Button
            color="primary"
            onClick={() =>
              router.push(routes.fsManager.finSuite.costEstimates.create)
            }
          >
            <PiPlus className="me-1.5 h-4 w-4" />
            {t('actions.create')}
          </Button>
        )}
      </div>

      {/* Table */}
      <CostEstimatesTable />
    </div>
  );
}
