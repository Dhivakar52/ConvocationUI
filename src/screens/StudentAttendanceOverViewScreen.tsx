import { useCallback, useEffect, useState } from "react";
import { ApiClient } from "../utils/api";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import type { AttendanceResponse } from "../constants/commonTypes";
import moment from "moment";
import StudentDayAttendancePanel from "../components/view/StudentDayAttendancePanel";
import { useSearchParams } from "react-router-dom";

const normalizeAttendanceResponse = (response: unknown): AttendanceResponse => {
  const maybeWrapped = response as { data?: unknown };
  const payload = (maybeWrapped?.data ?? response) as AttendanceResponse;

  return {
    date_range_summary: payload?.date_range_summary ?? {
      total_periods: 0,
      total_present: 0,
      total_absent: 0,
      total_late: 0,
      total_spent_duration: "",
      attendance_avg: 0,
    },
    per_date: Array.isArray(payload?.per_date) ? payload.per_date : [],
  };
};

const StudentAttendanceOverViewScreen = () => {
  const { token, student_id } = useSelector(
    (state: RootState) => state.authSlice,
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [attendanceData, setAttendanceData] =
    useState<AttendanceResponse | null>(null);
  const [searchParams] = useSearchParams();
  const attendanceDate = searchParams.get("attendanceDate");
  const routeStudentId =
    searchParams.get("studentID") || searchParams.get("studentId");
  const selectedStudentId = routeStudentId || student_id;

  const fetchAttendance = useCallback(
    async (date?: string) => {
      setIsLoading(true);
      setError(null);
      try {
        const client = new ApiClient();
        const selectedDate = date || moment().format("YYYY-MM-DD");
        const response = await client.getMethod(
          `studentattendancesummary?studentID=${selectedStudentId}&p_from_date=${selectedDate}&p_to_date=${selectedDate}`,
          token,
        );

        setAttendanceData(normalizeAttendanceResponse(response));
      } catch {
        setError("Unable to load attendance.");
      } finally {
        setIsLoading(false);
      }
    },
    [selectedStudentId, token],
  );

  useEffect(() => {
    fetchAttendance(attendanceDate || moment().format("YYYY-MM-DD"));
  }, [attendanceDate, fetchAttendance]);

  return (
    <div className="min-h-screen min-w-0 bg-gray-100 p-3 max-sm:p-2">
      <div className="mx-auto w-full min-w-0 max-w-none">
        <StudentDayAttendancePanel
          attendanceData={attendanceData}
          isLoading={isLoading}
          error={error}
        />
      </div>
    </div>
  );
};

export default StudentAttendanceOverViewScreen;
