import {
  Activity,
  BookOpen,
  CalendarDays,
  CalendarX2,
  ChevronLeft,
  ChevronRight,
  Gauge,
  UserRoundCheck,
  UsersRound,
} from "lucide-react";
import { useState } from "react";

const subjectRows = [
  {
    code: "CS",
    title: "Design & Analysis of Algorithms",
    total: 42,
    present: 39,
    absent: 3,
    presentColor: "text-[#009b72]",
  },
  {
    code: "DB",
    title: "Database Management Systems",
    total: 38,
    present: 33,
    absent: 5,
    presentColor: "text-[#009b72]",
    highlighted: true,
  },
  {
    code: "OS",
    title: "Operating Systems",
    total: 40,
    present: 30,
    absent: 10,
    presentColor: "text-[#d97706]",
  },
  {
    code: "MA",
    title: "Probability & Statistics",
    total: 30,
    present: 27,
    absent: 3,
    presentColor: "text-[#009b72]",
  },
  {
    code: "CN",
    title: "Computer Networks",
    total: 34,
    present: 29,
    absent: 5,
    presentColor: "text-[#009b72]",
  },
  {
    code: "MA",
    title: "Probability & Statistics",
    total: 30,
    present: 27,
    absent: 3,
    presentColor: "text-[#009b72]",
  },
];

const calendarDays = [
  { label: "31", muted: true },
  { label: "1", blue: true },
  { label: "2", blue: true },
  { label: "3", blue: true },
  { label: "4", blue: true },
  { label: "5", blue: true },
  { label: "6", yellow: true, orangeText: true },
  { label: "7", yellow: true, orangeText: true },
  { label: "8", blue: true },
  { label: "9", red: true },
  { label: "10", blue: true },
  { label: "11", blue: true },
  { label: "12", blue: true },
  { label: "13", yellow: true, orangeText: true },
  { label: "14", yellow: true, orangeText: true },
  { label: "15", blue: true },
  { label: "16", blue: true },
  { label: "17", blue: true },
  { label: "18" },
  { label: "19" },
  { label: "20" },
  { label: "21" },
  { label: "22" },
  { label: "23" },
  { label: "24" },
  { label: "25" },
  { label: "26" },
  { label: "27" },
  { label: "28" },
  { label: "29" },
  { label: "30" },
  { label: "1", muted: true },
  { label: "2", muted: true },
  { label: "3", muted: true },
  { label: "4", muted: true },
];

const StatCard = ({
  label,
  value,
  icon,
  border,
  iconBg,
  textColor,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  border: string;
  iconBg: string;
  textColor: string;
}) => (
  <div
    role="group"
    aria-label={`${label}: ${value}`}
    className={`flex h-[104px] items-center gap-4 rounded-lg border border-[#dfe3eb] border-t-[3px] ${border} bg-white px-5 shadow-sm`}
  >
    <div
      aria-hidden="true"
      className={`flex h-[48px] w-[48px] items-center justify-center rounded-md border border-black/5 ${iconBg}`}
    >
      {icon}
    </div>
    <div>
      <p className={`text-[25px] font-bold leading-none ${textColor}`}>
        {value}
      </p>
      <p className="mt-1.5 text-[15px] text-[#667085]">{label}</p>
    </div>
  </div>
);

