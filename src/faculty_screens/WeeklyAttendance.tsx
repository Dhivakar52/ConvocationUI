/* eslint-disable @typescript-eslint/no-explicit-any */
import dayjs from "dayjs";
import DataStructureScreen from "./DataStructureScreen";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import { ApiClient } from "../utils/api";
import { useEffect, useState } from "react";
import type { FacultyAttendanceResponse } from "../constants/FacultyAttendanceType";
import weekday from "dayjs/plugin/weekday";
import { useSearchParams } from "react-router-dom";

const WeeklyAttendance = () => {
  const { emp_id, token } = useSelector((state: RootState) => state.authSlice);
  const [facultyResponse, setFacultyResponse] =
    useState<FacultyAttendanceResponse>();
  const [searchParams] = useSearchParams();
  const client = new ApiClient();
  dayjs.extend(weekday);
  const selectedProfessorId =
    searchParams.get("professorID") || searchParams.get("professorId") || emp_id;

  const weeklyFrom =
    searchParams.get("weeklyFrom") ?? dayjs().startOf("week").format("YYYY-MM-DD");
  const weeklyTo =
    searchParams.get("weeklyTo") ?? dayjs().endOf("week").format("YYYY-MM-DD");

  const getAttendance = async ({
    start_date,
    end_date,
  }: {
    start_date: any;
    end_date: any;
  }) => {
    if (!selectedProfessorId || !token) return;

    try {
      const response = await client.getMethod(
        `facultyattendance/${selectedProfessorId}?fromDate=${start_date}&toDate=${end_date}`,
        token,
      );
      console.log(response, "fac---------");
      setFacultyResponse(response);
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    getAttendance({
      start_date: dayjs(weeklyFrom).format("YYYY/MM/DD"),
      end_date: dayjs(weeklyTo).format("YYYY/MM/DD"),
    });
  }, [selectedProfessorId, token, weeklyFrom, weeklyTo]);

  return (
    <DataStructureScreen
      title="Weekly Attendance"
      AtType="weekly"
      AttendaceData={facultyResponse}
    />
  );
};

export default WeeklyAttendance;
