'use client';

import { useCallback, useEffect } from 'react';
import {
  useQuery,
  useMutation,
  useQueryClient,
  UseMutationResult,
} from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useTranslations } from 'next-intl';
import { AxiosError } from 'axios';
import {
  contactApi,
  TContact,
  TContactListItem,
  TContactListParams,
  TCreateContactInput,
  TUpdateContactInput,
  TContactTag,
  TCreateTagInput,
  TUpdateTagInput,
  TTagFilters,
  TEntityLinkInput,
  TGuardianLinkInput,
  TDuplicateCheckResponse,
} from '@/data/api/helper/fahrschule/contact';
import useContactStore from 'store/fs-manager/contacts';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

// =============================================================================
// Query Keys
// =============================================================================

export const contactQueryKeys = {
  all: ['contacts'] as const,
  lists: () => [...contactQueryKeys.all, 'list'] as const,
  list: (params?: TContactListParams) =>
    [...contactQueryKeys.lists(), params] as const,
  details: () => [...contactQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...contactQueryKeys.details(), id] as const,
  stats: (branchId?: string) =>
    [...contactQueryKeys.all, 'stats', branchId] as const,

  // Tags
  tags: () => [...contactQueryKeys.all, 'tags'] as const,
  tagList: (params?: TTagFilters) =>
    [...contactQueryKeys.tags(), params] as const,
  tagDetail: (id: string) => [...contactQueryKeys.tags(), id] as const,
};

// =============================================================================
// Error Handler
// =============================================================================

type ApiError = AxiosError<{ message?: string }>;

const getErrorMessage = (error: ApiError, fallback: string): string => {
  return error.response?.data?.message || error.message || fallback;
};

// =============================================================================
// Contact Hooks
// =============================================================================

/**
 * Hook to fetch contacts list with pagination and filtering
 */
export function useContacts(params?: TContactListParams) {
  const { setContacts, setIsLoading, setError } = useContactStore();

  const query = useQuery({
    queryKey: contactQueryKeys.list(params),
    queryFn: async () => {
      const response = await contactApi.getAll(params);
      return response.data;
    },
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: false,
  });

  // Handle state updates in useEffect (React Query v5 pattern)
  useEffect(() => {
    if (query.data) {
      setContacts(query.data.data);
      setError(null);
    }
    if (query.error) {
      setError(
        getErrorMessage(query.error as ApiError, 'Failed to load contacts')
      );
    }
    setIsLoading(query.isLoading);
  }, [
    query.data,
    query.error,
    query.isLoading,
    setContacts,
    setError,
    setIsLoading,
  ]);

  return query;
}

/**
 * Hook to fetch a single contact by ID
 */
export function useContact(id: string) {
  const { setSelectedContact } = useContactStore();

  const query = useQuery({
    queryKey: contactQueryKeys.detail(id),
    queryFn: async () => {
      const response = await contactApi.getOne(id);
      return response.data.data;
    },
    enabled: !!id,
    staleTime: 30000,
  });

  // Handle state updates in useEffect
  useEffect(() => {
    if (query.data) {
      setSelectedContact(query.data);
    }
  }, [query.data, setSelectedContact]);

  return query;
}

/**
 * Hook to create a new contact
 */
export function useCreateContact(): UseMutationResult<
  TContact,
  ApiError,
  TCreateContactInput
> {
  const queryClient = useQueryClient();
  const t = useTranslations('common');
  const { addContact, setIsFormOpen, setSelectedContactId } = useContactStore();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async (data: TCreateContactInput) => {
      const response = await contactApi.create(data);
      return response.data.data;
    },
    onSuccess: (data) => {
      toast.success(t('toast.success.created'));
      // Add to local store
      addContact(data as TContactListItem);
      // Invalidate list queries
      queryClient.invalidateQueries({ queryKey: contactQueryKeys.lists() });
      queryClient.invalidateQueries({ queryKey: contactQueryKeys.stats() });
      // Close form and select new contact
      setIsFormOpen(false);
      setSelectedContactId(data.id);
    },
    onError: (error: ApiError) => {
      showError(getErrorMessage(error, t('toast.errors.createFailed')), {
        title: t('error'),
      });
    },
  });
}

/**
 * Hook to update an existing contact
 */
export function useUpdateContact(): UseMutationResult<
  TContact,
  ApiError,
  { id: string; data: TUpdateContactInput }
