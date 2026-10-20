/* eslint-disable @typescript-eslint/no-explicit-any */
type T_PAYLOAD = {
  userName: string;
  password: string;
  isEncrypted?: boolean;
  loginType: number;
};

const parseApiResponse = async (response: Response) => {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    const parsed = JSON.parse(text);

    if (typeof parsed !== "string") {
      return parsed;
    }

    try {
      return JSON.parse(parsed);
    } catch {
      return parsed;
    }
  } catch {
    return text;
  }
};

class ApiClient {
  base_url: string;

  constructor() {
    // this.base_url = "https://campustrustapi.srmnec.com/api/"; //new url
    this.base_url = "https://necapi.srmtech.com/api/"; //old url/
  }

  async login(payload: T_PAYLOAD, url: string) {
    try {
      const response = await fetch(this.base_url + url, {
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        return response || "Login failed";
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    }
  }

  async getMethod(url: string, token?: string) {
    try {
      const response = await fetch(this.base_url + url, {
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return parseApiResponse(response);
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    }
  }

  async postMethod(url: string, payload: any, token?: string) {
    try {
      const response = await fetch(this.base_url + url, {
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return parseApiResponse(response);
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    }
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
