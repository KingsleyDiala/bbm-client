import { accountApi } from "@/utils/api-core";
import { AxiosResponse } from "axios";

// Type for Permission
export type TPermission = {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
};

// Type for Permission grouped by category
export type TPermissionGroup = {
  category: string;
  permissions: TPermission[];
};

// Type for Role with permissions
export type TRole = {
  id: string;
  name: string;
  description: string | null;
  is_system: boolean;
  user_count: number;
  permissions: TPermission[];
};

// Type for create role payload
export type TCreateRoleData = {
  name: string;
  description?: string;
  permission_ids: string[];
};

// Type for update role payload
export type TUpdateRoleData = {
  name?: string;
  description?: string;
  permission_ids?: string[];
};

// API response types
export type TRolesResponse = {
  success: boolean;
  data: TRole[];
};

export type TRoleResponse = {
  success: boolean;
  message?: string;
  data: TRole;
};

export type TPermissionsResponse = {
  success: boolean;
  data: TPermissionGroup[] | TPermission[];
};

export type TDeleteResponse = {
  success: boolean;
  message: string;
};

// Type for assign role payload using discriminated union
// Either accountId or userId must be provided (but not both)
// If userId is provided, backend will auto-create Account if user doesn't have one
export type TAssignRoleData =
  | { accountId: string; userId?: never; roleId: string }
  | { userId: string; accountId?: never; roleId: string };

// Type for assign role response
export type TAssignRoleResponse = {
  success: boolean;
  message: string;
  data: {
    id: string;
    account_id: string;
    role_id: string;
  };
};

export const rolesApi = {
  // Get all roles with permissions and user counts
  getAll: async (): Promise<AxiosResponse<TRolesResponse>> => {
    const response = await accountApi.get("/roles");
    return response;
  },

  // Get a single role by ID
  getById: async (id: string): Promise<AxiosResponse<TRoleResponse>> => {
    const response = await accountApi.get(`/roles/${id}`);
    return response;
  },

  // Create a new custom role
  create: async (
    data: TCreateRoleData
  ): Promise<AxiosResponse<TRoleResponse>> => {
    const response = await accountApi.post("/roles", data);
    return response;
  },

  // Update a role (custom roles only)
  update: async (
    id: string,
    data: TUpdateRoleData
  ): Promise<AxiosResponse<TRoleResponse>> => {
    const response = await accountApi.patch(`/roles/${id}`, data);
    return response;
  },

  // Delete a role (custom roles only)
  delete: async (id: string): Promise<AxiosResponse<TDeleteResponse>> => {
    const response = await accountApi.delete(`/roles/${id}`);
    return response;
  },

  // Get all permissions (grouped by category by default)
  getPermissions: async (
    grouped: boolean = true
  ): Promise<AxiosResponse<TPermissionsResponse>> => {
    const response = await accountApi.get("/roles/permissions", {
      grouped: grouped.toString(),
    });
    return response;
  },

  // Assign role to a user (account)
  assignRole: async (
    data: TAssignRoleData
  ): Promise<AxiosResponse<TAssignRoleResponse>> => {
    const response = await accountApi.post("/roles/assign", data);
    return response;
  },

  // Unassign role from a user (account)
  unassignRole: async (
    data: TAssignRoleData
  ): Promise<AxiosResponse<TDeleteResponse>> => {
    const response = await accountApi.post("/roles/remove", data);
    return response;
  },
};
