/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from "react";
import { ApiClient } from "../utils/api";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  MoreHorizontal,
  PanelRightOpen,
  X,
  Check,
} from "lucide-react";
import { formatDisplayDate } from "../utils/helpers";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Popover } from "antd";

export interface StudentDataResponse {
  page_no: number;
  record_count: number;
  total_count: number;
  total_pages: number;
  data: StudentData[];
}

interface StudentData {
  total_count: number;
  stud_id: number;
  student_id: number;
  student_name: string;
  student_ref_id: string;
  application_no: string;
  enrollment_no: string;
  academic_year: string;
  campus: string;
  degree: string;
  program: string;
  callback_credential: string | null;
  mdoc_credential: string | null;
}

export interface ManipulatedStudentData {
  id: string;
  name: string;
  department: string;
  email: string;
  phone_number: string;
  data?: StudentData;
}

const getInitials = (name: string) =>
  name
    ?.split(" ")
    ?.filter(Boolean)
    ?.slice(0, 2)
    ?.map((word) => word[0])
    ?.join("")
    ?.toUpperCase() || "--";

const getDepartmentBadgeClass = (department: string) => {
  const value = department?.toLowerCase();

  if (value?.includes("eee")) {
    return "bg-[#FFF1C7] text-[#C85E0C]";
  }

  if (value?.includes("ece")) {
    return "bg-[#F1E6FF] text-[#7C3DFF]";
  }

  return "bg-[#EDF4FF] text-[#1A56DB]";
};

const formatStudentId = (student?: StudentData) =>
  student?.student_ref_id ||
  student?.enrollment_no ||
  `SRM${String(student?.student_id ?? "").padStart(3, "0")}`;

const formatEmail = (student?: StudentData) =>
  student?.application_no ||
  student?.enrollment_no ||
  `${student?.student_name?.replace(/\s+/g, "")?.toLowerCase()}@srmist.edu.in`;

const formatCredentialId = (student?: StudentData) =>
  student?.callback_credential ||
  student?.mdoc_credential ||
  `CRD-${formatStudentId(student) || "SRM001"}-2026-XQ91`;

const formatEnrollmentDate = (student?: StudentData) =>
  student?.academic_year ? formatDisplayDate("2025-08-04") : "--";

interface FilterSectionProps {
  title: string;
  options: string[];
  selected: string[];
  onChange: (value: string) => void;
}

const FilterSection = ({
  title,
  options,
  selected,
  onChange,
}: FilterSectionProps) => (
  <div className="mb-3">
    <h4 className="text-[13px] font-medium text-[#7A8499] mb-2 capitalize">
      {title}
    </h4>
    <div className="max-h-[150px] overflow-y-auto space-y-1.5">
      {options.map((option) => (
        <label
          key={option}
          className="flex items-center gap-2 cursor-pointer text-[14px] text-[#202124] hover:text-[#2459D6]"
        >
          <input
            type="checkbox"
            checked={selected.includes(option)}
            onChange={() => onChange(option)}
            className="h-4 w-4 rounded border-[#CCD3E1] text-[#2459D6] focus:ring-[#2459D6] checked:bg-[#2459D6] checked:border-[#2459D6]"
          />
          <span className="truncate">{option}</span>
          {selected.includes(option) && (
            <Check size={14} strokeWidth={3} className="text-[#2459D6]" />
          )}
        </label>
      ))}
    </div>
  </div>
);

