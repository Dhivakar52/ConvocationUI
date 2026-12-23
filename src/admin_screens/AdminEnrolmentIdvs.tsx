import { useEffect, useState, useRef } from "react";
import { useSelector } from "react-redux";
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  IdCard,
  Search,
  X,
  Check,
} from "lucide-react";
import { Drawer } from "antd";
import { ApiClient } from "../utils/api";
import type { RootState } from "../redux/store";
import { formatDisplayDate } from "../utils/helpers";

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
  mdoc_credential:
    | string
    | Array<{
        credentials?: string;
      }>
    | null;
}

interface MdocCredentialData {
  portrait?: string;
  given_name?: string;
  family_name?: string;
  student_id?: string;
  program?: string;
  issue_date?: string;
  academic_year?: string;
  gender?: string;
  date_of_birth?: string;
  address?: string;
  city?: string;
  campus?: string;
  degree?: string;
  registration_no?: string;
  graduation_type?: string;
}

interface StudentDataResponse {
  page_no: number;
  record_count: number;
  total_count: number;
  total_pages: number;
  data: StudentData[];
}

interface EnrolmentIdvsData {
  id: string;
  name: string;
  semester: number;
  batchYear: number;
  status: "Verified" | "Pending" | "Failed";
  documentType: string;
  data?: StudentData;
}

const fallbackRows: EnrolmentIdvsData[] = [
  {
    id: "SRM001",
    name: "Sathish Kumar",
    semester: 6,
    batchYear: 2022,
    status: "Verified",
    documentType: "Aadhar",
  },
  {
    id: "SRM002",
    name: "Ramasamy",
    semester: 4,
    batchYear: 2023,
    status: "Verified",
    documentType: "Aadhar",
  },
  {
    id: "SRM003",
    name: "Mohan",
    semester: 2,
    batchYear: 2024,
    status: "Pending",
    documentType: "Aadhar",
  },
  {
    id: "SRM004",
    name: "Manikandan",
    semester: 6,
    batchYear: 2022,
    status: "Verified",
    documentType: "Aadhar",
  },
  {
    id: "SRM005",
    name: "Sreenika",
    semester: 4,
    batchYear: 2023,
    status: "Verified",
    documentType: "Aadhar",
  },
  {
    id: "SRM006",
    name: "Sathish Kumar",
    semester: 6,
    batchYear: 2022,
    status: "Verified",
    documentType: "Driving License",
  },
  {
    id: "SRM007",
    name: "Manikandan",
    semester: 4,
    batchYear: 2023,
    status: "Verified",
    documentType: "Aadhar",
  },
  {
    id: "SRM008",
    name: "Madhumitha",
    semester: 6,
    batchYear: 2022,
    status: "Failed",
    documentType: "Aadhar",
  },
  {
    id: "SRM009",
    name: "Ashmitha",
    semester: 2,
    batchYear: 2022,
    status: "Verified",
    documentType: "Aadhar",
  },
  {
    id: "SRM010",
    name: "Sreenika",
    semester: 6,
    batchYear: 2022,
    status: "Verified",
    documentType: "Aadhar",
  },
];

const getInitials = (name: string) =>
  name
    ?.split(" ")
    ?.filter(Boolean)
    ?.slice(0, 2)
    ?.map((word) => word[0])
    ?.join("")
    ?.toUpperCase() || "--";

const formatStudentId = (student: StudentData) =>
  student?.student_ref_id ||
  student?.enrollment_no ||
  `SRM${String(student?.student_id ?? "").padStart(3, "0")}`;

const staticMdocDetail: MdocCredentialData = {
  given_name: "Nithish",
  family_name: "Raj",
  student_id: "CT-2026-001",
  program: "B.Tech Computer Science and Engineering",
  issue_date: "2026-01-15",
  academic_year: "2025-2026",
  gender: "Male",
  date_of_birth: "2004-08-12",
  address: "SRM Nagar, Kattankulathur, Chengalpattu",
  city: "Chennai",
  campus: "Main Campus",
  degree: "Computer Science",
  registration_no: "RA2211003010001",
  graduation_type: "Undergraduate",
};

