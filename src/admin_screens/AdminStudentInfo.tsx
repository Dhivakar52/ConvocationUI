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
  Filter,
  MoreHorizontal,
  PanelRightOpen,
  Search,
  X,
  Check,
} from "lucide-react";
import { formatDisplayDate } from "../utils/helpers";
import { useNavigate } from "react-router-dom";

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
  const [search, setSearch] = useState<string>("");
  const [totalCount, setTotalCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [jumpPage, setJumpPage] = useState<string>("1");
  const [serverTotalPages, setServerTotalPages] = useState<number>(1);
  const pageSize = 10;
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
  }, [currentPage, token]);

  useEffect(() => {
    setJumpPage(String(currentPage));
  }, [currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedFilters]);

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

      return (
        matchesSearch &&
        matchesCampus &&
        matchesDegree &&
        matchesProgram &&
        matchesAcademicYear
      );
    });
    setStudentData(filterDetail);
  }, [search, data, selectedFilters]);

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
    Object.values(selectedFilters).some((arr) => arr.length > 0);
  const totalStudents = hasLocalCriteria ? filteredStudents.length : totalCount;
  const totalPages = hasLocalCriteria
    ? Math.max(1, Math.ceil(filteredStudents.length / pageSize))
    : Math.max(1, serverTotalPages);
  const startIndex = filteredStudents.length ? (currentPage - 1) * pageSize : 0;
  const visibleStudents = hasLocalCriteria
    ? filteredStudents.slice(startIndex, startIndex + pageSize)
    : filteredStudents;
  const endIndex = hasLocalCriteria
    ? Math.min(startIndex + pageSize, filteredStudents.length)
    : filteredStudents.length
      ? startIndex + filteredStudents.length
      : 0;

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
  );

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
        <section className="w-full overflow-hidden rounded-[12px] border border-[#E0E4ED] bg-white">
          <div className="min-h-[92px] px-5 py-4 md:px-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="text-[22px] font-semibold text-black">
              Student Info
            </h2>

            <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center lg:w-auto">
              <label className="h-[44px] w-full rounded-[7px] border border-[#CCD3E1] px-3 flex items-center gap-2 text-[#8E96AA] sm:w-[320px]">
                <Search size={20} strokeWidth={2} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="h-full w-full bg-transparent text-[14px] text-black outline-none placeholder:text-[#9AA1B3]"
                  placeholder="Search Student..."
                  type="text"
                />
              </label>
              <button
                type="button"
                onClick={() => setIsFilterDrawerOpen(true)}
                className="h-[44px] rounded-[7px] border border-[#CCD3E1] bg-white px-4 flex items-center justify-center gap-2 text-[15px] font-semibold text-[#111827]"
              >
                <Filter size={20} strokeWidth={2.2} />
                Filter
                {activeFilterCount > 0 && (
                  <span className="h-5 w-5 rounded-full bg-[#2459D6] flex items-center justify-center text-white text-[10px]">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <div className="min-w-[1120px]">
              <div className="grid grid-cols-[180px_minmax(260px,1.45fr)_190px_170px_130px_176px] h-[44px] items-center gap-3 border-y border-[#EAECEF] bg-[#FAFAFB] px-4 md:px-6 text-[13px] font-semibold uppercase tracking-[0.03em] text-[#747782]">
                <span className="min-w-0 truncate">Student ID</span>
                <span className="min-w-0 truncate">Name</span>
                <span className="min-w-0 truncate">Phone Number</span>
                <span className="min-w-0 truncate">Department</span>
                <span className="min-w-0 truncate">Status</span>
                <span className="min-w-0 truncate">View</span>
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
                      className="grid grid-cols-[180px_minmax(260px,1.45fr)_190px_170px_130px_176px] h-[58px] items-center gap-3 border-b border-[#EAECEF] px-4 md:px-6 text-[14px] text-[#202124]"
                    >
                      <span
                        className="min-w-0 truncate"
                        title={student?.data?.student_id?.toString()}
                      >
                        {student?.data?.student_id?.toString()}
                      </span>
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="h-[38px] w-[38px] shrink-0 rounded-full bg-[#EAF0FF] flex items-center justify-center text-[13px] font-semibold text-[#2459D6]">
                          {getInitials(student.name)}
                        </span>
                        <span
                          className="min-w-0 truncate font-medium"
                          title={student.name}
                        >
                          {student.name}
                        </span>
                      </span>
                      <span className="min-w-0 truncate" title={student.email}>
                        {student.phone_number ?? "--"}
                      </span>
                      <span className="min-w-0">
                        <span
                          className={`inline-flex max-w-full h-[32px] items-center rounded-[7px] px-3 text-[13px] font-semibold ${getDepartmentBadgeClass(
                            student.department,
                          )}`}
                          title={student.department}
                        >
                          <span className="truncate">
                            {student.department}
                          </span>
                        </span>
                      </span>
                      <span>
                        <span className="inline-flex h-[30px] items-center gap-2 rounded-full bg-[#DFF8ED] px-4 text-[13px] font-semibold text-[#00956B]">
                          <span className="h-[6px] w-[6px] rounded-full bg-[#00956B]" />
                          Active
                        </span>
                      </span>
                      <span className="flex h-[40px] items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenActionRowId((rowId) =>
                              rowId === student.id ? null : student.id,
                            )
                          }
                          className="h-[36px] w-[42px] rounded-[7px] border border-[#CCD3E1] bg-white flex items-center justify-center text-[#747782]"
                          aria-expanded={openActionRowId === student.id}
                          aria-label={`Toggle actions for ${student.name}`}
                        >
                          <MoreHorizontal size={22} strokeWidth={2.4} />
                        </button>
                        <div
                          className={`flex items-center gap-2 overflow-hidden transition-all duration-200 ${
                            openActionRowId === student.id
                              ? "w-[118px] opacity-100"
                              : "w-0 opacity-0"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => openStudentAttendance(student)}
                            className="h-[36px] w-[36px] shrink-0 rounded-[7px] border border-[#CCD3E1] bg-white flex items-center justify-center text-[#2459D6] hover:border-[#2459D6] hover:bg-[#EDF4FF]"
                            aria-label={`View attendance for ${student.name}`}
                            title="Student attendance"
                          >
                            <ClipboardCheck size={19} strokeWidth={2.2} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openStudentTimetable(student)}
                            className="h-[36px] w-[36px] shrink-0 rounded-[7px] border border-[#CCD3E1] bg-white flex items-center justify-center text-[#7C3DFF] hover:border-[#7C3DFF] hover:bg-[#F1E6FF]"
                            aria-label={`View timetable for ${student.name}`}
                            title="Student timetable"
                          >
                            <CalendarDays size={19} strokeWidth={2.2} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openDrawer(student)}
                            className="h-[36px] w-[36px] shrink-0 rounded-[7px] border border-[#CCD3E1] bg-white flex items-center justify-center text-[#111827] hover:border-[#111827] hover:bg-[#F7F8FB]"
                            aria-label={`Open details for ${student.name}`}
                            title="Student details"
                          >
                            <PanelRightOpen size={19} strokeWidth={2.2} />
                          </button>
                        </div>
                      </span>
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

          <div className="min-h-[68px] px-5 py-4 md:px-8 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <p className="text-[14px] text-[#697386]">
              Showing{" "}
              <span className="text-[#202124]">
                {filteredStudents.length ? startIndex + 1 : 0}-{endIndex}
              </span>{" "}
              of{" "}
              <span className="text-[#202124]">
                {totalStudents.toLocaleString()}
              </span>{" "}
              students
            </p>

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
                onClick={() =>
                  setSelectedFilters({
                    campus: [],
                    degree: [],
                    program: [],
                    academic_year: [],
                  })
                }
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
