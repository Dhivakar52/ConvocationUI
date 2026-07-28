import {
  AlertTriangle,
  CalendarX2,
  MoreHorizontal,
  TrendingDown,
  UsersRound,
} from "lucide-react";

const classTabs = [
  { label: "All Classes", count: 7, active: true },
  { label: "CS301 - Data Structures", meta: "Sec B", count: 3 },
  { label: "CS402 - Algorithms", meta: "Sec A", count: 3 },
  { label: "CS411 - OS Lab", meta: "Sec B", count: 1 },
];

const summaryCards = [
  {
    title: "Total Defaulters",
    value: "7",
    note: "across all classes",
    border: "border-t-[#2359d6]",
    text: "text-[#2359d6]",
    iconBg: "bg-[#EEF4FF]",
    iconColor: "#2359d6",
    icon: UsersRound,
  },
  {
    title: "Critical (<65%)",
    value: "2",
    note: "require formal action",
    border: "border-t-[#e11d48]",
    text: "text-[#e11d48]",
    iconBg: "bg-[#FFF1F2]",
    iconColor: "#e11d48",
    icon: AlertTriangle,
  },
  {
    title: "Warning (65-75%)",
    value: "5",
    note: "borderline students",
    border: "border-t-[#d97706]",
    text: "text-[#b45309]",
    iconBg: "bg-[#FFFBEB]",
    iconColor: "#d97706",
    icon: CalendarX2,
  },
  {
    title: "Lowest Attendance",
    value: "59%",
    note: "Suresh Babu - CS402",
    border: "border-t-[#059669]",
    text: "text-[#065f46]",
    iconBg: "bg-[#ECFDF5]",
    iconColor: "#059669",
    icon: TrendingDown,
  },
];

const defaulters = [
  {
    initials: "KV",
    name: "Kavitha Velu",
    course: "CS301",
    id: "22CS044",
    roll: "22CS044",
    status: "Critical",
    attendance: 59,
    missed: "17 of 42",
    needed: "+26 more",
    avatar: "bg-[#FFE8EE] text-[#B4235A]",
  },
  {
    initials: "SB",
    name: "Suresh Babu",
    course: "CS402",
    id: "22CS053",
    roll: "22CS053",
    status: "Critical",
    attendance: 63,
    missed: "16 of 42",
    needed: "+22 more",
    avatar: "bg-[#FFE8EE] text-[#B42318]",
  },
  {
    initials: "AS",
    name: "Anitha Suresh",
    course: "CS301",
    id: "22CS048",
    roll: "22CS048",
    status: "Warning",
    attendance: 68,
    missed: "13 of 42",
    needed: "+10 more",
    avatar: "bg-[#FCE7F3] text-[#BE185D]",
  },
  {
    initials: "PV",
    name: "Pooja Verma",
    course: "CS411",
    id: "22CS064",
    roll: "22CS064",
    status: "Warning",
    attendance: 70,
    missed: "6 of 20",
    needed: "+4 more",
    avatar: "bg-[#FCE7F3] text-[#BE185D]",
  },
  {
    initials: "NK",
    name: "Nithya Krishnan",
    course: "CS402",
    id: "22CS056",
    roll: "22CS056",
    status: "Warning",
    attendance: 71,
    missed: "12 of 42",
    needed: "+6 more",
    avatar: "bg-[#FCE7F3] text-[#BE185D]",
  },
  {
    initials: "MS",
    name: "Mohammed Siddiq",
    course: "CS301",
    id: "22CS043",
    roll: "22CS043",
    status: "Warning",
    attendance: 74,
    missed: "11 of 42",
    needed: "+2 more",
    avatar: "bg-[#FFF2D2] text-[#A15C00]",
  },
  {
    initials: "AP",
    name: "Arjun Patel",
    course: "CS402",
    id: "22CS041",
    roll: "22CS041",
    status: "Warning",
    attendance: 74,
    missed: "11 of 42",
    needed: "+2 more",
    avatar: "bg-[#E8F2FF] text-[#2459D6]",
  },
];

const statusClass: Record<string, string> = {
  Critical: "bg-[#FFF1F0] text-[#B42318]",
  Warning: "bg-[#FFF7E6] text-[#8A5A00]",
};

