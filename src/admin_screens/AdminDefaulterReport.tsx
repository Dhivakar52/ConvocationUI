import {
  Bell,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  RefreshCw,
  TimerReset,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import { useState } from "react";

const metrics = [
  [
    "Total Students",
    "2,847",
    "Across 7 Departments",
    "View all students →",
    "#2459D6",
    UsersRound,
  ],
  [
    "Total Defaulters",
    "412",
    "14.48% of total students",
    "View defaulter list →",
    "#FF4D5E",
    UserRound,
  ],
  [
    "Critical (<65%)",
    "128",
    "4.50% of total students",
    "Requires immediate action",
    "#FF5A5F",
    TimerReset,
  ],
  [
    "Warning (65% - 75%)",
    "284",
    "9.98% of total students",
    "Monitor and support",
    "#FF9B35",
    Bell,
  ],
  [
    "Lowest Attendance",
    "42%",
    "By John Mathew",
    "CS301 - Data Structures",
    "#4489FF",
    UsersRound,
  ],
] as const;

const students = [
  [
    "JM",
    "John Mathew",
    "22CS044",
    "B.Pharm",
    "Bachelor of Pharmacy",
    "Pharmacology for Anaesthesia",
    "230",
    "4th Year",
    "Sec B",
    "42%",
    "Critical",
    "18 / 42",
  ],
  [
    "KV",
    "Kavitha Velu",
    "22CS031",
    "B.Pharm (Practice)",
    "Bachelor of Pharmacy",
    "Patient Care and Monitoring",
    "231",
    "4th Year",
    "Sec B",
    "59%",
    "Critical",
    "17 / 42",
  ],
  [
    "SB",
    "Suresh Babu",
    "22CS053",
    "B.Optom",
    "Bachelor of Optometry",
    "Human Anatomy and Physiology",
    "227",
    "4th Year",
    "Sec A",
    "63%",
    "Warning",
    "16 / 42",
  ],
  [
    "AS",
    "Anitha Suresh",
    "22CS048",
    "B.D.S",
    "Bachelor of Dental Surgery",
    "Operation Theatre Techniques",
    "229",
    "4th Year",
    "Sec B",
    "68%",
    "Warning",
    "13 / 42",
  ],
  [
    "PV",
    "Pooja Verma",
    "22CS064",
    "M.Pharm",
    "Master of Pharmacy",
    "Sterilization and Infection Control",
    "232",
    "3rd Year",
    "Sec A",
    "70%",
    "Warning",
    "12 / 34",
  ],
  [
    "NK",
    "Nithya Krishnan",
    "22CS056",
    "M.Phil.",
    "Master of Philosophy",
    "Basics of Anaesthesia Technology",
    "228",
    "2nd Year",
    "Sec B",
    "71%",
    "Warning",
    "12 / 42",
  ],
  [
    "MS",
    "Mohammed Siddiq",
    "22CS043",
    "M.B.B.S",
    "Bachelor of Medicine and Surgery",
    "Human Anatomy and Physiology",
    "227",
    "1st Year",
    "Sec A",
    "74%",
    "Warning",
    "11 / 42",
  ],
] as const;

const filters = [
  [
    "department",
    "Department",
    "All Departments",
    [
      "B.Pharm",
      "B.Pharm (Practice)",
      "B.Optom",
      "B.D.S",
      "M.Pharm",
      "M.Phil.",
      "M.B.B.S",
    ],
  ],
  [
    "program",
    "Program",
    "All Programs",
    [
      "Bachelor of Pharmacy",
      "Bachelor of Optometry",
      "Bachelor of Dental Surgery",
      "Master of Pharmacy",
      "Master of Philosophy",
      "Bachelor of Medicine and Surgery",
    ],
  ],
  [
    "semester",
    "Semester",
    "All Semesters",
    [
      "Semester 1",
      "Semester 2",
      "Semester 3",
      "Semester 4",
      "Semester 5",
      "Semester 6",
      "Semester 7",
      "Semester 8",
    ],
  ],
  ["section", "Section", "All Sections", ["Sec A", "Sec B"]],
  [
    "course",
    "Class / Program",
    "All Classes",
    [
      "Pharmacology for Anaesthesia",
      "Patient Care and Monitoring",
      "Human Anatomy and Physiology",
      "Operation Theatre Techniques",
      "Sterilization and Infection Control",
      "Basics of Anaesthesia Technology",
    ],
  ],
] as const;

const Trend = ({ index }: { index: number }) => (
  <div className="flex h-6 items-end gap-[3px]">
    {[8, 14, 6, 18, 10, 22, 9, 16, 12, 20].map((height, bar) => (
      <i
        key={bar}
        className={`w-[3px] rounded-t ${
          bar > 6 && index > 1
            ? "bg-[#5FD29A]"
            : index < 2
              ? "bg-[#FF6976]"
              : "bg-[#FFA03C]"
        }`}
        style={{ height }}
      />
    ))}
  </div>
);

const reportTabs = [
  "All Defaulters",
  "Critical (< 65%)",
  "Warning (65% - 75%)",
] as const;

const AdminDefaulterReport = () => {
  const [activeTab, setActiveTab] =
    useState<(typeof reportTabs)[number]>("All Defaulters");
  const [selectedFilters, setSelectedFilters] = useState<
    Record<(typeof filters)[number][0], string>
  >({
    department: "",
    program: "",
    semester: "",
    section: "",
    course: "",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState("10");
  const [selectedStudent, setSelectedStudent] = useState<
    (typeof students)[number] | null
  >(null);
  const visibleStudents = students.filter((student) => {
    const matchesTab =
      activeTab === "All Defaulters" || activeTab.startsWith(student[10]);
    return (
      matchesTab &&
      (!selectedFilters.department ||
        student[3] === selectedFilters.department) &&
      (!selectedFilters.program || student[4] === selectedFilters.program) &&
      (!selectedFilters.course || student[5] === selectedFilters.course) &&
      (!selectedFilters.semester ||
        selectedFilters.semester === "Semester 4") &&
      (!selectedFilters.section || student[8] === selectedFilters.section)
    );
  });

  return (
    <main className="min-h-full bg-[#F7F9FD] p-2 text-[#172033]">
      <section className="rounded-lg border border-[#E2E7F0] bg-white p-2 shadow-sm">
        <div className="flex items-end justify-between gap-2">
          <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
            {filters.map(([key, label, placeholder, options]) => (
              <label key={key} className="min-w-0">
                <span className="mb-1 block text-[11px] font-semibold">
                  {label}
                </span>
                <select
                  value={selectedFilters[key]}
                  onChange={(event) => {
                    setSelectedFilters((prev) => ({
                      ...prev,
                      [key]: event.target.value,
                    }));
                    setCurrentPage(1);
                  }}
                  className="h-8 w-full rounded-md border border-[#DDE3ED] bg-white px-2.5 text-[11px] text-[#30394B] outline-none focus:border-[#2459D6]"
                >
                  <option value="">{placeholder}</option>
                  {options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <div className="flex shrink-0 gap-1.5">
            {/* <button className="flex h-8 items-center gap-1 rounded-md border border-[#2459D6] px-2 text-[11px] font-semibold text-[#2459D6]">
            <SlidersHorizontal size={12} /> More Filters
          </button> */}
            <button
              type="button"
              onClick={() => {
                setSelectedFilters({
                  department: "",
                  program: "",
                  semester: "",
                  section: "",
                  course: "",
                });
                setCurrentPage(1);
              }}
              className="flex h-8 items-center gap-1 rounded-md border border-[#DDE3ED] px-2 text-[11px]"
            >
              <RefreshCw size={11} /> Clear
            </button>
          </div>
        </div>

        <div className="mt-2 text-right text-[10px] text-[#7B879B]">
          Last updated: Today, 10:30 AM
        </div>

        <div className="mt-1.5 grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-5">
          {metrics.map(([label, value, note, footer, color, Icon]) => (
            <article
              key={label}
              className="min-h-[92px] rounded-lg border border-[#E6EAF2] bg-gradient-to-br from-white to-[#FAFBFF] p-3"
            >
              <div className="flex items-start gap-2.5">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#EAF0FF]">
                  <Icon size={16} color={color} />
                </span>
                <div>
                  <p className="text-[11px] font-semibold" style={{ color }}>
                    {label}
                  </p>
                  <p className="mt-1 text-[20px] font-bold leading-none">
                    {value}
                  </p>
                  <p className="mt-2 text-[10px] text-[#6D788D]">{note}</p>
                </div>
              </div>
              <p className="mt-2 pl-10 text-[10px]" style={{ color }}>
                {footer}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-2 rounded-lg border border-[#E2E7F0] bg-white p-2 shadow-sm">
        <div className="flex items-center justify-between border-b border-[#E6EAF2]">
          <div className="flex gap-5">
            {reportTabs.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                aria-pressed={activeTab === tab}
                className={`h-8 border-b-2 px-1 text-[11px] font-semibold ${
                  activeTab === tab
                    ? "border-[#2459D6] text-[#2459D6]"
                    : "border-transparent text-[#59677E]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="student-table-scroll mt-2 overflow-x-auto rounded-md border border-[#E6EAF2]">
          <div className="min-w-[1180px]">
            <div className="grid h-[36px] grid-cols-[28px_1.15fr_.85fr_1fr_1.4fr_.55fr_.55fr_.65fr_.65fr_.65fr_.8fr_.3fr] items-center gap-2 bg-[#F7F8FB] px-2 text-[11px] font-semibold text-[#4D586C]">
              <input type="checkbox" aria-label="Select all students" />
              <span>Student</span>
              <span>Department</span>
              <span>Program / Course</span>
              <span>
                Class / Program
                <br />
                <i className="font-normal">Course Code</i>
              </span>
              <span>Year</span>
              <span>Section</span>
              <span>Attendance %</span>
              <span>Status</span>
              <span>Classes Missed</span>
              <span>
                Last 10 Sessions
                <br />
                <i className="font-normal">(Trend)</i>
              </span>
              <span>Action</span>
            </div>

            {visibleStudents.map((student, index) => {
              const [
                initials,
                name,
                id,
                department,
                program,
                course,
                code,
                year,
                section,
                attendance,
                status,
                missed,
              ] = student;
              const critical = status === "Critical";
              return (
                <div
                  key={id}
                  className="grid h-[46px] grid-cols-[28px_1.15fr_.85fr_1fr_1.4fr_.55fr_.55fr_.65fr_.65fr_.65fr_.8fr_.3fr] items-center gap-2 border-t border-[#EEF1F6] px-2 text-[12px] text-[#253047]"
                >
                  <input type="checkbox" aria-label={`Select ${name}`} />
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#EAF0FF] text-[11px] font-bold text-[#2459D6]">
                      {initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{name}</p>
                      <p className="text-[10px] text-[#7A8597]">{id}</p>
                    </div>
                  </div>
                  <span className="truncate">{department}</span>
                  <span className="truncate">{program}</span>
                  <span className="truncate">
                    {course}
                    <br />
                    <i className="text-[10px] text-[#7A8597]">{code}</i>
                  </span>
                  <span>{year}</span>
                  <span>{section}</span>
                  <b className={critical ? "text-[#FF4958]" : "text-[#FF8C25]"}>
                    {attendance}
                  </b>
                  <span
                    className={`w-fit rounded px-2 py-1 text-[11px] font-semibold ${critical ? "bg-[#FFE8EB] text-[#F04452]" : "bg-[#FFF1DD] text-[#E9831E]"}`}
                  >
                    {status}
                  </span>
                  <b>{missed}</b>
                  <Trend index={index} />
                  <button
                    type="button"
                    onClick={() => setSelectedStudent(student)}
                    className="grid h-6 w-6 place-items-center rounded text-[#647086] hover:bg-[#EDF4FF] hover:text-[#2459D6]"
                    aria-label={`More actions for ${name}`}
                  >
                    <MoreHorizontal size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between text-[11px] text-[#5E6A80]">
          <span>
            Showing {visibleStudents.length} of{" "}
            {activeTab === "All Defaulters" ? 412 : visibleStudents.length}{" "}
            defaulters
          </span>
          <div className="flex items-center gap-1.5">
            <button className="grid h-7 w-7 place-items-center rounded border">
              <ChevronLeft size={11} />
            </button>
            {[1, 2, 3, 4].map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`grid h-[30px] min-w-[30px] place-items-center rounded-[6px] border text-[11px] ${
                  currentPage === page
                    ? "border-[#2459D6] bg-[#2459D6] text-white"
                    : "border-[#CCD3E1] bg-white text-[#565D6D]"
                }`}
              >
                {page}
              </button>
            ))}
            <span>... 42</span>
            <button className="grid h-7 w-7 place-items-center rounded border">
              <ChevronRight size={11} />
            </button>
            <select
              value={pageSize}
              onChange={(event) => setPageSize(event.target.value)}
              className="ml-4 h-[30px] rounded-[6px] border border-[#CCD3E1] bg-white px-2 text-[11px] outline-none focus:border-[#2459D6]"
              aria-label="Rows per page"
            >
              {["10", "20", "50"].map((size) => (
                <option key={size} value={size}>
                  {size} / page
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-2 rounded bg-[#EDF4FF] px-2 py-1.5 text-[11px] text-[#66728A]">
          ⓘ All times and percentages are calculated based on classes conducted
          vs attended.
        </div>
      </section>

      {selectedStudent && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <button
            type="button"
            className="absolute inset-0 bg-black/25"
            aria-label="Close student details"
            onClick={() => setSelectedStudent(null)}
          />
          <aside className="relative z-10 flex h-full w-full max-w-[380px] flex-col bg-white shadow-2xl">
            <div className="flex h-[64px] items-center justify-between border-b border-[#E2E7F0] bg-[#F7F8FB] px-5">
              <div>
                <h2 className="text-[16px] font-semibold text-[#172033]">
                  Student Details
                </h2>
                <p className="text-[11px] text-[#697386]">
                  Attendance exception information
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="grid h-8 w-8 place-items-center rounded-md hover:bg-[#EAF0FF]"
                aria-label="Close drawer"
              >
                <X size={19} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <div className="mb-5 flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-[#EAF0FF] text-[14px] font-bold text-[#2459D6]">
                  {selectedStudent[0]}
                </span>
                <div>
                  <h3 className="text-[15px] font-semibold text-[#172033]">
                    {selectedStudent[1]}
                  </h3>
                  <p className="text-[12px] text-[#697386]">
                    {selectedStudent[2]}
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[#E8EBF1] rounded-lg border border-[#E2E7F0] px-4">
                {[
                  ["Department", selectedStudent[3]],
                  ["Program", selectedStudent[4]],
                  ["Class / Program", selectedStudent[5]],
                  ["Course Code", selectedStudent[6]],
                  ["Year", selectedStudent[7]],
                  ["Section", selectedStudent[8]],
                  ["Attendance", selectedStudent[9]],
                  ["Status", selectedStudent[10]],
                  ["Classes Missed", selectedStudent[11]],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex min-h-[42px] items-center justify-between gap-4 py-2 text-[12px]"
                  >
                    <span className="text-[#697386]">{label}</span>
                    <span className="max-w-[210px] text-right font-medium text-[#202124]">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
};

export default AdminDefaulterReport;
