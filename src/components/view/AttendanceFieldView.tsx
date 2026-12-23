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
      <div className="flex h-[54px] items-center gap-2 border-b border-[#dfe3eb] px-4 sm:h-[72px] sm:px-6 lg:h-[86px] lg:px-9">
        <Clock3 size={20} className="shrink-0 text-[#2563eb]" />
        <h2 className="text-[18px] font-semibold text-[#050816] sm:text-[21px] lg:text-[24px]">
          Day Attendance
        </h2>
      </div>

      <div className="divide-y divide-[#dfe3eb]">
        {attendanceRows.length > 0 ? (
          attendanceRows.map((row, index) => (
            <div
              key={`${row.id}-${index}`}
              className="grid min-h-[110px] grid-cols-1 items-center gap-2 px-4 py-4 sm:gap-3 sm:px-6 lg:min-h-[124px] lg:grid-cols-[220px_1fr_300px] lg:gap-5 lg:px-9 lg:py-7"
            >
              <div className="text-[14px] font-medium text-[#667085] sm:text-[18px] lg:text-[24px]">
                {row.timing}
              </div>

              <div>
                <h3 className="break-words text-[17px] font-semibold leading-tight text-[#101322] sm:text-[20px] lg:text-[24px]">
                  {row.subject}
                </h3>
                <p className="mt-1 break-words text-[13px] text-[#667085] sm:mt-2 sm:text-[16px] lg:mt-3 lg:text-[20px]">
                  {getRoomLabel(row.room)} <span className="mx-2">•</span>{" "}
                  {row.faculty}
                </p>
              </div>

              <div className="flex flex-wrap justify-start gap-2 sm:gap-3 lg:justify-end lg:gap-4">
                <span className="rounded-[4px] bg-[#e8fbf3] px-3 py-2 text-[13px] font-medium text-[#009b72] sm:text-[16px] lg:px-5 lg:py-3 lg:text-[22px]">
                  In {formatPunch(row.checkIn)}
                </span>
                <span className="rounded-[4px] bg-[#fff1f4] px-3 py-2 text-[13px] font-medium text-[#e11d48] sm:text-[16px] lg:px-5 lg:py-3 lg:text-[22px]">
                  Out {formatPunch(row.checkOut)}
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="px-4 py-12 text-center text-[15px] font-medium text-[#667085] sm:px-9 sm:py-16 sm:text-[18px]">
            Attendance Not Found!
          </div>
        )}
      </div>
    </div>
  );
}

export default AttendanceDetails;
