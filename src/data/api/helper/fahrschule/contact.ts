import { accountApi } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import type { TBranch } from './branch';

// =============================================================================
// Enums (matching backend Prisma enums)
// =============================================================================

export enum ContactEmailLabel {
  PRIMARY = 'PRIMARY',
  WORK = 'WORK',
  PERSONAL = 'PERSONAL',
  OTHER = 'OTHER',
}

export enum ContactPhoneLabel {
  MOBILE = 'MOBILE',
  WORK = 'WORK',
  HOME = 'HOME',
  FAX = 'FAX',
  OTHER = 'OTHER',
}

export enum ContactEntityType {
  STUDENT = 'STUDENT',
  INSTRUCTOR = 'INSTRUCTOR',
  BENEFACTOR = 'BENEFACTOR',
}

export enum GuardianRelationType {
  PARENT = 'PARENT',
  GUARDIAN = 'GUARDIAN',
  LEGAL_REPRESENTATIVE = 'LEGAL_REPRESENTATIVE',
  EMERGENCY_CONTACT = 'EMERGENCY_CONTACT',
}

// =============================================================================
// Types
// =============================================================================

export type TContactEmail = {
  id: string;
  contact_id: string;
  email: string;
  label: ContactEmailLabel;
  is_primary: boolean;
  created_at: string;
  deleted_at?: string | null;
};

export type TContactPhone = {
  id: string;
  contact_id: string;
  phone: string;
  label: ContactPhoneLabel;
  is_primary: boolean;
  created_at: string;
  deleted_at?: string | null;
};

export type TContactTag = {
  id: string;
  name: string;
  color: string; // Hex color (e.g., "#FF5733")
  branch_id?: string | null;
  branch?: TBranch | null;
  created_at: string;
  deleted_at?: string | null;
  contactCount?: number;
};

export type TContactTagAssignment = {
  id: string;
  contact_id: string;
  tag_id: string;
  tag: TContactTag;
  created_at: string;
};

export type TContactEntityLink = {
  id: string;
  contact_id: string;
  entity_type: ContactEntityType;
  entity_id: string;
  relationship?: string | null;
  created_at: string;
  deleted_at?: string | null;
};

export type TContactGuardianLink = {
  id: string;
  contact_id: string;
  student_id: string;
  relationship_type: GuardianRelationType;
  is_primary: boolean;
  created_at: string;
};

export type TContact = {
  id: string;
  first_name: string;
  last_name: string;
  company?: string | null;
  position?: string | null;
  birthday?: string | null;
  notes?: string | null;
  avatar_url?: string | null;
  is_favorite: boolean;
  street?: string | null;
  city?: string | null;
  postal_code?: string | null;
  country?: string | null;
  branch_id?: string | null;
  branch?: TBranch | null;
  emails: TContactEmail[];
  phones: TContactPhone[];
  tags: TContactTagAssignment[];
  entity_links: TContactEntityLink[];
  guardian_of: TContactGuardianLink[];
  created_at: string;
  updated_at?: string | null;
  deleted_at?: string | null;
  archived_at?: string | null;
};

// List item type (lighter version for list views)
export type TContactListItem = Omit<
  TContact,
  'notes' | 'entity_links' | 'guardian_of'
>;

// Linked customer type (for displaying customers linked to a contact)
export type TLinkedCustomer = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  customer_type: 'INDIVIDUAL' | 'COMPANY';
  is_active: boolean;
  business: {
    id: string;
    name: string;
  };
};

// =============================================================================
// Input Types
// =============================================================================

export type TContactEmailInput = {
  email: string;
  label?: ContactEmailLabel;
  is_primary?: boolean;
};

export type TContactPhoneInput = {
  phone: string;
  label?: ContactPhoneLabel;
  is_primary?: boolean;
};

