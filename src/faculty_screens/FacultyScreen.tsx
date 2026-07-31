// import React from "react";
import FacultyTableView from "../components/view/FacultyTableView";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";

// eslint-disable-next-line no-empty-pattern
export const FacultyHeader = ({}: { onChange?: (date: string) => void }) => (
  <section className="flex items-center justify-between ">
    <h5 className="text-lg ">Timetable</h5>
  </section>
);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const FacultyScreen = ({
  timeTables,
  timeSlots,
  orgTime,
  viewType,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  timeTables?: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  timeSlots?: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  orgTime?: any[];
  viewType?: "student" | "faculty";
}) => {
  const { userType } = useSelector((state: RootState) => state.authSlice);
  const type =
    viewType || (userType?.toLowerCase() as "student" | "faculty");

  return (
    <div className="py-1">
      <FacultyTableView
        timeTables={timeTables}
        type={type}
        timeSlots={timeSlots}
        orgTime={orgTime}
      />
    </div>
  );
};

export default FacultyScreen;