const mdocDetailRows = [
  ["Given name", staticMdocDetail.given_name],
  ["Family name", staticMdocDetail.family_name],
  ["Student ID", staticMdocDetail.student_id],
  ["Program", staticMdocDetail.program],
  ["Issue date", formatDisplayDate(staticMdocDetail.issue_date)],
  ["Academic year", staticMdocDetail.academic_year],
  ["Gender", staticMdocDetail.gender],
  ["Date of birth", formatDisplayDate(staticMdocDetail.date_of_birth)],
  ["Degree", staticMdocDetail.degree],
  ["Campus", staticMdocDetail.campus],
  ["City", staticMdocDetail.city],
  ["Registration no", staticMdocDetail.registration_no],
  ["Graduation type", staticMdocDetail.graduation_type],
  ["Address", staticMdocDetail.address],
];

const getStatusClass = (status: EnrolmentIdvsData["status"]) => {
  switch (status) {
    case "Pending":
      return {
        dot: "bg-[#C86400]",
        pill: "bg-[#FFF1C7] text-[#C86400]",
      };
    case "Failed":
      return {
        dot: "bg-[#D93025]",
        pill: "bg-[#FFE4E2] text-[#D93025]",
      };
    default:
      return {
        dot: "bg-[#1A56DB]",
        pill: "bg-[#EDF4FF] text-[#1A56DB]",
      };
  }
};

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
  <div className="mb-2">
    <h4 className="mb-1.5 text-[12px] font-medium capitalize text-[#7A8499]">
      {title}
    </h4>
    <div className="max-h-[120px] space-y-1 overflow-y-auto">
      {options.map((option) => (
        <label
          key={option}
          className="flex cursor-pointer items-center gap-1.5 text-[12px] text-[#202124] hover:text-[#2459D6]"
        >
          <input
            type="checkbox"
            checked={selected.includes(option)}
            onChange={() => onChange(option)}
            className="h-3.5 w-3.5 rounded border-[#CCD3E1] text-[#2459D6] focus:ring-[#2459D6] checked:border-[#2459D6] checked:bg-[#2459D6]"
          />
          <span className="truncate">{option}</span>
          {selected.includes(option) && (
            <Check size={12} strokeWidth={3} className="text-[#2459D6]" />
          )}
        </label>
      ))}
    </div>
  </div>
);

