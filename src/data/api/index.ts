import { ApiCore } from '@/utils/api-core';

const api = new ApiCore();

export const externalAPI = {
  getCountries: async (params?: any) => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/countries`,
      params
    );
    return response;
  },
};