const AdminDefaulterReport = () => {
  return (
    <main className="mx-auto min-h-[calc(100vh-76px)] w-[96%] bg-silver-bg py-4">
      <section
        aria-label="Defaulter report totals"
        className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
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
                  {card.title}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      <section className="mt-4 rounded-[10px] border border-[#DFE4EE] bg-white p-5 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {classTabs.map((tab) => (
            <button
              key={tab.label}
              className={`inline-flex h-[38px] min-w-[150px] items-center justify-center gap-2 rounded-[7px] border px-4 text-[13px] font-semibold ${
                tab.active
                  ? "border-[#2359d6] bg-[#2359d6] text-white"
                  : "border-[#D7DCE6] bg-white text-[#697386]"
              }`}
            >
              <span className="truncate">{tab.label}</span>
              {tab.meta && (
                <span className="text-[10px] font-bold text-[#9AA1B3]">
                  {tab.meta}
                </span>
              )}
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  tab.active
                    ? "bg-white/15 text-white"
                    : "bg-[#FFF1F0] text-[#B42318]"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="text-[14px] font-bold uppercase text-[#4B5563]">
            7 students below 75% threshold
          </h2>
          <div className="flex flex-wrap gap-2">
            {["All defaulters", "Critical (<65%)", "Warning (65-75%)"].map(
              (filter, index) => (
                <button
                  key={filter}
                  className={`h-[30px] rounded-full border px-4 text-[12px] font-semibold ${
                    index === 0
                      ? "border-[#2359d6] bg-[#2359d6] text-white"
                      : "border-[#CCD3E1] bg-white text-[#697386]"
                  }`}
                >
                  {filter}
                </button>
              ),
            )}
          </div>
        </div>

        <section className="mt-3 overflow-hidden rounded-[10px] border border-[#DFE4EE] bg-white">
          <div className="border-b border-[#DFE4EE] px-4 py-3">
            <h3 className="text-[14px] font-bold text-[#1F2430]">
              All classes - Defaulter list
            </h3>
            <p className="text-[12px] font-medium text-[#697386]">
              Combined view across CS301, CS402, CS411
            </p>
          </div>

          <div className="student-table-scroll overflow-x-auto">
            <div className="min-w-[940px]">
              <div className="grid grid-cols-[2fr_0.8fr_1fr_1fr_1fr_1.2fr_0.9fr_0.9fr] items-center bg-[#F8FAFD] px-4 py-3 text-[11px] font-bold uppercase text-[#697386]">
                <span>Student</span>
                <span>Roll No.</span>
                <span>Status</span>
                <span>Attendance %</span>
                <span>Classes Missed</span>
                <span>Last 10 Sessions</span>
                <span>Classes Needed</span>
                <span>Action</span>
              </div>

              <div className="divide-y divide-[#EEF2F7]">
                {defaulters.map((student, studentIndex) => (
                  <div
                    key={student.id}
                    className="grid min-h-[72px] grid-cols-[2fr_0.8fr_1fr_1fr_1fr_1.2fr_0.9fr_0.9fr] items-center px-4 py-3 text-[12px] text-[#3A4050]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${student.avatar}`}
                      >
                        {student.initials}
                      </span>
                      <span className="min-w-0">
                        <p className="truncate text-[13px] font-bold text-[#1F2430]">
                          {student.name}
                        </p>
                        <span className="inline-flex items-center gap-1">
                          <span className="rounded-[4px] bg-[#F2F4F7] px-1.5 text-[10px] font-bold text-[#697386]">
                            {student.course}
                          </span>
                          <span className="text-[11px] font-medium text-[#697386]">
                            {student.id}
                          </span>
                        </span>
                      </span>
                    </div>
                    <span className="font-semibold text-[#697386]">
                      {student.roll}
                    </span>
                    <span
                      className={`inline-flex w-fit items-center gap-1.5 rounded-[5px] px-2 py-1 text-[11px] font-bold ${statusClass[student.status]}`}
                    >
                      <i className="h-1.5 w-1.5 rounded-full bg-current" />
                      {student.status}
                    </span>
                    <span className="flex items-center gap-2">
                      <i
                        className={`h-1.5 w-3 rounded-full ${
                          student.status === "Critical"
                            ? "bg-[#B42318]"
                            : "bg-[#8A5A00]"
                        }`}
                      />
                      <span
                        className={`font-bold ${
                          student.status === "Critical"
                            ? "text-[#B42318]"
                            : "text-[#8A5A00]"
                        }`}
                      >
                        {student.attendance}%
                      </span>
                    </span>
                    <span>
                      <b className="text-[#B42318]">
                        {student.missed.split(" ")[0]}
                      </b>{" "}
                      <span className="text-[#697386]">
                        {student.missed.replace(/^\S+\s/, "")} classes
                      </span>
                    </span>
                    <span className="flex items-center gap-1">
                      {Array.from({ length: 10 }).map((_, index) => {
                        const isMissed = (index + studentIndex) % 4 === 0;
                        return (
                          <i
                            key={`${student.id}-${index}`}
                            className={`h-3 w-1 rounded-full ${
                              isMissed ? "bg-[#FAD1D0]" : "bg-[#DDF5E8]"
                            }`}
                          />
                        );
                      })}
                    </span>
                    <span className="inline-flex w-fit rounded-[5px] bg-[#DDEBFF] px-2 py-1 text-[11px] font-bold text-[#2459D6]">
                      {student.needed}
                    </span>
                    <button
                      type="button"
                      className="flex h-[32px] w-[38px] items-center justify-center rounded-[6px] border border-[#CCD3E1] bg-white text-[#747782] hover:border-[#2459D6] hover:text-[#2459D6]"
                      aria-label={`Show actions for ${student.name}`}
                    >
                      <MoreHorizontal size={22} strokeWidth={2.4} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="mt-4 flex flex-col gap-2 text-[12px] font-medium text-[#697386] sm:flex-row sm:items-center sm:justify-between">
          <span>7 defaulters shown - Semester 4 - 2025-26</span>
          <span className="flex flex-wrap gap-4">
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-[3px] bg-[#FFF1F0]" />
              Critical &lt;65%
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-[3px] bg-[#FFF7E6]" />
              Warning 65-75%
            </span>
          </span>
        </div>
      </section>
    </main>
  );
};

export default AdminDefaulterReport;