const AdminEnrolmentIdvs = () => {
  const { token } = useSelector((state: RootState) => state?.authSlice);
  const client = new ApiClient();
  const [rows, setRows] = useState<EnrolmentIdvsData[]>(fallbackRows);
  const [filteredRows, setFilteredRows] =
    useState<EnrolmentIdvsData[]>(fallbackRows);
  const [loader, setLoader] = useState<boolean>(false);
  const [search, setSearch] = useState<string>("");
  const [totalCount, setTotalCount] = useState<number>(11980);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [jumpPage, setJumpPage] = useState<string>("1");
  const [filterAnchor, setFilterAnchor] = useState<HTMLElement | null>(null);
  const [filters, setFilters] = useState<{
    campus: string[];
    degree: string[];
    program: string[];
    academic_year: string[];
    status: string[];
    documentType: string[];
  }>({
    campus: [],
    degree: [],
    program: [],
    academic_year: [],
    status: [],
    documentType: [],
  });
  const [selectedFilters, setSelectedFilters] = useState<{
    campus: string[];
    degree: string[];
    program: string[];
    academic_year: string[];
    status: string[];
    documentType: string[];
  }>({
    campus: [],
    degree: [],
    program: [],
    academic_year: [],
    status: [],
    documentType: [],
  });
  const filterMenuRef = useRef<HTMLDivElement>(null);
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const [selectedMdocStudent, setSelectedMdocStudent] = useState<string>("");

  const openMdocDrawer = (row: EnrolmentIdvsData) => {
    setSelectedMdocStudent(row.name);
  };

  const closeMdocDrawer = () => {
    setSelectedMdocStudent("");
  };

  const getEnrolmentIdvsDetail = async (pageNo = currentPage) => {
    try {
      setLoader(true);
      const response: StudentDataResponse = await client.getMethod(
        `studentdetailwithcredential?pageNo=${pageNo}&recordCount=${pageSize}`,
        token,
      );
      const manipulated =
        response?.data?.map((student, index) => {
          const fallback = fallbackRows[index % fallbackRows.length];

          return {
            id: formatStudentId(student),
            name: student?.student_name,
            semester: fallback.semester,
            batchYear:
              Number(student?.academic_year?.toString().slice(0, 4)) ||
              fallback.batchYear,
            status: fallback.status,
            documentType: fallback.documentType,
            data: student,
          };
        }) ?? [];

      if (manipulated.length) {
        setRows(manipulated);
        setTotalCount(response?.total_count ?? manipulated.length);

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
          ...new Set(
            response?.data?.map((d) => d.academic_year).filter(Boolean),
          ),
        ] as string[];
        const uniqueStatuses = [
          ...new Set(manipulated.map((d) => d.status).filter(Boolean)),
        ] as string[];
        const uniqueDocumentTypes = [
          ...new Set(manipulated.map((d) => d.documentType).filter(Boolean)),
        ] as string[];
        setFilters((prev) => ({
          ...prev,
          campus: uniqueCampuses,
          degree: uniqueDegrees,
          program: uniquePrograms,
          academic_year: uniqueAcademicYears,
          status: uniqueStatuses,
          documentType: uniqueDocumentTypes,
        }));
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    getEnrolmentIdvsDetail(currentPage);
  }, [currentPage, pageSize, token]);

  useEffect(() => {
    setJumpPage(String(currentPage));
  }, [currentPage]);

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
    const filtered = rows.filter((row) => {
      const matchesSearch =
        search.trim().length === 0 ||
        row.id.toLowerCase().includes(search.toLowerCase()) ||
        row.name.toLowerCase().includes(search.toLowerCase()) ||
        row.documentType.toLowerCase().includes(search.toLowerCase()) ||
        row.status.toLowerCase().includes(search.toLowerCase());

      const matchesCampus =
        selectedFilters.campus.length === 0 ||
        selectedFilters.campus.includes(row.data?.campus ?? "");

      const matchesDegree =
        selectedFilters.degree.length === 0 ||
        selectedFilters.degree.includes(row.data?.degree ?? "");

      const matchesProgram =
        selectedFilters.program.length === 0 ||
        selectedFilters.program.includes(row.data?.program ?? "");

      const matchesAcademicYear =
        selectedFilters.academic_year.length === 0 ||
        selectedFilters.academic_year.includes(row.data?.academic_year ?? "");

      const matchesStatus =
        selectedFilters.status.length === 0 ||
        selectedFilters.status.includes(row.status);

      const matchesDocumentType =
        selectedFilters.documentType.length === 0 ||
        selectedFilters.documentType.includes(row.documentType);

      return (
        matchesSearch &&
        matchesCampus &&
        matchesDegree &&
        matchesProgram &&
        matchesAcademicYear &&
        matchesStatus &&
        matchesDocumentType
      );
    });

    setFilteredRows(filtered);
  }, [rows, search, selectedFilters]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedFilters]);

  const hasLocalCriteria =
    search.trim().length > 0 ||
    Object.values(selectedFilters).some((values) => values.length > 0);
  const totalRows = hasLocalCriteria ? filteredRows.length : totalCount;
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const startIndex = filteredRows.length ? (currentPage - 1) * pageSize : 0;
  const visibleRows = hasLocalCriteria
    ? filteredRows.slice(startIndex, startIndex + pageSize)
    : filteredRows;
  const pageNumbers = Array.from(
    { length: Math.min(3, totalPages) },
    (_, index) =>
      Math.max(1, Math.min(currentPage - 1, totalPages - 2)) + index,
  ).filter((page, index, pages) => pages.indexOf(page) === index);
  const lastVisiblePage = pageNumbers[pageNumbers.length - 1] ?? 1;
  const shouldShowEllipsis = lastVisiblePage < totalPages - 1;
  const shouldShowLastPage = !pageNumbers.includes(totalPages);
  const pageSizeOptions = Array.from(
    new Set([10, 20, 50, 100, totalCount].filter((size) => size > 0)),
  ).sort((a, b) => a - b);
  const rangeStart = visibleRows.length ? startIndex + 1 : 0;
  const rangeEnd = visibleRows.length
    ? Math.min(startIndex + visibleRows.length, totalRows)
    : 0;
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

  return (
    <div className="h-full bg-silver-bg p-2 sm:p-3">
      <section className="filter-section-scroll flex h-full w-full flex-col overflow-hidden rounded-[12px] border border-[#E0E4ED] bg-white">
        <div className="min-h-[60px] px-3 py-2 sm:px-4 lg:px-6 flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between border-b border-[#E0E4ED]">
          <h1 className="text-[18px] font-semibold text-black">
            Enrolment & IDVS Status
          </h1>

          <div className="w-full lg:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
            <label className="h-[34px] w-full sm:w-[270px] rounded-[6px] border border-[#CCD3E1] px-3 flex items-center gap-2 text-[#7A8499]">
              <Search size={18} strokeWidth={2} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-full w-full bg-transparent text-[13px] text-black outline-none placeholder:text-[#7A8499]"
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
              className="h-[34px] rounded-[6px] border border-[#CCD3E1] bg-white px-3 flex items-center gap-2 text-[13px] text-[#111827]"
            >
              <Filter size={18} strokeWidth={2.2} />
              Filter
              {Object.values(selectedFilters).some((arr) => arr.length > 0) && (
                <span className="h-5 w-5 rounded-full bg-[#2459D6] flex items-center justify-center text-white text-[10px]">
                  {Object.values(selectedFilters).reduce(
                    (sum, arr) => sum + arr.length,
                    0,
                  )}
                </span>
              )}
            </button>
          </div>
        </div>

        {filterAnchor && (
          <div
            ref={filterMenuRef}
            className="absolute z-50 mt-1 w-[290px] right-4 lg:right-6 bg-white border border-[#E0E4ED] rounded-[10px] shadow-lg px-3 py-2"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[14px] font-semibold text-black">Filters</h3>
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

            <FilterSection
              title="Status"
              options={filters.status}
              selected={selectedFilters.status}
              onChange={(value) =>
                setSelectedFilters((prev) => ({
                  ...prev,
                  status: prev.status.includes(value)
                    ? prev.status.filter((v) => v !== value)
                    : [...prev.status, value],
                }))
              }
            />

            <FilterSection
              title="Document Type"
              options={filters.documentType}
              selected={selectedFilters.documentType}
              onChange={(value) =>
                setSelectedFilters((prev) => ({
                  ...prev,
                  documentType: prev.documentType.includes(value)
                    ? prev.documentType.filter((v) => v !== value)
                    : [...prev.documentType, value],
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
                    status: [],
                    documentType: [],
                  })
                }
                className="w-full mt-3 h-[40px] rounded-[7px] border border-[#2459D6] bg-white text-[14px] font-medium text-[#2459D6] hover:bg-[#EFF5FF]"
              >
                Clear All Filters
              </button>
            )}
          </div>
        )}

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 pb-5 xl:hidden filter-section-scroll">
          {loader ? (
            <div className="min-h-[260px] flex items-center justify-center text-sm text-[#697386]">
              Loading enrolment status...
            </div>
          ) : visibleRows.length ? (
            visibleRows.map((row) => {
              const statusClass = getStatusClass(row.status);

              return (
                <div
                  key={`${row.id}-${row.documentType}`}
                  className="rounded-[10px] border border-[#EAECEF] bg-white p-4 text-sm text-[#202124]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex items-center gap-3 min-w-0">
                      <span className="h-[42px] w-[42px] shrink-0 rounded-full bg-[#EAF0FF] flex items-center justify-center text-sm font-semibold text-[#2459D6]">
                        {getInitials(row.name)}
                      </span>
                      <span className="min-w-0">
                        <p className="font-semibold truncate">{row.name}</p>
                        <p className="text-[#697386]">{row.id}</p>
                      </span>
                    </span>
                    <span
                      className={`inline-flex h-[32px] shrink-0 items-center gap-2 rounded-[4px] px-4 text-sm font-semibold ${statusClass.pill}`}
                    >
                      <span
                        className={`h-[7px] w-[7px] rounded-full ${statusClass.dot}`}
                      />
                      {row.status}
                    </span>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-[#444444]">
                    <span>
                      <p className="text-xs uppercase text-[#747782]">
                        Semester
                      </p>
                      <p>{row.semester}</p>
                    </span>
                    <span>
                      <p className="text-xs uppercase text-[#747782]">
                        Batch Year
                      </p>
                      <p>{row.batchYear}</p>
                    </span>
                    <span>
                      <p className="text-xs uppercase text-[#747782]">
                        Enrolment
                      </p>
                      <span className="inline-flex h-[32px] items-center gap-2 rounded-[4px] bg-[#DFF8ED] px-4 text-sm font-semibold text-[#00956B]">
                        <span className="h-[7px] w-[7px] rounded-full bg-[#00956B]" />
                        Enrolled
                      </span>
                    </span>
                    <span>
                      <p className="text-xs uppercase text-[#747782]">
                        Document
                      </p>
                      <button
                        type="button"
                        onClick={() => openMdocDrawer(row)}
                        className="flex items-center gap-2 text-left text-[#2459D6] hover:text-[#174BD2]"
                      >
                        <IdCard size={18} strokeWidth={1.9} />
                        mDoc
                      </button>
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="min-h-[260px] flex items-center justify-center text-sm text-[#697386]">
              No enrolment status found
            </div>
          )}
        </div>

        <div className="hidden min-h-0 flex-1 xl:flex xl:flex-col">
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="grid h-[38px] shrink-0 grid-cols-[1.35fr_1.8fr_1.2fr_0.85fr_1fr_1.2fr_150px] items-center gap-3 border-b border-[#EAECEF] bg-[#FAFAFB] px-4 text-[11px] font-semibold uppercase tracking-[0.03em] text-[#747782]">
              <span>ID</span>
              <span>Name</span>
              <span>Enrolment</span>
              <span>Semester</span>
              <span>Batch Year</span>
              <span>Status</span>
              <span>Document Type</span>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto pb-2">
              {loader ? (
                <div className="flex h-full min-h-[200px] items-center justify-center text-[12px] text-[#697386]">
                  Loading enrolment status...
                </div>
              ) : visibleRows.length ? (
                visibleRows.map((row) => {
                  const statusClass = getStatusClass(row.status);

                  return (
                    <div
                      key={`${row.id}-${row.documentType}`}
                      className="grid grid-cols-[1.35fr_1.8fr_1.2fr_0.85fr_1fr_1.2fr_150px] h-[46px] items-center gap-3 border-b border-[#EAECEF] px-4 text-[12px] text-[#202124]"
                    >
                      <span className="min-w-0 truncate">{row.id}</span>
                      <span className="min-w-0 flex items-center gap-2">
                        <span className="h-[30px] w-[30px] shrink-0 rounded-full bg-[#EAF0FF] flex items-center justify-center text-[11px] font-semibold text-[#2459D6]">
                          {getInitials(row.name)}
                        </span>
                        <span className="min-w-0 truncate text-[12px] font-medium">
                          {row.name}
                        </span>
                      </span>
                      <span>
                        <span className="inline-flex h-[25px] items-center gap-1.5 rounded-[4px] bg-[#DFF8ED] px-2.5 text-[11px] font-semibold text-[#00956B]">
                          <span className="h-[6px] w-[6px] rounded-full bg-[#00956B]" />
                          Enrolled
                        </span>
                      </span>
                      <span>{row.semester}</span>
                      <span className="truncate">{row.batchYear}</span>
                      <span>
                        <span
                          className={`inline-flex h-[25px] items-center gap-1.5 rounded-[4px] px-2.5 text-[11px] font-semibold ${statusClass.pill}`}
                        >
                          <span
                            className={`h-[6px] w-[6px] rounded-full ${statusClass.dot}`}
                          />
                          {row.status}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => openMdocDrawer(row)}
                        className="min-w-0 flex items-center gap-1.5 text-[12px] text-[#2459D6] hover:text-[#174BD2]"
                      >
                        <IdCard size={16} strokeWidth={1.9} />
                        <span className="truncate">mDoc</span>
                      </button>
                    </div>
                  );
                })
              ) : (
                <div className="flex h-full min-h-[200px] items-center justify-center text-[12px] text-[#697386]">
                  No enrolment status found
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="min-h-[50px] shrink-0 border-t border-[#EAECEF] px-3 py-2 flex flex-col gap-2 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-3 text-[12px] text-[#697386]">
            <p>
              Showing{" "}
              <span className="text-[#202124]">
                {rangeStart}-{rangeEnd}
              </span>{" "}
              of{" "}
              <span className="text-[#202124]">{totalRows.toLocaleString()}</span>{" "}
              active tokens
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
                {pageSizeOptions.map((size) => (
                  <option key={size} value={size}>
                    {size === totalCount ? `${size} (All)` : size}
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
                  if (event.key === "Enter") goToPage();
                }}
                onBlur={() => {
                  if (!jumpPage) setJumpPage(String(currentPage));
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

      <Drawer
        title={`${selectedMdocStudent || "Student"} mDoc Detail`}
        placement="right"
        width={480}
        open={Boolean(selectedMdocStudent)}
        onClose={closeMdocDrawer}
      >
        <section className="rounded-[12px] border border-[#E0E4ED] bg-white p-5">
          <div className="flex flex-col gap-4 border-b border-[#EAECEF] pb-5 sm:flex-row sm:items-center">
            <div className="flex h-[96px] w-[86px] shrink-0 items-center justify-center rounded-[10px] bg-[#EAF0FF] text-[24px] font-semibold text-[#2459D6]">
              NR
            </div>
            <div className="min-w-0">
              <span className="inline-flex rounded-[4px] bg-[#2459D6] px-2.5 py-1 text-xs font-semibold text-white">
                mDoc
              </span>
              <h2 className="mt-3 text-[20px] font-semibold text-[#202124]">
                SRM Student ID Credential
              </h2>
              <p className="mt-1 text-sm text-[#697386]">
                Static sample credential detail
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {mdocDetailRows.map(([label, value]) => (
              <div
                key={label}
                className={label === "Address" ? "sm:col-span-2" : ""}
              >
                <p className="text-xs font-medium uppercase text-[#747782]">
                  {label}
                </p>
                <p className="mt-1 break-words text-sm font-medium text-[#202124]">
                  {value ?? "-:-"}
                </p>
              </div>
            ))}
          </div>
        </section>
      </Drawer>
    </div>
  );
};

export default AdminEnrolmentIdvs;
