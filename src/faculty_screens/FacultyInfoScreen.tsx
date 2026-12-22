import {
  BookOpen,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileText,
  GraduationCap,
  ListChecks,
  Send,
  TimerReset,
  UserRound,
  Users,
} from "lucide-react";

const summaryCards = [
  {
    label: "Total Students",
    value: "482",
    detail: "Across 12 Sections",
    footer: "↑ 8 this semester",
    icon: Users,
    color: "#20B978",
    background: "#F0FCF7",
  },
  {
    label: "Today's Classes",
    value: "6",
    detail: "Next class at",
    footer: "10:30 AM - Room B203",
    icon: CalendarDays,
    color: "#3567F6",
    background: "#F3F6FF",
  },
  {
    label: "Attendance Today",
    value: "91%",
    detail: "438 Present  |  44 Absent",
    footer: "",
    icon: ClipboardCheck,
    color: "#20B978",
    background: "#F0FCF7",
  },
  {
    label: "Pending Attendance",
    value: "2",
    detail: "Classes",
    footer: "Requires submission",
    icon: ListChecks,
    color: "#FF721F",
    background: "#FFF8ED",
  },
  {
    label: "Assignments Pending",
    value: "18",
    detail: "To Review",
    footer: "",
    icon: FileText,
    color: "#7857F6",
    background: "#F7F3FF",
  },
];

const schedule = [
  ["09:00 AM", "Pharmacology", "B.Pharm III A  |  Room 304", "Completed"],
  ["10:30 AM", "Pharmaceutical Chemistry", "B.Pharm II B  |  Room 202", "Next"],
  ["01:30 PM", "Lab", "B.Pharm I  |  Lab 2", "Upcoming"],
  ["03:30 PM", "Seminar", "Final Year  |  Auditorium", "Upcoming"],
];

const actions = [
  ["Mark Attendance", ClipboardCheck, "#3567F6"],
  ["Attendance Reports", FileText, "#3567F6"],
  ["Student List", UserRound, "#3567F6"],
  ["Course Materials", BookOpen, "#20B978"],
  ["Assignments", FileText, "#FF721F"],
  ["Examination Marks", GraduationCap, "#7857F6"],
  ["Timetable", CalendarDays, "#7857F6"],
  ["Send Notice", Send, "#3567F6"],
] as const;

const sectionRows = [
  ["B.Pharm I A", "120", "114", "95%"],
  ["B.Pharm I B", "118", "111", "94%"],
  ["B.Pharm II A", "106", "91", "87%"],
  ["B.Pharm II B", "110", "88", "80%"],
  ["M.Pharm I", "42", "41", "98%"],
  ["M.Pharm II", "40", "39", "98%"],
];

const calendarCategories = {
  Class: {
    color: "#65748D",
    dates: [
      1, 2, 3, 5, 6, 8, 9, 10, 12, 13, 15, 17, 18, 19, 20, 21, 22, 24,
      25, 26, 27, 30, 31,
    ],
  },
  Exam: { color: "#FF5667", dates: [7, 14, 28] },
  Holiday: { color: "#20B978", dates: [16] },
  Event: { color: "#7657EF", dates: [4, 11, 23, 29] },
} as const;

const calendarDateCategory = Object.entries(calendarCategories).reduce<
  Record<number, keyof typeof calendarCategories>
>((dates, [category, details]) => {
  details.dates.forEach((date) => {
    dates[date] = category as keyof typeof calendarCategories;
  });
  return dates;
}, {});

const alerts = [
  ["JS", "John Stephen", "B.Pharm II-A", "72%", "Needs counselling"],
  ["PK", "Priya K", "B.Pharm II-B", "69%", "Medical leave exceeded"],
  ["RA", "Rahul Arjun", "B.Pharm I-A", "64%", "3 consecutive absences"],
];

