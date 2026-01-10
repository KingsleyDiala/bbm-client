import { ApiCore } from '@/utils/api-core';

const api = ApiCore;

// Note: ApiCore already has baseURL configured via apiClient
// Browser uses /api/proxy, server uses NEXT_PUBLIC_API_URL - just use paths
export const externalAPI = {
  getCountries: async (params?: any) => {
    const response = await api.get(`/countries`, params);
    return response;
  },
};
