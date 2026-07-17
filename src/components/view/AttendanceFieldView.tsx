import { Clock3 } from "lucide-react";
import type {
  AttendanceResponse,
  PeriodSection,
} from "../../constants/commonTypes";
import Loader from "../Loader/Loader";

type AttendanceRow = {
  id: string;
  subject: string;
  timing: string;
  faculty: string;
  room: string;
  checkIn: string | null;
  checkOut: string | null;
};

type AttendanceDay = AttendanceResponse["per_date"][number] & {
  periods?: PeriodSection[];
};

function AttendanceDetails({
  attendanceData,
  loader,
}: {
  attendanceData: AttendanceResponse;
  loader: boolean;
}) {
  if (loader) return <Loader />;

  const attendanceRows: AttendanceRow[] =
    attendanceData?.per_date?.flatMap((item) => {
      const day = item as AttendanceDay;
      const periods = Array.isArray(day?.period_section)
        ? day.period_section
        : Array.isArray(day?.periods)
          ? day.periods
          : [];

      return periods.map((section: PeriodSection) => ({
        id: String(section.period_sec_id),
        subject: section.course_name || section.course || "-",
        timing: `${section.start_time?.slice(0, 5) || "-"} - ${
          section.end_time?.slice(0, 5) || "-"
        }`,
        faculty: section.professor || "-",
        room: section.room || "-",
        checkIn: section.first_check_in,
        checkOut: section.last_check_out,
      }));
    }) ?? [];

  const getRoomLabel = (room: string) => {
    if (!room || room === "-") return "Hall -";
    return room.toLowerCase().includes("hall") ? room : `Hall ${room}`;
  };

  const formatPunch = (value: string | null) => value?.slice(0, 5) || "-";

  return (
    <div className="overflow-hidden rounded-xl border border-[#dfe3eb] bg-white shadow-sm">
      <div className="flex h-[86px] items-center gap-3 border-b border-[#dfe3eb] px-9">
        <Clock3 size={22} className="text-[#2563eb]" />
        <h2 className="text-[24px] font-semibold text-[#050816]">
          Day Attendance
        </h2>
      </div>

      <div className="divide-y divide-[#dfe3eb]">
        {attendanceRows.length > 0 ? (
          attendanceRows.map((row, index) => (
            <div
              key={`${row.id}-${index}`}
              className="grid min-h-[124px] grid-cols-1 items-center gap-5 px-9 py-7 lg:grid-cols-[220px_1fr_300px]"
            >
              <div className="text-[24px] font-medium text-[#667085]">
                {row.timing}
              </div>

              <div>
                <h3 className="text-[24px] font-semibold leading-tight text-[#101322]">
                  {row.subject}
                </h3>
                <p className="mt-3 text-[20px] text-[#667085]">
                  {getRoomLabel(row.room)} <span className="mx-2">•</span>{" "}
                  {row.faculty}
                </p>
              </div>

              <div className="flex justify-start gap-4 lg:justify-end">
                <span className="rounded-lg bg-[#e8fbf3] px-5 py-3 text-[22px] font-medium text-[#009b72]">
                  In {formatPunch(row.checkIn)}
                </span>
                <span className="rounded-lg bg-[#fff1f4] px-5 py-3 text-[22px] font-medium text-[#e11d48]">
                  Out {formatPunch(row.checkOut)}
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="px-9 py-16 text-center text-[18px] font-medium text-[#667085]">
            Attendance Not Found!
          </div>
        )}
      </div>
    </div>
  );
}

export default AttendanceDetails;
