import { useState, useEffect } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Button, DatePicker, Drawer, Popover } from "antd";
import dayjs from "dayjs";
import {
  CalendarDays,
  Camera,
  CameraOff,
  ChevronDown,
  ChevronLeft,
  Columns3,
  Download,
  FileWarning,
  Filter,
  LogOut,
  MapPin,
  Menu,
  Search,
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
import { getStudentDetailRecord } from "../../utils/studentDetail";
import { useConvocationFilterOptions } from "../../convocation/components/common";
import { staffPages } from "../../staffDesk/navigation";
import { StaffNotificationsPopover } from "../../staffDesk/components/Notifications/StaffNotificationsPopover";

const DashboardNavbarView = ({
  isSidebarOpen,
  onMenuClick,
}: {
  isSidebarOpen?: boolean;
  onMenuClick?: () => void;
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const {
    student_Detail,
    userDetail,
    first_name,
    last_name,
    username,
    emp_id,
    department_name,
    studentDetailWithCredentialResponse,
  } = useSelector((state: RootState) => state.authSlice);
  const endpointStudent = getStudentDetailRecord(
    studentDetailWithCredentialResponse,
  );
  const facultyDisplayName =
    [first_name, last_name].filter(Boolean).join(" ") ||
    username ||
    emp_id ||
    "Faculty";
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
  const isAdminDashboard =
    location.pathname === "/admin/dashboard" ||
    location.pathname === "/admin/dashboard/convocation";
  const isAdminRegistrationDashboard =
    location.pathname === "/admin/dashboard/registration-dashboard";
  const isAdminUserList =
    location.pathname === "/admin/dashboard/user-list";
  const isAdminFacultyInfo =
    location.pathname === "/admin/dashboard/facultyInfo";
  const isAdminDefaulterReport =
    location.pathname === "/admin/dashboard/defaulter-report";
  const isAdminStudentTimetable =
    location.pathname === "/admin/dashboard/studentInfo/timetable";
  const isConvocationPortal =
    location.pathname.startsWith("/admin/dashboard/convocation/") &&
    location.pathname !== "/admin/dashboard/convocation/legacy";
  const isAdminConvocation =
    location.pathname === "/admin/dashboard/convocation/legacy";
  const isAdminConvocationInvite =
    location.pathname === "/admin/dashboard/convocation-invite";
  const isAdminConvocationLog =
    location.pathname === "/admin/dashboard/convocation-log";
  const isAdminMobileToolbar =
    isAdminStudentInfo ||
    isAdminFacultyInfo ||
    isAdminDefaulterReport ||
    isAdminConvocation ||
    isAdminConvocationLog ||
    isConvocationPortal;
  const isFacultyDashboard =
    location.pathname === "/faculty/dashboard/timetable";
  const staffPage = staffPages.find(page => location.pathname === `/staff/${page.id}`);
  const isStaffDashboard = location.pathname.startsWith("/staff");
  const isFacultyInfo =
    location.pathname === "/faculty/dashboard" ||
    location.pathname === "/faculty/dashboard/faculty-info";
  const isAdminFacultyTimetable =
    location.pathname === "/admin/dashboard/facultyInfo/timetable";
  const isAdminFacultyClassAttendance =
    location.pathname === "/admin/dashboard/facultyInfo/class-attendance";
  const isFacultyDataStructure =
    location.pathname === "/faculty/dashboard/data-structure" ||
    isAdminFacultyClassAttendance;
  const isFacultyWeeklyAttendance =
    location.pathname === "/faculty/dashboard/weekly-attendance";
  const isFacultyConvocation = location.pathname.startsWith(
    "/faculty/dashboard/convocation",
  );
  const isFacultyConvocationSeating =
    location.pathname === "/faculty/dashboard/convocation/seating";
  const isFacultyConvocationStudents =
    location.pathname === "/faculty/dashboard/convocation/students";
  const isCompactFacultyRoute =
    Boolean(staffPage) ||
    isFacultyDashboard ||
    location.pathname === "/faculty/dashboard/data-structure" ||
    isFacultyWeeklyAttendance;
  const isAdminFacultyWeeklyAttendance =
    location.pathname === "/admin/dashboard/facultyInfo/attendance";
  const isFacultyMobileToolbar =
    isFacultyDataStructure ||
    isFacultyWeeklyAttendance ||
    isAdminFacultyWeeklyAttendance;
  const selectedDate = searchParams.get("attendanceDate");
  const studentSearch = searchParams.get("studentSearch") ?? "";
  const hiddenStudentColumns = new Set(
    (searchParams.get("hiddenStudentColumns") ?? "").split(",").filter(Boolean),
  );
  const facultySearch = searchParams.get("facultySearch") ?? "";
  const hiddenFacultyColumns = new Set(
    (searchParams.get("hiddenFacultyColumns") ?? "").split(",").filter(Boolean),
  );
  const studentColumns = [
    ["studentId", "Student ID"],
    ["name", "Name"],
    ["department", "Department"],
    ["email", "Email"],
    ["program", "Program"],
    ["academicYear", "Academic Year"],
  ];
  const facultyColumns = [
    ["facultyId", "Faculty ID"],
    ["name", "Name"],
    ["department", "Department"],
    ["email", "Email"],
    ["phoneNumber", "Phone Number"],
    ["designation", "Designation"],
  ];
  const selectedStudentColumnCount = studentColumns.filter(
    ([key]) => !hiddenStudentColumns.has(key),
  ).length;
  const selectedFacultyColumnCount = facultyColumns.filter(
    ([key]) => !hiddenFacultyColumns.has(key),
  ).length;
  const convocationSearch = searchParams.get("convocationSearch") ?? "";
  const hiddenConvocationColumns = new Set(
    (searchParams.get("hiddenConvocationColumns") ?? "")
      .split(",")
      .filter(Boolean),
  );
  const convocationColumns = [
    ["id", "ID"],
    ["name", "Name"],
    ["department", "Department"],
    ...(!isAdminConvocationInvite ? [["fee", "Fee"]] : []),
    ...(!isAdminConvocationInvite ? [["seat", "Seat"]] : []),
    ...(!isAdminConvocationInvite ? [["verified", "Verified"]] : []),
    ["attended", isAdminConvocationInvite ? "Status" : "Attended"],
  ];
  const selectedConvocationColumnCount = convocationColumns.filter(
    ([key]) => !hiddenConvocationColumns.has(key),
  ).length;

  const convocationLevel = searchParams.get("convocationLevel") ?? "All";
  const convocationCourse = searchParams.get("convocationCourse") ?? "All";
  const convocationDuration = searchParams.get("convocationDuration") ?? "All";
  const convocationStatus = searchParams.get("convocationStatus") ?? "All";
  const {
    degrees: convocationDegrees,
    programs: convocationPrograms,
    loading: convocationFiltersLoading,
    degreeError: convocationDegreeError,
    programError: convocationProgramError,
  } = useConvocationFilterOptions();
  const [isConvocationFilterOpen, setIsConvocationFilterOpen] = useState(false);
  const activeConvocationFilterCount = [
    convocationSearch.trim(),
    convocationLevel !== "All",
    convocationCourse !== "All",
    convocationDuration !== "All",
    convocationStatus !== "All",
  ].filter(Boolean).length;
  const attendanceDepartment =
    searchParams.get("attendanceDepartment") ?? "All";
  const attendanceGender = searchParams.get("attendanceGender") ?? "All";
  const attendanceStatus = searchParams.get("attendanceStatus") ?? "All";
  const activeAttendanceFilterCount = [
    attendanceDepartment !== "All",
    attendanceGender !== "All",
    attendanceStatus !== "All",
  ].filter(Boolean).length;

  const updateAttendanceFilter = (key: string, value: string) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value && value !== "All") {
      nextParams.set(key, value);
    } else {
      nextParams.delete(key);
    }
    setSearchParams(nextParams);
  };

  const resetAttendanceFilters = () => {
    const nextParams = new URLSearchParams(searchParams);
    [
      "attendanceDepartment",
      "attendanceGender",
      "attendanceStatus",
    ].forEach((key) => nextParams.delete(key));
    setSearchParams(nextParams);
  };

  const updateConvocationSearch = (value: string) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value) {
      nextParams.set("convocationSearch", value);
    } else {
      nextParams.delete("convocationSearch");
    }
    setSearchParams(nextParams);
  };

  const updateConvocationLevel = (value: string) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value && value !== "All") {
      nextParams.set("convocationLevel", value);
      const degreeId = convocationDegrees.find(
        (degree) => degree.name === value,
      )?.id;
      if (degreeId && degreeId > 0) {
        nextParams.set("convocationDegreeId", String(degreeId));
      } else {
        nextParams.delete("convocationDegreeId");
      }
    } else {
      nextParams.delete("convocationLevel");
      nextParams.delete("convocationDegreeId");
    }
    setSearchParams(nextParams);
  };

  const updateConvocationCourse = (value: string) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value && value !== "All") {
      nextParams.set("convocationCourse", value);
    } else {
      nextParams.delete("convocationCourse");
    }
    setSearchParams(nextParams);
  };

  const updateConvocationDuration = (value: string) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value && value !== "All") {
      nextParams.set("convocationDuration", value);
    } else {
      nextParams.delete("convocationDuration");
    }
    setSearchParams(nextParams);
  };

  const updateConvocationStatus = (value: string) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value && value !== "All") {
      nextParams.set("convocationStatus", value);
    } else {
      nextParams.delete("convocationStatus");
    }
    setSearchParams(nextParams);
  };

  const resetConvocationFilters = () => {
    const nextParams = new URLSearchParams(searchParams);
    [
      "convocationSearch",
      "convocationLevel",
      "convocationDegreeId",
      "convocationCourse",
      "convocationDuration",
      "convocationStatus",
    ].forEach((key) => nextParams.delete(key));
    setSearchParams(nextParams);
  };

  const getConvocationTitle = () => {
    const p = location.pathname.toLowerCase();
    if (p.includes("/convocation/seats")) return "Seat List";
    if (p.includes("/convocation/registration-desk")) return "Registration Desk";
    if (p.includes("/convocation/attendance")) return "Attendance";
    if (p.includes("/convocation/assign-bundle")) return "Assign Bundle ID";
    if (p.includes("/convocation/gown")) return "Gown Issuance";
    if (p.includes("/convocation/refreshments")) return "Refreshments";
    if (p.includes("/convocation/certificates")) return "Certificate Bundle";
    if (p.includes("/convocation/queries") || p.includes("/convocation/support")) return "Queries & Support";
    if (p.includes("/convocation/registration-link")) return "Registration Link";
    if (p.includes("/convocation/verification")) return "Face Verification";
    return "Student List";
  };

  const isVerificationPage =
    location.pathname.toLowerCase().includes("/convocation/verification");
  const isQueriesPage =
    location.pathname.toLowerCase().includes("/convocation/queries") ||
    location.pathname.toLowerCase().includes("/convocation/support");
  const isRegistrationLinkPage =
    location.pathname.toLowerCase().includes("/convocation/registration-link");
  const isConvocationAttendancePage =
    location.pathname.toLowerCase().includes("/convocation/attendance");
  const isBundleAssignmentPage =
    location.pathname.toLowerCase().includes("/convocation/assign-bundle");
  const [isCameraActive, setIsCameraActive] = useState(false);

  useEffect(() => {
    const onCameraStatus = (e: Event) => {
      const customEvent = e as CustomEvent<{ active?: boolean }>;
      if (
        customEvent.detail &&
        typeof customEvent.detail.active === "boolean"
      ) {
        setIsCameraActive(customEvent.detail.active);
      }
    };
    window.addEventListener("admin-convocation-camera-status", onCameraStatus);
    return () =>
      window.removeEventListener(
        "admin-convocation-camera-status",
        onCameraStatus
      );
  }, []);

  const isFilterableConvocation =
    !isVerificationPage && !isQueriesPage && !isRegistrationLinkPage && !isConvocationAttendancePage && !isBundleAssignmentPage;

  const getConvocationSearchPlaceholder = () => {
    const p = location.pathname.toLowerCase();
    if (p.includes("/convocation/seats")) return "Search Seat, Reg No, Name...";
    if (
      p.includes("/convocation/registration-desk") ||
      p.includes("/convocation/gown") ||
      p.includes("/convocation/refreshments") ||
      p.includes("/convocation/certificates")
    ) {
      return "Search Reg No, Name, Program...";
    }
    return "Search Reg No, Name, Email...";
  };

  const convocationLogSearch = searchParams.get("convocationLogSearch") ?? "";
  const weeklyFrom =
    searchParams.get("weeklyFrom") ??
    dayjs().startOf("week").format("YYYY-MM-DD");
  const weeklyTo =
    searchParams.get("weeklyTo") ?? dayjs().endOf("week").format("YYYY-MM-DD");
  const classDate = searchParams.get("classDate") ?? "";
  const classCourse = searchParams.get("classCourse") ?? "";
  const routeStudentNetId = searchParams.get("studentNetId");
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
    endpointStudent?.student_name ||
    [endpointStudent?.first_name, endpointStudent?.last_name]
      .filter(Boolean)
      .join(" ") ||
    student_Detail?.given_name ||
    studentRecord?.student_name ||
    "Student";
  const academicYear =
    endpointStudent?.academic_year ||
    student_Detail?.academic_year ||
    studentRecord?.academic_year;
  const semester =
    endpointStudent?.current_semester ||
    endpointStudent?.semester ||
    studentRecord?.current_semester;
  const handleLogout = () => {
    dispatch(resetUser());
    navigate("/");
  };
  const handleAdminStudentBack = () => {
    const cameFromStudentInfo = Boolean(
      (location.state as { fromStudentInfo?: boolean } | null)?.fromStudentInfo,
    );

    if (cameFromStudentInfo) {
      navigate(-1);
      return;
    }

    navigate("/admin/dashboard/studentInfo");
  };
  const handleAdminFacultyBack = () => {
    const cameFromFacultyInfo = Boolean(
      (location.state as { fromFacultyInfo?: boolean } | null)?.fromFacultyInfo,
    );

    if (cameFromFacultyInfo) {
      navigate(-1);
      return;
    }

    navigate("/admin/dashboard/facultyInfo");
  };
  const toggleConvocationColumn = (columnKey: string) => {
    const nextHiddenColumns = new Set(hiddenConvocationColumns);
    if (nextHiddenColumns.has(columnKey)) {
      nextHiddenColumns.delete(columnKey);
    } else if (nextHiddenColumns.size < convocationColumns.length - 1) {
      nextHiddenColumns.add(columnKey);
    }

    const nextParams = new URLSearchParams(searchParams);
    const serializedColumns = [...nextHiddenColumns].join(",");
    if (serializedColumns) {
      nextParams.set("hiddenConvocationColumns", serializedColumns);
    } else {
      nextParams.delete("hiddenConvocationColumns");
    }
    setSearchParams(nextParams);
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
  const updateFacultySearch = (value: string) => {
    const nextParams = new URLSearchParams(searchParams);

    if (value) {
      nextParams.set("facultySearch", value);
    } else {
      nextParams.delete("facultySearch");
    }

    setSearchParams(nextParams);
  };
  const toggleFacultyColumn = (columnKey: string) => {
    const nextHiddenColumns = new Set(hiddenFacultyColumns);

    if (nextHiddenColumns.has(columnKey)) {
      nextHiddenColumns.delete(columnKey);
    } else if (nextHiddenColumns.size < facultyColumns.length - 1) {
      nextHiddenColumns.add(columnKey);
    }

    const nextParams = new URLSearchParams(searchParams);
    const serializedColumns = [...nextHiddenColumns].join(",");
    if (serializedColumns) {
      nextParams.set("hiddenFacultyColumns", serializedColumns);
    } else {
      nextParams.delete("hiddenFacultyColumns");
    }
    setSearchParams(nextParams);
  };
  const headerOffsetClass = isSidebarOpen
    ? "pl-[56px] lg:pl-[240px]"
    : "pl-[56px] lg:pl-[88px]";

  return (
    <div
      className={`relative flex w-full shrink-0 items-center justify-between bg-white px-2 py-2 sm:px-5 ${isConvocationPortal
        ? "min-h-[64px] h-auto sm:min-h-[68px] py-2.5"
        : isAdminMobileToolbar
          ? "h-[142px] min-h-[142px] sm:h-[68px] sm:min-h-[68px]"
          : isFacultyMobileToolbar
            ? "h-[108px] min-h-[108px] sm:h-[68px] sm:min-h-[68px]"
            : isDayAttendance || isAttendanceSummary
              ? "h-[108px] min-h-[108px]"
              : "h-[64px] min-h-[64px] sm:h-[68px] sm:min-h-[68px]"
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
          transition: "width 300ms ease-in-out",
          willChange: "width",
        }}
        className={`absolute left-0 flex h-full w-[52px] items-center justify-center overflow-hidden ${isSidebarOpen ? "lg:w-[220px]" : "lg:w-[68px]"
          }`}
      >
        <button
          type="button"
          aria-label="Open navigation menu"
          onClick={onMenuClick}
          className="flex h-10 w-10 items-center justify-center rounded-md text-white transition hover:bg-white/10 lg:hidden"
        >
          <Menu size={22} />
        </button>
        {isSidebarOpen ? (
          <img
            src={mainIcon}
            alt="CampusTrust"
            className={`hidden object-contain lg:block ${isFacultyInfo || isCompactFacultyRoute
              ? "max-h-[32px] max-w-[145px]"
              : "max-h-[46px] max-w-[190px]"
              }`}
          />
        ) : (
          <img
            src={logo}
            alt="CampusTrust"
            className="hidden h-11 w-11 object-contain lg:block"
          />
        )}
      </section>

      {isAdminDashboard && (
        <section
          className={`flex w-full min-w-0 items-center transition-[padding] duration-200 ${headerOffsetClass}`}
        >
          <h1 className="truncate text-[16px] font-semibold leading-tight text-[#080B12]">
            Overall Dashboard
          </h1>
        </section>
      )}

      {isAdminRegistrationDashboard && (
        <section
          className={`flex w-full min-w-0 items-center justify-between gap-3 transition-[padding] duration-200 ${headerOffsetClass}`}
        >
          <div className="min-w-0">

            <h1 className="truncate text-[16px] font-semibold leading-tight text-[#080B12]">
              Registration Dashboard
            </h1>

          </div>
        </section>
      )}

      {isAdminUserList && (
        <section
          className={`flex w-full min-w-0 items-center justify-between gap-3 transition-[padding] duration-200 ${headerOffsetClass}`}
        >
          <div className="min-w-0">
            <h1 className="truncate text-[16px] font-semibold leading-tight text-[#080B12]">
              User List
            </h1>
          </div>
        </section>
      )}

      {isFacultyInfo && (
        <section
          className={`flex w-full min-w-0 items-center justify-between gap-2 transition-[padding] duration-200 ${headerOffsetClass}`}
        >
          <div className="min-w-0">
            <h1 className="truncate text-[15px] font-bold tracking-tight leading-tight text-[#151C2E] sm:text-[18px]">
              Welcome, {facultyDisplayName}
            </h1>
            <p className="mt-0.5 truncate text-[9px] leading-tight text-[#66758F] sm:text-[10px]">
              {department_name && (
                <>
                  {department_name}
                  <span className="mx-2 text-[#B6BECC]">|</span>
                </>
              )}
              Faculty ID: {emp_id || username || "—"}
            </p>
          </div>
        </section>
      )}

      {studentRouteTitle && (
        <section
          className={`flex w-full min-w-0 flex-wrap items-center justify-between gap-2 transition-[padding] duration-200 sm:gap-3 ${headerOffsetClass}`}
        >
          <div className="min-w-0">
            <h1 className="line-clamp-1 text-[13px] font-semibold leading-tight text-[#080B12] sm:text-[18px]">
              {location.pathname === "/student/dashboard"
                ? `Welcome back, ${studentName}`
                : studentRouteTitle}
            </h1>
            {location.pathname === "/student/dashboard" && (
              <p className="line-clamp-1 mt-0.5 text-[9px] text-[#62666F] sm:text-[12px]">
                Academic Year {academicYear || "-:-"}
                {semester ? ` · Semester ${semester}` : ""}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex h-[32px] shrink-0 items-center gap-1 rounded-[6px] border border-[#CCD3E1] bg-white px-2 text-[0] font-semibold text-[#111827] sm:h-[38px] sm:gap-2 sm:rounded-[7px] sm:px-3 sm:text-[13px]"
          >
            <LogOut className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.2} />
            Logout
          </button>
        </section>
      )}

      {(isFacultyDashboard || isAdminFacultyTimetable || staffPage) && (
        <section
          className={`flex w-full min-w-0 flex-wrap items-center justify-between gap-2 transition-[padding] duration-200 ${headerOffsetClass}`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="min-w-0">
              <h1 className="text-[16px] font-semibold leading-tight text-[#080B12]">
                {staffPage?.title ?? "Faculty Timetable"}
              </h1>
              {/* <p className="mt-0.5 text-[14px] text-[#62666F]">
                Week of 04 May - 08 May 2026 · SRM Lab 102, Building C
              </p> */}
            </div>
          </div>

          {isAdminFacultyTimetable ? (
            <button
              type="button"
              onClick={handleAdminFacultyBack}
              className="flex h-[28px] shrink-0 items-center gap-1 rounded-[5px] border border-[#cfd5e1] bg-white px-2 text-[10px] font-medium text-[#111827] hover:border-[#2459d6] hover:text-[#2459d6]"
            >
              <ChevronLeft size={13} />
              Back
            </button>
          ) : (
            <div className="flex shrink-0 items-center gap-2">
              {(staffPage || isStaffDashboard) && <StaffNotificationsPopover />}
              <button
                onClick={handleLogout}
                aria-label="Sign out"
                type="button"
                className="flex h-[30px] items-center gap-1.5 rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[11px] font-semibold text-[#111827]"
              >
                <LogOut size={15} />
              </button>
            </div>
          )}
        </section>
      )}

      {isFacultyConvocation && (
        <section
          className={`flex w-full min-w-0 items-center justify-between gap-3 transition-[padding] duration-200 ${headerOffsetClass}`}
        >
          {isFacultyConvocationStudents ? (
            <>
              <div className="min-w-0">
                <p className="truncate text-[8px] font-extrabold tracking-[0.14em] text-[#2463D4]">
                  FACULTY CONVOCATION PORTAL
                </p>
                <h1 className="truncate text-[15px] font-semibold leading-tight text-[#080B12]">
                  Convocation Student List
                </h1>
                <p className="mt-0.5 truncate text-[9px] text-[#66758F]">
                  Review graduate details and ceremony allocations
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <div className="flex h-[38px] items-center gap-2 rounded-[7px] border border-[#BFDBFE] bg-[#F8FAFF] px-3">
                  <CalendarDays size={16} className="text-[#2563EB]" />
                  <div className="flex flex-col leading-tight">
                    <small className="text-[7px] font-extrabold tracking-[0.08em] text-[#2563EB]">
                      ANNUAL CONVOCATION 2026
                    </small>
                    <strong className="mt-0.5 text-[10px] font-semibold text-[#1F2A44]">
                      07 October 2026
                    </strong>
                  </div>
                </div>
                <StaffNotificationsPopover />
                <button
                  onClick={handleLogout}
                  type="button"
                  className="flex h-[30px] items-center gap-1.5 rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[11px] font-semibold text-[#111827]"
                >
                  <LogOut size={15} />
                </button>
              </div>
            </>
          ) : isFacultyConvocationSeating ? (
            <>
              <div className="min-w-0">
                <p className="truncate text-[8px] font-extrabold tracking-[0.14em] text-[#2463D4]">
                  AUDITORIUM ALLOCATION
                </p>
                <h1 className="truncate text-[15px] font-semibold leading-tight text-[#080B12]">
                  Student &amp; Staff Seating Locator
                </h1>
                <p className="mt-0.5 truncate text-[9px] text-[#66758F]">
                  Select an attendee to highlight their exact block, row and seat.
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="hidden h-[30px] items-center gap-1.5 rounded-[4px] border border-[#CCD3E1] bg-white px-2.5 text-[9px] font-semibold text-[#52617A] sm:inline-flex">
                  <MapPin size={13} /> Dr. T. P. Ganesan Auditorium
                </span>
                <StaffNotificationsPopover />
                <button
                  onClick={handleLogout}
                  type="button"
                  className="flex h-[30px] items-center gap-1.5 rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[11px] font-semibold text-[#111827]"
                >
                  <LogOut size={15} />
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="min-w-0">
                <h1 className="truncate text-[16px] font-semibold leading-tight text-[#080B12]">
                  Faculty Convocation
                </h1>
                <p className="mt-0.5 truncate text-[9px] text-[#66758F] sm:text-[10px]">
                  Annual Convocation 2026 · Faculty Operations
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <StaffNotificationsPopover />
                <button
                  onClick={handleLogout}
                  type="button"
                  className="flex h-[30px] shrink-0 items-center gap-1.5 rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[11px] font-semibold text-[#111827]"
                >
                  <LogOut size={15} />
                </button>
              </div>
            </>
          )}
        </section>
      )}

      {isFacultyDataStructure && (
        <section
          className={`flex h-full w-full min-w-0 flex-col items-start justify-center gap-2 transition-[padding] duration-200 sm:h-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-between ${headerOffsetClass}`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="min-w-0">
              <h1 className="text-[16px] font-semibold leading-tight text-[#080B12]">
                Class Attendance
              </h1>
              <p className="mt-0.5 text-[10px] leading-tight text-[#62666F]">
                {classDate ? formatClassDate(classDate) : "All Dates"} ·{" "}
                {selectedClassLabel}
              </p>
            </div>
          </div>

          <div className="flex w-full min-w-0 items-center gap-1.5 sm:w-auto">
            {isAdminFacultyClassAttendance && (
              <button
                type="button"
                onClick={handleAdminFacultyBack}
                className="flex h-[28px] shrink-0 items-center gap-1 rounded-[5px] border border-[#cfd5e1] bg-white px-2 text-[10px] font-medium text-[#111827] hover:border-[#2459d6] hover:text-[#2459d6]"
              >
                <ChevronLeft size={13} />
                Back
              </button>
            )}
            <label className="flex h-[30px] min-w-0 flex-1 items-center gap-2 rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[#8E96AA] sm:w-[250px] sm:flex-none">
              <Search size={15} strokeWidth={2.2} />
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
                className="h-full w-full bg-transparent text-[11px] text-[#111827] outline-none placeholder:text-[#8E96AA]"
              />
            </label>
          </div>
        </section>
      )}

      {(isFacultyWeeklyAttendance || isAdminFacultyWeeklyAttendance) && (
        <section
          className={`flex h-full w-full min-w-0 flex-col items-start justify-center gap-2 transition-[padding] duration-200 sm:h-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-1.5 ${headerOffsetClass}`}
        >
          <div className="flex min-w-0 items-center gap-2">
            <div className="min-w-0">
              <h1 className="text-[14px] font-semibold leading-tight text-[#080B12]">
                Weekly Attendance
              </h1>
              <p className="text-[9px] leading-tight text-[#62666F]">
                {formatDisplayDate(weeklyFrom)} - {formatDisplayDate(weeklyTo)}
              </p>
            </div>
          </div>

          <div className="flex w-full min-w-0 items-center gap-1.5 sm:w-auto">
            {isAdminFacultyWeeklyAttendance && (
              <button
                type="button"
                onClick={handleAdminFacultyBack}
                className="flex h-[28px] shrink-0 items-center gap-1 rounded-[5px] border border-[#cfd5e1] bg-white px-2 text-[10px] font-medium text-[#111827] hover:border-[#2459d6] hover:text-[#2459d6]"
              >
                <ChevronLeft size={13} />
                Back
              </button>
            )}
            <DatePicker.RangePicker
              value={[dayjs(weeklyFrom), dayjs(weeklyTo)]}
              format={DISPLAY_DATE_FORMAT}
              allowClear={false}
              className="h-[30px] min-w-0 flex-1 rounded-[5px] text-[10px] sm:h-[28px] sm:w-[225px] sm:flex-none"
              style={{ height: 28 }}
              onChange={(dates) => {
                if (!dates?.[0] || !dates?.[1]) return;

                const nextParams = new URLSearchParams(searchParams);
                nextParams.set("weeklyFrom", dates[0].format("YYYY-MM-DD"));
                nextParams.set("weeklyTo", dates[1].format("YYYY-MM-DD"));
                setSearchParams(nextParams);
              }}
            />
          </div>
        </section>
      )}

      {isAdminStudentInfo && (
        <section
          className={`flex h-full w-full min-w-0 flex-col items-start justify-center gap-2 transition-[padding] duration-200 sm:h-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 ${headerOffsetClass}`}
        >
          <div className="min-w-0">
            <h1 className="text-[16px] font-semibold leading-tight text-[#080B12]">
              Student Information
            </h1>
          </div>

          <div className="student-table-scroll flex w-full min-w-0 items-center gap-1.5 overflow-x-auto pb-1 sm:w-auto sm:flex-wrap sm:overflow-visible sm:pb-0">
            <label className="flex h-[34px] min-w-[190px] flex-1 items-center gap-1.5 rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[#8E96AA] sm:w-[220px] sm:flex-none">
              <Search size={15} strokeWidth={2.2} />
              <input
                value={studentSearch}
                onChange={(event) => updateStudentSearch(event.target.value)}
                type="text"
                placeholder="Search Student..."
                className="h-full w-full bg-transparent text-[12px] text-[#111827] outline-none placeholder:text-[#8E96AA]"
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
                className="flex h-[34px] items-center gap-1.5 rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[11px] font-semibold text-[#111827]"
              >
                <Columns3 size={15} strokeWidth={2.2} />
                Show/Hide Columns
                <span className="rounded-[4px] bg-[#EDF3FF] px-1.5 py-0.5 text-[9px] font-semibold text-[#2459D6]">
                  {selectedStudentColumnCount}/{studentColumns.length}
                </span>
              </button>
            </Popover>
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new Event("admin-student-open-filter"))
              }
              className="flex h-[34px] items-center gap-1.5 rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[11px] font-semibold text-[#111827]"
            >
              <Filter size={15} strokeWidth={2.2} />
              Filter
            </button>
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new Event("admin-student-export"))
              }
              className="flex h-[34px] items-center gap-1.5 rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[11px] font-semibold text-[#111827]"
            >
              <Download size={15} strokeWidth={2.4} />
              Export
            </button>
          </div>
        </section>
      )}

      {isAdminFacultyInfo && (
        <section
          className={`flex h-full w-full min-w-0 flex-col items-start justify-center gap-2 transition-[padding] duration-200 sm:h-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 ${headerOffsetClass}`}
        >
          <div className="min-w-0">
            <h1 className="text-[16px] font-semibold leading-tight text-[#080B12]">
              Faculty Information
            </h1>
          </div>

          <div className="student-table-scroll flex w-full min-w-0 items-center gap-1.5 overflow-x-auto pb-1 sm:w-auto sm:flex-wrap sm:overflow-visible sm:pb-0">
            <label className="flex h-[34px] min-w-[190px] flex-1 items-center gap-1.5 rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[#8E96AA] sm:w-[220px] sm:flex-none">
              <Search size={15} strokeWidth={2.2} />
              <input
                value={facultySearch}
                onChange={(event) => updateFacultySearch(event.target.value)}
                type="text"
                placeholder="Search Faculty..."
                className="h-full w-full bg-transparent text-[12px] text-[#111827] outline-none placeholder:text-[#8E96AA]"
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
                  {facultyColumns.map(([key, label]) => (
                    <label
                      key={key}
                      className="flex h-[34px] cursor-pointer items-center gap-2 rounded-[5px] px-2 text-[13px] text-[#202124] hover:bg-[#F4F6FA]"
                    >
                      <input
                        type="checkbox"
                        checked={!hiddenFacultyColumns.has(key)}
                        onChange={() => toggleFacultyColumn(key)}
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
                className="flex h-[34px] items-center gap-1.5 rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[11px] font-semibold text-[#111827]"
              >
                <Columns3 size={15} strokeWidth={2.2} />
                Show/Hide Columns
                <span className="rounded-[4px] bg-[#EDF3FF] px-1.5 py-0.5 text-[9px] font-semibold text-[#2459D6]">
                  {selectedFacultyColumnCount}/{facultyColumns.length}
                </span>
              </button>
            </Popover>
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new Event("admin-faculty-open-filter"))
              }
              className="flex h-[34px] items-center gap-1.5 rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[11px] font-semibold text-[#111827]"
            >
              <Filter size={15} strokeWidth={2.2} />
              Filter
            </button>
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new Event("admin-faculty-export"))
              }
              className="flex h-[34px] items-center gap-1.5 rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[11px] font-semibold text-[#111827]"
            >
              <Download size={15} strokeWidth={2.4} />
              Export
            </button>
          </div>
        </section>
      )}

      {isAdminDefaulterReport && (
        <section
          className={`flex h-full w-full min-w-0 flex-col items-start justify-center gap-2 transition-[padding] duration-200 sm:h-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 ${headerOffsetClass}`}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <FileWarning size={20} className="shrink-0 text-[#2459D6]" />
              <h1 className="truncate text-[16px] font-semibold leading-tight text-[#080B12]">
                Attendance Exception Report
              </h1>
            </div>
            <p className="mt-0.5 truncate text-[11px] text-[#62666F]">
              Monitor and take action on attendance defaulters across all
              departments and classes.
            </p>
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <button
              type="button"
              className="inline-flex h-[34px] items-center gap-1.5 rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[11px] font-semibold text-[#1F2430] hover:border-[#2459D6] hover:text-[#2459D6]"
            >
              <Download size={15} />
              Export PDF
            </button>
          </div>
        </section>
      )}

      {isAdminStudentTimetable && (
        <section
          className={`flex w-full min-w-0 flex-wrap items-center justify-between gap-2 transition-[padding] duration-200 ${headerOffsetClass}`}
        >
          <div className="min-w-0">
            <h1
              className="truncate text-[16px] font-semibold leading-none text-[#0b0d13]"
              title={routeStudentName ?? undefined}
            >
              {routeStudentName || "Student Timetable"}
            </h1>
            <p className="mt-0.5 text-[11px] text-[#55565a]">
              {[
                routeStudentNetId ? `Student ID ${routeStudentNetId}` : "",
                routeStudentDepartment || "",
              ]
                .filter(Boolean)
                .join(" · ") || "Student timetable"}
            </p>
          </div>

          <button
            type="button"
            onClick={handleAdminStudentBack}
            className="flex h-[34px] items-center gap-1.5 rounded-[6px] border border-[#cfd5e1] bg-white px-2.5 text-[11px] font-medium text-[#111827] hover:border-[#2459d6] hover:text-[#2459d6]"
          >
            <ChevronLeft size={15} />
            Back
          </button>
        </section>
      )}

      {isAdminConvocation && (
        <section
          className={`flex h-full w-full min-w-0 flex-col items-start justify-center gap-2 transition-[padding] duration-200 sm:h-auto sm:flex-row sm:items-center sm:justify-between ${headerOffsetClass}`}
        >
          <h1 className="truncate text-[16px] font-semibold leading-tight text-[#080B12]">
            {isAdminConvocationInvite ? "Convocation Invite" : "Convocation"}
          </h1>

          <div className="student-table-scroll flex w-full min-w-0 items-center gap-2 overflow-x-auto pb-1 sm:w-auto sm:overflow-visible sm:pb-0">
            <label className="flex h-[34px] min-w-[190px] flex-1 items-center gap-2 rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[#8E96AA] sm:w-[260px] sm:flex-none">
              <Search size={15} strokeWidth={2.2} />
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
                className="h-full w-full bg-transparent text-[11px] text-[#111827] outline-none placeholder:text-[#8E96AA]"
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
                  {convocationColumns.map(([key, label]) => (
                    <label
                      key={key}
                      className="flex h-[32px] cursor-pointer items-center gap-2 rounded-[5px] px-2 text-[12px] text-[#202124] hover:bg-[#F4F6FA]"
                    >
                      <input
                        type="checkbox"
                        checked={!hiddenConvocationColumns.has(key)}
                        onChange={() => toggleConvocationColumn(key)}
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
                className="flex h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[11px] font-semibold text-[#111827]"
              >
                <Columns3 size={15} strokeWidth={2.2} />
                Show/Hide Columns
                <span className="rounded-[4px] bg-[#EDF3FF] px-1.5 py-0.5 text-[9px] text-[#2459D6]">
                  {selectedConvocationColumnCount}/{convocationColumns.length}
                </span>
              </button>
            </Popover>
            <button
              type="button"
              className="flex h-[34px] items-center gap-1.5 rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[11px] font-semibold text-[#111827]"
            >
              <Filter size={15} strokeWidth={2.2} />
              Filter
            </button>
          </div>
        </section>
      )}

      {isConvocationPortal && (
        <section
          className={`flex min-h-full w-full min-w-0 flex-col items-start justify-center gap-2.5 transition-[padding] duration-200 sm:flex-row sm:items-center sm:justify-between ${headerOffsetClass}`}
        >
          {isVerificationPage ? (
            <>
              <div className="min-w-0 flex-1">
                <span className="block text-[9.5px] font-extrabold tracking-wider text-[#176FE5] uppercase">
                  CAMPUS TRUST · BIOMETRIC VERIFICATION
                </span>
                <h1 className="truncate text-[16px] font-bold leading-tight text-[#080B12] sm:text-[18px]">
                  Identity Verification &amp; Face Recognition
                </h1>
                <p className="mt-0.5 truncate text-[11px] text-[#64748B]">
                  Real-time camera scanning against university records powered by NEC IDVS anti-spoofing.
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <span className="inline-flex h-[34px] items-center gap-2 rounded-[4px] border border-[#D7E0EB] bg-[#F7F9FC] px-3 text-[11.5px] font-bold text-[#183552]">
                  <i className="h-2 w-2 rounded-full bg-[#20A975] shadow-[0_0_0_3px_#20A9752A]" />
                  Desk #03 Active
                </span>

                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(new Event("admin-convocation-export"))
                  }
                  className="inline-flex h-[34px] items-center gap-1.5 rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 sm:px-3 text-[11.5px] font-semibold text-[#111827] hover:border-[#2459D6] hover:text-[#2459D6]"
                >
                  <Download size={14} strokeWidth={2.2} />
                  Export CSV
                </button>

                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(
                      new Event("admin-convocation-toggle-camera")
                    )
                  }
                  className={`inline-flex h-[34px] items-center gap-1.5 rounded-[6px] border px-2.5 sm:px-3 text-[11.5px] font-semibold transition-colors ${isCameraActive
                    ? "border-[#DC5E70] bg-[#FFF0F2] text-[#DC5E70] hover:bg-[#FFE4E7]"
                    : "border-[#CCD3E1] bg-white text-[#111827] hover:border-[#2459D6] hover:text-[#2459D6]"
                    }`}
                >
                  {isCameraActive ? (
                    <CameraOff size={14} strokeWidth={2.2} />
                  ) : (
                    <Camera size={14} strokeWidth={2.2} />
                  )}
                  {isCameraActive ? "Stop Camera" : "Use Real Webcam"}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="min-w-0 shrink-0">
                <h1 className="truncate text-[16px] font-semibold leading-tight text-[#080B12]">
                  {getConvocationTitle()}
                </h1>
                <p className="mt-0.5 truncate text-[10px] text-[#64748B]">
                  Convocation 2026 · Main Auditorium
                </p>
              </div>

              {isFilterableConvocation && (
                <>
                  <div className="convocation-mobile-actions flex w-full min-w-0 items-center justify-end gap-1.5 sm:w-auto">
                    <button
                      type="button"
                      onClick={() => setIsConvocationFilterOpen(true)}
                      className="flex h-[34px] shrink-0 items-center gap-1.5 rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[11px] font-semibold text-[#111827] hover:border-[#2459D6] hover:text-[#2459D6]"
                    >
                      <Filter size={15} strokeWidth={2.2} />
                      Filter
                      {activeConvocationFilterCount > 0 && (
                        <span className="grid h-4 min-w-4 place-items-center rounded-[4px] bg-[#2459D6] px-1 text-[9px] font-bold text-white">
                          {activeConvocationFilterCount}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        window.dispatchEvent(new Event("admin-convocation-export"))
                      }
                      className="flex h-[34px] shrink-0 items-center gap-1.5 rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[11px] font-semibold text-[#111827] hover:border-[#2459D6] hover:text-[#2459D6]"
                    >
                      <Download size={15} strokeWidth={2.4} />
                      Export
                    </button>
                  </div>

                  <Drawer
                    title={`Filter ${getConvocationTitle()}`}
                    placement="right"
                    width="min(380px, 100vw)"
                    open={isConvocationFilterOpen}
                    onClose={() => setIsConvocationFilterOpen(false)}
                    styles={{ body: { padding: 20 } }}
                  >
                    <div className="flex h-full flex-col">
                      <div className="flex flex-col gap-5">
                        <label className="flex flex-col gap-1.5 text-[12px] font-semibold text-[#344054]">
                          Search
                          <span className="flex h-[40px] items-center gap-2 rounded-[7px] border border-[#CCD3E1] bg-white px-3 text-[#8E96AA] focus-within:border-[#2459D6]">
                            <Search size={16} strokeWidth={2.2} />
                            <input
                              value={convocationSearch}
                              onChange={(e) => updateConvocationSearch(e.target.value)}
                              type="text"
                              placeholder={getConvocationSearchPlaceholder()}
                              className="h-full min-w-0 flex-1 bg-transparent text-[12px] font-normal text-[#111827] outline-none placeholder:text-[#8E96AA]"
                            />
                          </span>
                        </label>

                        <label className="flex flex-col gap-1.5 text-[12px] font-semibold text-[#344054]">
                          Degree
                          <select
                            value={convocationLevel}
                            onChange={(e) => updateConvocationLevel(e.target.value)}
                            title={
                              convocationDegreeError ??
                              (convocationFiltersLoading
                                ? "Loading degrees"
                                : "Filter by Degree")
                            }
                            className="h-[40px] rounded-[7px] border border-[#CCD3E1] bg-white px-3 text-[12px] font-medium text-[#111827] outline-none hover:border-[#2459D6]"
                          >
                            <option value="All">All degrees</option>
                            {convocationDegrees.map((degree) => (
                              <option value={degree.name} key={degree.id}>
                                {degree.name}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="flex flex-col gap-1.5 text-[12px] font-semibold text-[#344054]">
                          Program
                          <select
                            value={convocationCourse}
                            onChange={(e) => updateConvocationCourse(e.target.value)}
                            title={
                              convocationProgramError ??
                              (convocationFiltersLoading
                                ? "Loading programs"
                                : "Filter by Program")
                            }
                            className="h-[40px] rounded-[7px] border border-[#CCD3E1] bg-white px-3 text-[12px] font-medium text-[#111827] outline-none hover:border-[#2459D6]"
                          >
                            <option value="All">All programs</option>
                            {convocationPrograms.map((program) => (
                              <option value={program.name} key={program.id}>
                                {program.name}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="flex flex-col gap-1.5 text-[12px] font-semibold text-[#344054]">
                          Duration
                          <select
                            value={convocationDuration}
                            onChange={(e) => updateConvocationDuration(e.target.value)}
                            className="h-[40px] rounded-[7px] border border-[#CCD3E1] bg-white px-3 text-[12px] font-medium text-[#111827] outline-none hover:border-[#2459D6]"
                          >
                            <option value="All">All durations</option>
                            <option value="3 Years">3 Years</option>
                            <option value="2 Years">2 Years</option>
                          </select>
                        </label>

                        <label className="flex flex-col gap-1.5 text-[12px] font-semibold text-[#344054]">
                          Status
                          <select
                            value={convocationStatus}
                            onChange={(e) => updateConvocationStatus(e.target.value)}
                            className="h-[40px] rounded-[7px] border border-[#CCD3E1] bg-white px-3 text-[12px] font-medium text-[#111827] outline-none hover:border-[#2459D6]"
                          >
                            <option value="All">All statuses</option>
                            <option value="In-Person">In-Person</option>
                            <option value="Online">Online</option>
                            <option value="DegreeRegistered">Degree Reg. (Yes)</option>
                            <option value="DegreePending">Degree Reg. (No)</option>
                            <option value="GownPaid">Gown Paid (Yes)</option>
                            <option value="GownPending">Gown Paid (No)</option>
                            <option value="GownReceived">Gown Received (Yes)</option>
                            <option value="GownNotReceived">Gown Received (No)</option>
                            <option value="GownReturned">Gown Returned (Yes)</option>
                            <option value="GownNotReturned">Gown Returned (No)</option>
                            <option value="RefreshmentReceived">Refreshments (Yes)</option>
                            <option value="RefreshmentPending">Refreshments (No)</option>
                          </select>
                        </label>
                      </div>

                      <div className="mt-auto flex gap-2 border-t border-[#E4E7EC] pt-4">
                        <button
                          type="button"
                          onClick={resetConvocationFilters}
                          disabled={activeConvocationFilterCount === 0}
                          className="h-[38px] flex-1 rounded-[7px] border border-[#CCD3E1] bg-white text-[12px] font-semibold text-[#344054] disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          Reset filters
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsConvocationFilterOpen(false)}
                          className="h-[38px] flex-1 rounded-[7px] border border-[#2459D6] bg-[#2459D6] text-[12px] font-semibold text-white hover:bg-[#1748B8]"
                        >
                          View results
                        </button>
                      </div>
                    </div>
                  </Drawer>
                </>
              )}

              {isConvocationAttendancePage && (
                <>
                  <div className="convocation-mobile-actions flex w-full min-w-0 items-center justify-end gap-1.5 sm:w-auto">
                    <button
                      type="button"
                      onClick={() => setIsConvocationFilterOpen(true)}
                      className="flex h-[34px] shrink-0 items-center gap-1.5 rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[11px] font-semibold text-[#111827] hover:border-[#2459D6] hover:text-[#2459D6]"
                    >
                      <Filter size={15} strokeWidth={2.2} />
                      Filter
                      {activeAttendanceFilterCount > 0 && (
                        <span className="grid h-4 min-w-4 place-items-center rounded-[4px] bg-[#2459D6] px-1 text-[9px] font-bold text-white">
                          {activeAttendanceFilterCount}
                        </span>
                      )}
                    </button>
                  </div>

                  <Drawer
                    title="Filter Attendance"
                    placement="right"
                    width="min(380px, 100vw)"
                    open={isConvocationFilterOpen}
                    onClose={() => setIsConvocationFilterOpen(false)}
                    styles={{ body: { padding: 20 } }}
                  >
                    <div className="flex h-full flex-col">
                      <div className="flex flex-col gap-5">
                        <label className="flex flex-col gap-1.5 text-[12px] font-semibold text-[#344054]">
                          Department
                          <select
                            value={attendanceDepartment}
                            onChange={(event) =>
                              updateAttendanceFilter(
                                "attendanceDepartment",
                                event.target.value,
                              )
                            }
                            className="h-[40px] rounded-[7px] border border-[#CCD3E1] bg-white px-3 text-[12px] font-medium text-[#111827] outline-none hover:border-[#2459D6]"
                          >
                            <option value="All">All departments</option>
                            <option value="MBA">MBA</option>
                            <option value="MCA">MCA</option>
                            <option value="M.Com">M.Com</option>
                            <option value="BCA">BCA</option>
                            <option value="BBA">BBA</option>
                            <option value="Mechanical Engineering">Mechanical Engineering</option>
                            <option value="Computer Science">Computer Science</option>
                            <option value="Management Studies">Management Studies</option>
                            <option value="Computer Applications">Computer Applications</option>
                            <option value="Commerce">Commerce</option>
                            <option value="Business Administration">Business Administration</option>
                            <option value="Online Education">Online Education</option>
                            <option value="Engineering">Engineering</option>
                          </select>
                        </label>

                        <label className="flex flex-col gap-1.5 text-[12px] font-semibold text-[#344054]">
                          Gender
                          <select
                            value={attendanceGender}
                            onChange={(event) =>
                              updateAttendanceFilter(
                                "attendanceGender",
                                event.target.value,
                              )
                            }
                            className="h-[40px] rounded-[7px] border border-[#CCD3E1] bg-white px-3 text-[12px] font-medium text-[#111827] outline-none hover:border-[#2459D6]"
                          >
                            <option value="All">All genders</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                          </select>
                        </label>

                        <label className="flex flex-col gap-1.5 text-[12px] font-semibold text-[#344054]">
                          Attendance
                          <select
                            value={attendanceStatus}
                            onChange={(event) =>
                              updateAttendanceFilter(
                                "attendanceStatus",
                                event.target.value,
                              )
                            }
                            className="h-[40px] rounded-[7px] border border-[#CCD3E1] bg-white px-3 text-[12px] font-medium text-[#111827] outline-none hover:border-[#2459D6]"
                          >
                            <option value="All">All attendance</option>
                            <option value="Present">Present</option>
                            <option value="Late">Late present</option>
                            <option value="Absent">Absent</option>
                          </select>
                        </label>
                      </div>

                      <div className="mt-auto flex gap-2 border-t border-[#E4E7EC] pt-4">
                        <button
                          type="button"
                          onClick={resetAttendanceFilters}
                          disabled={activeAttendanceFilterCount === 0}
                          className="h-[38px] flex-1 rounded-[7px] border border-[#CCD3E1] bg-white text-[12px] font-semibold text-[#344054] disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          Reset filters
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsConvocationFilterOpen(false)}
                          className="h-[38px] flex-1 rounded-[7px] border border-[#2459D6] bg-[#2459D6] text-[12px] font-semibold text-white hover:bg-[#1748B8]"
                        >
                          View results
                        </button>
                      </div>
                    </div>
                  </Drawer>
                </>
              )}
            </>
          )}
        </section>
      )}

      {isAdminConvocationInvite && (
        <section
          className={`flex h-full w-full min-w-0 flex-col items-start justify-center gap-2 transition-[padding] duration-200 sm:flex-row sm:items-center sm:justify-between ${headerOffsetClass}`}
        >
          <h1 className="truncate text-[16px] font-semibold leading-tight text-[#080B12]">
            Convocation Invite
          </h1>
          <div className="student-table-scroll flex w-full min-w-0 items-center gap-2 overflow-x-auto pb-1 sm:w-auto sm:overflow-visible sm:pb-0">
            <div className="flex min-w-[280px] items-center gap-2 rounded-[8px] bg-[#E7F2FF] px-3 py-1.5 text-[#1559C8]">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#D4E9FF]">
                <CalendarDays size={17} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-semibold">Convocation Ceremony</p>
                <p className="truncate text-[9px] text-[#4B5870]">
                  15 March 2026&nbsp;&nbsp;|&nbsp;&nbsp;SRM Convention Centre
                </p>
              </div>
              <button type="button" className="shrink-0 text-[9px] font-semibold">View Details →</button>
            </div>
            <label className="flex h-[34px] min-w-[190px] flex-1 items-center gap-1.5 rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[#8E96AA] sm:w-[220px] sm:flex-none">
              <Search size={15} strokeWidth={2.2} />
              <input
                value={convocationSearch}
                onChange={(event) => {
                  const nextParams = new URLSearchParams(searchParams);
                  const value = event.target.value;
                  if (value) nextParams.set("convocationSearch", value);
                  else nextParams.delete("convocationSearch");
                  setSearchParams(nextParams);
                }}
                type="text"
                placeholder="Search Student..."
                className="h-full w-full bg-transparent text-[12px] text-[#111827] outline-none placeholder:text-[#8E96AA]"
              />
            </label>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("admin-convocation-invite-open-filter"))}
              className="flex h-[34px] shrink-0 items-center gap-1.5 rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[11px] font-semibold text-[#111827]"
            >
              <Filter size={15} strokeWidth={2.2} />
              Filter
            </button>
          </div>
        </section>
      )}

      {isAdminConvocationLog && (
        <section
          className={`flex h-full w-full min-w-0 flex-col items-start justify-center gap-2 transition-[padding] duration-200 sm:h-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 ${headerOffsetClass}`}
        >
          <h1 className="text-[21px] font-semibold leading-tight text-[#080B12]">
            Student List
          </h1>

          <div className="student-table-scroll flex w-full min-w-0 items-center gap-2 overflow-x-auto pb-1 sm:w-auto sm:flex-wrap sm:gap-3 sm:overflow-visible sm:pb-0">
            <label className="flex h-[36px] min-w-[190px] flex-1 items-center gap-2 rounded-[7px] border border-[#CCD3E1] bg-white px-3 text-[#8E96AA] sm:h-[42px] sm:w-[300px] sm:flex-none sm:gap-3 sm:px-4">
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
          className={`flex h-full w-full min-w-0 flex-col items-start justify-center gap-2 transition-[padding] duration-200 sm:h-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 ${headerOffsetClass}`}
        >
          <div className="min-w-0">
            <h1 className="text-[16px] font-semibold leading-none text-[#0b0d13]">
              {isAdminStudentAttendance
                ? routeStudentName || "Student Attendance"
                : "Day Attendance"}
            </h1>
            <p className="mt-0.5 text-[11px] text-[#55565a]">
              {isAdminStudentAttendance
                ? [
                  routeStudentNetId ? `Student ID ${routeStudentNetId}` : "",
                  routeStudentDepartment || "",
                ]
                  .filter(Boolean)
                  .join(" · ") || "Student attendance log"
                : "Day-wise attendance log"}
            </p>
          </div>

          <div className="flex w-full min-w-0 items-center gap-1.5 sm:w-auto sm:flex-wrap">
            {isAdminStudentAttendance && (
              <button
                type="button"
                onClick={handleAdminStudentBack}
                className="flex h-[34px] items-center gap-1.5 rounded-[6px] border border-[#cfd5e1] bg-white px-2.5 text-[11px] font-medium text-[#111827] hover:border-[#2459d6] hover:text-[#2459d6]"
              >
                <ChevronLeft size={15} />
                Back
              </button>
            )}
            <DatePicker
              value={selectedDate ? dayjs(selectedDate, "YYYY-MM-DD") : dayjs()}
              format={DISPLAY_DATE_FORMAT}
              allowClear={false}
              className="h-[34px] min-w-0 flex-1 rounded-[6px] text-[11px] sm:w-[120px] sm:flex-none sm:text-[12px]"
              style={{ height: 34 }}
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
              className="h-[34px] shrink-0 rounded-[6px] bg-[#2453d4] px-2 text-[10px] font-medium sm:px-2.5 sm:text-[11px]"
              style={{ height: 34 }}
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
          className={`flex h-full w-full min-w-0 flex-col items-start justify-center gap-2 transition-[padding] duration-200 sm:h-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 ${headerOffsetClass}`}
        >
          <div className="min-w-0">
            <h1 className="text-[16px] font-semibold leading-none text-[#0b0d13] sm:text-[22px]">
              Attendance Summary
            </h1>
            <p className="mt-1 text-[11px] text-[#55565a] sm:mt-1.5 sm:text-[15px]">
              Keep track of your attendance progress
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate("/student/dashboard/attendance")}
              className="flex h-[34px] items-center gap-1.5 rounded-md border border-[#cfd5e1] bg-white px-2.5 text-[12px] font-medium text-[#111827] sm:h-[40px] sm:gap-2 sm:px-3.5 sm:text-[14px]"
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