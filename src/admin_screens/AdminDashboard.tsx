import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  BarChart3,
  Building2,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  IdCard,
  Info,
  MonitorCheck,
  RefreshCw,
  ShieldCheck,
  UserRound,
  UsersRound,
  UserX,
} from "lucide-react";

type PeriodTab = "Today" | "Week" | "Month";
type DayState = "high" | "best" | "medium" | "low" | "noClass" | "adjacent";

interface CalendarDay {
  day: number;
  state: DayState;
  monthOffset: -1 | 0 | 1;
}

const registrationStats = [
  {
    label: "Total Students",
    value: "12,540",
    percent: 100,
    color: "#2459D6",
    pending: "",
  },
  {
    label: "Face Enrolled",
    value: "11,860",
    percent: 94.6,
    color: "#00956B",
    pending: "680 Pending",
  },
  {
    label: "Credential Issued",
    value: "11,430",
    percent: 91.1,
    color: "#6F35D8",
    pending: "1,110 Pending",
  },
];

const attendanceSummary = [
  {
    label: "Absent",
    count: "1,420",
    percent: 24,
    displayPercent: 11,
    color: "#D92D20",
    bg: "bg-[#FFF1F0]",
    icon: <UserX size={18} />,
  },
  {
    label: "Late Present",
    count: "2,200",
    percent: 48,
    displayPercent: 18,
    color: "#EF9700",
    bg: "bg-[#FFF5E1]",
    icon: <Clock3 size={18} />,
  },
  {
    label: "Present",
    count: "8,920",
    percent: 86,
    displayPercent: 71,
    color: "#00956B",
    bg: "bg-[#EAF8F0]",
    icon: <UsersRound size={18} />,
  },
];

const getAttendanceState = (date: Date): DayState => {
  const dayOfWeek = date.getDay();
  const day = date.getDate();

  if (dayOfWeek === 0 || dayOfWeek === 6) return "noClass";
  if (day === 24) return "low";
  if ([3, 20, 28, 29, 30].includes(day)) return "medium";
  if (day === 15) return "best";

  return "high";
};

const getMonthDays = (monthDate: Date): CalendarDay[] => {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPreviousMonth = new Date(year, month, 0).getDate();
  const leadingDays = firstDay.getDay();
  const days: CalendarDay[] = [];

  for (let index = leadingDays - 1; index >= 0; index -= 1) {
    days.push({
      day: daysInPreviousMonth - index,
      state: "adjacent",
      monthOffset: -1,
    });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    days.push({
      day,
      state: getAttendanceState(new Date(year, month, day)),
      monthOffset: 0,
    });
  }

  const trailingDays = 42 - days.length;
  for (let day = 1; day <= trailingDays; day += 1) {
    days.push({ day, state: "adjacent", monthOffset: 1 });
  }

  return days;
};

const weeklyPoints = [
  { day: "Mon", value: 91, x: 8, y: 34 },
  { day: "Tue", value: 90, x: 22, y: 39 },
  { day: "Wed", value: 95, x: 36, y: 18 },
  { day: "Thu", value: 89, x: 50, y: 42 },
  { day: "Fri", value: 82, x: 64, y: 72 },
];

const weeklyLabels = [
  { day: "Mon", x: 8 },
  { day: "Tue", x: 22 },
  { day: "Wed", x: 36 },
  { day: "Thu", x: 50 },
  { day: "Fri", x: 64 },
  { day: "Sat", x: 78 },
  { day: "Sun", x: 92 },
];

const departments = [
  ["Bachelor of Pharmacy (Practice)", 96, "#00956B"],
  ["Bachelor of Pharmacy", 93, "#00956B"],
  ["Bachelor of Optometry", 91, "#00956B"],
  ["Bachelor of Dental Surgery", 88, "#EF9700"],
  ["Master of Pharmacy", 84, "#F97316"],
  ["Master of Philosophy", 79, "#D92D20"],
  ["Bachelor of Medicine and Bachelor of Surgery", 76, "#D92D20"],
];

