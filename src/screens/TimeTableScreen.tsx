/* eslint-disable no-empty */
import { useCallback, useEffect, useState } from "react";
import FacultyScreen from "../faculty_screens/FacultyScreen";
import { ApiClient } from "../utils/api";
import type { RootState } from "../redux/store";
import { useSelector } from "react-redux";
import Loader from "../components/Loader/Loader";
import { useSearchParams } from "react-router-dom";

// const data: DayData[] = [
//   {
//     day: "Monday",
//     slots: [
//       {
//         subject: "Data Structure",
//         location: "SRM Lab 102, Building C",
//         students: 20,
//       },
//       {
//         subject: "Operating Systems",
//         location: "SRM Lab 102, Building C",
//         students: 21,
//       },
//       {
//         subject: "Algorithms",
//         location: "SRM Lab 102, Building C",
//         students: 19,
//       },
//       {
//         subject: "Database Systems",
//         location: "SRM Lab 102, Building C",
//         students: 17,
//       },
//       {
//         subject: "Web Development",
//         location: "SRM Lab 102, Building C",
//         students: 22,
//       },
//       {
//         subject: "Machine Learning",
//         location: "SRM Lab 102, Building C",
//         students: 23,
//       },
//     ],
//   },
//   {
//     day: "Tuesday",
//     slots: Array(6).fill({
//       subject: "Data Structure",
//       location: "SRM Lab 102, Building C",
//       students: 20,
//     }),
//   },
//   {
//     day: "Wednesday",
//     slots: Array(6).fill({
//       subject: "Data Structure",
//       location: "SRM Lab 102, Building C",
//       students: 20,
//     }),
//   },
//   {
//     day: "Thursday",
//     slots: Array(6).fill({
//       subject: "Data Structure",
//       location: "SRM Lab 102, Building C",
//       students: 20,
//     }),
//   },
//   {
//     day: "Friday",
//     slots: Array(6).fill({
//       subject: "Data Structure",
//       location: "SRM Lab 102, Building C",
//       students: 20,
//     }),
//   },
// ];
const TimeTableScreen = () => {
  const { token, student_id } = useSelector(
    (state: RootState) => state.authSlice,
  );
  const [searchParams] = useSearchParams();
  const routeStudentId =
    searchParams.get("studentID") || searchParams.get("studentId");
  const selectedStudentId = routeStudentId || student_id;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [timeTables, setTimeTables] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [timeSlots, setTimeSlots] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [orgTime, setOrgTime] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const fetchTimeTable = useCallback(async () => {
    setLoading(true);
    try {
      const client = new ApiClient();
      const response = await client.getMethod(
        `studenttimetable/${selectedStudentId}`,
        token,
      );
      console.log(response);
      // const res = response?.map((item: any) => item);
      const timeSlot = response?.timeSlots
        ?.map((t: string) => Object.values(t))
        ?.flat();
      setOrgTime(response?.timeSlots);
      setTimeSlots(timeSlot);
      setTimeTables(response?.timetable);
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
    } finally {
      setLoading(false);
    }
  }, [selectedStudentId, token]);

  useEffect(() => {
    fetchTimeTable();
  }, [fetchTimeTable]);

  return (
    <section className="min-w-0 w-full">
      {loading ? (
        <Loader />
      ) : (
        <FacultyScreen
          timeTables={timeTables}
          timeSlots={timeSlots}
          orgTime={orgTime}
          viewType={routeStudentId ? "student" : undefined}
        />
      )}
    </section>
  );
};

export default TimeTableScreen;