> {
  const queryClient = useQueryClient();
  const t = useTranslations('common');
  const { updateContact, setIsFormOpen, setSelectedContact } =
    useContactStore();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: TUpdateContactInput;
    }) => {
      const response = await contactApi.update(id, data);
      return response.data.data;
    },
    onSuccess: (data) => {
      toast.success(t('toast.success.updated'));
      // Update local store
      updateContact(data as TContactListItem);
      setSelectedContact(data);
      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: contactQueryKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: contactQueryKeys.detail(data.id),
      });
      // Close form
      setIsFormOpen(false);
    },
    onError: (error: ApiError) => {
      showError(getErrorMessage(error, t('toast.errors.updateFailed')), {
        title: t('error'),
      });
    },
  });
}

/**
 * Hook to delete a single contact
 */
export function useDeleteContact(): UseMutationResult<void, ApiError, string> {
  const queryClient = useQueryClient();
  const t = useTranslations('common');
  const { removeContact } = useContactStore();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async (id: string) => {
      await contactApi.delete(id);
    },
    onSuccess: (_, id) => {
      toast.success(t('toast.success.deleted'));
      removeContact(id);
      queryClient.invalidateQueries({ queryKey: contactQueryKeys.lists() });
      queryClient.invalidateQueries({ queryKey: contactQueryKeys.stats() });
    },
    onError: (error: ApiError) => {
      showError(getErrorMessage(error, t('toast.errors.deleteFailed')), {
        title: t('error'),
      });
    },
  });
}

/**
 * Hook to delete multiple contacts
 */
export function useBulkDeleteContacts(): UseMutationResult<
  { deletedCount: number },
  ApiError,
  string[]
> {
  const queryClient = useQueryClient();
  const t = useTranslations('common');
  const { removeContacts } = useContactStore();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async (ids: string[]) => {
      const response = await contactApi.bulkDelete(ids);
      return response.data.data;
    },
    onSuccess: (data, ids) => {
      toast.success(
        t('toast.success.deletedCount', { count: data.deletedCount })
      );
      removeContacts(ids);
      queryClient.invalidateQueries({ queryKey: contactQueryKeys.lists() });
      queryClient.invalidateQueries({ queryKey: contactQueryKeys.stats() });
    },
    onError: (error: ApiError) => {
      showError(getErrorMessage(error, t('toast.errors.deleteFailed')), {
        title: t('error'),
      });
    },
  });
}

/**
 * Hook to toggle favorite status
 */
export function useToggleFavorite(): UseMutationResult<
  TContact,
  ApiError,
  string
> {
  const queryClient = useQueryClient();
  const { updateContact, setSelectedContact, selectedContact } =
    useContactStore();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await contactApi.toggleFavorite(id);
      return response.data.data;
    },
    onSuccess: (data) => {
      updateContact(data as TContactListItem);
      if (selectedContact?.id === data.id) {
        setSelectedContact(data);
      }
      queryClient.invalidateQueries({ queryKey: contactQueryKeys.lists() });
      queryClient.invalidateQueries({ queryKey: contactQueryKeys.stats() });
    },
    onError: (error: ApiError) => {
      // Silent fail for favorite toggle
      console.error('Failed to toggle favorite:', error);
    },
  });
}

/**
 * Hook to get contact statistics
 */
export function useContactStats(branchId?: string) {
  return useQuery({
    queryKey: contactQueryKeys.stats(branchId),
    queryFn: async () => {
      const response = await contactApi.getStats(branchId);
      return response.data.data;
    },
    staleTime: 60000, // 1 minute
  });
}

/**
 * Hook to check for duplicate contacts
 */
export function useCheckDuplicates(): UseMutationResult<
  TDuplicateCheckResponse,
  ApiError,
  { first_name: string; last_name: string; emails?: string[] }
> {
  return useMutation({
    mutationFn: async (data) => {
      const response = await contactApi.checkDuplicates(data);
      return response.data.data;
    },
  });
}

// =============================================================================
// Entity Link Hooks
// =============================================================================

/**
 * Hook to add an entity link to a contact
 */
export function useAddEntityLink(): UseMutationResult<
  TContact,
  ApiError,
  { contactId: string; link: TEntityLinkInput }
> {
  const queryClient = useQueryClient();
  const t = useTranslations('common');
  const { setSelectedContact } = useContactStore();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({ contactId, link }) => {
      const response = await contactApi.addEntityLink(contactId, link);
      return response.data.data;
    },
    onSuccess: (data) => {
      toast.success(t('toast.success.linkAdded'));
      setSelectedContact(data);
      queryClient.invalidateQueries({
        queryKey: contactQueryKeys.detail(data.id),
      });
    },
    onError: (error: ApiError) => {
      showError(getErrorMessage(error, t('toast.errors.linkFailed')), {
        title: t('error'),
      });
    },
  });
}

