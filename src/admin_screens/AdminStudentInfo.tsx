/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState, useRef } from "react";
import { ApiClient } from "../utils/api";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  MoreHorizontal,
  Search,
  X,
  Check,
} from "lucide-react";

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
  student?.academic_year ? "04 Aug 2025" : "--";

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
  const client = new ApiClient();
  const [studentStateData, setStudentData] =
    useState<ManipulatedStudentData[]>();
  const [data, setData] = useState<ManipulatedStudentData[]>([]);
  const [selectedRow, setSelectedRow] = useState<ManipulatedStudentData>();
  const [loader, setLoader] = useState<boolean>(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [isDrawerVisible, setIsDrawerVisible] = useState<boolean>(false);
  const [isDrawerAnimating, setIsDrawerAnimating] = useState<boolean>(false);
  const [search, setSearch] = useState<string>("");
  const [totalCount, setTotalCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 10;
  const [filterAnchor, setFilterAnchor] = useState<HTMLElement | null>(null);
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
  const filterMenuRef = useRef<HTMLDivElement>(null);
  const filterButtonRef = useRef<HTMLButtonElement>(null);

  const openDrawer = (record: ManipulatedStudentData) => {
    setSelectedRow(record);
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
  };

  const getStudentDetail = async () => {
    try {
      setLoader(true);
      const response: StudentDataResponse = await client.getMethod(
        `studentdetailwithcredential?page=3`,
        token,
      );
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
    getStudentDetail();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        filterAnchor &&
        filterButtonRef.current &&
        filterMenuRef.current &&
        !filterButtonRef.current.contains(event.target as Node) &&
        !filterMenuRef.current.contains(event.target as Node)
      ) {
        setFilterAnchor(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [filterAnchor]);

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
    setCurrentPage(1);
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
  const totalStudents =
    search || Object.values(selectedFilters).some((arr) => arr.length > 0)
      ? filteredStudents.length
      : totalCount;
  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const startIndex = filteredStudents.length ? (currentPage - 1) * pageSize : 0;
  const endIndex = Math.min(startIndex + pageSize, filteredStudents.length);
  const visibleStudents = filteredStudents.slice(startIndex, endIndex);

  const pageNumbers = [1, 2, 3].filter((page) => page <= totalPages);
  const activeFilterCount = Object.values(selectedFilters).reduce(
    (sum, arr) => sum + arr.length,
    0,
  );
  return (
    <div className="relative min-h-full bg-[#F4F5F7]">
      <header className="h-[96px] border-b border-[#D9DDE5] bg-white px-4 md:px-8 flex items-center justify-between">
        <div>
          <h1 className="text-[24px] leading-tight font-semibold text-[#080B12]">
            Student Information
          </h1>
          <p className="mt-1 text-[16px] text-[#62666F]">
            Academic Year 2026-27
          </p>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            className="relative h-[44px] w-[44px] rounded-full border border-[#CCD3E1] bg-white flex items-center justify-center text-[#111827]"
            aria-label="Notifications"
          >
            <Bell size={21} strokeWidth={2} />
            <span className="absolute right-[12px] top-[12px] h-[7px] w-[7px] rounded-full bg-[#F04438]" />
          </button>
          <button
            type="button"
            className="h-[44px] rounded-[7px] border border-[#CCD3E1] bg-white px-4 flex items-center gap-2 text-[15px] font-semibold text-[#111827]"
          >
            <Download size={21} strokeWidth={2.3} />
            Export
          </button>
        </div>
      </header>

      <main className="p-4">
        <section className="w-full overflow-hidden rounded-[12px] border border-[#E0E4ED] bg-white">
          <div className="h-[92px] px-5 md:px-8 flex items-center justify-between">
            <h2 className="text-[22px] font-semibold text-black">
              Student Info
            </h2>

            <div className="flex items-center gap-3">
              <label className="h-[44px] w-[320px] rounded-[7px] border border-[#CCD3E1] px-3 flex items-center gap-2 text-[#8E96AA]">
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
                ref={filterButtonRef}
                onClick={() =>
                  setFilterAnchor((prev) =>
                    prev ? null : filterButtonRef.current,
                  )
                }
                className="h-[44px] rounded-[7px] border border-[#CCD3E1] bg-white px-4 flex items-center gap-2 text-[15px] font-semibold text-[#111827]"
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

          {filterAnchor && (
            <div
              ref={filterMenuRef}
              className="absolute z-50 mt-[-10px] w-[300px] right-[72px] bg-white border border-[#E0E4ED] rounded-[12px] shadow-lg px-4 py-3"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[16px] font-semibold text-black">
                  Filters
                </h3>
                <button
                  type="button"
                  onClick={() => setFilterAnchor(null)}
                  className="text-[#7A8499] hover:text-black"
                >
                  <X size={20} strokeWidth={2} />
                </button>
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

              {Object.values(selectedFilters).some((arr) => arr.length > 0) && (
                <button
                  type="button"
                  onClick={() =>
                    setSelectedFilters({
                      campus: [],
                      degree: [],
                      program: [],
                      academic_year: [],
                    })
                  }
                  className="w-full mt-3 h-[40px] rounded-[7px] border border-[#2459D6] bg-white text-[14px] font-medium text-[#2459D6] hover:bg-[#EFF5FF]"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          )}

          <div className="grid grid-cols-[minmax(180px,1.05fr)_minmax(260px,1.45fr)_minmax(190px,1.05fr)_minmax(170px,0.95fr)_minmax(130px,0.75fr)_80px] h-[48px] items-center gap-4 border-y border-[#EAECEF] bg-[#FAFAFB] px-5 md:px-8 text-[13px] font-semibold uppercase tracking-[0.03em] text-[#747782]">
            <span className="min-w-0 truncate">Student ID</span>
            <span className="min-w-0 truncate">Name</span>
            <span className="min-w-0 truncate">Email</span>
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
                  className="grid grid-cols-[minmax(180px,1.05fr)_minmax(260px,1.45fr)_minmax(190px,1.05fr)_minmax(170px,0.95fr)_minmax(130px,0.75fr)_80px] h-[70px] items-center gap-4 border-b border-[#EAECEF] px-5 md:px-8 text-[14px] text-[#202124]"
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
                    {student.email}
                  </span>
                  <span className="min-w-0">
                    <span
                      className={`inline-flex max-w-full h-[32px] items-center rounded-[7px] px-3 text-[13px] font-semibold ${getDepartmentBadgeClass(
                        student.department,
                      )}`}
                      title={student.department}
                    >
                      <span className="truncate">{student.department}</span>
                    </span>
                  </span>
                  <span>
                    <span className="inline-flex h-[30px] items-center gap-2 rounded-full bg-[#DFF8ED] px-4 text-[13px] font-semibold text-[#00956B]">
                      <span className="h-[6px] w-[6px] rounded-full bg-[#00956B]" />
                      Active
                    </span>
                  </span>
                  <span>
                    <button
                      type="button"
                      onClick={() => openDrawer(student)}
                      className="h-[36px] w-[42px] rounded-[7px] border border-[#CCD3E1] bg-white flex items-center justify-center text-[#747782]"
                      aria-label={`View ${student.name}`}
                    >
                      <MoreHorizontal size={22} strokeWidth={2.4} />
                    </button>
                  </span>
                </div>
              ))
            ) : (
              <div className="h-[520px] flex items-center justify-center text-sm text-[#697386]">
                No students found
              </div>
            )}
          </div>

          <div className="h-[68px] px-5 md:px-8 flex items-center justify-between">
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

            <div className="flex items-center gap-3">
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
              {totalPages > 4 && (
                <button
                  type="button"
                  className="h-[36px] min-w-[36px] rounded-[8px] border border-[#CCD3E1] bg-white text-[14px] text-[#565D6D]"
                >
                  ...
                </button>
              )}
              {totalPages > 3 && (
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
            </div>
          </div>
        </section>
      </main>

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