const Card = ({
  children,
  className = "",
  style,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) => (
  <section
    className={`rounded-xl border border-[#E6EAF2] bg-white shadow-[0_3px_14px_rgba(39,55,85,0.05)] ${className}`}
    style={style}
  >
    {children}
  </section>
);

const CardTitle = ({
  title,
  action = "View All",
}: {
  title: string;
  action?: string;
}) => (
  <div className="mb-3 flex items-center justify-between">
    <h2 className="text-[13px] font-bold text-[#141A2D]">{title}</h2>
    <button type="button" className="text-[9px] font-semibold text-[#3467F6]">
      {action}
    </button>
  </div>
);

const FacultyInfoScreen = () => {
  return (
    <div className="min-h-full min-w-0 rounded-lg bg-[#F8FAFE] p-1 text-[#1B2236] sm:rounded-xl sm:p-2">
      <div className="mb-2 grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-5">
        {summaryCards.map((item) => {
          const Icon = item.icon;
          return (
            <Card
              key={item.label}
              className="min-h-[108px] p-3"
              style={{ background: item.background }}
            >
              <div className="flex items-start gap-3">
                <Icon size={22} color={item.color} strokeWidth={2.2} />
                <div>
                  <p className="text-[10px] font-semibold">{item.label}</p>
                  <p className="mt-2 text-[23px] font-bold leading-none">
                    {item.value}
                  </p>
                  <p className="mt-2 text-[9px] text-[#59677F]">
                    {item.detail}
                  </p>
                  {item.label === "Attendance Today" && (
                    <div className="mt-2 h-1.5 w-28 rounded-full bg-[#DDE5F2]">
                      <div className="h-full w-[91%] rounded-full bg-[#20B978]" />
                    </div>
                  )}
                  {item.footer && (
                    <p
                      className="mt-2 text-[8px]"
                      style={{ color: item.color }}
                    >
                      {item.footer}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-2 xl:grid-cols-12">
        <Card className="p-3 xl:col-span-5">
          <CardTitle
            title="Department Attendance Overview"
            action="This Week⌄"
          />
          <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-[112px_1fr] sm:grid-cols-[125px_1fr] sm:gap-4">
            <div className="mx-auto grid h-[100px] w-[100px] place-items-center rounded-full bg-[conic-gradient(#25B97B_0_95%,#E7EEF5_95%)] sm:h-[112px] sm:w-[112px]">
              <div className="grid h-[76px] w-[76px] place-items-center rounded-full bg-white text-center sm:h-[84px] sm:w-[84px]">
                <div>
                  <p className="text-xl font-bold">95%</p>
                  <p className="text-[8px] text-[#69768C]">
                    Overall Attendance
                  </p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                ["452", "Present", "#20B978"],
                ["30", "Absent", "#FF3B4F"],
                ["14", "Late", "#FF8A24"],
              ].map(([value, label, color]) => (
                <div
                  key={label}
                  className="grid h-[62px] place-items-center rounded-lg border border-[#E5EAF2]"
                >
                  <div>
                    <p className="text-base font-bold" style={{ color }}>
                      {value}
                    </p>
                    <p className="text-[8px] text-[#66748C]">{label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-2 flex h-[112px] items-end justify-around border-b border-[#E6EAF2] px-3">
            {[95, 96, 92, 94, 97].map((value, index) => (
              <div
                key={value}
                className="flex h-full flex-col items-center justify-end"
              >
                <span className="mb-1 text-[8px] font-bold">{value}%</span>
                <div
                  className="w-9 rounded-t bg-gradient-to-b from-[#4E83F5] to-[#BFD5FF]"
                  style={{ height: `${value - 20}%` }}
                />
                <span className="mt-1 text-[8px] text-[#65748D]">
                  {["Mon", "Tue", "Wed", "Thu", "Fri"][index]}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-3 xl:col-span-4">
          <CardTitle title="Today's Schedule" />
          <div>
            {schedule.map(([time, title, detail, status], index) => (
              <div
                key={time}
                className={`grid grid-cols-[58px_14px_1fr_auto] items-center gap-1 py-2 ${
                  index === 1 ? "rounded-lg bg-[#F2F5FF]" : ""
                }`}
              >
                <span className="text-[8px] font-semibold">{time}</span>
                <span
                  className={`h-2.5 w-2.5 rounded-full border-2 ${
                    index === 0
                      ? "border-[#20B978] bg-[#20B978]"
                      : "border-[#7D9FF6] bg-white"
                  }`}
                />
                <div>
                  <p className="text-[9px] font-bold">{title}</p>
                  <p className="text-[7px] text-[#65748D]">{detail}</p>
                </div>
                <span className="rounded-[4px] bg-[#EFF4FF] px-2 py-1 text-[7px] text-[#5577DD]">
                  {status}
                </span>
              </div>
            ))}
          </div>
          <button className="mt-2 h-8 w-full rounded-md bg-[#F4F6FC] text-[8px] font-semibold text-[#3567F6]">
            View Full Timetable →
          </button>
        </Card>

        <Card className="p-3 xl:col-span-3">
          <CardTitle title="Quick Actions" />
          <div className="grid grid-cols-3 gap-2">
            {actions.map(([label, Icon, color]) => (
              <button
                key={label}
                className="flex min-h-[64px] flex-col items-center justify-center gap-2 rounded-lg border border-[#E8EBF2] bg-white p-2 text-center"
              >
                <Icon size={20} color={color} />
                <span className="text-[8px] font-semibold">{label}</span>
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-2 xl:col-span-4">
          <div className="mb-1.5 flex items-center justify-between">
            <h2 className="text-[13px] font-bold leading-tight text-[#141A2D]">
              Section Wise Attendance
            </h2>
            <button
              type="button"
              className="text-[9px] font-semibold text-[#3467F6]"
            >
              View Details
            </button>
          </div>
          <table className="w-full table-fixed border-separate border-spacing-x-0 border-spacing-y-[2px] text-left text-[3.5px] leading-none">
            <thead className="bg-[#F5F7FB] text-[#56647C]">
              <tr>
                {["Section", "Strength", "Present", "Attendance %"].map(
                  (head) => (
                    <th key={head} className="px-1 py-0.5 font-semibold">
                      {head}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {sectionRows.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell) => (
                    <td key={cell} className="truncate px-1 py-[3px]">
                      <span style={{ fontSize: "10px" }}>{cell}</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card className="p-3 xl:col-span-4">
          <CardTitle title="Student Alerts (Attendance < 75%)" />
          <div className="space-y-2">
            {alerts.map(([initials, name, section, rate]) => (
              <div
                key={name}
                className="grid grid-cols-[30px_1fr_auto] items-center rounded-lg bg-[#FFF3F5] p-2"
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-[#E9E0FF] text-[8px] font-bold text-[#7155D8]">
                  {initials}
                </span>
                <div>
                  <p className="text-[9px] font-bold">{name}</p>
                  <p className="text-[7px] text-[#65748D]">{section}</p>
                </div>
                <div className="text-right">
                  <p className="text-[13px] font-bold text-[#FF3B4F]">{rate}</p>
                  {/* <p className="flex items-center gap-1 text-[7px] text-[#65748D]">
                    <TriangleAlert size={9} color="#FF3B4F" />
                    {reason}
                  </p> */}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-3 xl:order-[8] xl:col-span-6">
          <CardTitle title="Faculty Activity" action="" />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(
              [
                ["Classes Conducted", "142", Users, "#3567F6"],
                ["Attendance Submitted", "100%", CheckCircle2, "#20B978"],
                [
                  "Average Student Attendance",
                  "94%",
                  ChartNoAxesColumnIncreasing,
                  "#3567F6",
                ],
                ["Pending Tasks", "2", ListChecks, "#FF721F"],
              ] as const
            ).map(([label, value, MetricIcon, color], index) => (
              <div
                key={String(label)}
                className={`relative flex min-h-[126px] flex-col justify-around rounded-lg p-3 ${["bg-[#F1F7FF]", "bg-[#EEFCF7]", "bg-[#F2F7FF]", "bg-[#FFF7EA]"][index]}`}
              >
                <p className="max-w-[90px] text-[9px] font-semibold leading-[1.35]">
                  {String(label)}
                </p>
                <p className="text-[22px] font-bold leading-none">
                  {String(value)}
                </p>
                <MetricIcon
                  size={index === 1 ? 22 : 20}
                  color={String(color)}
                  strokeWidth={2.2}
                  className={`absolute right-5 ${
                    index === 1 ? "top-7" : "bottom-7"
                  }`}
                />
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-3 xl:order-[7] xl:col-span-6">
          <CardTitle title="Upcoming Events" />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(
              [
                [
                  "Tomorrow",
                  "Guest Lecture",
                  "AI in Healthcare",
                  "10:00 AM",
                  "Auditorium",
                  CalendarDays,
                  "#20B978",
                ],
                [
                  "Friday, 01 Aug",
                  "Department Meeting",
                  "",
                  "2:00 PM",
                  "Seminar Hall",
                  CalendarDays,
                  "#3567F6",
                ],
                [
                  "Monday, 04 Aug",
                  "Internal Examination",
                  "Semester III",
                  "All Day",
                  "",
                  CalendarDays,
                  "#FF721F",
                ],
                [
                  "Saturday, 09 Aug",
                  "Workshop",
                  "Pharma Research",
                  "11:00 AM",
                  "Lab 1",
                  TimerReset,
                  "#7857F6",
                ],
              ] as const
            ).map(
              ([date, event, detail, time, venue, EventIcon, color], index) => (
                <div
                  key={String(event)}
                  className={`flex min-h-[126px] flex-col justify-around rounded-lg p-3 ${["bg-[#EFFCF7]", "bg-[#F1F6FF]", "bg-[#FFF5EC]", "bg-[#F5F0FF]"][index]}`}
                >
                  <div className="flex items-center gap-1.5">
                    <EventIcon
                      size={14}
                      color={String(color)}
                      strokeWidth={2.2}
                    />
                    <p
                      className="text-[7px] font-semibold"
                      style={{ color: String(color) }}
                    >
                      {String(date)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[8px] font-bold">{String(event)}</p>
                    {detail && (
                      <p className="mt-1 text-[7px] text-[#65748D]">
                        {String(detail)}
                      </p>
                    )}
                  </div>
                  <div className="text-[7px] text-[#65748D]">
                    <p>{String(time)}</p>
                    {venue && <p className="mt-1">{String(venue)}</p>}
                  </div>
                </div>
              ),
            )}
          </div>
        </Card>

        <Card className="p-3 xl:order-[6] xl:col-span-4">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-[13px] font-bold">Academic Calendar</h2>
            <div className="flex items-center gap-2 text-[9px]">
              <ChevronLeft size={13} />
              <b>July 2026</b>
              <ChevronRight size={13} />
            </div>
          </div>
          <div className="grid grid-cols-7 gap-y-1 text-center text-[8px]">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <b key={day} className="py-1">
                {day}
              </b>
            ))}
            {Array.from({ length: 35 }, (_, index) => index - 2).map(
              (day, index) => {
                const category = calendarDateCategory[day];
                return (
                  <span
                    key={index}
                    title={category}
                    className={`mx-auto grid h-5 w-5 place-items-center rounded-full ${day < 1 || day > 31 ? "text-[#C1C7D1]" : category && category !== "Class" ? "font-semibold text-white" : ""}`}
                    style={
                      category && category !== "Class"
                        ? { backgroundColor: calendarCategories[category].color }
                        : undefined
                    }
                  >
                    {day < 1 ? 28 + day : day > 31 ? day - 31 : day}
                  </span>
                );
              },
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[9px]">
            {Object.entries(calendarCategories).map(([category, details]) => (
              <span key={category} style={{ color: details.color }}>
                {"●"} {category} ({details.dates.length})
              </span>
            ))}
          </div>
          <div className="hidden">
            <span>● Class</span>
            <span className="text-[#FF5667]">● Exam</span>
            <span className="text-[#20B978]">● Holiday</span>
            <span className="text-[#7657EF]">● Event</span>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default FacultyInfoScreen;
