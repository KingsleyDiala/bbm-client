'use client';

import { Badge } from '@/components/ui/badge';
import { useLayout } from '@/hooks/use-layout';
import cn from '@/utils/class-names';

export default function GetStatusBadge(status: string) {
  const { layout } = useLayout();

  switch (status.toLowerCase()) {
    case 'update':
      return (
        <Badge
          color="success"
          variant="flat"
          size="sm"
          className={cn(
            'border border-green px-2 py-0.5 font-lexend text-xs font-normal capitalize tracking-wider dark:bg-green dark:bg-opacity-40 dark:text-gray-900 dark:text-opacity-90 dark:backdrop-blur',
            layout === 'helium'
              ? 'bg-green bg-opacity-40 text-gray-0 text-opacity-90 backdrop-blur group-hover:bg-opacity-100 group-hover:text-opacity-100 dark:text-gray-900'
              : 'bg-opacity-50'
          )}
        >
          {status}
        </Badge>
      );
    default:
      return (
        <Badge
          color="danger"
          variant="flat"
          size="sm"
          className={cn(
            'border border-red px-2 py-0.5 font-lexend text-xs font-normal capitalize tracking-wider dark:bg-red dark:bg-opacity-40 dark:text-gray-900 dark:text-opacity-90 dark:backdrop-blur',
            layout === 'helium'
              ? 'bg-red bg-opacity-40 text-gray-0 text-opacity-90 backdrop-blur group-hover:bg-opacity-100 group-hover:text-opacity-100 dark:text-gray-900'
              : 'bg-opacity-50'
          )}
        >
          {status}
        </Badge>
      );
  }
}