export type TCreateContactInput = {
  first_name: string;
  last_name: string;
  company?: string | null;
  position?: string | null;
  birthday?: string | null;
  notes?: string | null;
  avatar_url?: string | null;
  is_favorite?: boolean;
  street?: string | null;
  city?: string | null;
  postal_code?: string | null;
  country?: string | null;
  branch_id?: string | null;
  emails?: TContactEmailInput[];
  phones?: TContactPhoneInput[];
  tag_ids?: string[];
};

export type TUpdateContactInput = Partial<TCreateContactInput> & {
  emails_to_remove?: string[];
  phones_to_remove?: string[];
};

export type TCreateTagInput = {
  name: string;
  color: string;
  branch_id?: string | null;
};

export type TUpdateTagInput = Partial<TCreateTagInput>;

export type TEntityLinkInput = {
  entity_type: ContactEntityType;
  entity_id: string;
  relationship?: string;
};

export type TGuardianLinkInput = {
  student_id: string;
  relationship_type?: GuardianRelationType;
  is_primary?: boolean;
};

// =============================================================================
// Filter & Pagination Types
// =============================================================================

export type TContactFilters = {
  search?: string;
  is_favorite?: boolean;
  tag_ids?: string[];
  branch_id?: string;
  has_entity_link?: boolean;
  entity_type?: ContactEntityType;
  letter?: string; // A-Z filter
  include_archived?: boolean;
};

export type TContactListParams = TContactFilters & {
  page?: number;
  limit?: number;
  sortBy?: 'first_name' | 'last_name' | 'created_at' | 'updated_at';
  sortOrder?: 'asc' | 'desc';
};

export type TTagFilters = {
  search?: string;
  branch_id?: string;
  include_deleted?: boolean;
};

export type TPaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type TContactListResponse = {
  data: TContactListItem[];
  pagination: TPaginationMeta;
};

export type TContactStatsResponse = {
  total: number;
  favorites: number;
  withEntityLinks: number;
  byTag: Array<{
    id: string;
    name: string;
    color: string;
    count: number;
  }>;
};

export type TDuplicateCheckResponse = {
  hasDuplicates: boolean;
  duplicates: TContact[];
};

// =============================================================================
// API Response Wrapper Types (matching backend response format)
// =============================================================================

export type ApiResponse<T> = { data: T; message?: string };

// =============================================================================
// API Instance
// =============================================================================

const BASE_PATH = '/contacts';
const TAGS_PATH = `${BASE_PATH}/tags`;

