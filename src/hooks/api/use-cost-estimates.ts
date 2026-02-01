import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getCostEstimates,
  getCostEstimate,
  createCostEstimate,
  updateCostEstimate,
  deleteCostEstimate,
  generateCostEstimatePdf,
  getCostEstimatePdfUrl,
  sendCostEstimate,
  getCostEstimateConversionData,
  downloadCostEstimatePdf,
  ListCostEstimatesParams,
  CreateCostEstimateInput,
  UpdateCostEstimateInput,
  SendCostEstimateInput,
} from '@/data/api/helper/fahrschule/cost-estimate-data';

// ============================================================================
// QUERY KEYS
// ============================================================================

export const COST_ESTIMATE_KEYS = {
  all: ['cost-estimates'] as const,
  lists: () => [...COST_ESTIMATE_KEYS.all, 'list'] as const,
  list: (params?: ListCostEstimatesParams) =>
    [...COST_ESTIMATE_KEYS.lists(), params] as const,
  details: () => [...COST_ESTIMATE_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...COST_ESTIMATE_KEYS.details(), id] as const,
  pdf: (id: string) => [...COST_ESTIMATE_KEYS.all, 'pdf', id] as const,
  conversion: (id: string) =>
    [...COST_ESTIMATE_KEYS.all, 'conversion', id] as const,
};

// ============================================================================
// QUERIES
// ============================================================================

/**
 * Fetch list of cost estimates with optional filters
 */
export function useCostEstimates(params?: ListCostEstimatesParams) {
  return useQuery({
    queryKey: COST_ESTIMATE_KEYS.list(params),
    queryFn: () => getCostEstimates(params),
  });
}

/**
 * Fetch a single cost estimate by ID
 */
export function useCostEstimate(id: string) {
  return useQuery({
    queryKey: COST_ESTIMATE_KEYS.detail(id),
    queryFn: () => getCostEstimate(id),
    enabled: !!id,
  });
}

/**
 * Fetch PDF URL for a cost estimate
 */
export function useCostEstimatePdfUrl(id: string) {
  return useQuery({
    queryKey: COST_ESTIMATE_KEYS.pdf(id),
    queryFn: () => getCostEstimatePdfUrl(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 5, // 5 minutes - PDFs don't change often
  });
}

/**
 * Fetch conversion data for a custom cost estimate
 */
export function useCostEstimateConversion(id: string) {
  return useQuery({
    queryKey: COST_ESTIMATE_KEYS.conversion(id),
    queryFn: () => getCostEstimateConversionData(id),
    enabled: !!id,
  });
}

// ============================================================================
// MUTATIONS
// ============================================================================

/**
 * Create a new cost estimate
 */
export function useCreateCostEstimate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateCostEstimateInput) => createCostEstimate(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: COST_ESTIMATE_KEYS.lists() });
    },
  });
}

/**
 * Update an existing cost estimate
 */
export function useUpdateCostEstimate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: UpdateCostEstimateInput;
    }) => updateCostEstimate(id, input),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({
        queryKey: COST_ESTIMATE_KEYS.detail(id),
      });
      queryClient.invalidateQueries({ queryKey: COST_ESTIMATE_KEYS.lists() });
    },
  });
}

/**
 * Delete a cost estimate
 */
export function useDeleteCostEstimate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteCostEstimate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: COST_ESTIMATE_KEYS.lists() });
    },
  });
}

/**
 * Generate PDF for a cost estimate
 */
export function useGenerateCostEstimatePdf() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => generateCostEstimatePdf(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({
        queryKey: COST_ESTIMATE_KEYS.detail(id),
      });
      queryClient.invalidateQueries({ queryKey: COST_ESTIMATE_KEYS.pdf(id) });
    },
  });
}

/**
 * Send cost estimate via email
 */
export function useSendCostEstimate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: SendCostEstimateInput }) =>
      sendCostEstimate(id, input),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({
        queryKey: COST_ESTIMATE_KEYS.detail(id),
      });
      queryClient.invalidateQueries({ queryKey: COST_ESTIMATE_KEYS.lists() });
    },
  });
}

/**
 * Download cost estimate PDF
 */
export function useDownloadCostEstimatePdf() {
  return useMutation({
    mutationFn: ({ id, filename }: { id: string; filename: string }) =>
      downloadCostEstimatePdf(id, filename),
  });
}