/**
 * Hook to remove an entity link from a contact
 */
export function useRemoveEntityLink(): UseMutationResult<
  TContact,
  ApiError,
  { contactId: string; linkId: string }
> {
  const queryClient = useQueryClient();
  const t = useTranslations('common');
  const { setSelectedContact } = useContactStore();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({ contactId, linkId }) => {
      const response = await contactApi.removeEntityLink(contactId, linkId);
      return response.data.data;
    },
    onSuccess: (data) => {
      toast.success(t('toast.success.linkRemoved'));
      setSelectedContact(data);
      queryClient.invalidateQueries({
        queryKey: contactQueryKeys.detail(data.id),
      });
    },
    onError: (error: ApiError) => {
      showError(getErrorMessage(error, t('toast.errors.removeLinkFailed')), {
        title: t('error'),
      });
    },
  });
}

// =============================================================================
// Guardian Link Hooks
// =============================================================================

/**
 * Hook to add a guardian link to a contact
 */
export function useAddGuardianLink(): UseMutationResult<
  TContact,
  ApiError,
  { contactId: string; link: TGuardianLinkInput }
> {
  const queryClient = useQueryClient();
  const t = useTranslations('common');
  const { setSelectedContact } = useContactStore();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({ contactId, link }) => {
      const response = await contactApi.addGuardianLink(contactId, link);
      return response.data.data;
    },
    onSuccess: (data) => {
      toast.success(t('toast.success.guardianAdded'));
      setSelectedContact(data);
      queryClient.invalidateQueries({
        queryKey: contactQueryKeys.detail(data.id),
      });
    },
    onError: (error: ApiError) => {
      showError(getErrorMessage(error, t('toast.errors.guardianFailed')), {
        title: t('error'),
      });
    },
  });
}

/**
 * Hook to remove a guardian link from a contact
 */
export function useRemoveGuardianLink(): UseMutationResult<
  TContact,
  ApiError,
  { contactId: string; linkId: string }
> {
  const queryClient = useQueryClient();
  const t = useTranslations('common');
  const { setSelectedContact } = useContactStore();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({ contactId, linkId }) => {
      const response = await contactApi.removeGuardianLink(contactId, linkId);
      return response.data.data;
    },
    onSuccess: (data) => {
      toast.success(t('toast.success.guardianRemoved'));
      setSelectedContact(data);
      queryClient.invalidateQueries({
        queryKey: contactQueryKeys.detail(data.id),
      });
    },
    onError: (error: ApiError) => {
      showError(
        getErrorMessage(error, t('toast.errors.removeGuardianFailed')),
        { title: t('error') }
      );
    },
  });
}

// =============================================================================
// Tag Hooks
// =============================================================================

/**
 * Hook to fetch all tags
 */
export function useContactTags(params?: TTagFilters) {
  const { setTags } = useContactStore();

  const query = useQuery({
    queryKey: contactQueryKeys.tagList(params),
    queryFn: async () => {
      const response = await contactApi.tags.getAll(params);
      return response.data.data;
    },
    staleTime: 60000, // 1 minute
  });

  // Handle state updates in useEffect
  useEffect(() => {
    if (query.data) {
      setTags(query.data);
    }
  }, [query.data, setTags]);

  return query;
}

/**
 * Hook to create a new tag
 */
export function useCreateTag(): UseMutationResult<
  TContactTag,
  ApiError,
  TCreateTagInput
> {
  const queryClient = useQueryClient();
  const t = useTranslations('common');
  const { addTag } = useContactStore();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async (data: TCreateTagInput) => {
      const response = await contactApi.tags.create(data);
      return response.data.data;
    },
    onSuccess: (data) => {
      toast.success(t('toast.success.tagCreated'));
      addTag(data);
      queryClient.invalidateQueries({ queryKey: contactQueryKeys.tags() });
    },
    onError: (error: ApiError) => {
      showError(getErrorMessage(error, t('toast.errors.tagCreateFailed')), {
        title: t('error'),
      });
    },
  });
}

/**
 * Hook to update a tag
 */
export function useUpdateTag(): UseMutationResult<
  TContactTag,
  ApiError,
  { id: string; data: TUpdateTagInput }
> {
  const queryClient = useQueryClient();
  const t = useTranslations('common');
  const { updateTag } = useContactStore();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({ id, data }) => {
      const response = await contactApi.tags.update(id, data);
      return response.data.data;
    },
    onSuccess: (data) => {
      toast.success(t('toast.success.tagUpdated'));
      updateTag(data);
      queryClient.invalidateQueries({ queryKey: contactQueryKeys.tags() });
    },
    onError: (error: ApiError) => {
      showError(getErrorMessage(error, t('toast.errors.tagUpdateFailed')), {
        title: t('error'),
      });
    },
  });
}

