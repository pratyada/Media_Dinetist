import axios, { AxiosError } from 'axios';
import authConfig from 'src/configs/auth';

export const axiosInstance = axios.create({
  baseURL: (process.env.NEXT_PUBLIC_API_URL as string | undefined) ?? '',
});

axiosInstance.interceptors.request.use((config) => {
  if (config.headers.publicApi || config.headers.Authorization) {
    return config;
  }

  const token = localStorage.getItem(authConfig.storageTokenKeyName);
  const controller = new AbortController();

  if (!token) {
    controller.abort();
    return {
      ...config,
      signal: controller.signal,
    };
  }

  config.headers.Authorization = `Bearer ${token}`;

  return config;
});

axiosInstance.interceptors.response.use(
  undefined,
  async (error: AxiosError) => {
    try {
      if (error.response?.status === 401) {
        window.localStorage.removeItem('userData');
        window.localStorage.removeItem(authConfig.storageTokenKeyName);
      }
    } catch (err) {
      window.localStorage.removeItem('userData');
      window.localStorage.removeItem(authConfig.storageTokenKeyName);
      window.location.reload();
      return Promise.reject(err);
    }
    return Promise.reject(error);
  },
);
