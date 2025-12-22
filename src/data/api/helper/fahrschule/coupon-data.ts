import { accountApi } from '@/utils/api-core';
import type {
  TCoupon,
  TCouponRedemption,
  ValidateCouponRequest,
  ValidateCouponResponse,
  RedeemCouponRequest,
  CreateCouponRequest,
  UpdateCouponRequest,
} from './credit-transaction-data';

const API_BASE = '/fahrschule/coupons';

export const couponApiHelper = {
  /**
   * Get all coupons
   */
  getAll: async () => {
    const response = await accountApi.get(API_BASE);
    return response;
  },

  /**
   * Get coupon by ID
   */
  getById: async (id: string) => {
    const response = await accountApi.get(`${API_BASE}/${id}`);
    return response;
  },

  /**
   * Get coupon by code
   */
  getByCode: async (code: string) => {
    const response = await accountApi.get(`${API_BASE}/code/${code}`);
    return response;
  },

  /**
   * Create a new coupon
   */
  create: async (data: CreateCouponRequest) => {
    const response = await accountApi.post(API_BASE, data);
    return response;
  },

  /**
   * Update a coupon
   */
  update: async (id: string, data: UpdateCouponRequest) => {
    const response = await accountApi.put(`${API_BASE}/${id}`, data);
    return response;
  },

  /**
   * Delete a coupon (soft delete)
   */
  delete: async (id: string) => {
    const response = await accountApi.delete(`${API_BASE}/${id}`);
    return response;
  },

  /**
   * Validate a coupon for a student
   */
  validate: async (data: ValidateCouponRequest) => {
    const response = await accountApi.post(`${API_BASE}/validate`, data);
    return response;
  },

  /**
   * Redeem a coupon
   */
  redeem: async (data: RedeemCouponRequest) => {
    const response = await accountApi.post(`${API_BASE}/redeem`, data);
    return response;
  },
};

export type {
  TCoupon,
  TCouponRedemption,
  ValidateCouponRequest,
  ValidateCouponResponse,
  RedeemCouponRequest,
  CreateCouponRequest,
  UpdateCouponRequest,
};
