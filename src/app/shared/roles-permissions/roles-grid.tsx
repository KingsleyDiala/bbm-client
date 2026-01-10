'use client';

import { useTranslations } from 'next-intl';
import RoleCard from '@/app/shared/roles-permissions/role-card';
import { useRoles } from '@/hooks/api/use-roles';
import cn from '@/utils/class-names';
import { Skeleton } from '@/components/ui/skeleton';

interface RolesGridProps {
  className?: string;
  gridClassName?: string;
}

function RoleCardSkeleton() {
  return (
    <div className="rounded-lg border border-gray-200 p-6">
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-10 rounded-lg" />
        <Skeleton className="h-5 w-24" />
      </div>
      <div className="mt-4 flex items-center gap-2">
        <Skeleton className="h-4 w-32" />
      </div>
      <Skeleton className="mt-6 h-10 w-full" />
    </div>
  );
}

export default function RolesGrid({
  className,
  gridClassName,
}: RolesGridProps) {
  const t = useTranslations('roles');
  const { data: roles, isLoading, error } = useRoles();

  if (isLoading) {
    return (
      <div className={cn('@container', className)}>
        <div
          className={cn(
            'grid grid-cols-1 gap-6 @[36.65rem]:grid-cols-2 @[56rem]:grid-cols-3 @[78.5rem]:grid-cols-4 @[100rem]:grid-cols-5',
            gridClassName
          )}
        >
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <RoleCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn('@container', className)}>
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center text-red-600">
          {t('errors.fetchFailed')}
        </div>
      </div>
    );
  }

  if (!roles || roles.length === 0) {
    return (
      <div className={cn('@container', className)}>
        <div className="rounded-lg border border-gray-200 p-6 text-center text-gray-500">
          {t('empty.roles')}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('@container', className)}>
      <div
        className={cn(
          'grid grid-cols-1 gap-6 @[36.65rem]:grid-cols-2 @[56rem]:grid-cols-3 @[78.5rem]:grid-cols-4 @[100rem]:grid-cols-5',
          gridClassName
        )}
      >
        {roles.map((role) => (
          <RoleCard key={role.id} role={role} />
        ))}
      </div>
    </div>
  );
}