const attendanceDistribution = [
  ["Absent", "#D92D20"],
  ["Late Present", "#F28C45"],
  ["Present", "#00956B"],
];

const edgeDevices = [
  ["A - 101", "08:32 AM", "Attendance", "started"],
  ["A - 102", "08:35 AM", "Attendance", "started"],
  ["A - 103", "Waiting...", "", "waiting"],
  ["B - 201", "Waiting...", "", "waiting"],
  ["B - 202", "Waiting...", "", "waiting"],
  ["B - 203", "09:12 AM", "Attendance Started", "started"],
  ["Lab - 1", "08:40 AM", "Attendance Started", "started"],
  ["Lab - 2", "Waiting...", "", "waiting"],
  ["Seminar Hall", "No Schedule", "", "idle"],
  ["Library", "Waiting...", "", "waiting"],
  ["Auditorium", "09:05 AM", "Attendance Started", "started"],
  ["C - 301", "10:02 AM", "Delayed", "delay"],
];

const buildingOptions = [
  "All Buildings",
  "Block A",
  "Block B",
  "Labs",
  "Common Areas",
  "Block C",
];

const highlightCards = [
  {
    label: "Enrollment Pending ",
    value: "3 Depts",
    change: "1",
    color: "#F97316",
    bg: "bg-[#FFF7ED]",
    icon: <Building2 size={21} />,
  },
  {
    label: "Credential Pending ",
    value: "2 Depts",
    change: "1",
    color: "#6F35D8",
    bg: "bg-[#F3EAFE]",
    icon: <IdCard size={21} />,
  },
];

const todayHighlights = [
  {
    label: "Boys Present",
    value: "5,420",
    change: "5.2%",
    percent: 89,
    caption: "of enrolled boys",
    color: "#2459D6",
    bg: "bg-[#EAF1FF]",
    icon: <UserRound size={19} />,
  },
  {
    label: "Girls Present",
    value: "4,185",
    change: "4.1%",
    percent: 92,
    caption: "of enrolled girls",
    color: "#EC4899",
    bg: "bg-[#FCE7F3]",
    icon: <UserRound size={19} />,
  },
  {
    label: "Faculty Present",
    value: "486",
    change: "2.8%",
    percent: 96,
    caption: "of enrolled faculty",
    color: "#16A34A",
    bg: "bg-[#EAF8F0]",
    icon: <ShieldCheck size={19} />,
  },
];

const dayStateClass: Record<string, string> = {
  high: "bg-[#BFEFD0] text-[#1F2430]",
  best: "bg-[#BFEFD0] text-[#1F2430]",
  medium: "bg-[#FFE08A] text-[#1F2430]",
  low: "bg-[#F04438] text-white",
  noClass: "bg-[#EEF2F7] text-[#697386]",
  adjacent: "bg-transparent text-[#98A2B3]",
};

const monthlyAttendanceLegend = [
  ["> 95%", "#BFEFD0"],
  ["85% - 95%", "#EF9700"],
  ["< 85%", "#D92D20"],
  ["No Classes", "#E6EAF2"],
];

const deviceStateClass: Record<string, string> = {
  started: "border-[#CBEFDC] bg-[#F1FBF6] text-[#00956B]",
  waiting: "border-[#E2E8F0] bg-white text-[#697386]",
  delay: "border-[#FFE0A8] bg-[#FFF8EA] text-[#D97100]",
  idle: "border-[#D8E8FF] bg-[#F5FAFF] text-[#2459D6]",
};

const dashboardCardClass =
  "flex min-h-[280px] flex-col overflow-hidden rounded-[8px] border border-[#DFE4EE] bg-white px-3 py-3 shadow-sm sm:px-4 xl:h-[280px] xl:min-h-[280px]";

const CardHeader = ({
  title,
  action,
}: {
  title: string;
  action?: React.ReactNode;
}) => (
  <div className="flex items-center justify-between gap-3">
    <div className="flex min-w-0 items-center gap-1.5">
      <h2 className="truncate text-[14px] font-semibold text-[#1F2430]">
        {title}
      </h2>
      <Info size={13} className="shrink-0 text-[#9AA1B3]" />
    </div>
    {action}
  </div>
);

