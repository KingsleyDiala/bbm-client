import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { AxiosError } from "axios";
import userApiHelper, { UserStatus, TUser } from "@/data/api/helper/user";
import { QUERY_KEYS } from "@/config/query-config";
import { useTranslations } from "next-intl";
import { useFeedbackModal } from "@/hooks/use-feedback-modal";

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

// ============================================================================
// MUTATION HOOKS
// ============================================================================

/**
 * Hook to update a user's status
 */
export const useUpdateUserStatus = () => {
  const t = useTranslations("roles");
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<
    TUser,
    Error,
    { userId: string; status: UserStatus }
  >({
    mutationFn: async ({ userId, status }) => {
      const response = await userApiHelper.update(userId, { status });
      return response.data;
    },
    onSuccess: () => {
      toast.success(t("userRegistration.success.updated"));

      // Invalidate users query to refresh the table
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.USERS] });
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        t("userRegistration.errors.updateFailed")
      );
      showError(message, { title: t("error") });
      console.error("Error updating user status:", message);
    },
  });
};