export const contactApi = {
  // ==========================================================================
  // Contact CRUD
  // ==========================================================================
  getAll: async (
    params?: TContactListParams
  ): Promise<
    AxiosResponse<
      ApiResponse<TContactListItem[]> & { pagination: TPaginationMeta }
    >
  > => {
    return accountApi.get(BASE_PATH, params);
  },

  getOne: async (id: string): Promise<AxiosResponse<ApiResponse<TContact>>> => {
    return accountApi.get(`${BASE_PATH}/${id}`);
  },

  create: async (
    data: TCreateContactInput
  ): Promise<AxiosResponse<ApiResponse<TContact>>> => {
    return accountApi.post(BASE_PATH, data);
  },

  update: async (
    id: string,
    data: TUpdateContactInput
  ): Promise<AxiosResponse<ApiResponse<TContact>>> => {
    return accountApi.patch(`${BASE_PATH}/${id}`, data);
  },

  delete: async (id: string): Promise<AxiosResponse<ApiResponse<TContact>>> => {
    return accountApi.delete(`${BASE_PATH}/${id}`);
  },

  bulkDelete: async (
    ids: string[]
  ): Promise<AxiosResponse<ApiResponse<{ deletedCount: number }>>> => {
    return accountApi.post(`${BASE_PATH}/bulk-delete`, { ids });
  },

  // ==========================================================================
  // Contact Actions
  // ==========================================================================
  toggleFavorite: async (
    id: string
  ): Promise<AxiosResponse<ApiResponse<TContact>>> => {
    return accountApi.post(`${BASE_PATH}/${id}/favorite`);
  },

  // ==========================================================================
  // Entity Links
  // ==========================================================================
  addEntityLink: async (
    contactId: string,
    data: TEntityLinkInput
  ): Promise<AxiosResponse<ApiResponse<TContact>>> => {
    return accountApi.post(`${BASE_PATH}/${contactId}/links`, data);
  },

  removeEntityLink: async (
    contactId: string,
    linkId: string
  ): Promise<AxiosResponse<ApiResponse<TContact>>> => {
    return accountApi.delete(`${BASE_PATH}/${contactId}/links/${linkId}`);
  },

  // ==========================================================================
  // Guardian Links
  // ==========================================================================
  addGuardianLink: async (
    contactId: string,
    data: TGuardianLinkInput
  ): Promise<AxiosResponse<ApiResponse<TContact>>> => {
    return accountApi.post(`${BASE_PATH}/${contactId}/guardians`, data);
  },

  removeGuardianLink: async (
    contactId: string,
    linkId: string
  ): Promise<AxiosResponse<ApiResponse<TContact>>> => {
    return accountApi.delete(`${BASE_PATH}/${contactId}/guardians/${linkId}`);
  },

  // ==========================================================================
  // Tags
  // ==========================================================================
  setTags: async (
    contactId: string,
    tagIds: string[]
  ): Promise<AxiosResponse<void>> => {
    return accountApi.put(`${BASE_PATH}/${contactId}/tags`, {
      tag_ids: tagIds,
    });
  },

  // ==========================================================================
  // Statistics & Utilities
  // ==========================================================================
  getStats: async (
    branchId?: string
  ): Promise<AxiosResponse<ApiResponse<TContactStatsResponse>>> => {
    return accountApi.get(
      `${BASE_PATH}/stats`,
      branchId ? { branch_id: branchId } : undefined
    );
  },

  checkDuplicates: async (data: {
    first_name: string;
    last_name: string;
    emails?: string[];
  }): Promise<AxiosResponse<ApiResponse<TDuplicateCheckResponse>>> => {
    return accountApi.post(`${BASE_PATH}/check-duplicates`, data);
  },

  // ==========================================================================
  // Linked Customers
  // ==========================================================================
  getLinkedCustomers: async (
    contactId: string
  ): Promise<AxiosResponse<ApiResponse<TLinkedCustomer[]>>> => {
    return accountApi.get(`${BASE_PATH}/${contactId}/customers`);
  },

  // ==========================================================================
  // Tags Management
  // ==========================================================================
  tags: {
    getAll: async (
      params?: TTagFilters
    ): Promise<AxiosResponse<ApiResponse<TContactTag[]>>> => {
      return accountApi.get(`${TAGS_PATH}/all`, params);
    },

    getOne: async (
      id: string
    ): Promise<AxiosResponse<ApiResponse<TContactTag>>> => {
      return accountApi.get(`${TAGS_PATH}/${id}`);
    },

    create: async (
      data: TCreateTagInput
    ): Promise<AxiosResponse<ApiResponse<TContactTag>>> => {
      return accountApi.post(TAGS_PATH, data);
    },

    update: async (
      id: string,
      data: TUpdateTagInput
    ): Promise<AxiosResponse<ApiResponse<TContactTag>>> => {
      return accountApi.patch(`${TAGS_PATH}/${id}`, data);
    },

    delete: async (
      id: string
    ): Promise<AxiosResponse<ApiResponse<TContactTag>>> => {
      return accountApi.delete(`${TAGS_PATH}/${id}`);
    },

    bulkDelete: async (
      ids: string[]
    ): Promise<AxiosResponse<ApiResponse<{ count: number }>>> => {
      return accountApi.post(`${TAGS_PATH}/bulk-delete`, { ids });
    },

    createPredefined: async (
      branchId?: string
    ): Promise<AxiosResponse<ApiResponse<TContactTag[]>>> => {
      return accountApi.post(`${TAGS_PATH}/predefined`, {
        branch_id: branchId,
      });
    },
  },
};

export default contactApi;