/**
 * Hook to delete a tag
 */
export function useDeleteTag(): UseMutationResult<
  TContactTag,
  ApiError,
  string
> {
  const queryClient = useQueryClient();
  const t = useTranslations('common');
  const { removeTag } = useContactStore();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await contactApi.tags.delete(id);
      return response.data.data;
    },
    onSuccess: (data) => {
      toast.success(t('toast.success.tagDeleted'));
      removeTag(data.id);
      queryClient.invalidateQueries({ queryKey: contactQueryKeys.tags() });
      queryClient.invalidateQueries({ queryKey: contactQueryKeys.lists() });
    },
    onError: (error: ApiError) => {
      showError(getErrorMessage(error, t('toast.errors.tagDeleteFailed')), {
        title: t('error'),
      });
    },
  });
}

/**
 * Hook to set tags for a contact
 */
export function useSetContactTags(): UseMutationResult<
  void,
  ApiError,
  { contactId: string; tagIds: string[] }
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ contactId, tagIds }) => {
      await contactApi.setTags(contactId, tagIds);
    },
    onSuccess: (_, { contactId }) => {
      queryClient.invalidateQueries({
        queryKey: contactQueryKeys.detail(contactId),
      });
      queryClient.invalidateQueries({ queryKey: contactQueryKeys.lists() });
    },
  });
}

/**
 * Hook to create predefined tags
 */
export function useCreatePredefinedTags() {
  const queryClient = useQueryClient();
  const t = useTranslations('common');
  const { setTags, tags } = useContactStore();
  const { showError, showInfo } = useFeedbackModal();

  return useMutation({
    mutationFn: async (branchId?: string) => {
      const response = await contactApi.tags.createPredefined(branchId);
      return response.data.data;
    },
    onSuccess: (data) => {
      if (data.length > 0) {
        toast.success(t('toast.success.predefinedTagsCreated'));
        setTags([...tags, ...data]);
        queryClient.invalidateQueries({ queryKey: contactQueryKeys.tags() });
      } else {
        showInfo(t('toast.info.tagsAlreadyExist'), { title: t('info') });
      }
    },
    onError: (error: ApiError) => {
      showError(
        getErrorMessage(error, t('toast.errors.predefinedTagsFailed')),
        { title: t('error') }
      );
    },
  });
}

// =============================================================================
// Linked Customers Hooks
// =============================================================================

/**
 * Hook to fetch customers linked to a contact
 */
export function useContactLinkedCustomers(contactId: string | undefined) {
  return useQuery({
    queryKey: [
      ...contactQueryKeys.detail(contactId || ''),
      'customers',
    ] as const,
    queryFn: async () => {
      if (!contactId) throw new Error('Contact ID is required');
      const response = await contactApi.getLinkedCustomers(contactId);
      return response.data.data;
    },
    enabled: !!contactId,
    staleTime: 30000,
  });
}

// =============================================================================
// Convenience Hook - Combined Access
// =============================================================================

/**
 * Combined hook for contacts with common operations
 */
export function useContactsApi(params?: TContactListParams) {
  const contactsQuery = useContacts(params);
  const tagsQuery = useContactTags();
  const createContactMutation = useCreateContact();
  const updateContactMutation = useUpdateContact();
  const deleteContactMutation = useDeleteContact();
  const toggleFavoriteMutation = useToggleFavorite();

  return {
    // Queries
    contacts: contactsQuery.data?.data || [],
    pagination: contactsQuery.data?.pagination,
    tags: tagsQuery.data || [],
    isLoading: contactsQuery.isLoading || tagsQuery.isLoading,
    isError: contactsQuery.isError || tagsQuery.isError,
    error: contactsQuery.error || tagsQuery.error,

    // Mutations
    createContact: createContactMutation.mutateAsync,
    updateContact: updateContactMutation.mutateAsync,
    deleteContact: deleteContactMutation.mutateAsync,
    toggleFavorite: toggleFavoriteMutation.mutateAsync,

    // Mutation states
    isCreating: createContactMutation.isPending,
    isUpdating: updateContactMutation.isPending,
    isDeleting: deleteContactMutation.isPending,

    // Refetch
    refetch: useCallback(() => {
      contactsQuery.refetch();
      tagsQuery.refetch();
    }, [contactsQuery, tagsQuery]),
  };
}
