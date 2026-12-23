import axios, {
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import store from "../redux/store";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

const parseResponseData = (data: unknown): unknown => {
  if (typeof data !== "string") {
    return data;
  }

  if (!data.trim()) {
    return null;
  }

  try {
    const parsed = JSON.parse(data);
    if (typeof parsed !== "string") {
      return parsed;
    }

    try {
      return JSON.parse(parsed);
    } catch {
      return parsed;
    }
  } catch {
    return data;
  }
};

const axiosInstance: AxiosInstance = axios.create({
  baseURL: apiBaseUrl,
  timeout: 30000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const hasAuthHeader =
      Boolean(config.headers?.Authorization) ||
      Boolean(config.headers?.authorization);

    if (!hasAuthHeader) {
      const token = store.getState().authSlice.token;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    if (config.data instanceof FormData) {
      config.headers.delete("Content-Type");
    }

    return config;
  },
  (error) => Promise.reject(error),
);

axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    response.data = parseResponseData(response.data);
    return response;
  },
  (error) => Promise.reject(error),
);

export function initializeApiConfig(apiUrl: string): void {
  axiosInstance.defaults.baseURL = apiUrl;
}

export default axiosInstance;
