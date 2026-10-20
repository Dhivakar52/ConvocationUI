/* eslint-disable react-hooks/rules-of-hooks */
import { useEffect, useState } from "react";
import { ApiClient } from "./api";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import { setStudentDetailWithCredentialResponse } from "../redux/userSlice";

type SSEOptions = {
  studentId?: string | number;
};

export const sse = (options: SSEOptions) => {
  const { studentId } = options;
  const [data, setData] = useState();
  const { token } = useSelector((state: RootState) => state.authSlice);
  const dispatch = useDispatch();

  useEffect(() => {
    const timer = setInterval(async () => {
      const client = new ApiClient();
      const response = await client.getMethod(
        `studentdetailwithcredential?student_id=${studentId?.toString()}`,
        token,
      );
      dispatch(setStudentDetailWithCredentialResponse(response));
      const res = response?.data?.at(0);
      setData(res);
    }, 5000);
    return () => clearInterval(timer);
  }, [dispatch, studentId, token]);

  return [data];
};
