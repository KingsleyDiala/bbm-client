'use client';

import { Badge } from '@/components/ui/badge';
import cn from '@/utils/class-names';

interface TableNewBadgeProps {
  text: string;
}

/**
 * Reusable badge component for displaying "New" status in tables
 * This component is designed to be rendered once at the parent level and reused
 * to avoid React hooks violations in table column definitions
 */
export default function TableNewBadge({ text }: TableNewBadgeProps) {
  return (
    <Badge
      color="success"
      variant="outline"
      size="sm"
      className={cn(
        'ml-2 border border-green bg-opacity-50 px-2 py-0.5 font-lexend text-xs font-normal capitalize tracking-wider text-green-900 dark:bg-green dark:bg-opacity-40 dark:text-gray-900 dark:text-opacity-90 dark:backdrop-blur',
        'bg-opacity-40 text-opacity-90 backdrop-blur group-hover:bg-opacity-100 group-hover:text-opacity-100 dark:text-gray-900'
      )}
    >
      {text}
    </Badge>
  );
}