const AdminStudentInfo = () => {
  const { token } = useSelector((state: RootState) => state?.authSlice);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const client = new ApiClient();
  const [studentStateData, setStudentData] =
    useState<ManipulatedStudentData[]>();
  const [data, setData] = useState<ManipulatedStudentData[]>([]);
  const [selectedRow, setSelectedRow] = useState<ManipulatedStudentData>();
  const [openActionRowId, setOpenActionRowId] = useState<string | null>(null);
  const [loader, setLoader] = useState<boolean>(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [isDrawerVisible, setIsDrawerVisible] = useState<boolean>(false);
  const [isDrawerAnimating, setIsDrawerAnimating] = useState<boolean>(false);
  const search = searchParams.get("studentSearch") ?? "";
  const hiddenColumns = new Set(
    (searchParams.get("hiddenStudentColumns") ?? "")
      .split(",")
      .filter(Boolean),
  );
  const columnWidths: Record<string, string> = {
    studentId: "165px",
    name: "minmax(240px, 1.45fr)",
    phone: "170px",
    department: "160px",
    status: "120px",
    action: "150px",
  };
  const visibleColumnKeys = Object.keys(columnWidths).filter(
    (key) => !hiddenColumns.has(key),
  );
  const tableGridStyle = {
    gridTemplateColumns: visibleColumnKeys
      .map((key) => columnWidths[key])
      .join(" "),
  };
  const minimumColumnWidths: Record<string, number> = {
    studentId: 165,
    name: 240,
    phone: 170,
    department: 160,
    status: 120,
    action: 150,
  };
  const minimumTableWidth = Math.max(
    420,
    visibleColumnKeys.reduce(
      (total, key) => total + minimumColumnWidths[key],
      0,
    ) +
      Math.max(0, visibleColumnKeys.length - 1) * 8 +
      32,
  );
  const isColumnVisible = (key: string) => !hiddenColumns.has(key);
  const nameStickyOffset = isColumnVisible("studentId") ? 165 : 0;
  const [totalCount, setTotalCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [jumpPage, setJumpPage] = useState<string>("1");
  const [serverTotalPages, setServerTotalPages] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState<boolean>(false);
  const [filters, setFilters] = useState<{
    campus: string[];
    degree: string[];
    program: string[];
    academic_year: string[];
  }>({
    campus: [],
    degree: [],
    program: [],
    academic_year: [],
  });
  const [selectedFilters, setSelectedFilters] = useState<{
    campus: string[];
    degree: string[];
    program: string[];
    academic_year: string[];
  }>({
    campus: [],
    degree: [],
    program: [],
    academic_year: [],
  });
  const [columnFilters, setColumnFilters] = useState({
    studentId: "",
    name: "",
    phone: "",
    department: "",
    status: "",
  });
  const openDrawer = (record: ManipulatedStudentData) => {
    setSelectedRow(record);
    setOpenActionRowId(null);
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
  };

  const getStudentDetail = async (pageNo = currentPage) => {
    try {
      setLoader(true);
      const response: StudentDataResponse = await client.getMethod(
        `studentdetailwithcredential?pageNo=${pageNo}&recordCount=${pageSize}`,
        token,
      );
      console.log("API Response:", response);
      const manipulated =
        response?.data?.map((itm) => ({
          id: formatStudentId(itm),
          name: itm?.student_name,
          department: itm?.degree,
          data: itm,
          email: formatEmail(itm),
          phone_number: "--",
        })) ?? [];
      setTotalCount(response?.total_count ?? manipulated?.length ?? 0);
      setServerTotalPages(
        response?.total_pages ??
          Math.max(
            1,
            Math.ceil(
              (response?.total_count ?? manipulated?.length ?? 0) / pageSize,
            ),
          ),
      );
      setData(manipulated);

      const uniqueCampuses = [
        ...new Set(response?.data?.map((d) => d.campus).filter(Boolean)),
      ] as string[];
      const uniqueDegrees = [
        ...new Set(response?.data?.map((d) => d.degree).filter(Boolean)),
      ] as string[];
      const uniquePrograms = [
        ...new Set(response?.data?.map((d) => d.program).filter(Boolean)),
      ] as string[];
      const uniqueAcademicYears = [
        ...new Set(response?.data?.map((d) => d.academic_year).filter(Boolean)),
      ] as string[];
      setFilters((prev) => ({
        ...prev,
        campus: uniqueCampuses,
        degree: uniqueDegrees,
        program: uniquePrograms,
        academic_year: uniqueAcademicYears,
      }));
    } catch (error) {
      console.log(error);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    getStudentDetail(currentPage);
  }, [currentPage, pageSize, token]);

  useEffect(() => {
    setJumpPage(String(currentPage));
  }, [currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedFilters, columnFilters]);

  useEffect(() => {
    const filterDetail = data?.filter((itm) => {
      const matchesSearch =
        search?.trim()?.length === 0 ||
        itm?.name?.trim()?.toLowerCase().includes(search?.toLowerCase()) ||
        itm?.id
          ?.toString()
          ?.trim()
          ?.toLowerCase()
          .includes(search?.toLowerCase()) ||
        itm?.email?.trim()?.toLowerCase().includes(search?.toLowerCase());

      const matchesCampus =
        selectedFilters.campus.length === 0 ||
        selectedFilters.campus.includes(itm?.data?.campus ?? "");

      const matchesDegree =
        selectedFilters.degree.length === 0 ||
        selectedFilters.degree.includes(itm?.data?.degree ?? "");

      const matchesProgram =
        selectedFilters.program.length === 0 ||
        selectedFilters.program.includes(itm?.data?.program ?? "");

      const matchesAcademicYear =
        selectedFilters.academic_year.length === 0 ||
        selectedFilters.academic_year.includes(itm?.data?.academic_year ?? "");

      const includesColumnValue = (value: unknown, query: string) =>
        !query.trim() ||
        String(value ?? "")
          .toLowerCase()
          .includes(query.trim().toLowerCase());
      const matchesColumns =
        includesColumnValue(itm?.data?.student_id ?? itm.id, columnFilters.studentId) &&
        includesColumnValue(itm.name, columnFilters.name) &&
        includesColumnValue(itm.phone_number, columnFilters.phone) &&
        includesColumnValue(itm.department, columnFilters.department) &&
        (!columnFilters.status || columnFilters.status === "Active");

      return (
        matchesSearch &&
        matchesCampus &&
        matchesDegree &&
        matchesProgram &&
        matchesAcademicYear &&
        matchesColumns
      );
    });
    setStudentData(filterDetail);
  }, [search, data, selectedFilters, columnFilters]);

  useEffect(() => {
    let animationFrame: number;
    let closeTimer: ReturnType<typeof setTimeout>;

    if (isDrawerOpen) {
      setIsDrawerVisible(true);
      animationFrame = window.requestAnimationFrame(() => {
        setIsDrawerAnimating(true);
      });
    } else {
      setIsDrawerAnimating(false);
      closeTimer = setTimeout(() => {
        setIsDrawerVisible(false);
      }, 300);
    }

    return () => {
      if (animationFrame) {
        window.cancelAnimationFrame(animationFrame);
      }
      if (closeTimer) {
        clearTimeout(closeTimer);
      }
    };
  }, [isDrawerOpen]);

  const filteredStudents = studentStateData ?? [];
  const hasLocalCriteria =
    search.trim().length > 0 ||
    Object.values(selectedFilters).some((arr) => arr.length > 0) ||
    Object.values(columnFilters).some((value) => value.trim().length > 0);
  const totalStudents = hasLocalCriteria ? filteredStudents.length : totalCount;
  const totalPages = hasLocalCriteria
    ? Math.max(1, Math.ceil(filteredStudents.length / pageSize))
    : Math.max(1, serverTotalPages);
  const startIndex = filteredStudents.length ? (currentPage - 1) * pageSize : 0;
  const visibleStudents = hasLocalCriteria
    ? filteredStudents.slice(startIndex, startIndex + pageSize)
    : filteredStudents;
  const pageNumbers = Array.from(
    { length: Math.min(3, totalPages) },
    (_, index) =>
      Math.max(1, Math.min(currentPage - 1, totalPages - 2)) + index,
  ).filter((page, index, pages) => pages.indexOf(page) === index);
  const lastVisiblePage = pageNumbers[pageNumbers.length - 1] ?? 1;
  const shouldShowEllipsis = lastVisiblePage < totalPages - 1;
  const shouldShowLastPage = !pageNumbers.includes(totalPages);
  const activeFilterCount = Object.values(selectedFilters).reduce(
    (sum, arr) => sum + arr.length,
    0,
  ) + Object.values(columnFilters).filter((value) => value.trim()).length;
  const rangeStart = visibleStudents.length ? startIndex + 1 : 0;
  const rangeEnd = visibleStudents.length
    ? Math.min(startIndex + visibleStudents.length, totalStudents)
    : 0;

  useEffect(() => {
    const openFilter = () => setIsFilterDrawerOpen(true);
    window.addEventListener("admin-student-open-filter", openFilter);

    return () =>
      window.removeEventListener("admin-student-open-filter", openFilter);
  }, []);

  useEffect(() => {
    const escapeCsvValue = (value: unknown) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;
    const exportCsv = () => {
      const headers = [
        "Student ID",
        "Name",
        "Phone Number",
        "Department",
        "Campus",
        "Program",
        "Academic Year",
        "Status",
      ];
      const rows = filteredStudents.map((student) => [
        student.data?.student_id ?? student.id,
        student.name,
        student.phone_number || "--",
        student.department,
        student.data?.campus || "--",
        student.data?.program || "--",
        student.data?.academic_year || "--",
        "Active",
      ]);
      const csv = [headers, ...rows]
        .map((row) => row.map(escapeCsvValue).join(","))
        .join("\r\n");
      const blob = new Blob(["\uFEFF", csv], {
        type: "text/csv;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `student-information-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    };

    window.addEventListener("admin-student-export", exportCsv);
    return () => window.removeEventListener("admin-student-export", exportCsv);
  }, [filteredStudents]);

  const getStudentRouteId = (student: ManipulatedStudentData) =>
    student?.data?.student_id?.toString() || student.id;
  const getStudentName = (student: ManipulatedStudentData) =>
    student?.data?.student_name?.toString() || student.name;

  const openStudentAttendance = (student: ManipulatedStudentData) => {
    setOpenActionRowId(null);
    navigate(
      `/admin/dashboard/studentInfo/attendance?studentID=${encodeURIComponent(
        getStudentRouteId(student),
      )}&studentName=${encodeURIComponent(
        getStudentName(student),
      )}&studentDepartment=${encodeURIComponent(student.department || "--")}`,
    );
  };

  const openStudentTimetable = (student: ManipulatedStudentData) => {
    setOpenActionRowId(null);
    navigate(
      `/admin/dashboard/studentInfo/timetable?studentID=${encodeURIComponent(
        getStudentRouteId(student),
      )}&studentName=${encodeURIComponent(
        getStudentName(student),
      )}&studentDepartment=${encodeURIComponent(student.department || "--")}`,
    );
  };

  const goToPage = () => {
    const page = Number(jumpPage);

    if (!Number.isFinite(page)) {
      setJumpPage(String(currentPage));
      return;
    }

    const nextPage = Math.min(totalPages, Math.max(1, Math.floor(page)));
    setCurrentPage(nextPage);
    setJumpPage(String(nextPage));
  };
  console.log(visibleStudents);
  return (
    <div className="relative min-h-full bg-[#F4F5F7]">
      <main className="p-0">
        <section className="w-full overflow-hidden rounded-[10px] border border-[#E0E4ED] bg-white">
          <div className="student-table-scroll w-full overflow-x-auto">
            <div style={{ minWidth: `${minimumTableWidth}px` }}>
              <div
                style={tableGridStyle}
                className="grid h-[40px] items-center gap-2 border-b border-[#EAECEF] bg-[#FAFAFB] px-4 text-[12px] font-semibold uppercase tracking-[0.03em] text-[#747782]"
              >
                {isColumnVisible("studentId") && (
                  <span className="sticky left-0 z-20 flex h-full min-w-0 items-center truncate bg-[#FAFAFB]">
                    Student ID
                  </span>
                )}
                {isColumnVisible("name") && (
                  <span
                    style={{ left: `${nameStickyOffset}px` }}
                    className="sticky z-20 flex h-full min-w-0 items-center truncate bg-[#FAFAFB] shadow-[5px_0_7px_-7px_rgba(15,23,42,0.55)]"
                  >
                    Name
                  </span>
                )}
                {isColumnVisible("phone") && <span className="min-w-0 truncate">Phone Number</span>}
                {isColumnVisible("department") && <span className="min-w-0 truncate">Department</span>}
                {isColumnVisible("status") && <span className="min-w-0 truncate">Status</span>}
                {isColumnVisible("action") && <span className="min-w-0 truncate">Action</span>}
              </div>

              <div className="min-h-[520px]">
                {loader ? (
                  <div className="h-[520px] flex items-center justify-center text-sm text-[#697386]">
                    Loading students...
                  </div>
                ) : visibleStudents.length ? (
                  visibleStudents.map((student) => (
                    <div
                      key={student.id}
                      style={tableGridStyle}
                      className="grid h-[52px] items-center gap-2 border-b border-[#EAECEF] px-4 text-[13px] text-[#202124]"
                    >
                      {isColumnVisible("studentId") && (
                      <span
                        className="sticky left-0 z-10 flex h-full min-w-0 items-center truncate bg-white"
                        title={student?.data?.student_id?.toString()}
                      >
                        {student?.data?.student_id?.toString()}
                      </span>
                      )}
                      {isColumnVisible("name") && (
                      <span
                        style={{ left: `${nameStickyOffset}px` }}
                        className="sticky z-10 flex h-full min-w-0 items-center gap-3 bg-white shadow-[5px_0_7px_-7px_rgba(15,23,42,0.55)]"
                      >
                        <span className="h-[32px] w-[32px] shrink-0 rounded-full bg-[#EAF0FF] flex items-center justify-center text-[12px] font-semibold text-[#2459D6]">
                          {getInitials(student.name)}
                        </span>
                        <span
                          className="min-w-0 truncate font-medium"
                          title={student.name}
                        >
                          {student.name}
                        </span>
                      </span>
                      )}
                      {isColumnVisible("phone") && (
                      <span className="min-w-0 truncate" title={student.email}>
                        {student.phone_number ?? "--"}
                      </span>
                      )}
                      {isColumnVisible("department") && (
                      <span className="min-w-0">
                        <span
                          className={`inline-flex max-w-full h-[28px] items-center rounded-[6px] px-2.5 text-[12px] font-semibold ${getDepartmentBadgeClass(
                            student.department,
                          )}`}
                          title={student.department}
                        >
                          <span className="truncate">
                            {student.department}
                          </span>
                        </span>
                      </span>
                      )}
                      {isColumnVisible("status") && (
                      <span>
                        <span className="inline-flex h-[27px] items-center gap-1.5 rounded-full bg-[#DFF8ED] px-3 text-[12px] font-semibold text-[#00956B]">
                          <span className="h-[6px] w-[6px] rounded-full bg-[#00956B]" />
                          Active
                        </span>
                      </span>
                      )}
                      {isColumnVisible("action") && (
                      <span className="flex h-[40px] items-center">
                        <Popover
                          trigger="click"
                          placement="bottomRight"
                          open={openActionRowId === student.id}
                          onOpenChange={(open) =>
                            setOpenActionRowId(open ? student.id : null)
                          }
                          content={
                            <div className="flex min-w-[190px] flex-col py-1">
                          <button
                            type="button"
                            onClick={() => openStudentAttendance(student)}
                            className="flex h-[40px] w-full items-center gap-3 rounded-[6px] px-3 text-left text-[14px] text-[#202124] hover:bg-[#EDF4FF]"
                            aria-label={`View attendance for ${student.name}`}
                          >
                            <ClipboardCheck className="text-[#2459D6]" size={18} strokeWidth={2.2} />
                            Student attendance
                          </button>
                          <button
                            type="button"
                            onClick={() => openStudentTimetable(student)}
                            className="flex h-[40px] w-full items-center gap-3 rounded-[6px] px-3 text-left text-[14px] text-[#202124] hover:bg-[#F1E6FF]"
                            aria-label={`View timetable for ${student.name}`}
                          >
                            <CalendarDays className="text-[#7C3DFF]" size={18} strokeWidth={2.2} />
                            Student timetable
                          </button>
                          <button
                            type="button"
                            onClick={() => openDrawer(student)}
                            className="flex h-[40px] w-full items-center gap-3 rounded-[6px] px-3 text-left text-[14px] text-[#202124] hover:bg-[#F7F8FB]"
                            aria-label={`Open details for ${student.name}`}
                          >
                            <PanelRightOpen className="text-[#111827]" size={18} strokeWidth={2.2} />
                            Student details
                          </button>
                            </div>
                          }
                        >
                          <button
                            type="button"
                            className="h-[32px] w-[38px] rounded-[6px] border border-[#CCD3E1] bg-white flex items-center justify-center text-[#747782] hover:border-[#2459D6] hover:text-[#2459D6]"
                            aria-expanded={openActionRowId === student.id}
                            aria-label={`Show actions for ${student.name}`}
                          >
                            <MoreHorizontal size={22} strokeWidth={2.4} />
                          </button>
                        </Popover>
                      </span>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="h-[520px] flex items-center justify-center text-sm text-[#697386]">
                    No students found
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="min-h-[58px] px-4 py-3 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-center gap-3 text-[12px] text-[#697386]">
              <p>
                Showing{" "}
                <span className="text-[#202124]">
                  {rangeStart}-{rangeEnd}
                </span>{" "}
                of{" "}
                <span className="text-[#202124]">
                  {totalStudents.toLocaleString()}
                </span>{" "}
                students
              </p>
              <label className="flex items-center gap-2">
                Rows
                <select
                  value={pageSize}
                  onChange={(event) => {
                    setPageSize(Number(event.target.value));
                    setCurrentPage(1);
                  }}
                  className="h-[32px] rounded-[6px] border border-[#CCD3E1] bg-white px-2 text-[12px] text-[#202124] outline-none focus:border-[#2459D6]"
                  aria-label="Rows per page"
                >
                  {[10, 20, 50, 100].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex max-w-full flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                className="h-[36px] w-[36px] rounded-[8px] border border-[#CCD3E1] bg-white flex items-center justify-center text-[#747782] disabled:opacity-50"
              >
                <ChevronLeft size={18} />
              </button>
              {pageNumbers.map((page) => (
                <button
                  type="button"
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`h-[36px] min-w-[36px] rounded-[8px] border text-[14px] ${
                    currentPage === page
                      ? "border-[#2459D6] bg-[#2459D6] text-white"
                      : "border-[#CCD3E1] bg-white text-[#565D6D]"
                  }`}
                >
                  {page}
                </button>
              ))}
              {shouldShowEllipsis && (
                <button
                  type="button"
                  disabled
                  className="h-[36px] min-w-[36px] rounded-[8px] border border-[#CCD3E1] bg-white text-[14px] text-[#565D6D]"
                >
                  ...
                </button>
              )}
              {shouldShowLastPage && (
                <button
                  type="button"
                  onClick={() => setCurrentPage(totalPages)}
                  className={`h-[36px] min-w-[36px] rounded-[8px] border text-[14px] ${
                    currentPage === totalPages
                      ? "border-[#2459D6] bg-[#2459D6] text-white"
                      : "border-[#CCD3E1] bg-white text-[#565D6D]"
                  }`}
                >
                  {totalPages}
                </button>
              )}
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() =>
                  setCurrentPage((page) => Math.min(totalPages, page + 1))
                }
                className="h-[36px] w-[36px] rounded-[8px] border border-[#CCD3E1] bg-white flex items-center justify-center text-[#747782] disabled:opacity-50"
              >
                <ChevronRight size={18} />
              </button>
              <div className="ml-2 flex items-center gap-2 text-[14px] text-[#697386]">
                <span>Go to</span>
                <input
                  type="number"
                  min={1}
                  max={totalPages}
                  value={jumpPage}
                  onChange={(event) => setJumpPage(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      goToPage();
                    }
                  }}
                  onBlur={() => {
                    if (!jumpPage) {
                      setJumpPage(String(currentPage));
                    }
                  }}
                  className="h-[36px] w-[70px] rounded-[8px] border border-[#CCD3E1] bg-white px-2 text-center text-[14px] text-[#202124] outline-none focus:border-[#2459D6]"
                  aria-label="Go to page"
                />
                <span>of {totalPages}</span>
                <button
                  type="button"
                  onClick={goToPage}
                  className="h-[36px] rounded-[8px] border border-[#2459D6] bg-white px-3 text-[14px] font-semibold text-[#2459D6]"
                >
                  Go
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {isFilterDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end overflow-hidden">
          <button
            type="button"
            aria-label="Close filters overlay"
            className="absolute inset-0 cursor-default bg-black/25"
            onClick={() => setIsFilterDrawerOpen(false)}
          />

          <aside className="relative z-10 flex h-full w-full max-w-[360px] flex-col bg-white shadow-2xl">
            <div className="h-[72px] border-b border-[#D9DDE5] bg-[#F7F8FB] px-6 flex items-center justify-between">
              <div>
                <h2 className="text-[20px] font-semibold text-[#101218]">
                  Filters
                </h2>
                <p className="mt-0.5 text-[13px] text-[#697386]">
                  {activeFilterCount} selected
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsFilterDrawerOpen(false)}
                className="text-[#101218]"
                aria-label="Close filters"
              >
                <X size={24} strokeWidth={2.2} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              <div className="mb-5 border-b border-[#E2E4EA] pb-4">
                <h3 className="mb-3 text-[13px] font-semibold text-[#202124]">
                  Column Filters
                </h3>
                <div className="space-y-2.5">
                  {[
                    ["studentId", "Student ID"],
                    ["name", "Name"],
                    ["phone", "Phone Number"],
                    ["department", "Department"],
                  ].map(([key, label]) => (
                    <label key={key} className="block">
                      <span className="mb-1 block text-[12px] text-[#7A8499]">
                        {label}
                      </span>
                      <input
                        value={columnFilters[key as keyof typeof columnFilters]}
                        onChange={(event) =>
                          setColumnFilters((prev) => ({
                            ...prev,
                            [key]: event.target.value,
                          }))
                        }
                        placeholder={`Filter by ${label.toLowerCase()}`}
                        className="h-[36px] w-full rounded-[6px] border border-[#CCD3E1] px-3 text-[13px] text-[#202124] outline-none placeholder:text-[#9AA1B3] focus:border-[#2459D6]"
                      />
                    </label>
                  ))}
                  <label className="block">
                    <span className="mb-1 block text-[12px] text-[#7A8499]">
                      Status
                    </span>
                    <select
                      value={columnFilters.status}
                      onChange={(event) =>
                        setColumnFilters((prev) => ({
                          ...prev,
                          status: event.target.value,
                        }))
                      }
                      className="h-[36px] w-full rounded-[6px] border border-[#CCD3E1] bg-white px-3 text-[13px] text-[#202124] outline-none focus:border-[#2459D6]"
                    >
                      <option value="">All statuses</option>
                      <option value="Active">Active</option>
                    </select>
                  </label>
                </div>
              </div>

              <FilterSection
                title="Campus"
                options={filters.campus}
                selected={selectedFilters.campus}
                onChange={(value) =>
                  setSelectedFilters((prev) => ({
                    ...prev,
                    campus: prev.campus.includes(value)
                      ? prev.campus.filter((v) => v !== value)
                      : [...prev.campus, value],
                  }))
                }
              />

              <FilterSection
                title="Department"
                options={filters.degree}
                selected={selectedFilters.degree}
                onChange={(value) =>
                  setSelectedFilters((prev) => ({
                    ...prev,
                    degree: prev.degree.includes(value)
                      ? prev.degree.filter((v) => v !== value)
                      : [...prev.degree, value],
                  }))
                }
              />

              <FilterSection
                title="Program"
                options={filters.program}
                selected={selectedFilters.program}
                onChange={(value) =>
                  setSelectedFilters((prev) => ({
                    ...prev,
                    program: prev.program.includes(value)
                      ? prev.program.filter((v) => v !== value)
                      : [...prev.program, value],
                  }))
                }
              />

              <FilterSection
                title="Academic Year"
                options={filters.academic_year}
                selected={selectedFilters.academic_year}
                onChange={(value) =>
                  setSelectedFilters((prev) => ({
                    ...prev,
                    academic_year: prev.academic_year.includes(value)
                      ? prev.academic_year.filter((v) => v !== value)
                      : [...prev.academic_year, value],
                  }))
                }
              />
            </div>

            <div className="border-t border-[#E2E4EA] px-6 py-4 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={activeFilterCount === 0}
                onClick={() => {
                  setSelectedFilters({
                    campus: [],
                    degree: [],
                    program: [],
                    academic_year: [],
                  });
                  setColumnFilters({
                    studentId: "",
                    name: "",
                    phone: "",
                    department: "",
                    status: "",
                  });
                }}
                className="h-[40px] flex-1 rounded-[7px] border border-[#CCD3E1] bg-white text-[14px] font-semibold text-[#1F2430] disabled:opacity-50"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={() => setIsFilterDrawerOpen(false)}
                className="h-[40px] flex-1 rounded-[7px] border border-[#2459D6] bg-[#2459D6] text-[14px] font-semibold text-white"
              >
                Done
              </button>
            </div>
          </aside>
        </div>
      )}

      {isDrawerVisible && selectedRow && (
        <div className="fixed inset-0 z-40 flex justify-end overflow-hidden">
          <button
            type="button"
            aria-label="Close student details overlay"
            className={`absolute inset-0 cursor-default bg-black/25 transition-opacity duration-300 ease-out ${
              isDrawerAnimating ? "opacity-100" : "opacity-0"
            }`}
            onClick={closeDrawer}
          />

          <aside
            className={`relative z-10 flex h-full w-full max-w-[42vw] min-w-[500px] flex-col bg-white shadow-2xl transition-transform duration-300 ease-out will-change-transform ${
              isDrawerAnimating ? "translate-x-0" : "translate-x-full"
            }`}
          >
            <div className="h-[78px] border-b border-[#D9DDE5] bg-[#F7F8FB] px-8 flex items-center justify-between">
              <h2 className="text-[22px] font-semibold text-[#101218]">
                Student Info
              </h2>
              <button
                type="button"
                className="text-[#101218]"
                onClick={closeDrawer}
                aria-label="Close student details"
              >
                <X size={26} strokeWidth={2.2} />
              </button>
            </div>

            <div className="flex-1 px-8 py-8">
              <div className="flex items-start justify-between">
                <div className="flex min-w-0 items-center gap-4">
                  <span className="h-[58px] w-[58px] shrink-0 rounded-full bg-[#EAF0FF] flex items-center justify-center text-[20px] font-semibold text-[#2459D6]">
                    {getInitials(selectedRow.name)}
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-[22px] leading-tight font-medium text-[#202124]">
                      {selectedRow.name}
                    </h3>
                    <p className="mt-1 truncate text-[15px] text-[#6B6F79]">
                      {selectedRow.id}
                    </p>
                  </div>
                </div>

                <span className="mt-3 inline-flex h-[30px] shrink-0 items-center gap-2 rounded-full bg-[#DFF8ED] px-4 text-[13px] font-semibold text-[#00956B]">
                  <span className="h-[6px] w-[6px] rounded-full bg-[#00956B]" />
                  Active
                </span>
              </div>

              <div className="mt-10 space-y-0">
                {[
                  ["Email", selectedRow.email],
                  ["Department", selectedRow.department],
                  ["Enrolment date", formatEnrollmentDate(selectedRow.data)],
                  ["Credential ID", formatCredentialId(selectedRow.data)],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex min-h-[58px] items-center justify-between gap-5 border-b border-[#E2E4EA] text-[16px]"
                  >
                    <span className="shrink-0 text-[#62666F]">{label}</span>
                    <span className="max-w-[58%] truncate text-right font-medium text-[#111318]">
                      {value || "--"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="h-[86px] px-8 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={closeDrawer}
                className="h-[42px] min-w-[118px] rounded-[7px] border border-[#CCD3E1] bg-white text-[14px] font-semibold text-[#1F2430]"
              >
                Close
              </button>
              {/* <button
                type="button"
                className="h-[42px] min-w-[118px] rounded-[7px] border border-[#24d64d] bg-white px-4 text-[14px] font-medium text-[#24d64d]"
              >
                Regenerate
              </button> */}
              <button
                type="button"
                className="h-[42px] min-w-[118px] rounded-[7px] border border-[#E84C3D] bg-white text-[14px] font-medium text-[#D64232]"
              >
                Revoke
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

export default AdminStudentInfo;
