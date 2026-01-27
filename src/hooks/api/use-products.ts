import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import {
  productApiHelper,
  ProductType,
  ProductStatus,
  CreateProductRequest,
  UpdateProductRequest,
  CreateCategoryRequest,
  UpdateCategoryRequest,
  ListProductsResponse,
  GetProductResponse,
  ListCategoriesResponse,
} from '@/data/api/helper/standalone/product-data';

// ============================================================================
// PRODUCT QUERY HOOKS
// ============================================================================

interface UseProductsOptions {
  business_id: string;
  page?: number;
  limit?: number;
  search?: string;
  category_id?: string;
  product_type?: ProductType;
  status?: ProductStatus;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

/**
 * Hook to fetch all products
 */
export const useProducts = (options: UseProductsOptions) => {
  return useQuery<ListProductsResponse['data'], Error>({
    queryKey: [QUERY_KEYS.STANDALONE_PRODUCTS, options],
    queryFn: async () => {
      const response = await productApiHelper.getAll(options);
      return response.data.data;
    },
    enabled: !!options.business_id,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook to fetch a single product
 */
export const useProduct = (
  productId: string | undefined,
  businessId: string
) => {
  return useQuery<GetProductResponse['data'], Error>({
    queryKey: [QUERY_KEYS.STANDALONE_PRODUCT, productId, businessId],
    queryFn: async () => {
      if (!productId) throw new Error('Product ID is required');
      const response = await productApiHelper.getById(productId, businessId);
      return response.data.data;
    },
    enabled: !!productId && !!businessId,
  });
};

/**
 * Hook to fetch product categories
 */
export const useProductCategories = (
  businessId: string,
  includeChildren: boolean = true
) => {
  return useQuery<ListCategoriesResponse['data'], Error>({
    queryKey: [QUERY_KEYS.STANDALONE_CATEGORIES, businessId, includeChildren],
    queryFn: async () => {
      const response = await productApiHelper.getCategories({
        business_id: businessId,
        include_children: includeChildren,
      });
      return response.data.data;
    },
    enabled: !!businessId,
  });
};

// ============================================================================
// PRODUCT MUTATION HOOKS
// ============================================================================

/**
 * Hook to create a product
 * Note: Feedback (success/error) should be handled by the calling component
 */
export const useCreateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateProductRequest) => {
      const response = await productApiHelper.create(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_PRODUCTS],
      });
    },
  });
};

/**
 * Hook to update a product
 * Note: Feedback (success/error) should be handled by the calling component
 */
export const useUpdateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      productId,
      data,
    }: {
      productId: string;
      data: UpdateProductRequest;
    }) => {
      const response = await productApiHelper.update(productId, data);
      return response.data;
    },
    onSuccess: (_response, { productId }) => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_PRODUCTS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_PRODUCT, productId],
      });
    },
  });
};

/**
 * Hook to delete product(s) - supports single or bulk delete
 * Note: Feedback (success/error) should be handled by the calling component
 */
export const useDeleteProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      productId,
      businessId,
    }: {
      productId: string | string[];
      businessId: string;
    }) => {
      const response = await productApiHelper.delete(productId, businessId);
      return response.data;
    },
    onSuccess: async () => {
      // Invalidate and refetch all product queries immediately
      await queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_PRODUCTS],
        refetchType: 'all',
      });
    },
  });
};

// ============================================================================
// CATEGORY MUTATION HOOKS
// ============================================================================

/**
 * Hook to create a category
 * Note: Feedback (success/error) should be handled by the calling component
 */
export const useCreateCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateCategoryRequest) => {
      const response = await productApiHelper.createCategory(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_CATEGORIES],
      });
    },
  });
};

/**
 * Hook to update a category
 * Note: Feedback (success/error) should be handled by the calling component
 */
export const useUpdateCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      categoryId,
      data,
    }: {
      categoryId: string;
      data: UpdateCategoryRequest;
    }) => {
      const response = await productApiHelper.updateCategory(categoryId, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_CATEGORIES],
      });
    },
  });
};

/**
 * Hook to delete a category
 * Note: Feedback (success/error) should be handled by the calling component
 */
export const useDeleteCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      categoryId,
      businessId,
    }: {
      categoryId: string;
      businessId: string;
    }) => {
      const response = await productApiHelper.deleteCategory(
        categoryId,
        businessId
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_CATEGORIES],
      });
    },
  });
};
