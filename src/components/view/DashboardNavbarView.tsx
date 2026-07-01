import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Button, DatePicker } from "antd";
import dayjs from "dayjs";
import {
  ChevronDown,
  ChevronLeft,
  Download,
  Filter,
  LogOut,
  Search,
} from "lucide-react";
import mainIcon from "../../assets/images/mainIcon.png";
import logo from "../../assets/images/logowithbg.png";
// import { render_heading } from "../../utils/helpers";

import { COLOR } from "../../utils/colors";
import { useDispatch } from "react-redux";
import { resetUser } from "../../redux/userSlice";

const DashboardNavbarView = ({
  isSidebarOpen,
}: {
  isSidebarOpen?: boolean;
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const studentRouteTitles: Record<string, string> = {
    "/student/dashboard": "Student Details",
    "/student/dashboard/wallet": "Campus Wallet",
    "/student/dashboard/timetable": "Timetable",
  };
  const studentRouteTitle = studentRouteTitles[location.pathname];
  const isStudentAttendance =
    location.pathname === "/student/dashboard/attendance";
  const isAttendanceSummary =
    location.pathname === "/student/dashboard/attendance-summary";
  const isAdminStudentInfo =
    location.pathname === "/admin/dashboard/studentInfo";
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
  const convocationSearch = searchParams.get("convocationSearch") ?? "";
  const convocationLogSearch = searchParams.get("convocationLogSearch") ?? "";
  const weeklyFrom =
    searchParams.get("weeklyFrom") ??
    dayjs().startOf("week").format("YYYY-MM-DD");
  const weeklyTo =
    searchParams.get("weeklyTo") ?? dayjs().endOf("week").format("YYYY-MM-DD");
  const classDate = searchParams.get("classDate") ?? "";
  const classCourse = searchParams.get("classCourse") ?? "";
  // const classSemester = searchParams.get("classSemester") ?? "";
  // const classSection = searchParams.get("classSection") ?? "";
  const formatClassDate = (value: string) => {
    const [day, month, year] = value.split("-");
    const parsed = dayjs(`${year}-${month}-${day}`);

    return parsed.isValid() ? parsed.format("dddd, DD MMMM YYYY") : value;
  };
  const selectedClassLabel =
    [classCourse].filter(Boolean).join(" · ") || "All Classes";
  const handleLogout = () => {
    dispatch(resetUser());
    navigate("/");
  };

  return (
    <div
      className={`flex items-center justify-between px-5 w-full relative bg-white ${
        isStudentAttendance || isAttendanceSummary
          ? "h-[88px] py-3"
          : "h-[68px] py-3"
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
          width: isSidebarOpen ? "17%" : "5.2%",
          transition: "width 200ms ease-in-out",
          willChange: "width",
        }}
        className="flex justify-center items-center absolute left-0 h-full gap-10"
      >
        {isSidebarOpen ? <img src={mainIcon} /> : <img src={logo} />}
      </section>

      {studentRouteTitle && (
        <section
          className="flex w-full items-center justify-between gap-4"
          style={{
            paddingLeft: isSidebarOpen
              ? "calc(17% + 20px)"
              : "calc(5.2% + 20px)",
            transition: "padding-left 200ms ease-in-out",
          }}
        >
          <h1 className="text-[21px] font-semibold leading-tight text-[#080B12]">
            {studentRouteTitle}
          </h1>

          <button
            type="button"
            onClick={handleLogout}
            className="flex h-[42px] items-center gap-2 rounded-[7px] border border-[#CCD3E1] bg-white px-4 text-[15px] font-semibold text-[#111827]"
          >
            <LogOut size={20} strokeWidth={2.2} />
            Logout
          </button>
        </section>
      )}

      {isFacultyDashboard && (
        <section
          className="flex w-full items-center justify-between gap-4"
          style={{
            paddingLeft: isSidebarOpen
              ? "calc(17% + 20px)"
              : "calc(5.2% + 20px)",
            transition: "padding-left 200ms ease-in-out",
          }}
        >
          <div>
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
          className="flex w-full items-center justify-between gap-4"
          style={{
            paddingLeft: isSidebarOpen
              ? "calc(17% + 20px)"
              : "calc(5.2% + 20px)",
            transition: "padding-left 200ms ease-in-out",
          }}
        >
          <div>
            <h1 className="text-[21px] font-semibold leading-tight text-[#080B12]">
              Class Attendance
            </h1>
            <p className="mt-0.5 text-[14px] text-[#62666F]">
              {classDate ? formatClassDate(classDate) : "All Dates"} ·{" "}
              {selectedClassLabel}
            </p>
          </div>

          <label className="flex h-[42px] w-[310px] items-center gap-3 rounded-[7px] border border-[#CCD3E1] bg-white px-4 text-[#8E96AA]">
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
          className="flex w-full items-center justify-between gap-4"
          style={{
            paddingLeft: isSidebarOpen
              ? "calc(17% + 20px)"
              : "calc(5.2% + 20px)",
            transition: "padding-left 200ms ease-in-out",
          }}
        >
          <div>
            <h1 className="text-[21px] font-semibold leading-tight text-[#080B12]">
              Weekly Attendance
            </h1>
            <p className="mt-0.5 text-[14px] text-[#62666F]">
              {dayjs(weeklyFrom).format("DD/MM/YYYY")} -{" "}
              {dayjs(weeklyTo).format("DD/MM/YYYY")}
            </p>
          </div>

          <DatePicker.RangePicker
            value={[dayjs(weeklyFrom), dayjs(weeklyTo)]}
            format="YYYY-MM-DD"
            allowClear={false}
            className="h-[42px] w-[300px] rounded-[7px] text-[15px]"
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
          className="flex w-full items-center justify-between gap-4"
          style={{
            paddingLeft: isSidebarOpen
              ? "calc(17% + 20px)"
              : "calc(5.2% + 20px)",
            transition: "padding-left 200ms ease-in-out",
          }}
        >
          <div>
            <h1 className="text-[21px] font-semibold leading-tight text-[#080B12]">
              Student Information
            </h1>
            <p className="mt-0.5 text-[14px] text-[#62666F]">
              Academic Year 2026-27
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* <button
              type="button"
              className="relative flex h-[42px] w-[42px] items-center justify-center rounded-full border border-[#CCD3E1] bg-white text-[#111827]"
              aria-label="Notifications"
            >
              <Bell size={20} strokeWidth={2.1} />
              <span className="absolute right-[11px] top-[10px] h-[6px] w-[6px] rounded-full bg-[#F04438]" />
            </button> */}
            <button
              type="button"
              className="flex h-[42px] items-center gap-2 rounded-[7px] border border-[#CCD3E1] bg-white px-4 text-[15px] font-semibold text-[#111827]"
            >
              <Download size={20} strokeWidth={2.4} />
              Export
            </button>
          </div>
        </section>
      )}

      {isAdminConvocation && (
        <section
          className="flex w-full items-center justify-between gap-4"
          style={{
            paddingLeft: isSidebarOpen
              ? "calc(17% + 20px)"
              : "calc(5.2% + 20px)",
            transition: "padding-left 200ms ease-in-out",
          }}
        >
          <h1 className="text-[21px] font-semibold leading-tight text-[#080B12]">
            Student List
          </h1>

          <div className="flex items-center gap-3">
            <label className="flex h-[42px] w-[300px] items-center gap-3 rounded-[7px] border border-[#CCD3E1] bg-white px-4 text-[#8E96AA]">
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
          className="flex w-full items-center justify-between gap-4"
          style={{
            paddingLeft: isSidebarOpen
              ? "calc(17% + 20px)"
              : "calc(5.2% + 20px)",
            transition: "padding-left 200ms ease-in-out",
          }}
        >
          <h1 className="text-[21px] font-semibold leading-tight text-[#080B12]">
            Student List
          </h1>

          <div className="flex items-center gap-3">
            <label className="flex h-[42px] w-[300px] items-center gap-3 rounded-[7px] border border-[#CCD3E1] bg-white px-4 text-[#8E96AA]">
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

      {isStudentAttendance && (
        <section
          className="flex w-full items-center justify-between gap-4"
          style={{
            paddingLeft: isSidebarOpen
              ? "calc(17% + 20px)"
              : "calc(5.2% + 20px)",
            transition: "padding-left 200ms ease-in-out",
          }}
        >
          <div>
            <h1 className="text-[22px] font-semibold leading-none text-[#0b0d13]">
              Day Attendance
            </h1>
            <p className="mt-1.5 text-[15px] text-[#55565a]">
              Day-wise attendance log
            </p>
          </div>

          <div className="flex items-center gap-3">
            <DatePicker
              value={selectedDate ? dayjs(selectedDate, "YYYY-MM-DD") : dayjs()}
              format="MM/DD/YYYY"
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
          className="flex w-full items-center justify-between gap-4"
          style={{
            paddingLeft: isSidebarOpen
              ? "calc(17% + 20px)"
              : "calc(5.2% + 20px)",
            transition: "padding-left 200ms ease-in-out",
          }}
        >
          <div>
            <h1 className="text-[22px] font-semibold leading-none text-[#0b0d13]">
              Attendance Summary
            </h1>
            <p className="mt-1.5 text-[15px] text-[#55565a]">
              Keep track of your attendance progress
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate("/student/dashboard/attendance")}
              className="flex h-[40px] items-center gap-2 rounded-md border border-[#cfd5e1] bg-white px-3.5 text-[14px] font-medium text-[#111827]"
            >
              <ChevronLeft size={17} />
              Back
            </button>
            <button
              type="button"
              className="flex h-[40px] items-center gap-2 rounded-md border border-[#cfd5e1] bg-white px-4 text-[14px] font-medium text-[#111827]"
            >
              Semester 3 - 2026
              <ChevronDown size={16} />
            </button>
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
