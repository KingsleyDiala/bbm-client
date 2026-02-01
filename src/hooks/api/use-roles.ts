import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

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
  return useQuery<TRole[], Error>({
    queryKey: [QUERY_KEYS.ROLES],
    queryFn: async () => {
      const response = await rolesApi.getAll();
      return response.data.data || [];
    },
    staleTime: 60000, // 1 minute
  });
};

/**
 * Hook to fetch a single role by ID
 */
export const useRole = (id: string | undefined) => {
  return useQuery<TRole, Error>({
    queryKey: [QUERY_KEYS.ROLES, id],
    queryFn: async () => {
      if (!id) throw new Error("Role ID is required");
      const response = await rolesApi.getById(id);
      return response.data.data;
    },
    enabled: !!id,
  });
};

/**
 * Hook to fetch all permissions (grouped by category by default)
 */
export const usePermissions = (grouped: boolean = true) => {
  return useQuery<TPermissionGroup[] | TPermission[], Error>({
    queryKey: [QUERY_KEYS.PERMISSIONS, grouped ? "grouped" : "flat"],
    queryFn: async () => {
      const response = await rolesApi.getPermissions(grouped);
      return response.data.data || [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes - permissions don't change often
  });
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
  const tCommon = useTranslations("common");
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<TRole, Error, TCreateRoleData>({
    mutationFn: async (data) => {
      const response = await rolesApi.create(data);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(
        getSuccessMessage(
          { message: t("success.created") },
          t("success.created")
        )
      );

      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ROLES] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t("errors.createFailed"));
      showError(message, { title: tCommon("error") });
      console.error("Error creating role:", message);
    },
  });
};

/**
 * Hook to update a role (custom roles only)
 */
export const useUpdateRole = () => {
  const t = useTranslations("roles");
  const tCommon = useTranslations("common");
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<TRole, Error, { id: string; data: TUpdateRoleData }>({
    mutationFn: async ({ id, data }) => {
      const response = await rolesApi.update(id, data);
      return response.data.data;
    },
    onSuccess: (_, { id }) => {
      toast.success(
        getSuccessMessage(
          { message: t("success.updated") },
          t("success.updated")
        )
      );

      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ROLES] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ROLES, id] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t("errors.updateFailed"));
      showError(message, { title: tCommon("error") });
      console.error("Error updating role:", message);
    },
  });
};

/**
 * Hook to delete a role (custom roles only)
 */
export const useDeleteRole = () => {
  const t = useTranslations("roles");
  const tCommon = useTranslations("common");
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await rolesApi.delete(id);
    },
    onSuccess: () => {
      toast.success(
        getSuccessMessage(
          { message: t("success.deleted") },
          t("success.deleted")
        )
      );

      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ROLES] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t("errors.deleteFailed"));
      showError(message, { title: tCommon("error") });
      console.error("Error deleting role:", message);
    },
  });
};

/**
 * Hook to assign a role to a user
 */
export const useAssignRole = () => {
  const t = useTranslations("roles");
  const tCommon = useTranslations("common");
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<void, Error, TAssignRoleData>({
    mutationFn: async (data) => {
      await rolesApi.assignRole(data);
    },
    onSuccess: () => {
      toast.success(
        getSuccessMessage(
          { message: t("success.userAdded") },
          t("success.userAdded")
        )
      );

      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ROLES] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t("errors.assignFailed"));
      showError(message, { title: tCommon("error") });
      console.error("Error assigning role:", message);
    },
  });
};

export const useUnassignRole = () => {
  const t = useTranslations("roles");
  const tCommon = useTranslations("common");
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<void, Error, TAssignRoleData>({
    mutationFn: async (data) => {
      await rolesApi.unassignRole(data);
    },
    onSuccess: () => {
      toast.success(
        getSuccessMessage(
          { message: t("success.userRemoved") },
          t("success.userRemoved")
        )
      );

      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ROLES] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.USERS] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t("errors.unassignFailed"));
      showError(message, { title: tCommon("error") });
      console.error("Error removing role:", message);
    },
  });
};
