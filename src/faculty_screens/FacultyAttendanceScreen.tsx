import { useEffect, useState } from "react";
import { ApiClient } from "../utils/api";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import FacultyScreen from "./FacultyScreen";
import Loader from "../components/Loader/Loader";

const FacultyAttendanceScreen = () => {
  const { token } = useSelector((state: RootState) => state.authSlice);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [loading, setLoading] = useState(false);
  const [timeTables, setTimeTables] = useState(null);
  const [timeSlots, setTimeSlots] = useState<string[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [orgTime, setOrgTime] = useState<any[]>([]);
  const { student_id } = useSelector((state: RootState) => state.authSlice);
  // const [filter, setFilter] = React.useState<"daily" | "weekly">("daily");
  const fetchTimeTable = async () => {
    setLoading(true);
    try {
      const client = new ApiClient();
      const response = await client.getMethod(
        `facultytimetable?professorID=${student_id}`,
        token,
      );
      const timeSlot = response?.timeSlots
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ?.map((t: any) => Object.values(t))
        .flat();
      setOrgTime(response?.timeSlots);
      setTimeSlots(timeSlot);
      // const res = response?.map((item: any) => item);
      setTimeTables(response?.timetable);
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      /* empty */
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
    <FacultyScreen
      timeTables={timeTables ?? []}
      timeSlots={timeSlots}
      orgTime={orgTime}
    />
  );
};

export default FacultyAttendanceScreen;
