import apiClient from '@/lib/api-client';
import { AxiosResponse } from 'axios';

// ============================================================================
// ENUMS
// ============================================================================

export enum ProductType {
  SERVICE = 'SERVICE',
  PRODUCT = 'PRODUCT',
}

export enum ProductStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  ARCHIVED = 'ARCHIVED',
}

// ============================================================================
// TYPES
// ============================================================================

export interface ProductCategory {
  id: string;
  business_id: string;
  name: string;
  description: string | null;
  parent_id: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  children?: ProductCategory[];
  parent?: ProductCategory | null;
  _count?: {
    products: number;
  };
}

export interface Product {
  id: string;
  business_id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  sku: string | null;
  product_type: ProductType;
  unit_price: number;
  tax_rate: number;
  unit: string | null;
  status: ProductStatus;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  category?: ProductCategory | null;
}

export interface ProductWithStats extends Product {
  _count?: {
    line_items: number;
  };
  total_revenue?: number;
  units_sold?: number;
}

// ============================================================================
// REQUEST TYPES
// ============================================================================

export interface CreateProductRequest {
  business_id: string;
  category_id?: string;
  name: string;
  description?: string;
  sku?: string;
  product_type?: ProductType;
  unit_price: number;
  tax_rate?: number;
  unit?: string;
}

export interface UpdateProductRequest extends Partial<CreateProductRequest> {
  business_id: string;
  status?: ProductStatus;
}

export interface CreateCategoryRequest {
  business_id: string;
  name: string;
  description?: string;
  parent_id?: string;
  sort_order?: number;
}

export interface UpdateCategoryRequest extends Partial<CreateCategoryRequest> {
  business_id: string;
  is_active?: boolean;
}

// ============================================================================
// RESPONSE TYPES
// ============================================================================

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export type GetProductResponse = ApiResponse<ProductWithStats>;

export type ListProductsResponse = ApiResponse<{
  products: ProductWithStats[];
  total: number;
  page: number;
  limit: number;
}>;

export type CreateProductResponse = ApiResponse<Product>;

export type UpdateProductResponse = ApiResponse<Product>;

export type GetCategoryResponse = ApiResponse<ProductCategory>;

export type ListCategoriesResponse = ApiResponse<{
  categories: ProductCategory[];
  total: number;
}>;

export type CreateCategoryResponse = ApiResponse<ProductCategory>;

export type UpdateCategoryResponse = ApiResponse<ProductCategory>;

// ============================================================================
// API HELPER - PRODUCTS
// ============================================================================

const BASE_URL = '/standalone/products';

export const productApiHelper = {
  /**
   * Get all products for a business
   */
  getAll: async (params: {
    business_id: string;
    page?: number;
    limit?: number;
    search?: string;
    category_id?: string;
    product_type?: ProductType;
    status?: ProductStatus;
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
  }): Promise<AxiosResponse<ListProductsResponse>> => {
    return apiClient.get(BASE_URL, { params });
  },

  /**
   * Get a single product by ID
   */
  getById: async (
    productId: string,
    businessId: string
  ): Promise<AxiosResponse<GetProductResponse>> => {
    return apiClient.get(`${BASE_URL}/${productId}`, {
      params: { business_id: businessId },
    });
  },

  /**
   * Create a new product
   */
  create: async (
    data: CreateProductRequest
  ): Promise<AxiosResponse<CreateProductResponse>> => {
    return apiClient.post(BASE_URL, data);
  },

  /**
   * Update a product
   */
  update: async (
    productId: string,
    data: UpdateProductRequest
  ): Promise<AxiosResponse<UpdateProductResponse>> => {
    return apiClient.patch(`${BASE_URL}/${productId}`, data);
  },

  /**
   * Soft delete products (supports single or multiple)
   */
  delete: async (
    productIds: string | string[],
    businessId: string
  ): Promise<AxiosResponse<ApiResponse<null>>> => {
    const ids = Array.isArray(productIds) ? productIds : [productIds];
    return apiClient.delete(BASE_URL, {
      data: { ids, business_id: businessId },
    });
  },

  /**
   * Get all categories for a business
   */
  getCategories: async (params: {
    business_id: string;
    include_children?: boolean;
  }): Promise<AxiosResponse<ListCategoriesResponse>> => {
    return apiClient.get(`${BASE_URL}/categories`, { params });
  },

  /**
   * Get a single category by ID
   */
  getCategoryById: async (
    categoryId: string,
    businessId: string
  ): Promise<AxiosResponse<GetCategoryResponse>> => {
    return apiClient.get(`${BASE_URL}/categories/${categoryId}`, {
      params: { business_id: businessId },
    });
  },

  /**
   * Create a new category
   */
  createCategory: async (
    data: CreateCategoryRequest
  ): Promise<AxiosResponse<CreateCategoryResponse>> => {
    return apiClient.post(`${BASE_URL}/categories`, data);
  },

  /**
   * Update a category
   */
  updateCategory: async (
    categoryId: string,
    data: UpdateCategoryRequest
  ): Promise<AxiosResponse<UpdateCategoryResponse>> => {
    return apiClient.put(`${BASE_URL}/categories/${categoryId}`, data);
  },

  /**
   * Soft delete a category
   */
  deleteCategory: async (
    categoryId: string,
    businessId: string
  ): Promise<AxiosResponse<ApiResponse<null>>> => {
    return apiClient.delete(`${BASE_URL}/categories/${categoryId}`, {
      params: { business_id: businessId },
    });
  },
};

// ============================================================================
// DISPLAY HELPERS
// ============================================================================

export const formatPrice = (
  amount: number,
  currency: string = 'EUR'
): string => {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency,
  }).format(amount);
};

export const formatTaxRate = (rate: number): string => {
  // Tax rate is stored as decimal (0.19 = 19%), convert to percentage for display
  const percentage = rate <= 1 ? Math.round(rate * 100) : rate;
  return `${percentage}%`;
};

export const getProductTypeLabel = (type: ProductType): string => {
  switch (type) {
    case ProductType.SERVICE:
      return 'Dienstleistung';
    case ProductType.PRODUCT:
      return 'Produkt';
    default:
      return type;
  }
};

export const PRODUCT_TYPE_OPTIONS = [
  { value: ProductType.SERVICE, label: 'Dienstleistung' },
  { value: ProductType.PRODUCT, label: 'Produkt' },
];

export const TAX_RATE_OPTIONS = [
  { value: 0, label: '0% (Steuerfrei)' },
  { value: 7, label: '7% (Ermäßigt)' },
  { value: 19, label: '19% (Standard)' },
];
