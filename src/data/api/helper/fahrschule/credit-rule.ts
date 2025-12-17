import { accountApi } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';

/**
 * Training Type enum values
 */
export const TRAINING_TYPES = [
  'THEORY',
  'PRACTICAL',
  'SIMULATOR',
  'SPECIAL_HIGHWAY',
  'SPECIAL_RURAL',
  'SPECIAL_NIGHT',
  'BASIC_DRIVING_TASK',
  'PRACTICE_TYPE1',
  'PRACTICE_TYPE2',
  'MANUAL_TRANSMISSION',
  'MANUAL_COMPETENCY',
  'OBSERVATION',
  'PRACTICAL_EXERCISE',
] as const;

export type TrainingType = (typeof TRAINING_TYPES)[number];

/**
 * Credit Rule Type
 * Represents a license credit rule that defines how training can be credited
 * from one class to another (e.g., prior class holder can reduce hours for new class)
 */
export type TCreditRule = {
  id: string;
  source_class_id: string;
  source_class_name?: string;
  target_class_id: string;
  target_class_name?: string;
  training_type: TrainingType;
  credit_type: 'REDUCE_HOURS' | 'REDUCE_PERCENT' | 'WAIVE';
  credit_value?: number | null;
  min_months_held?: number | null;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
  deleted_at?: string | null;
};

/**
 * Credit Rule Create/Update payload
 */
export type TCreditRulePayload = {
  source_class_id: string;
  target_class_id: string;
  training_type: TrainingType;
  credit_type: 'REDUCE_HOURS' | 'REDUCE_PERCENT' | 'WAIVE';
  credit_value?: number | null;
  min_months_held?: number | null;
  is_active?: boolean;
};

/**
 * API Response wrapper type
 */
export type TCreditRuleResponse<T> = {
  data: T;
  message?: string;
  success?: boolean;
};

/**
 * Credit Rules API data helper
 */
export const creditRulesData = {
  /**
   * Get all credit rules
   */
  getAll: async (
    params?: any
  ): Promise<AxiosResponse<TCreditRuleResponse<TCreditRule[]>>> => {
    const response = await accountApi.get(
      `/fahrschule/license-rules/credit-rules`,
      params
    );
    return response;
  },

  /**
   * Get a single credit rule by ID
   */
  getOne: async (
    id: string,
    params?: any
  ): Promise<AxiosResponse<TCreditRuleResponse<TCreditRule>>> => {
    const response = await accountApi.get(
      `/fahrschule/license-rules/credit-rules/${id}`,
      params
    );
    return response;
  },

  /**
   * Create a new credit rule
   */
  create: async (
    data: TCreditRulePayload
  ): Promise<AxiosResponse<TCreditRuleResponse<TCreditRule>>> => {
    const response = await accountApi.post(
      `/fahrschule/license-rules/credit-rules`,
      data
    );
    return response;
  },

  /**
   * Update an existing credit rule
   */
  update: async (
    id: string,
    data: Partial<TCreditRulePayload>
  ): Promise<AxiosResponse<TCreditRuleResponse<TCreditRule>>> => {
    const response = await accountApi.patch(
      `/fahrschule/license-rules/credit-rules/${id}`,
      data
    );
    return response;
  },

  /**
   * Delete a credit rule by ID (soft delete)
   */
  delete: async (
    id: string
  ): Promise<AxiosResponse<{ success: boolean; message: string }>> => {
    const response = await accountApi.delete(
      `/fahrschule/license-rules/credit-rules/${id}`
    );
    return response;
  },

  /**
   * Delete multiple credit rules by IDs
   */
  deleteMany: async (
    ids: string[]
  ): Promise<AxiosResponse<{ success: boolean; message: string }>[]> => {
    const responses = await Promise.all(
      ids.map((id) =>
        accountApi.delete(`/fahrschule/license-rules/credit-rules/${id}`)
      )
    );
    return responses;
  },
};
