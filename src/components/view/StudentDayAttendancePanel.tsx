import {
  Activity,
  CalendarCheck2,
  CalendarX2,
  Clock3,
  UsersRound,
} from "lucide-react";
import type {
  AttendanceResponse,
  PeriodSection,
} from "../../constants/commonTypes";
import Loader from "../Loader/Loader";

type Props = {
  attendanceData?: AttendanceResponse | null;
  isLoading?: boolean;
  error?: string | null;
};

type AttendanceRow = {
  id: string;
  subject: string;
  timing: string;
  faculty: string;
  room: string;
  status: PeriodSection["status"] | string;
  checkIn: string | null;
  checkOut: string | null;
};

type AttendanceDay = AttendanceResponse["per_date"][number] & {
  periods?: PeriodSection[];
};

const formatTime = (value?: string | null) => value?.slice(0, 5) || "-";

const getRoomLabel = (room: string) => {
  if (!room || room === "-") return "Hall -";
  return room.toLowerCase().includes("hall") ? room : `Hall ${room}`;
};

const getStatusBadgeClass = (status: string) => {
  const normalizedStatus = status.toLowerCase();

  if (normalizedStatus === "present") {
    return "text-[#009b72]";
  }

  if (normalizedStatus === "late") {
    return "text-[#b45309]";
  }

  return "text-[#e11d48]";
};

const StudentDayAttendancePanel = ({
  attendanceData,
  isLoading = false,
  error,
}: Props) => {
  if (isLoading) return <Loader />;

  const summary = attendanceData?.date_range_summary;
  const totalDuration = String(
    summary?.total_spent_duration || "0h 0m",
  ).replace(/(\d+h)\s*(?=\d+m)/i, "$1 ");
  const attendanceRows: AttendanceRow[] =
    attendanceData?.per_date?.flatMap((dayItem) => {
      const day = dayItem as AttendanceDay;
      const periods = Array.isArray(day?.period_section)
        ? day.period_section
        : Array.isArray(day?.periods)
          ? day.periods
          : [];

      return periods.map((section: PeriodSection) => ({
        id: String(section.period_sec_id),
        subject: section.course_name || section.course || "-",
        timing: `${formatTime(section.start_time)} - ${formatTime(
          section.end_time,
        )}`,
        faculty: section.professor || "-",
        room: section.room || "-",
        status: section.status || "-",
        checkIn: section.first_check_in,
        checkOut: section.last_check_out,
      }));
    }) ?? [];

  const cards = [
    {
      label: "Attendance",
      value: `${summary?.attendance_avg ?? 0}%`,
      border: "border-t-[#7c3aed]",
      text: "text-[#6d28d9]",
      iconBg: "bg-[#f3e8ff]",
      iconColor: "#7c3aed",
      icon: CalendarCheck2,
    },

    {
      label: "Total Classes",
      value: summary?.total_periods ?? 0,
      border: "border-t-[#1557a7]",
      text: "text-[#1557a7]",
      iconBg: "bg-[#eef4ff]",
      iconColor: "#1557a7",
      icon: Activity,
    },
    {
      label: " Present",
      value: summary?.total_present ?? 0,
      border: "border-t-[#15803d]",
      text: "text-[#166534]",
      iconBg: "bg-[#ecfdf3]",
      iconColor: "#15803d",
      icon: UsersRound,
    },
    {
      label: "Late Present",
      value: summary?.total_late ?? 0,
      border: "border-t-[#d97706]", // Changed to amber/orange
      text: "text-[#b45309]", // Changed to amber/dark orange
      iconBg: "bg-[#fffbeb]", // Changed to amber light background
      iconColor: "#d97706",
      icon: CalendarX2,
    },
    {
      label: "Absent",
      value: summary?.total_absent ?? 0,
      border: "border-t-[#e11d48]",
      text: "text-[#e11d48]",
      iconBg: "bg-[#fff1f2]",
      iconColor: "#e11d48",
      icon: CalendarX2,
    },
    {
      label: "Total Duration",
      value: totalDuration,
      border: "border-t-[#059669]", // Changed to emerald/green
      text: "text-[#065f46]", // Changed to emerald dark
      iconBg: "bg-[#ecfdf5]", // Changed to emerald light background
      iconColor: "#059669",
      icon: CalendarX2,
    },
  ];

  return (
    <div className="min-w-0 space-y-3">
      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`flex min-h-[78px] min-w-0 items-center gap-3 rounded-lg border border-[#dfe3eb] border-t-[3px] ${card.border} bg-white px-3 py-3 shadow-sm`}
            >
              <div
                className={`flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-md border border-black/5 ${card.iconBg}`}
              >
                <Icon size={19} color={card.iconColor} strokeWidth={2} />
              </div>
              <div className="min-w-0">
                <p
                  className={`break-words text-[18px] font-bold leading-[1.15] ${card.text}`}
                >
                  {card.value}
                </p>
                <p className="mt-1 text-[12px] leading-tight text-[#667085]">
                  {card.label}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="min-w-0 overflow-hidden rounded-lg bg-white">
        <div className="flex h-[44px] items-center gap-2 border-b border-[#dfe3eb] px-3">
          <Clock3 size={16} className="text-[#2563eb]" />
          <h2 className="text-[14px] font-semibold text-[#050816]">
            Day Attendance
          </h2>
        </div>

        {error ? (
          <div className="px-6 py-10 text-center text-[14px] font-medium text-red-600">
            {error}
          </div>
        ) : (
          <div className="min-w-0 divide-y divide-[#dfe3eb]">
            {attendanceRows.length > 0 ? (
              attendanceRows.map((row, index) => (
                <div
                  key={`${row.id}-${index}`}
                  className="grid min-h-[52px] min-w-0 grid-cols-1 items-center gap-2.5 px-3 py-2 lg:grid-cols-[105px_minmax(0,1fr)_75px_minmax(150px,176px)]"
                >
                  <div className="min-w-0 text-[13px] font-medium text-[#667085]">
                    {row.timing}
                  </div>

                  <div className="min-w-0">
                    <h3 className="break-words text-[13px] font-semibold leading-tight text-[#101322]">
                      {row.subject}
                    </h3>
                    <p className="mt-0.5 break-words text-[11px] text-[#667085]">
                      {getRoomLabel(row.room)} <span className="mx-2">•</span>{" "}
                      {row.faculty}
                    </p>
                  </div>

                  <span
                    className={`w-fit rounded-md px-2 py-1 text-[11px] font-medium lg:justify-self-center ${getStatusBadgeClass(
                      row.status,
                    )}`}
                  >
                    {row.status}
                  </span>

                  <div className="grid w-full min-w-0 grid-cols-2 gap-2 lg:justify-self-end">
                    <span className="min-w-0 rounded-md bg-[#e8fbf3] px-2 py-1 text-center text-[11px] font-medium text-[#009b72]">
                      In{" "}
                      {row.checkIn?.length ? formatTime(row.checkIn) : "--:--"}
                    </span>
                    <span className="min-w-0 rounded-md bg-[#fff1f4] px-2 py-1 text-center text-[11px] font-medium text-[#e11d48]">
                      Out{" "}
                      {row.checkOut?.length
                        ? formatTime(row.checkOut)
                        : "--:--"}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-6 py-10 text-center text-[14px] font-medium text-[#667085]">
                Attendance Not Found!
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDayAttendancePanel;
