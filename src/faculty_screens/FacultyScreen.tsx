// import React from "react";
import { useNavigate } from "react-router-dom";
import FacultyTableView, {
  type Slot,
} from "../components/view/FacultyTableView";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";

// export const FacultyHeader = ({ filter, setFilter }: any) => {
// eslint-disable-next-line no-empty-pattern
export const FacultyHeader = ({}: { onChange?: (date: string) => void }) => {
  // const _dateFormat = "DD-MM-YYYY";
  return (
    <section className="flex items-center justify-between ">
      <h5 className="text-lg ">Timetable</h5>
    </section>
  );
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const FacultyScreen = ({
  timeTables,
  timeSlots,
  orgTime,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  timeTables?: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  timeSlots?: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  orgTime?: any[];
}) => {
  const navigate = useNavigate();
  const { userType } = useSelector((state: RootState) => state.authSlice);
  const type = userType?.toLowerCase() as "student" | "faculty";
  const onNavigate = (path: string, props: Slot) => {
    navigate(path, {
      state: {
        slot: {
          course_id: props?.course_id,
          SemesterId: props?.semester_id,
          section_id: props?.section_id,
        },
      },
    });
  };
  return (
    <div className="py-2">
      <FacultyHeader />
      <FacultyTableView
        timeTables={timeTables}
        onNavigate={onNavigate}
        type={type}
        timeSlots={timeSlots}
        orgTime={orgTime}
      />
    </div>
  );
};

export default FacultyScreen;
