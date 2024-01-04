import { AxiosResponse } from "axios";
import { ApiCore } from "../api-core";

const api = new ApiCore();

const validateToken = async (token: { token: string }): Promise<boolean> => {
  try {
    const response = await api.create('/auth/token/validate', { token });
    return response.status === 200;
    
  } catch (error) {
    console.error(error);
    return false;
  }
};

export { validateToken };