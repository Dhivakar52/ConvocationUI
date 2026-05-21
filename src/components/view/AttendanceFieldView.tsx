import { useEffect, useState } from "react";
import type {
  AttendanceResponse,
  PeriodSection,
} from "../../constants/commonTypes";
import Loader from "../Loader/Loader";

type AttendanceRow = {
  subject: string;
  code: string;
  timing: string;
  faculty: string;
  checkInRoom: string;
  checkOutRoom: string;
  checkIn: string;
  checkOut: string;
};

function AttendanceDetails({
  attendanceData,
  loader,
}: {
  attendanceData: AttendanceResponse;
  loader: boolean;
}) {
  const [attendanceRows, setAttendanceRows] = useState<AttendanceRow[]>([]);
  useEffect(() => {
    if (attendanceData?.per_date) {
      const rows: PeriodSection[] = attendanceData.per_date.flatMap(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (item: any) => item?.periods || [],
      );

      const manipulate: AttendanceRow[] = rows.map((section) => ({
        subject: section.course,
        code: section.semester_code,
        timing: `${section.start_time} - ${section.end_time}`,
        faculty: section.professor,
        checkInRoom: section.room,
        checkOutRoom: section.room,
        checkIn: section.first_check_in ?? "-:-",
        checkOut: section.last_check_out ?? "-:-",
      }));

      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAttendanceRows(manipulate);
    }
  }, [attendanceData]);
  if (loader) {
    return <Loader />;
  }
  return (
    <div className="bg-[#f4f5fb]">
      <div className="mx-auto  overflow-hidden rounded-[20px] border border-[#d9dce3] bg-white shadow-sm">
        <div className="grid grid-cols-1 items-center gap-6 border-b border-[#d9dce3] bg-[#ecf3ff] px-2 py-4 md:grid-cols-[1fr_auto_auto_auto] md:px-12">
          <h2 className="text-[20px] md:text-[16px] font-medium text-[#0f4c8a]">
            {attendanceData?.per_date?.at(0)?.day_name +
              " " +
              attendanceData?.per_date?.at(0)?.attendance_date ||
              "Date Not Available"}
          </h2>

          <div className="text-center md:border-l md:border-[#bfc7d4] md:pl-10">
            <p className="text-[16px] font-medium leading-none text-[#0f4c8a]">
              {attendanceData?.date_range_summary?.attendance_avg ?? 0}%
            </p>
            <p className="mt-2 text-[16px] text-[#525a68]">Attendance</p>
          </div>

          <div className="text-center md:border-l md:border-[#bfc7d4] md:pl-10">
            <p className="text-[16px] font-medium leading-none text-[#0f4c8a]">
              {`${attendanceData?.date_range_summary?.total_present?.toString()} / ${attendanceData?.date_range_summary?.total_periods?.toString()}`}
            </p>
            <p className="mt-2 text-[16px] text-[#525a68]">Classes</p>
          </div>

          <div className="text-center md:border-l md:border-[#bfc7d4] md:pl-10">
            <p className="text-[16px] font-medium leading-none text-[#0f4c8a]">
              {attendanceData?.date_range_summary?.total_spent_duration
                ?.length == 0
                ? "-:-"
                : attendanceData?.date_range_summary?.total_spent_duration}
            </p>
            <p className="mt-2 text-[16px] text-[#525a68]">In Class</p>
          </div>
        </div>

        <div className="divide-y divide-[#d9dce3]">
          {attendanceRows.map((row) => (
            <div
              key={row.subject}
              className="grid grid-cols-1 gap-8 px-6 py-4 md:px-12 lg:grid-cols-[1fr_400px]"
            >
              <div className="w-full">
                <span className="flex gap-2  items-center">
                  <p className="text-[14px] text-[#111827]">{row.timing}</p>
                  <h3 className="text-[16px] font-medium text-[#111827]">
                    {`${row.subject}(${row.code})`} ,
                  </h3>
                </span>
                <span className="flex gap-2">
                  <p className="mt-2 text-[14px] text-blue-900">
                    Prof :{" "}
                    <span className="text-[#111827] font-light">
                      {row.faculty} ,
                    </span>
                  </p>
                  <p className="mt-2 text-[14px] text-blue-900">
                    Room :{" "}
                    <span className="text-[#111827] font-light">
                      {row.checkInRoom}
                    </span>
                  </p>
                </span>
              </div>

              <div className="flex justify-end gap-5">
                <div className="px-6 rounded-[14px] border border-[#dcead9] bg-[#effceb]  text-center shadow-sm flex flex-col items-center justify-center">
                  <p className="text-[14px] text-[#111827]">Check-In</p>
                  <p className="mt-1 text-[14px] font-medium leading-none text-[#111827]">
                    {row?.checkIn?.slice(0, 5)}
                  </p>
                </div>

                <div className="px-5 rounded-[14px] border border-[#dcead9] bg-[#effceb]  text-center shadow-sm flex flex-col items-center justify-center">
                  <p className="text-[14px] text-[#111827]">Check-Out</p>
                  <p className="mt-1 text-[14px] font-medium leading-none text-[#111827]">
                    {row.checkOut?.slice(0, 5)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
export default AttendanceDetails;
