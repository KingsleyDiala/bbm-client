'use client';

import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { ActionIcon } from '@/components/ui/action-icon';
import { useCommonTranslation } from '@/hooks/use-translation';
import cn from '@/utils/class-names';

// Refresh icon component (you can replace this with an actual icon from your icon library)
const RefreshIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    className={cn('h-5 w-5', className)}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"
    />
  </svg>
);

interface RefreshDataButtonProps {
  /**
   * Additional CSS classes to apply to the button
   */
  className?: string;
  /**
   * Variant of the button - either 'button' for a full button or 'icon' for an icon-only button
   */
  variant?: 'button' | 'icon';
  /**
   * Optional callback to execute after data refresh is complete
   */
  onRefreshComplete?: () => void;
  /**
   * Size of the button (only applies to button variant)
   */
  size?: 'sm' | 'lg' | 'xl' | 'DEFAULT';
  /**
   * Specific query keys to refresh. If not provided, all queries will be refreshed
   */
  queryKeys?: string[];
  buttonVariant?: 'solid' | 'text' | 'flat' | 'outline' | undefined;
}

/**
 * RefreshDataButton component that triggers a global data refetch using React Query
 *
 * @param className - Additional CSS classes
 * @param variant - Button variant ('button' or 'icon')
 * @param onRefreshComplete - Callback executed after refresh completes
 * @param size - Button size (for button variant)
 * @param queryKeys - Specific query keys to refresh (optional)
 */
export default function RefreshDataButton({
  className,
  variant = 'button',
  onRefreshComplete,
  size = 'sm',
  queryKeys,
  buttonVariant,
}: RefreshDataButtonProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const queryClient = useQueryClient();
  const { t } = useCommonTranslation();

  const handleRefresh = async () => {
    try {
      setIsRefreshing(true);

      if (queryKeys && queryKeys.length > 0) {
        // Refresh specific queries
        const promises = queryKeys.map((key) =>
          queryClient.invalidateQueries({ queryKey: [key] })
        );
        await Promise.all(promises);
      } else {
        // Refresh all queries
        await queryClient.invalidateQueries();
      }

      // Optional callback after refresh
      onRefreshComplete?.();
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  if (variant === 'icon') {
    return (
      <ActionIcon
        aria-label={t('refresh')}
        variant="text"
        disabled={isRefreshing}
        onClick={handleRefresh}
        size={size}
        title={t('refresh')}
        className={cn(
          'relative h-[34px] w-[34px] shadow backdrop-blur-md dark:bg-gray-100 md:h-9 md:w-9',
          className
        )}
      >
        <RefreshIcon className={cn(isRefreshing && 'animate-spin')} />
      </ActionIcon>
    );
  }

  return (
    <Button
      onClick={handleRefresh}
      disabled={isRefreshing}
      variant={buttonVariant}
      size={size}
      className={cn('flex items-center gap-2', className)}
    >
      <RefreshIcon className={cn(isRefreshing && 'animate-spin')} />
      {isRefreshing ? t('loadingStates.refreshing') : t('refresh')}
    </Button>
  );
}

export { RefreshDataButton };
