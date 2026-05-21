import { useEffect, useState } from "react";
import { ApiClient } from "./api";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";

type SSEOptions = {
  studentId?: string | number;
};

export const sse = (options: SSEOptions) => {
  const { studentId } = options;
  const [data, setData] = useState();
  const { token } = useSelector((state: RootState) => state.authSlice);

  useEffect(() => {
    const timer = setInterval(async () => {
      const client = new ApiClient();
      const response = await client.getMethod(
        `studentdetailwithcredentialbyid/${studentId?.toString()}`,
        token,
      );
      const res = response?.data?.at(0);
      setData(res);
    }, 5000);
    return () => clearInterval(timer);
  }, [studentId]);

  return [data];
};
