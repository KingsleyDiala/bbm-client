'use client';

import { useMemo } from 'react';
import { useAuth } from '@/hooks/use-auth';
import {
  ENTITY_PERMISSIONS,
  EntityType,
} from '@/components/auth/protected-actions';

/**
 * Hook to get CRUD permission checks for a specific entity type.
 *
 * This hook simplifies permission checking in table components by providing
 * pre-computed boolean flags for each CRUD operation.
 *
 * @param entity - The entity type to check permissions for
 * @returns Object with canCreate, canRead, canUpdate, canDelete booleans
 *
 * @example
 * ```tsx
 * // In a table component
 * function StudentTable() {
 *   const { canCreate, canUpdate, canDelete } = useEntityPermissions('students');
 *
 *   const columns = getColumns({
 *     onEdit: canUpdate ? handleEdit : undefined,
 *     onDelete: canDelete ? handleDelete : undefined,
 *   });
 *
 *   return (
 *     <>
 *       {canCreate && <CreateButton />}
 *       <Table columns={columns} />
 *     </>
 *   );
 * }
 * ```
 */
export function useEntityPermissions(entity: EntityType) {
  const { can } = useAuth();

  return useMemo(() => {
    const permissions = ENTITY_PERMISSIONS[entity];

    if (!permissions) {
      console.warn(`No permissions defined for entity: ${entity}`);
      return {
        canCreate: false,
        canRead: false,
        canUpdate: false,
        canDelete: false,
      };
    }

    return {
      canCreate: permissions.create
        ? can.hasPermission(permissions.create)
        : false,
      canRead: permissions.read ? can.hasPermission(permissions.read) : false,
      canUpdate: permissions.update
        ? can.hasPermission(permissions.update)
        : false,
      canDelete: permissions.delete
        ? can.hasPermission(permissions.delete)
        : false,
    };
  }, [entity, can]);
}

/**
 * Hook to check multiple entity permissions at once.
 *
 * Useful when a component needs to check permissions for multiple entity types.
 *
 * @param entities - Array of entity types to check permissions for
 * @returns Object mapping entity types to their permission flags
 *
 * @example
 * ```tsx
 * const permissions = useMultipleEntityPermissions(['students', 'instructors']);
 * // permissions.students.canCreate, permissions.instructors.canUpdate, etc.
 * ```
 */
export function useMultipleEntityPermissions<T extends EntityType>(
  entities: T[]
) {
  const { can } = useAuth();

  return useMemo(() => {
    const result: Record<
      T,
      {
        canCreate: boolean;
        canRead: boolean;
        canUpdate: boolean;
        canDelete: boolean;
      }
    > = {} as Record<
      T,
      {
        canCreate: boolean;
        canRead: boolean;
        canUpdate: boolean;
        canDelete: boolean;
      }
    >;

    for (const entity of entities) {
      const permissions = ENTITY_PERMISSIONS[entity];

      if (!permissions) {
        result[entity] = {
          canCreate: false,
          canRead: false,
          canUpdate: false,
          canDelete: false,
        };
        continue;
      }

      result[entity] = {
        canCreate: permissions.create
          ? can.hasPermission(permissions.create)
          : false,
        canRead: permissions.read ? can.hasPermission(permissions.read) : false,
        canUpdate: permissions.update
          ? can.hasPermission(permissions.update)
          : false,
        canDelete: permissions.delete
          ? can.hasPermission(permissions.delete)
          : false,
      };
    }

    return result;
  }, [entities, can]);
}

export default useEntityPermissions;
