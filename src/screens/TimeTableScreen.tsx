/* eslint-disable no-empty */
import { useEffect, useState } from "react";
import FacultyScreen from "../faculty_screens/FacultyScreen";
import { ApiClient } from "../utils/api";
import type { RootState } from "../redux/store";
import { useSelector } from "react-redux";
import Loader from "../components/Loader/Loader";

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
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [timeTables, setTimeTables] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [timeSlots, setTimeSlots] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [orgTime, setOrgTime] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const fetchTimeTable = async () => {
    setLoading(true);
    try {
      const client = new ApiClient();
      const response = await client.getMethod(
        `studenttimetable/${student_id}`,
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
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTimeTable();
  }, []);
  if (loading) return <Loader />;
  return (
    <section className="w-full">
      <FacultyScreen
        timeTables={timeTables}
        timeSlots={timeSlots}
        orgTime={orgTime}
      />
    </section>
  );
};

export default TimeTableScreen;
