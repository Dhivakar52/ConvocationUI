import axiosInstance from "../services/axiosService";
import { login as loginRequest, type LoginPayload } from "../services/servicesApi";

class ApiClient {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async login<T = any>(payload: LoginPayload, url: string): Promise<T> {
    return loginRequest<T>(payload, url);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async getMethod<T = any>(url: string, token?: string): Promise<T> {
    const response = await axiosInstance.get<T>(
      url,
      token ? { headers: { Authorization: `Bearer ${token}` } } : undefined,
    );
    return response.data;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async postMethod<T = any>(url: string, payload: unknown, token?: string): Promise<T> {
    const response = await axiosInstance.post<T>(
      url,
      payload,
      token ? { headers: { Authorization: `Bearer ${token}` } } : undefined,
    );
    return response.data;
  }
}

export const redirect_url = ({ type }: { type: "old" | "new" }) => {
  switch (type) {
    case "old":
      return "https://neccampus.srmtech.com/stepper/success";
    case "new":
      return "https://campustrust.srmnec.com/stepper/success";
    default:
      return "https://neccampus.srmtech.com/stepper/success";
  }
};

export { ApiClient };
