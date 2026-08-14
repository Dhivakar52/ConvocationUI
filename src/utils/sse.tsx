/* eslint-disable react-hooks/rules-of-hooks */
import { useEffect, useState } from "react";
import { ApiClient } from "./api";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";

type SSEOptions = {
  studentId?: string | number;
};

export const sse = (options: SSEOptions) => {
  const { studentId } = options;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [data, setData] = useState();
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { token } = useSelector((state: RootState) => state.authSlice);

  useEffect(() => {
    const timer = setInterval(async () => {
      const client = new ApiClient();
      const response = await client.getMethod(
        `studentdetailwithcredential?student_id=${studentId?.toString()}`,
        token,
      );
      const res = response?.data?.at(0);
      setData(res);
    }, 5000);
    return () => clearInterval(timer);
  }, [studentId]);

  return [data];
};
