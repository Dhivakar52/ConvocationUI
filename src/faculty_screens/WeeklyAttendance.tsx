/* eslint-disable @typescript-eslint/no-explicit-any */
import dayjs from "dayjs";
import DataStructureScreen from "./DataStructureScreen";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import { ApiClient } from "../utils/api";
import { useEffect, useState } from "react";
import type { FacultyAttendanceResponse } from "../constants/FacultyAttendanceType";
import weekday from "dayjs/plugin/weekday";

const WeeklyAttendance = () => {
  const { emp_id, token } = useSelector((state: RootState) => state.authSlice);
  const [facultyResponse, setFacultyResponse] =
    useState<FacultyAttendanceResponse>();
  const [dateRange, setDateRange] = useState<any[]>([]);
  const client = new ApiClient();
  dayjs.extend(weekday);

  const currentWeekStart = dayjs().startOf("week");
  const currentWeekEnd = dayjs().endOf("week");
  console.log(dayjs(currentWeekEnd).format("YYYY/MM/DD"));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const onDateRangeChange = (e: any[] | null) => {
    if (!e?.length) return;
    setDateRange(e);
    const start_date = dayjs(e?.at(0)).format("YYYY/MM/DD");
    const end_date = dayjs(e?.at(1)).format("YYYY/MM/DD");
    getAttendance({ start_date, end_date });
  };

  const getAttendance = async ({
    start_date,
    end_date,
  }: {
    start_date: any;
    end_date: any;
  }) => {
    try {
      const response = await client.getMethod(
        `facultyattendance/${emp_id}?fromDate=${start_date}&toDate=${end_date}`,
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
      start_date: dayjs(currentWeekStart).format("YYYY/MM/DD"),
      end_date: dayjs(currentWeekEnd).format("YYYY/MM/DD"),
    });
  }, []);
  return (
    <DataStructureScreen
      title="Weekly Attendance"
      AtType="weekly"
      onDateRangeChange={onDateRangeChange}
      AttendaceData={facultyResponse}
      dateRange={dateRange}
      currentWeekStart={currentWeekStart}
      currentWeekEnd={currentWeekEnd}
    />
  );
};

export default WeeklyAttendance;
