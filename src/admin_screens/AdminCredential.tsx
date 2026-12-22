import { useEffect, useState, useRef } from "react";
import { useSelector } from "react-redux";
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  Search,
  X,
  Check,
} from "lucide-react";
import { ApiClient } from "../utils/api";
import type { RootState } from "../redux/store";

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

interface StudentDataResponse {
  page_no: number;
  record_count: number;
  total_count: number;
  total_pages: number;
  data: StudentData[];
}

interface CredentialData {
  id: string;
  name: string;
  credentialId: string;
  data?: StudentData;
}

const fallbackCredentials: CredentialData[] = [
  { id: "SRM001", name: "Anjali", credentialId: "CRED-124" },
  { id: "SRM002", name: "Rahul", credentialId: "CRED-124" },
  { id: "SRM003", name: "Priya", credentialId: "CRED-124" },
  { id: "SRM004", name: "Vikiram", credentialId: "CRED-124" },
  { id: "SRM005", name: "Santhosh", credentialId: "CRED-124" },
  { id: "SRM006", name: "Ramesh", credentialId: "CRED-124" },
  { id: "SRM007", name: "Manikandan", credentialId: "CRED-124" },
  { id: "SRM008", name: "Madhumitha", credentialId: "CRED-124" },
  { id: "SRM009", name: "Ashmitha", credentialId: "CRED-124" },
  { id: "SRM010", name: "Sreenika", credentialId: "CRED-124" },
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

const formatCredentialId = (student: StudentData) =>
  student?.callback_credential || student?.mdoc_credential || "CRED-124";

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

const AdminCredential = () => {
  const { token } = useSelector((state: RootState) => state?.authSlice);
  const client = new ApiClient();
  const [credentials, setCredentials] =
    useState<CredentialData[]>(fallbackCredentials);
  const [filteredCredentials, setFilteredCredentials] =
    useState<CredentialData[]>(fallbackCredentials);
  const [loader, setLoader] = useState<boolean>(false);
  const [search, setSearch] = useState<string>("");
  const [totalCount, setTotalCount] = useState<number>(11980);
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

  const getCredentialDetail = async () => {
    try {
      setLoader(true);
      const response: StudentDataResponse = await client.getMethod(
        `studentdetailwithcredential`,
        token,
      );
      const manipulated =
        response?.data?.map((student) => ({
          id: formatStudentId(student),
          name: student?.student_name,
          credentialId: formatCredentialId(student),
          data: student,
        })) ?? [];

      if (manipulated.length) {
        setCredentials(manipulated);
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
        setFilters((prev) => ({
          ...prev,
          campus: uniqueCampuses,
          degree: uniqueDegrees,
          program: uniquePrograms,
          academic_year: uniqueAcademicYears,
        }));
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    getCredentialDetail();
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
    const filtered = credentials.filter((credential) => {
      const matchesSearch =
        search.trim().length === 0 ||
        credential.id.toLowerCase().includes(search.toLowerCase()) ||
        credential.name.toLowerCase().includes(search.toLowerCase()) ||
        credential.credentialId.toLowerCase().includes(search.toLowerCase());

      const matchesCampus =
        selectedFilters.campus.length === 0 ||
        selectedFilters.campus.includes(credential.data?.campus ?? "");

      const matchesDegree =
        selectedFilters.degree.length === 0 ||
        selectedFilters.degree.includes(credential.data?.degree ?? "");

      const matchesProgram =
        selectedFilters.program.length === 0 ||
        selectedFilters.program.includes(credential.data?.program ?? "");

      const matchesAcademicYear =
        selectedFilters.academic_year.length === 0 ||
        selectedFilters.academic_year.includes(
          credential.data?.academic_year ?? "",
        );

      return (
        matchesSearch &&
        matchesCampus &&
        matchesDegree &&
        matchesProgram &&
        matchesAcademicYear
      );
    });

    setFilteredCredentials(filtered);
    setCurrentPage(1);
  }, [credentials, search, selectedFilters]);

  const totalCredentials = search ? filteredCredentials.length : totalCount;
  const totalPages = Math.max(
    1,
    Math.ceil(filteredCredentials.length / pageSize),
  );
  const startIndex = filteredCredentials.length
    ? (currentPage - 1) * pageSize
    : 0;
  const endIndex = Math.min(startIndex + pageSize, filteredCredentials.length);
  const visibleCredentials = filteredCredentials.slice(startIndex, endIndex);
  const pageNumbers = [1, 2, 3].filter((page) => page <= totalPages);

  return (
    <div className="min-h-full min-w-0 bg-silver-bg p-1 sm:p-3">
      <section className="flex min-h-full w-full min-w-0 flex-col overflow-hidden rounded-[10px] border border-[#E0E4ED] bg-white sm:rounded-[12px]">
        <div className="flex min-h-[80px] flex-col gap-3 border-b border-[#E0E4ED] px-3 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-11">
          <h1 className="text-[18px] font-semibold text-black sm:text-[20px]">Credentials</h1>

          <div className="flex w-full items-center gap-2 sm:gap-3 lg:w-auto">
            <label className="flex h-[40px] min-w-0 flex-1 items-center gap-2 rounded-[7px] border border-[#CCD3E1] px-3 text-[#7A8499] sm:w-[320px] sm:flex-none sm:gap-3 sm:px-4">
              <Search size={24} strokeWidth={2} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-full w-full bg-transparent text-[16px] text-black outline-none placeholder:text-[#7A8499]"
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
              className="flex h-[40px] shrink-0 items-center gap-2 rounded-[7px] border border-[#CCD3E1] bg-white px-3 text-[13px] text-[#111827] sm:gap-3 sm:px-5 sm:text-[16px]"
            >
              <Filter size={24} strokeWidth={2.2} />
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
            className="absolute right-2 z-50 mt-1 w-[calc(100%-16px)] max-w-[320px] rounded-[12px] border border-[#E0E4ED] bg-white px-4 py-3 shadow-lg sm:right-11"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[16px] font-semibold text-black">Filters</h3>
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

        <div className="student-table-scroll min-h-0 flex-1 overflow-x-auto">
        <div className="grid h-[56px] min-w-[1120px] grid-cols-[190px_386px_324px_252px_140px] items-center border-b border-[#EAECEF] bg-[#FAFAFB] px-6 text-[14px] font-semibold uppercase tracking-[0.03em] text-[#747782] lg:px-11">
          <span>Student ID</span>
          <span>Name</span>
          <span>Credentials ID</span>
          <span>Status</span>
          <span>Actions</span>
        </div>

        <div className="min-h-[460px] min-w-[1120px] lg:min-h-[620px]">
          {loader ? (
            <div className="h-[620px] flex items-center justify-center text-sm text-[#697386]">
              Loading credentials...
            </div>
          ) : visibleCredentials.length ? (
            visibleCredentials.map((credential) => (
              <div
                key={`${credential.id}-${credential.credentialId}`}
                className="grid h-[62px] grid-cols-[190px_386px_324px_252px_140px] items-center border-b border-[#EAECEF] px-6 text-sm text-[#202124] lg:px-11"
              >
                <span>{credential?.data?.student_id}</span>
                <span className="flex items-center gap-3">
                  <span className="h-[46px] w-[46px] rounded-full bg-[#EAF0FF] flex items-center justify-center text-sm font-semibold text-[#2459D6]">
                    {getInitials(credential.name)}
                  </span>
                  <span className="text-sm font-medium">{credential.name}</span>
                </span>
                <span>{credential.credentialId}</span>
                <span>
                  <span className="inline-flex h-[36px] items-center gap-2 rounded-[4px] bg-[#EDF4FF] px-5 text-sm font-semibold text-[#1A56DB]">
                    <span className="h-[8px] w-[8px] rounded-full bg-[#1A56DB]" />
                    Issued
                  </span>
                </span>
                <span>
                  <button
                    type="button"
                    className="h-[44px] min-w-[111px] rounded-[7px] border border-[#FF7771] bg-[#FFF0EE] px-5 text-sm font-semibold text-[#D93025]"
                  >
                    Revoke
                  </button>
                </span>
              </div>
            ))
          ) : (
            <div className="h-[620px] flex items-center justify-center text-sm text-[#697386]">
              No credentials found
            </div>
          )}
        </div>
        </div>

        <div className="flex min-h-[68px] flex-col gap-2 px-3 py-3 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-11">
          <p className="text-[12px] text-[#697386] sm:text-[16px]">
            Showing{" "}
            <span className="text-[#202124]">
              {filteredCredentials.length ? startIndex + 1 : 0}-{endIndex}
            </span>{" "}
            of{" "}
            <span className="text-[#202124]">
              {totalCredentials.toLocaleString()}
            </span>{" "}
            credentials
          </p>

          <div className="student-table-scroll flex max-w-full items-center gap-2 overflow-x-auto pb-1 sm:gap-3">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              className="h-[40px] w-[40px] rounded-[8px] border border-[#CCD3E1] bg-white flex items-center justify-center text-[#747782] disabled:opacity-50"
            >
              <ChevronLeft size={22} />
            </button>
            {pageNumbers.map((page) => (
              <button
                type="button"
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`h-[40px] min-w-[40px] rounded-[8px] border text-[16px] ${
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
                className="h-[40px] min-w-[40px] rounded-[8px] border border-[#CCD3E1] bg-white text-[16px] text-[#565D6D]"
              >
                ...
              </button>
            )}
            {totalPages > 3 && (
              <button
                type="button"
                onClick={() => setCurrentPage(totalPages)}
                className={`h-[40px] min-w-[40px] rounded-[8px] border text-[16px] ${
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
              className="h-[40px] w-[40px] rounded-[8px] border border-[#CCD3E1] bg-white flex items-center justify-center text-[#747782] disabled:opacity-50"
            >
              <ChevronRight size={22} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdminCredential;
