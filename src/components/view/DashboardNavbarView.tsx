import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Button, DatePicker, Popover } from "antd";
import dayjs from "dayjs";
import {
  ChevronDown,
  ChevronLeft,
  Columns3,
  Download,
  Filter,
  GraduationCap,
  Hash,
  LogOut,
  Search,
  UserRound,
} from "lucide-react";
import mainIcon from "../../assets/images/mainIcon.png";
import logo from "../../assets/images/logowithbg.png";
// import { render_heading } from "../../utils/helpers";

import { COLOR } from "../../utils/colors";
import { useDispatch } from "react-redux";
import { resetUser } from "../../redux/userSlice";
import { useSelector } from "react-redux";
import type { RootState } from "../../redux/store";
import { DISPLAY_DATE_FORMAT, formatDisplayDate } from "../../utils/helpers";

const DashboardNavbarView = ({
  isSidebarOpen,
}: {
  isSidebarOpen?: boolean;
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { student_Detail, userDetail } = useSelector(
    (state: RootState) => state.authSlice,
  );
  const [searchParams, setSearchParams] = useSearchParams();
  const studentRouteTitles: Record<string, string> = {
    "/student/dashboard": "Student Details",
    "/student/dashboard/wallet": "Campus Wallet",
    "/student/dashboard/timetable": "Timetable",
  };
  const studentRouteTitle = studentRouteTitles[location.pathname];
  const isStudentAttendance =
    location.pathname === "/student/dashboard/attendance";
  const isAdminStudentAttendance =
    location.pathname === "/admin/dashboard/studentInfo/attendance";
  const isDayAttendance = isStudentAttendance || isAdminStudentAttendance;
  const isAttendanceSummary =
    location.pathname === "/student/dashboard/attendance-summary";
  const isAdminStudentInfo =
    location.pathname === "/admin/dashboard/studentInfo";
  const isAdminStudentTimetable =
    location.pathname === "/admin/dashboard/studentInfo/timetable";
  const isAdminConvocation =
    location.pathname === "/admin/dashboard/convocation";
  const isAdminConvocationLog =
    location.pathname === "/admin/dashboard/convocation-log";
  const isFacultyDashboard = location.pathname === "/faculty/dashboard";
  const isFacultyDataStructure =
    location.pathname === "/faculty/dashboard/data-structure";
  const isFacultyWeeklyAttendance =
    location.pathname === "/faculty/dashboard/weekly-attendance";
  const selectedDate = searchParams.get("attendanceDate");
  const studentSearch = searchParams.get("studentSearch") ?? "";
  const hiddenStudentColumns = new Set(
    (searchParams.get("hiddenStudentColumns") ?? "")
      .split(",")
      .filter(Boolean),
  );
  const studentColumns = [
    ["studentId", "Student ID"],
    ["name", "Name"],
    ["phone", "Phone Number"],
    ["department", "Department"],
    ["status", "Status"],
    ["action", "Action"],
  ];
  const convocationSearch = searchParams.get("convocationSearch") ?? "";
  const convocationLogSearch = searchParams.get("convocationLogSearch") ?? "";
  const weeklyFrom =
    searchParams.get("weeklyFrom") ??
    dayjs().startOf("week").format("YYYY-MM-DD");
  const weeklyTo =
    searchParams.get("weeklyTo") ?? dayjs().endOf("week").format("YYYY-MM-DD");
  const classDate = searchParams.get("classDate") ?? "";
  const classCourse = searchParams.get("classCourse") ?? "";
  const routeStudentId =
    searchParams.get("studentID") || searchParams.get("studentId");
  const routeStudentName = searchParams.get("studentName");
  const routeStudentDepartment =
    searchParams.get("studentDepartment") ||
    searchParams.get("studentDegree") ||
    searchParams.get("department") ||
    searchParams.get("degree");
  // const classSemester = searchParams.get("classSemester") ?? "";
  // const classSection = searchParams.get("classSection") ?? "";
  const formatClassDate = (value: string) => {
    return formatDisplayDate(value);
  };
  const selectedClassLabel =
    [classCourse].filter(Boolean).join(" · ") || "All Classes";
  const studentRecord = Array.isArray(userDetail)
    ? userDetail.at(0)
    : userDetail;
  const studentName =
    student_Detail?.given_name || studentRecord?.student_name || "Student";
  const academicYear =
    student_Detail?.academic_year || studentRecord?.academic_year;
  const semester = studentRecord?.current_semester;
  const handleLogout = () => {
    dispatch(resetUser());
    navigate("/");
  };
  const handleAdminStudentBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }

    navigate("/admin/dashboard/studentInfo");
  };
  const updateStudentSearch = (value: string) => {
    const nextParams = new URLSearchParams(searchParams);

    if (value) {
      nextParams.set("studentSearch", value);
    } else {
      nextParams.delete("studentSearch");
    }

    setSearchParams(nextParams);
  };
  const toggleStudentColumn = (columnKey: string) => {
    const nextHiddenColumns = new Set(hiddenStudentColumns);

    if (nextHiddenColumns.has(columnKey)) {
      nextHiddenColumns.delete(columnKey);
    } else if (nextHiddenColumns.size < studentColumns.length - 1) {
      nextHiddenColumns.add(columnKey);
    }

    const nextParams = new URLSearchParams(searchParams);
    const serializedColumns = [...nextHiddenColumns].join(",");
    if (serializedColumns) {
      nextParams.set("hiddenStudentColumns", serializedColumns);
    } else {
      nextParams.delete("hiddenStudentColumns");
    }
    setSearchParams(nextParams);
  };
  // const sidebarWidth = isSidebarOpen ? "260px" : "80px";
  const headerOffsetClass = isSidebarOpen ? "lg:pl-[280px]" : "lg:pl-[100px]";

  return (
    <div
      className={`flex items-center justify-between px-5 w-full relative bg-white ${
        isDayAttendance ||
        isAttendanceSummary ||
        isAdminStudentTimetable
          ? "min-h-[88px] py-3"
          : "min-h-[68px] py-2"
      }`}
      style={{
        boxShadow:
          "rgba(0, 0, 0, 0.1) 0px 4px 6px -1px, rgba(0, 0, 0, 0.06) 0px 2px 4px -1px",
        borderBottom: `1px solid ${COLOR.border}`,
      }}
    >
      <section
        style={{
          backgroundColor: COLOR.bg,
          width: isSidebarOpen ? "260px" : "80px",
          transition: "width 300ms ease-in-out",
          willChange: "width",
        }}
        className="flex justify-center items-center absolute left-0 h-full gap-10 overflow-hidden"
      >
        {isSidebarOpen ? <img src={mainIcon} /> : <img src={logo} />}
      </section>

      {studentRouteTitle && (
        <section
          className={`flex w-full min-w-0 flex-wrap items-center justify-between gap-3 transition-[padding] duration-200 ${headerOffsetClass}`}
        >
          <div className="min-w-0">
            <h1 className="text-[18px] font-semibold leading-tight text-[#080B12]">
              {location.pathname === "/student/dashboard"
                ? `Welcome back, ${studentName}! 👋`
                : studentRouteTitle}
            </h1>
            {location.pathname === "/student/dashboard" && (
              <p className="mt-0.5 text-[12px] text-[#62666F]">
                Academic Year {academicYear || "-:-"}
                {semester ? ` · Semester ${semester}` : ""}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex h-[38px] items-center gap-2 rounded-[7px] border border-[#CCD3E1] bg-white px-3 text-[13px] font-semibold text-[#111827]"
          >
            <LogOut size={20} strokeWidth={2.2} />
            Logout
          </button>
        </section>
      )}

      {isFacultyDashboard && (
        <section
          className={`flex w-full min-w-0 flex-wrap items-center justify-between gap-3 transition-[padding] duration-200 ${headerOffsetClass}`}
        >
          <div className="min-w-0">
            <h1 className="text-[21px] font-semibold leading-tight text-[#080B12]">
              Faculty Timetable
            </h1>
            {/* <p className="mt-0.5 text-[14px] text-[#62666F]">
              Week of 04 May - 08 May 2026 · SRM Lab 102, Building C
            </p> */}
          </div>

          <button
            onClick={handleLogout}
            type="button"
            className="flex h-[42px] items-center gap-3 rounded-[7px] border border-[#CCD3E1] bg-white px-4 text-[15px] font-semibold text-[#111827]"
          >
            <LogOut />
          </button>
        </section>
      )}

      {isFacultyDataStructure && (
        <section
          className={`flex w-full min-w-0 flex-wrap items-center justify-between gap-3 transition-[padding] duration-200 ${headerOffsetClass}`}
        >
          <div className="min-w-0">
            <h1 className="text-[21px] font-semibold leading-tight text-[#080B12]">
              Class Attendance
            </h1>
            <p className="mt-0.5 text-[14px] text-[#62666F]">
              {classDate ? formatClassDate(classDate) : "All Dates"} ·{" "}
              {selectedClassLabel}
            </p>
          </div>

          <label className="flex h-[42px] w-full max-w-[310px] items-center gap-3 rounded-[7px] border border-[#CCD3E1] bg-white px-4 text-[#8E96AA]">
            <Search size={20} strokeWidth={2.2} />
            <input
              value={studentSearch}
              onChange={(event) => {
                const nextParams = new URLSearchParams(searchParams);
                const value = event.target.value;

                if (value) {
                  nextParams.set("studentSearch", value);
                } else {
                  nextParams.delete("studentSearch");
                }

                setSearchParams(nextParams);
              }}
              type="text"
              placeholder="Search Student..."
              className="h-full w-full bg-transparent text-[15px] text-[#111827] outline-none placeholder:text-[#8E96AA]"
            />
          </label>
        </section>
      )}

      {isFacultyWeeklyAttendance && (
        <section
          className={`flex w-full min-w-0 flex-wrap items-center justify-between gap-3 transition-[padding] duration-200 ${headerOffsetClass}`}
        >
          <div className="min-w-0">
            <h1 className="text-[21px] font-semibold leading-tight text-[#080B12]">
              Weekly Attendance
            </h1>
            <p className="mt-0.5 text-[14px] text-[#62666F]">
              {formatDisplayDate(weeklyFrom)} - {formatDisplayDate(weeklyTo)}
            </p>
          </div>

          <DatePicker.RangePicker
            value={[dayjs(weeklyFrom), dayjs(weeklyTo)]}
            format={DISPLAY_DATE_FORMAT}
            allowClear={false}
            className="h-[42px] w-full max-w-[300px] rounded-[7px] text-[15px]"
            style={{ height: 42 }}
            onChange={(dates) => {
              if (!dates?.[0] || !dates?.[1]) return;

              const nextParams = new URLSearchParams(searchParams);
              nextParams.set("weeklyFrom", dates[0].format("YYYY-MM-DD"));
              nextParams.set("weeklyTo", dates[1].format("YYYY-MM-DD"));
              setSearchParams(nextParams);
            }}
          />
        </section>
      )}

      {isAdminStudentInfo && (
        <section
          className={`flex w-full min-w-0 flex-wrap items-center justify-between gap-3 transition-[padding] duration-200 ${headerOffsetClass}`}
        >
          <div className="min-w-0">
            <h1 className="text-[18px] font-semibold leading-tight text-[#080B12]">
              Student Information
            </h1>
            <p className="mt-0.5 text-[12px] text-[#62666F]">
              Academic Year 2026-27
            </p>
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <label className="flex h-[38px] w-[260px] items-center gap-2 rounded-[7px] border border-[#CCD3E1] bg-white px-3 text-[#8E96AA]">
              <Search size={17} strokeWidth={2.2} />
              <input
                value={studentSearch}
                onChange={(event) => updateStudentSearch(event.target.value)}
                type="text"
                placeholder="Search Student..."
                className="h-full w-full bg-transparent text-[13px] text-[#111827] outline-none placeholder:text-[#8E96AA]"
              />
            </label>
            <Popover
              trigger="click"
              placement="bottomRight"
              content={
                <div className="min-w-[180px] py-1">
                  <p className="mb-2 px-2 text-[12px] font-semibold text-[#697386]">
                    Show columns
                  </p>
                  {studentColumns.map(([key, label]) => (
                    <label
                      key={key}
                      className="flex h-[34px] cursor-pointer items-center gap-2 rounded-[5px] px-2 text-[13px] text-[#202124] hover:bg-[#F4F6FA]"
                    >
                      <input
                        type="checkbox"
                        checked={!hiddenStudentColumns.has(key)}
                        onChange={() => toggleStudentColumn(key)}
                        className="h-4 w-4 accent-[#2459D6]"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              }
            >
              <button
                type="button"
                className="flex h-[38px] items-center gap-2 rounded-[7px] border border-[#CCD3E1] bg-white px-3 text-[13px] font-semibold text-[#111827]"
              >
                <Columns3 size={17} strokeWidth={2.2} />
                Columns
              </button>
            </Popover>
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new Event("admin-student-open-filter"))
              }
              className="flex h-[38px] items-center gap-2 rounded-[7px] border border-[#CCD3E1] bg-white px-3 text-[13px] font-semibold text-[#111827]"
            >
              <Filter size={17} strokeWidth={2.2} />
              Filter
            </button>
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new Event("admin-student-export"))
              }
              className="flex h-[38px] items-center gap-2 rounded-[7px] border border-[#CCD3E1] bg-white px-3 text-[13px] font-semibold text-[#111827]"
            >
              <Download size={17} strokeWidth={2.4} />
              Export
            </button>
          </div>
        </section>
      )}

      {isAdminStudentTimetable && (
        <section
          className={`flex w-full min-w-0 flex-col gap-4 transition-[padding] duration-200 lg:flex-row lg:items-center lg:justify-between ${headerOffsetClass}`}
        >
          <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-3 lg:max-w-[860px]">
            <div className="flex min-w-0 items-center gap-3 rounded-xl px-4 py-3 ">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#2459d6] shadow-sm">
                <Hash size={18} />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#647089]">
                  Student ID
                </p>
                <p className="mt-0.5 truncate text-[16px] font-bold text-[#111827]">
                  {routeStudentId || "-:-"}
                </p>
              </div>
            </div>

            <div className="flex min-w-0 items-center gap-3 rounded-xl px-4 py-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#2459d6] shadow-sm">
                <UserRound size={18} />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#647089]">
                  Student Name
                </p>
                <p
                  className="mt-0.5 truncate text-[16px] font-bold text-[#111827]"
                  title={routeStudentName ?? undefined}
                >
                  {routeStudentName || "-:-"}
                </p>
              </div>
            </div>

            <div className="flex min-w-0 items-center gap-3 rounded-xl  px-4 py-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#2459d6] shadow-sm">
                <GraduationCap size={19} />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#647089]">
                  Degree / Department
                </p>
                <p
                  className="mt-0.5 truncate text-[16px] font-bold text-[#111827]"
                  title={routeStudentDepartment ?? undefined}
                >
                  {routeStudentDepartment || "-:-"}
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAdminStudentBack}
            className="flex h-[40px] items-center gap-2 rounded-md border border-[#cfd5e1] bg-white px-3.5 text-[14px] font-medium text-[#111827] hover:border-[#2459d6] hover:text-[#2459d6]"
          >
            <ChevronLeft size={18} strokeWidth={2.3} />
            Back
          </button>
        </section>
      )}

      {isAdminConvocation && (
        <section
          className={`flex w-full min-w-0 flex-wrap items-center justify-between gap-3 transition-[padding] duration-200 ${headerOffsetClass}`}
        >
          <h1 className="text-[21px] font-semibold leading-tight text-[#080B12]">
            Student List
          </h1>

          <div className="flex min-w-0  items-center gap-3">
            <label className="flex h-[42px] w-full max-w-[300px] items-center gap-3 rounded-[7px] border border-[#CCD3E1] bg-white px-4 text-[#8E96AA]">
              <Search size={20} strokeWidth={2.2} />
              <input
                value={convocationSearch}
                onChange={(event) => {
                  const nextParams = new URLSearchParams(searchParams);
                  const value = event.target.value;

                  if (value) {
                    nextParams.set("convocationSearch", value);
                  } else {
                    nextParams.delete("convocationSearch");
                  }

                  setSearchParams(nextParams);
                }}
                type="text"
                placeholder="Search Student..."
                className="h-full w-full bg-transparent text-[15px] text-[#111827] outline-none placeholder:text-[#8E96AA]"
              />
            </label>
            <button
              type="button"
              className="flex h-[42px] items-center gap-2 rounded-[7px] border border-[#CCD3E1] bg-white px-4 text-[15px] font-semibold text-[#111827]"
            >
              <Filter size={20} strokeWidth={2.2} />
              Filter
            </button>
          </div>
        </section>
      )}

      {isAdminConvocationLog && (
        <section
          className={`flex w-full min-w-0 flex-wrap items-center justify-between gap-3 transition-[padding] duration-200 ${headerOffsetClass}`}
        >
          <h1 className="text-[21px] font-semibold leading-tight text-[#080B12]">
            Student List
          </h1>

          <div className="flex min-w-0 flex-wrap items-center gap-3">
            <label className="flex h-[42px] w-full max-w-[300px] items-center gap-3 rounded-[7px] border border-[#CCD3E1] bg-white px-4 text-[#8E96AA]">
              <Search size={20} strokeWidth={2.2} />
              <input
                value={convocationLogSearch}
                onChange={(event) => {
                  const nextParams = new URLSearchParams(searchParams);
                  const value = event.target.value;

                  if (value) {
                    nextParams.set("convocationLogSearch", value);
                  } else {
                    nextParams.delete("convocationLogSearch");
                  }

                  setSearchParams(nextParams);
                }}
                type="text"
                placeholder="Search Student..."
                className="h-full w-full bg-transparent text-[15px] text-[#111827] outline-none placeholder:text-[#8E96AA]"
              />
            </label>
            {["All Gate", "All Status"].map((label) => (
              <button
                type="button"
                key={label}
                className="flex h-[42px] min-w-[148px] items-center justify-between gap-4 rounded-[7px] border border-[#CCD3E1] bg-white px-4 text-[15px] font-semibold text-[#111827]"
              >
                {label}
                <ChevronDown size={18} strokeWidth={2} />
              </button>
            ))}
          </div>
        </section>
      )}

      {isDayAttendance && (
        <section
          className={`flex w-full min-w-0 flex-wrap items-center justify-between gap-3 transition-[padding] duration-200 ${headerOffsetClass}`}
        >
          <div className="min-w-0">
            <h1 className="text-[22px] font-semibold leading-none text-[#0b0d13]">
              {isAdminStudentAttendance
                ? routeStudentName || "Student Attendance"
                : "Day Attendance"}
            </h1>
            <p className="mt-1.5 text-[15px] text-[#55565a]">
              {isAdminStudentAttendance
                ? [
                    routeStudentId ? `Student ID ${routeStudentId}` : "",
                    routeStudentDepartment || "",
                  ]
                    .filter(Boolean)
                    .join(" · ") || "Student attendance log"
                : "Day-wise attendance log"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isAdminStudentAttendance && (
              <button
                type="button"
                onClick={handleAdminStudentBack}
                className="flex h-[40px] items-center gap-2 rounded-md border border-[#cfd5e1] bg-white px-3.5 text-[14px] font-medium text-[#111827] hover:border-[#2459d6] hover:text-[#2459d6]"
              >
                <ChevronLeft size={17} />
                Back
              </button>
            )}
            <DatePicker
              value={selectedDate ? dayjs(selectedDate, "YYYY-MM-DD") : dayjs()}
              format={DISPLAY_DATE_FORMAT}
              allowClear={false}
              className="h-[40px] w-[136px] rounded-md text-[14px]"
              style={{ height: 40 }}
              onChange={(date) => {
                const nextParams = new URLSearchParams(searchParams);
                nextParams.set(
                  "attendanceDate",
                  date?.format("YYYY-MM-DD") ?? dayjs().format("YYYY-MM-DD"),
                );
                setSearchParams(nextParams);
              }}
            />
            <Button
              type="primary"
              className="h-[40px] rounded-md bg-[#2453d4] px-4 text-[14px] font-medium"
              style={{ height: 40 }}
              hidden={isAdminStudentAttendance}
              onClick={() => {
                const query = selectedDate
                  ? `?attendanceDate=${selectedDate}`
                  : "";
                navigate(`/student/dashboard/attendance-summary${query}`);
              }}
            >
              Attendance Summary
            </Button>
          </div>
        </section>
      )}

      {isAttendanceSummary && (
        <section
          className={`flex w-full min-w-0 flex-wrap items-center justify-between gap-3 transition-[padding] duration-200 ${headerOffsetClass}`}
        >
          <div className="min-w-0">
            <h1 className="text-[22px] font-semibold leading-none text-[#0b0d13]">
              Attendance Summary
            </h1>
            <p className="mt-1.5 text-[15px] text-[#55565a]">
              Keep track of your attendance progress
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate("/student/dashboard/attendance")}
              className="flex h-[40px] items-center gap-2 rounded-md border border-[#cfd5e1] bg-white px-3.5 text-[14px] font-medium text-[#111827]"
            >
              <ChevronLeft size={17} />
              Back
            </button>
            {/* <button
              type="button"
              className="flex h-[40px] items-center gap-2 rounded-md border border-[#cfd5e1] bg-white px-4 text-[14px] font-medium text-[#111827]"
            >
              Semester 3 - 2026
              <ChevronDown size={16} />
            </button> */}
            {/* <button
              type="button"
              className="flex h-[40px] items-center gap-2 rounded-md border border-[#cfd5e1] bg-white px-3.5 text-[14px] font-medium text-[#111827]"
            >
              <Download size={17} />
              Export
            </button> */}
          </div>
        </section>
      )}
    </div>
  );
};

export default DashboardNavbarView;