const AttendanceSummary = () => {
  const [selectedDay, setSelectedDay] = useState("18");

  return (
    <main
      className="min-h-screen bg-[#f6f7fb] p-6"
      aria-label="Attendance summary"
    >
      <div className="mx-auto max-w-[1380px] space-y-4">
        <section
          aria-label="Attendance totals"
          className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4"
        >
          <StatCard
            label="Total Classes"
            value={124}
            border="border-t-[#14762b]"
            iconBg="bg-[#e8fee8]"
            textColor="text-[#14762b]"
            icon={<UserRoundCheck size={24} color="#14762b" />}
          />
          <StatCard
            label="Present"
            value={108}
            border="border-t-[#1557a7]"
            iconBg="bg-[#eef4ff]"
            textColor="text-[#1557a7]"
            icon={<UsersRound size={24} color="#1557a7" />}
          />
          <StatCard
            label="Late"
            value={12}
            border="border-t-[#d97706]"
            iconBg="bg-[#fff4e6]"
            textColor="text-[#d97706]"
            icon={<Activity size={24} color="#d97706" />}
          />
          <StatCard
            label="Absent"
            value={16}
            border="border-t-[#e11d48]"
            iconBg="bg-[#fff1f2]"
            textColor="text-[#e11d48]"
            icon={<CalendarX2 size={24} color="#ef4444" />}
          />
        </section>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_390px]">
          <section
            aria-labelledby="subject-wise-attendance-title"
            className="overflow-hidden rounded-lg border border-[#dfe3eb] bg-white shadow-sm"
          >
            <div className="flex h-[62px] items-center gap-2.5 border-b border-[#dfe3eb] px-6">
              <BookOpen
                size={20}
                className="text-[#2453d4]"
                aria-hidden="true"
              />
              <h2
                id="subject-wise-attendance-title"
                className="text-[19px] font-semibold text-[#050816]"
              >
                Subject-Wise Attendance
              </h2>
            </div>

            <div className="divide-y divide-[#dfe3eb]" role="list">
              {subjectRows.map((row, index) => (
                <div
                  key={`${row.code}-${index}`}
                  role="listitem"
                  aria-label={`${row.title}, ${row.total} total classes, ${row.present} present, ${row.absent} absent`}
                  className="grid min-h-[88px] grid-cols-[58px_1fr_70px_98px_90px_36px] items-center gap-4 px-6"
                >
                  <div
                    className="flex h-[48px] w-[48px] items-center justify-center rounded-md bg-[#eef2ff] text-[16px] font-semibold text-[#4f46e5]"
                    aria-label={`Subject code ${row.code}`}
                  >
                    {row.code}
                  </div>
                  <div>
                    <h3 className="text-[17px] font-semibold leading-tight text-[#101322]">
                      {row.title}
                    </h3>
                    <p className="mt-1.5 text-[15px] text-[#667085]">
                      CS401 <span className="mx-1">•</span> Dr. Ramesh Kumar
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-[21px] font-bold leading-none text-[#101322]">
                      {row.total}
                    </p>
                    <p className="mt-1 text-[13px] text-[#667085]">Total</p>
                  </div>
                  <div
                    className={`py-1 text-center ${row.highlighted ? "" : ""}`}
                  >
                    <p
                      className={`text-[21px] font-bold leading-none ${row.presentColor}`}
                    >
                      {row.present}
                    </p>
                    <p className="mt-1 text-[13px] text-[#667085]">PRESENT</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[21px] font-bold leading-none text-[#e11d48]">
                      {row.absent}
                    </p>
                    <p className="mt-1 text-[13px] text-[#667085]">ABSENT</p>
                  </div>
                  <button
                    type="button"
                    aria-label={`View details for ${row.title}`}
                    className="flex h-[34px] w-[34px] items-center justify-center rounded-md border border-[#bfc7d4] text-[#667085]"
                  >
                    <ChevronRight size={21} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          <aside className="space-y-4">
            <section
              aria-labelledby="monthly-calendar-title"
              className="overflow-hidden rounded-lg border border-[#dfe3eb] bg-white shadow-sm"
            >
              <div className="flex h-[62px] items-center gap-2.5 border-b border-[#dfe3eb] px-6">
                <CalendarDays
                  size={20}
                  className="text-[#2453d4]"
                  aria-hidden="true"
                />
                <h2
                  id="monthly-calendar-title"
                  className="text-[19px] font-semibold text-[#050816]"
                >
                  Monthly Calendar
                </h2>
              </div>
              <div className="p-5">
                <div className="mb-5 flex items-center justify-between">
                  <h3
                    id="calendar-month-title"
                    className="text-[17px] font-semibold text-[#101322]"
                  >
                    June 2026
                  </h3>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      aria-label="Previous month"
                      className="flex h-[28px] w-[28px] items-center justify-center rounded-md border border-[#bfc7d4]"
                    >
                      <ChevronLeft size={18} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next month"
                      className="flex h-[28px] w-[28px] items-center justify-center rounded-md border border-[#bfc7d4]"
                    >
                      <ChevronRight size={18} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div
                  className="grid grid-cols-7 gap-1 text-center"
                  role="grid"
                  aria-labelledby="calendar-month-title"
                >
                  {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
                    <div
                      key={day}
                      role="columnheader"
                      aria-label={day}
                      className="pb-2 text-[15px] font-medium text-[#98a2b3]"
                    >
                      {day}
                    </div>
                  ))}
                  {calendarDays.map((day, index) => {
                    const isSelected = !day.muted && day.label === selectedDay;
                    const baseClass = day.blue
                      ? "bg-[#e8eefc] text-[#1d4ed8]"
                      : day.yellow
                        ? "bg-[#fff1bd]"
                        : day.red
                          ? "bg-[#fff1f2] text-[#e11d48]"
                          : day.muted
                            ? "text-[#98a2b3]"
                            : "text-[#050816]";

                    return (
                      <div
                        key={`${day.label}-${index}`}
                        role="gridcell"
                        aria-label={`${day.label} June 2026${day.muted ? ", outside current month" : ""}`}
                      >
                        <button
                          type="button"
                          disabled={day.muted}
                          aria-pressed={isSelected}
                          aria-label={`Select ${day.label} June 2026`}
                          onClick={() => setSelectedDay(day.label)}
                          className={`flex h-[38px] w-full items-center justify-center rounded-md text-[15px] font-medium transition ${
                            isSelected
                              ? "bg-[#7590dd] text-white ring-2 ring-[#2453d4] ring-offset-1"
                              : baseClass
                          } ${day.orangeText && !isSelected ? "text-[#d97706]" : ""} ${
                            day.muted
                              ? "cursor-not-allowed"
                              : "cursor-pointer hover:ring-2 hover:ring-[#2453d4] hover:ring-offset-1"
                          }`}
                        >
                          {day.label}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            <section
              aria-labelledby="overall-progress-title"
              className="overflow-hidden rounded-lg border border-[#dfe3eb] bg-white shadow-sm"
            >
              <div className="flex h-[62px] items-center gap-2.5 border-b border-[#dfe3eb] px-6">
                <Gauge
                  size={21}
                  className="text-[#2453d4]"
                  aria-hidden="true"
                />
                <h2
                  id="overall-progress-title"
                  className="text-[19px] font-semibold text-[#050816]"
                >
                  Overall Progress
                </h2>
              </div>
              <div className="flex h-[176px] items-center justify-center">
                <div
                  role="progressbar"
                  aria-label="Overall attendance present percentage"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={87}
                  className="relative h-[128px] w-[128px] rounded-full bg-[conic-gradient(#3767e8_0_313deg,#eef0f5_313deg_360deg)]"
                >
                  <div className="absolute inset-[12px] flex flex-col items-center justify-center rounded-full bg-white">
                    <p className="text-[21px] font-bold leading-none text-[#2453d4]">
                      87%
                    </p>
                    <p className="mt-1.5 text-[16px] text-[#667085]">Present</p>
                  </div>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
};

export default AttendanceSummary;
