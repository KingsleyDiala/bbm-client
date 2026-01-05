import { useQuery, useMutation, useQueryClient } from "react-query";
import toast from "react-hot-toast";
import { AxiosError } from "axios";
import {
  rolesApi,
  TRole,
  TPermission,
  TPermissionGroup,
  TCreateRoleData,
  TUpdateRoleData,
  TAssignRoleData,
} from "@/data/api/helper/roles";
import { QUERY_KEYS } from "@/config/query-config";
import { useTranslations } from "next-intl";

/**
 * Helper to extract API error message with fallback
 */
const getErrorMessage = (error: unknown, fallback: string): string => {
  if (error instanceof AxiosError) {
    return error.response?.data?.message || error.message || fallback;
  }
  if (error instanceof Error) {
    return error.message || fallback;
  }
  return fallback;
};

/**
 * Helper to extract API success message with fallback
 */
const getSuccessMessage = (
  response: { message?: string },
  fallback: string
): string => {
  return response?.message || fallback;
};

// ============================================================================
// QUERY HOOKS
// ============================================================================

/**
 * Hook to fetch all roles with permissions and user counts
 */
export const useRoles = () => {
  const t = useTranslations("roles");

  return useQuery<TRole[], Error>(
    [QUERY_KEYS.ROLES],
    async () => {
      const response = await rolesApi.getAll();
      return response.data.data || [];
    },
    {
      staleTime: 60000, // 1 minute
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.fetchFailed"));
        toast.error(message);
        console.error("Error fetching roles:", message);
      },
    }
  );
};

/**
 * Hook to fetch a single role by ID
 */
export const useRole = (id: string | undefined) => {
  const t = useTranslations("roles");

  return useQuery<TRole, Error>(
    [QUERY_KEYS.ROLES, id],
    async () => {
      if (!id) throw new Error("Role ID is required");
      const response = await rolesApi.getById(id);
      return response.data.data;
    },
    {
      enabled: !!id,
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.fetchFailed"));
        console.error("Error fetching role:", message);
      },
    }
  );
};

/**
 * Hook to fetch all permissions (grouped by category by default)
 */
export const usePermissions = (grouped: boolean = true) => {
  const t = useTranslations("roles");

  return useQuery<TPermissionGroup[] | TPermission[], Error>(
    [QUERY_KEYS.PERMISSIONS, grouped ? "grouped" : "flat"],
    async () => {
      const response = await rolesApi.getPermissions(grouped);
      return response.data.data || [];
    },
    {
      staleTime: 5 * 60 * 1000, // 5 minutes - permissions don't change often
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.fetchFailed"));
        toast.error(message);
        console.error("Error fetching permissions:", message);
      },
    }
  );
};

/**
 * Hook to fetch permissions grouped by category
 */
export const useGroupedPermissions = () => {
  return usePermissions(true) as ReturnType<
    typeof useQuery<TPermissionGroup[], Error>
  >;
};

/**
 * Hook to fetch flat list of permissions
 */
export const useFlatPermissions = () => {
  return usePermissions(false) as ReturnType<
    typeof useQuery<TPermission[], Error>
  >;
};

// ============================================================================
// MUTATION HOOKS
// ============================================================================

/**
 * Hook to create a new custom role
 */
export const useCreateRole = () => {
  const t = useTranslations("roles");
  const queryClient = useQueryClient();

  return useMutation<TRole, Error, TCreateRoleData>(
    async (data) => {
      const response = await rolesApi.create(data);
      return response.data.data;
    },
    {
      onSuccess: () => {
        toast.success(
          getSuccessMessage(
            { message: t("success.created") },
            t("success.created")
          )
        );

        queryClient.invalidateQueries([QUERY_KEYS.ROLES]);
      },
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.createFailed"));
        toast.error(message);
        console.error("Error creating role:", message);
      },
    }
  );
};

/**
 * Hook to update a role (custom roles only)
 */
export const useUpdateRole = () => {
  const t = useTranslations("roles");
  const queryClient = useQueryClient();

  return useMutation<TRole, Error, { id: string; data: TUpdateRoleData }>(
    async ({ id, data }) => {
      const response = await rolesApi.update(id, data);
      return response.data.data;
    },
    {
      onSuccess: (_, { id }) => {
        toast.success(
          getSuccessMessage(
            { message: t("success.updated") },
            t("success.updated")
          )
        );

        queryClient.invalidateQueries([QUERY_KEYS.ROLES]);
        queryClient.invalidateQueries([QUERY_KEYS.ROLES, id]);
      },
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.updateFailed"));
        toast.error(message);
        console.error("Error updating role:", message);
      },
    }
  );
};

/**
 * Hook to delete a role (custom roles only)
 */
export const useDeleteRole = () => {
  const t = useTranslations("roles");
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>(
    async (id) => {
      await rolesApi.delete(id);
    },
    {
      onSuccess: () => {
        toast.success(
          getSuccessMessage(
            { message: t("success.deleted") },
            t("success.deleted")
          )
        );

        queryClient.invalidateQueries([QUERY_KEYS.ROLES]);
      },
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.deleteFailed"));
        toast.error(message);
        console.error("Error deleting role:", message);
      },
    }
  );
};

/**
 * Hook to assign a role to a user
 */
export const useAssignRole = () => {
  const t = useTranslations("roles");
  const queryClient = useQueryClient();

  return useMutation<void, Error, TAssignRoleData>(
    async (data) => {
      await rolesApi.assignRole(data);
    },
    {
      onSuccess: () => {
        toast.success(
          getSuccessMessage(
            { message: t("success.userAdded") },
            t("success.userAdded")
          )
        );

        queryClient.invalidateQueries([QUERY_KEYS.ROLES]);
      },
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.assignFailed"));
        toast.error(message);
        console.error("Error assigning role:", message);
      },
    }
  );
};

export const useUnassignRole = () => {
  const t = useTranslations("roles");
  const queryClient = useQueryClient();

  return useMutation<void, Error, TAssignRoleData>(
    async (data) => {
      await rolesApi.unassignRole(data);
    },
    {
      onSuccess: () => {
        toast.success(
          getSuccessMessage(
            { message: t("success.userRemoved") },
            t("success.userRemoved")
          )
        );

        queryClient.invalidateQueries([QUERY_KEYS.ROLES]);
        queryClient.invalidateQueries([QUERY_KEYS.USERS]);
      },
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.unassignFailed"));
        toast.error(message);
        console.error("Error removing role:", message);
      },
    }
  );
};