const PeriodTabs = ({
  options,
  value,
  onChange,
}: {
  options: PeriodTab[];
  value: PeriodTab;
  onChange: (value: PeriodTab) => void;
}) => (
  <div className="flex items-center gap-3 text-[11px] font-semibold">
    {options.map((option) => {
      const isActive = value === option;

      return (
        <button
          key={option}
          type="button"
          onClick={() => onChange(option)}
          className={`pb-1 transition-colors ${
            isActive
              ? "border-b-2 border-[#2459D6] text-[#2459D6]"
              : "border-b-2 border-transparent text-[#697386] hover:text-[#2459D6]"
          }`}
        >
          {option}
        </button>
      );
    })}
  </div>
);

const AdminDashboard = () => {
  const [summaryPeriod, setSummaryPeriod] = useState<PeriodTab>("Today");
  const [weeklyPeriod, setWeeklyPeriod] = useState<PeriodTab>("Week");
  const [distributionPeriod, setDistributionPeriod] =
    useState<PeriodTab>("Today");
  const [departmentPeriod, setDepartmentPeriod] = useState<PeriodTab>("Week");
  const [selectedBuilding, setSelectedBuilding] = useState("All Buildings");
  const [calendarMonth, setCalendarMonth] = useState(new Date(2026, 5, 1));
  const weeklyPath = weeklyPoints
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");
  const monthDays = getMonthDays(calendarMonth);
  const monthLabel = calendarMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const totalClassCount = monthDays.filter(
    (item) => item.monthOffset === 0 && item.state !== "noClass",
  ).length;
  const visibleEdgeDevices = edgeDevices.filter(([room]) => {
    if (selectedBuilding === "All Buildings") return true;
    if (selectedBuilding === "Block A") return room.startsWith("A -");
    if (selectedBuilding === "Block B") return room.startsWith("B -");
    if (selectedBuilding === "Block C") return room.startsWith("C -");
    if (selectedBuilding === "Labs") return room.startsWith("Lab");

    return ["Seminar Hall", "Library", "Auditorium"].includes(room);
  });

  return (
    <main className="mx-auto min-h-full w-full bg-silver-bg px-1 py-2 sm:w-[96%] sm:px-0 sm:py-3">
      <section className="grid grid-cols-1 gap-2 sm:gap-3 xl:grid-cols-12">
        <article className={`${dashboardCardClass} xl:col-span-4`}>
          <CardHeader
            title="Student Registration"
            action={
              <button className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2459D6]">
                View Details <ArrowUpRight size={13} />
              </button>
            }
          />

          <div className="mt-3 flex flex-1 flex-col justify-center rounded-[8px] border border-[#E7EBF2] px-3 py-2">
            {registrationStats.map((item) => (
              <div key={item.label} className="py-2">
                <div className="mb-1.5 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold text-[#3A4050]">
                      {item.label}
                    </p>
                    <p
                      className="text-[18px] font-bold leading-tight"
                      style={{ color: item.color }}
                    >
                      {item.value}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-bold text-[#1F2430]">
                      {item.percent}%
                    </p>
                    {item.pending && (
                      <p
                        className="text-[10px] font-semibold"
                        style={{ color: item.color }}
                      >
                        {item.pending}
                      </p>
                    )}
                  </div>
                </div>
                <div className="h-2 rounded-full bg-[#EEF2F7]">
                  <div
                    className="h-2 rounded-full"
                    style={{
                      width: `${item.percent}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className={`${dashboardCardClass} xl:col-span-4`}>
          <CardHeader
            title="Student Attendance "
            action={
              <PeriodTabs
                options={["Today"]}
                value={summaryPeriod}
                onChange={setSummaryPeriod}
              />
            }
          />
          <div className="mt-3 grid flex-1 grid-cols-[0.9fr_1.7fr] gap-3">
            <div className="flex min-w-0 flex-col justify-center rounded-[8px] bg-[#F3F7FF] px-3">
              <p className="text-[12px] font-semibold text-[#3A4050]">
                Total Students
              </p>
              <p className="mt-1 text-[24px] font-bold text-[#111827]">
                12,540
              </p>
            </div>
            <div className="flex flex-col justify-center divide-y divide-[#E7EBF2]">
              {attendanceSummary.map((item) => (
                <div
                  key={item.label}
                  className="grid grid-cols-[42px_1fr_52px] items-center gap-2 py-2"
                >
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-full ${item.bg}`}
                    style={{ color: item.color }}
                  >
                    {item.icon}
                  </span>
                  <span className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#3A4050]">
                      {item.label}
                    </p>
                    <span className="mt-1 block h-2 rounded-full bg-[#EEF2F7]">
                      <span
                        className="block h-2 rounded-full"
                        style={{
                          width: `${item.percent}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </span>
                  </span>
                  <span className="text-right">
                    <p className="text-[12px] font-bold text-[#1F2430]">
                      {item.count}
                    </p>
                    <p
                      className="text-[10px] font-bold"
                      style={{ color: item.color }}
                    >
                      ({item.displayPercent}%)
                    </p>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </article>

        <article className={`${dashboardCardClass} xl:col-span-4`}>
          <CardHeader
            title="Student Monthly Attendance"
            action={
              <button className="border-b-2 border-[#2459D6] pb-1 text-[11px] font-semibold text-[#2459D6]">
                Month
              </button>
            }
          />
          <div className="mt-3 flex items-center justify-between text-[12px] font-semibold text-[#3A4050]">
            <button
              type="button"
              onClick={() =>
                setCalendarMonth(
                  (current) =>
                    new Date(current.getFullYear(), current.getMonth() - 1, 1),
                )
              }
              className="text-[#697386] transition-colors hover:text-[#2459D6]"
              aria-label="Previous month"
            >
              <ChevronLeft size={16} />
            </button>
            <span>{monthLabel}</span>
            <button
              type="button"
              onClick={() =>
                setCalendarMonth(
                  (current) =>
                    new Date(current.getFullYear(), current.getMonth() + 1, 1),
                )
              }
              className="text-[#697386] transition-colors hover:text-[#2459D6]"
              aria-label="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>
          <div className="mt-2 grid grid-cols-7 gap-0.5 text-center text-[10px] font-semibold text-[#98A2B3]">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
              <span key={day} className="pb-0.5">
                {day}
              </span>
            ))}
            {monthDays.map((item, index) => (
              <span
                key={`${item.day}-${index}`}
                className={`flex h-5 items-center justify-center rounded-[5px] text-[11px] font-semibold ${dayStateClass[item.state]}`}
              >
                {item.day}
              </span>
            ))}
          </div>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-2 text-[10px] font-semibold text-[#697386]">
            {monthlyAttendanceLegend.map(([label, color]) => (
              <span key={label} className="inline-flex items-center gap-1.5">
                {color && (
                  <i
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                )}
                {label}
              </span>
            ))}
            <span className="inline-flex items-center gap-1.5">
              Working Days {totalClassCount}
            </span>
          </div>
        </article>

        <article className={`${dashboardCardClass} xl:col-span-4`}>
          <CardHeader
            title="Student Weekly Attendance"
            action={
              <PeriodTabs
                options={["Week"]}
                value={weeklyPeriod}
                onChange={setWeeklyPeriod}
              />
            }
          />
          <div className="relative mt-3 h-[145px] w-full overflow-hidden">
            <svg
              viewBox="0 0 100 92"
              className="absolute inset-x-0 top-0 h-[125px] w-full"
              preserveAspectRatio="none"
            >
              {[12, 30, 48, 66, 84].map((y) => (
                <line
                  key={y}
                  x1="0"
                  x2="100"
                  y1={y}
                  y2={y}
                  stroke="#E7EBF2"
                  strokeWidth="0.5"
                />
              ))}
              <line
                x1="0"
                x2="100"
                y1="42"
                y2="42"
                stroke="#9FC2FF"
                strokeDasharray="2 2"
                strokeWidth="0.8"
              />
              <path
                d={weeklyPath}
                fill="none"
                stroke="#2459D6"
                strokeWidth="1.4"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {weeklyPoints.map((point) => (
              <span key={`${point.day}-point`}>
                <span
                  className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#2459D6]"
                  style={{ left: `${point.x}%`, top: `${point.y}%` }}
                />
                <span
                  className={`absolute -translate-x-1/2 whitespace-nowrap text-[11px] font-bold leading-none ${
                    point.value < 85 ? "text-[#D92D20]" : "text-[#1F2430]"
                  }`}
                  style={{
                    left: `${point.x}%`,
                    top: `calc(${point.y}% - 20px)`,
                  }}
                >
                  {point.value}%
                </span>
              </span>
            ))}
            {weeklyLabels.map((label) => (
              <span
                key={label.day}
                className="absolute bottom-0 -translate-x-1/2 whitespace-nowrap text-[11px] font-semibold leading-none text-[#697386]"
                style={{ left: `${label.x}%` }}
              >
                {label.day}
              </span>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {[
              [
                "Average Attendance",
                "89%",
                <CalendarDays size={16} />,
                "#2459D6",
              ],
              [
                "Highest Day",
                "Wednesday (95%)",
                <ArrowUp size={16} />,
                "#00956B",
              ],
              [
                "Lowest Day",
                "Friday (82%)",
                <ArrowDown size={16} />,
                "#D92D20",
              ],
            ].map(([label, value, icon, color]) => (
              <div
                key={String(label)}
                className="grid min-h-[44px] grid-cols-[30px_1fr] items-center gap-2 rounded-[6px] bg-[#F8FAFD] px-2"
              >
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-white"
                  style={{ color: String(color) }}
                >
                  {icon}
                </span>
                <span className="min-w-0">
                  <p className="truncate text-[10px] font-semibold text-[#697386]">
                    {label}
                  </p>
                  <p className="truncate text-[12px] font-bold text-[#1F2430]">
                    {value}
                  </p>
                </span>
              </div>
            ))}
          </div>
        </article>

        <article className={`${dashboardCardClass} xl:col-span-4`}>
          <CardHeader
            title="Faculty Attendance"
            action={
              <PeriodTabs
                options={["Today"]}
                value={distributionPeriod}
                onChange={setDistributionPeriod}
              />
            }
          />
          <div className="flex flex-1 flex-col items-center justify-center gap-5">
            <div
              className="h-[150px] w-[150px] rounded-full"
              style={{
                background:
                  "conic-gradient(#00956B 0deg 338deg, #D92D20 338deg 355deg, #F28C45 355deg 360deg)",
              }}
            >
              <div className="flex h-full w-full items-center justify-center rounded-full">
                <div className="h-[74px] w-[74px] rounded-full bg-white" />
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[11px] font-medium text-[#3A4050]">
              {attendanceDistribution.map(([label, color]) => (
                <span key={label} className="inline-flex items-center gap-1.5">
                  <i
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  {label}
                </span>
              ))}
            </div>
          </div>
        </article>

        <article className={`${dashboardCardClass} xl:col-span-4`}>
          <CardHeader
            title="Department-wise Attendance"
            action={
              <div className="flex items-center gap-2">
                <PeriodTabs
                  options={["Today"]}
                  value={departmentPeriod}
                  onChange={setDepartmentPeriod}
                />
                {/* <button className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2459D6]">
                  View All <ArrowUpRight size={13} />
                </button> */}
              </div>
            }
          />
          <div className="mt-3 flex-1 overflow-hidden">
            <div className="grid grid-cols-[28px_1.5fr_1.2fr_40px] border-b border-[#E7EBF2] pb-2 text-[10px] font-bold text-[#697386]">
              <span>#</span>
              <span>Department</span>
              <span>Attendance (%)</span>
              <span />
            </div>
            <div className="divide-y divide-[#EEF2F7]">
              {departments.map(([name, percent, color], index) => (
                <div
                  key={String(name)}
                  className="grid min-h-[27px] grid-cols-[28px_1.5fr_1.2fr_40px] items-center gap-2 text-[11px]"
                >
                  <span className="font-semibold text-[#697386]">
                    {index + 1}
                  </span>
                  <span className="truncate font-semibold text-[#3A4050]">
                    {name}
                  </span>
                  <span className="h-2 rounded-full bg-[#EEF2F7]">
                    <span
                      className="block h-2 rounded-full"
                      style={{
                        width: `${percent}%`,
                        backgroundColor: String(color),
                      }}
                    />
                  </span>
                  <span className="text-right font-bold text-[#3A4050]">
                    {percent}%
                  </span>
                </div>
              ))}
            </div>
          </div>
          <button className="mt-2 inline-flex items-center gap-1 self-start text-[11px] font-semibold text-[#2459D6]">
            View Full Report <ArrowUpRight size={13} />
          </button>
        </article>

        <article className={`${dashboardCardClass} xl:col-span-6`}>
          <CardHeader
            title="Edge Attendance Monitor"
            action={
              <label className="relative inline-flex h-7 items-center">
                <span className="sr-only">Filter buildings</span>
                <select
                  value={selectedBuilding}
                  onChange={(event) => setSelectedBuilding(event.target.value)}
                  className="h-7 appearance-none rounded-[5px] border border-[#DFE4EE] bg-white pl-2 pr-6 text-[10px] font-semibold text-[#3A4050] outline-none transition-colors hover:border-[#2459D6] focus:border-[#2459D6]"
                >
                  {buildingOptions.map((building) => (
                    <option key={building} value={building}>
                      {building}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={12}
                  className="pointer-events-none absolute right-2 text-[#697386]"
                />
              </label>
            }
          />
          <div className="mt-2 grid flex-1 grid-cols-2 gap-1.5 overflow-hidden sm:grid-cols-3 lg:grid-cols-4">
            {visibleEdgeDevices.map(([room, time, label, state]) => (
              <div
                key={room}
                className={`grid min-h-[34px] grid-cols-[24px_1fr] items-center gap-1.5 rounded-[6px] border px-1.5 ${deviceStateClass[state]}`}
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-[5px] bg-white/70">
                  <MonitorCheck size={13} />
                </span>
                <span className="min-w-0">
                  <p className="truncate text-[10px] font-bold text-[#1F2430]">
                    {room}
                  </p>
                  <p className="truncate text-[9px] font-semibold">{time}</p>
                  {label && <p className="truncate text-[8px]">{label}</p>}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[9px] font-semibold text-[#697386]">
            <span className="inline-flex items-center gap-1">
              <i className="h-2 w-2 rounded-full bg-[#00956B]" /> Attendance
              Started
            </span>
            <span className="inline-flex items-center gap-1">
              <i className="h-2 w-2 rounded-full bg-[#A0AEC0]" /> Waiting
            </span>
            <span className="inline-flex items-center gap-1">
              <i className="h-2 w-2 rounded-full bg-[#EF9700]" /> Delayed
            </span>
            <span className="inline-flex items-center gap-1">
              <i className="h-2 w-2 rounded-full bg-[#2459D6]" /> No Schedule
            </span>
          </div>
        </article>

        <article className={`${dashboardCardClass} xl:col-span-6`}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] bg-[#F3F7FF] text-[#2459D6]">
                <BarChart3 size={18} />
              </span>
              <div className="min-w-0">
                <h2 className="truncate text-[15px] font-bold leading-tight text-[#111827]">
                  Today's Highlights
                </h2>
                <p className="truncate text-[10px] font-medium text-[#697386]">
                  Real-time snapshot of key campus metrics
                </p>
              </div>
            </div>
            <button className="inline-flex h-7 shrink-0 items-center gap-1 rounded-[7px] bg-[#F3F7FF] px-2.5 text-[10px] font-semibold text-[#2459D6]">
              View All <ArrowUpRight size={12} />
            </button>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2">
            {highlightCards.map((item) => (
              <div
                key={item.label}
                className={`grid min-h-[45px] grid-cols-[32px_1fr_40px] items-center gap-2 rounded-[7px] border border-[#EEF2F7] border-l-2 px-2.5 ${item.bg}`}
                style={{ borderLeftColor: item.color }}
              >
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/70"
                  style={{ color: item.color }}
                >
                  {item.icon}
                </span>
                <span className="min-w-0">
                  <p className="line-clamp-2 text-[10px] font-semibold leading-tight text-[#111827]">
                    {item.label}
                  </p>
                  <p
                    className="text-[16px] font-bold leading-none"
                    style={{ color: item.color }}
                  >
                    {item.value}
                  </p>
                </span>
                <span className="text-right">
                  <span
                    className="inline-flex items-center gap-0.5 rounded-[5px] bg-white/75 px-1.5 py-0.5 text-[9px] font-bold"
                    style={{ color: item.color }}
                  >
                    <ArrowUp size={9} /> {item.change}
                  </span>
                  <span className="mt-0.5 block text-[8px] font-semibold leading-tight text-[#697386]">
                    vs yesterday
                  </span>
                </span>
              </div>
            ))}
          </div>

          <div className="mt-2 flex-1 overflow-hidden rounded-[8px] border border-[#E7EBF2]">
            {todayHighlights.map((item) => (
              <div
                key={item.label}
                className="grid h-10 grid-cols-[32px_1.05fr_64px_1fr_36px] items-center gap-2 border-b border-[#EEF2F7] px-2.5 last:border-b-0"
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full ${item.bg}`}
                  style={{ color: item.color }}
                >
                  {item.icon}
                </span>
                <span className="min-w-0">
                  <p className="truncate text-[10px] font-semibold text-[#111827]">
                    {item.label}
                  </p>
                  <p
                    className="text-[15px] font-bold leading-none"
                    style={{ color: item.color }}
                  >
                    {item.value}
                  </p>
                </span>
                <span>
                  <span className="inline-flex items-center gap-0.5 rounded-[5px] bg-[#EAF8F0] px-1.5 py-0.5 text-[8px] font-bold text-[#16A34A]">
                    <ArrowUp size={8} /> {item.change}
                  </span>
                  <span className="mt-0.5 block text-[8px] font-semibold leading-tight text-[#697386]">
                    vs yesterday
                  </span>
                </span>
                <span className="min-w-0">
                  <span className="block h-1.5 rounded-full bg-[#EEF2F7]">
                    <span
                      className="block h-1.5 rounded-full"
                      style={{
                        width: `${item.percent}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </span>
                  <span className="mt-0.5 block truncate text-[8px] font-semibold text-[#697386]">
                    {item.caption}
                  </span>
                </span>
                <span
                  className="relative flex h-8 w-8 items-center justify-center rounded-full text-[9px] font-bold text-[#111827]"
                  style={{
                    background: `conic-gradient(${item.color} ${item.percent * 3.6}deg, #E7EBF2 0deg)`,
                  }}
                >
                  <span className="absolute inset-[4px] rounded-full bg-white" />
                  <span className="relative">{item.percent}%</span>
                </span>
              </div>
            ))}
          </div>

          <div className="mt-2 flex items-center justify-between rounded-[7px] bg-[#F3F7FF] px-2.5 py-1.5 text-[9px] font-semibold text-[#697386]">
            <span className="inline-flex items-center gap-1.5">
              <Clock3 size={11} />
              Last updated: 27 Jul 2026, 09:30 AM
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#2459D6]">
              <RefreshCw size={11} />
              Auto refresh in 45s
            </span>
          </div>
        </article>
      </section>
    </main>
  );
};

export default AdminDashboard;
