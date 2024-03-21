import { ApiCore } from "@/utils/api-core";

const api = new ApiCore();

export const externalAPI = {
  getCountries: async (params?: any) => {
    const response = await api.get(`https://restcountries.com/v3.1/all`, params);
    return response;
  },
};