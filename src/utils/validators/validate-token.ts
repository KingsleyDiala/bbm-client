import { ApiCore } from '../api-core';

const api = new ApiCore();

const validateToken = async (token: { token: string }): Promise<boolean> => {
  try {
    const response = await api.post('/auth/token/validate', {
      token: token.token,
    });
    return response.status === 200;
  } catch (error) {
    console.error(error);
    return false;
  }
};

export { validateToken };
