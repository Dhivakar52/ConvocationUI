import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FiAward,
  FiCheckCircle,
  FiFilter,
  FiSearch,
  FiUser,
} from "react-icons/fi";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSelector } from "react-redux";
import { useDebounce } from "../hooks/useDebounce";
import type { RootState } from "../redux/store";
import { ApiClient } from "../utils/api";

interface Student {
  total_count: number;
  no: number;
  student_id: number;
  student_ref_id: string;
  applicant_name: string;
  degree: string;
  program: string;
  officialmail_id: string;
  stud_mobile_no: string;
  idv_captured: null | string;
  is_validated: null | string;
  validated_at: null | string;
  enrol_status_id: number;
  not_started: string;
  photo_saved: string;
  enrolled: string;
  credential_saved: string;
  is_enrolled: null | string;
  enrol_status_updated_at: null | string;
  section_name: string;
  semester_no: string | number;
}

interface StudentResponse {
  page_no: number;
  record_count: number;
  data: Student[];
}

interface CountStats {
  total_count: number;
  not_started_count: number;
  photo_saved_count: number;
  acs_enrolled_count: number;
  credential_saved_count: number;
}

interface DashboardStats {
  students: CountStats;
  staff: CountStats;
}

const emptyStudentResponse = (recordCount = 10): StudentResponse => ({
  page_no: 1,
  record_count: recordCount,
  data: [],
});

const isYes = (value?: string | null) => value?.toLowerCase() === "yes";

const getTotalCount = (response: StudentResponse) =>
  response.data[0]?.total_count ?? response.data.length;

const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((value) => value[0])
    .join("")
    .toUpperCase() || "--";

const StatusBadge = ({ value }: { value?: string | null }) => {
  const active = isYes(value);

  return (
    <span
      className={`inline-flex px-2.5 py-1 rounded-[4px] text-[11px] font-semibold ${
        active ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"
      }`}
    >
      {active ? "Yes" : "No"}
    </span>
  );
};

const badge = (status: string) => {
  switch (status) {
    case "enrolled":
      return "bg-blue-100 text-blue-700";
    case "photo saved":
      return "bg-emerald-100 text-emerald-700";
    case "total students":
      return "bg-red-100 text-red-700";
    case "credential saved":
      return "bg-purple-100 text-purple-500";
    default:
      return "bg-gray-100 text-gray-500";
  }
};

const SummaryCard = ({
  title,
  value,
  icon,
  color_b,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color_b: string;
}) => (
  <div
    className="rounded-xl border-t-[3px] bg-white p-3.5 shadow-sm"
    style={{ borderTopColor: color_b }}
  >
    <div className="flex items-center justify-between">
      <div>
        <h2 className="text-[22px] font-bold leading-tight">{value}</h2>
        <p className="text-[12px] text-gray-500">{title}</p>
      </div>
      <div className={`rounded-lg p-2.5 ${badge(title.toLowerCase())}`}>
        {icon}
      </div>
    </div>
  </div>
);

const AdminStudentReg = () => {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [studentResponse, setStudentResponse] = useState<StudentResponse>(() =>
    emptyStudentResponse(),
  );
  const [studentSummary, setStudentSummary] = useState<DashboardStats | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [jumpPage, setJumpPage] = useState("1");
  const { token } = useSelector((state: RootState) => state.authSlice);
  const pageSize = 10;
  const currentPage = studentResponse.page_no || 1;
  const totalStudents = getTotalCount(studentResponse);
  const totalPages = Math.max(1, Math.ceil(totalStudents / pageSize));

  const students = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    if (!query) return studentResponse.data;

    return studentResponse.data.filter((student) =>
      [
        student.student_ref_id,
        student.applicant_name,
        student.degree,
        student.program,
        student.officialmail_id,
        student.stud_mobile_no,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }, [debouncedSearch, studentResponse.data]);

  const getEnrollmentDetails = useCallback(
    async (pageNo = 1) => {
      try {
        setIsLoading(true);
        setError(null);
        const client = new ApiClient();
        const response = await client.getMethod(
          `personenrollmentdetails?person_type_id=1&page_no=${pageNo}&record_count=${pageSize}&search_text=${encodeURIComponent(debouncedSearch)}`,
          token,
        );
        console.log(response);
        setStudentResponse(response as StudentResponse);
      } catch (error) {
        console.log(error);
        setStudentResponse(emptyStudentResponse(pageSize));
        setError("Unable to load enrollment details.");
      } finally {
        setIsLoading(false);
      }
    },
    [debouncedSearch, pageSize, token],
  );

  const getSummary = useCallback(async () => {
    try {
      const client = new ApiClient();
      const response = await client.getMethod(
        `enrollmentstatuscount?person_type_id=1`,
        token,
      );
      setStudentSummary(response as DashboardStats);
    } catch {
      setStudentSummary(null);
    }
  }, [token]);

  useEffect(() => {
    getEnrollmentDetails();
  }, [getEnrollmentDetails]);

  useEffect(() => {
    getSummary();
  }, [getSummary]);

  useEffect(() => {
    setJumpPage(String(currentPage));
  }, [currentPage]);

  const fetchPage = (pageNo: number) => {
    const nextPage = Math.min(totalPages, Math.max(1, pageNo));
    if (nextPage === currentPage || isLoading) return;
    getEnrollmentDetails(nextPage);
  };

  const goToPage = () => {
    const page = Number(jumpPage);

    if (!Number.isFinite(page)) {
      setJumpPage(String(currentPage));
      return;
    }

    const nextPage = Math.min(totalPages, Math.max(1, Math.floor(page)));
    setJumpPage(String(nextPage));
    if (nextPage === currentPage || isLoading) return;
    getEnrollmentDetails(nextPage);
  };

  const pageNumbers = Array.from(
    { length: Math.min(3, totalPages) },
    (_, index) =>
      Math.max(1, Math.min(currentPage - 1, totalPages - 2)) + index,
  ).filter((page, index, pages) => pages.indexOf(page) === index);
  const lastVisiblePage = pageNumbers[pageNumbers.length - 1] ?? 1;
  const shouldShowEllipsis = lastVisiblePage < totalPages - 1;
  const shouldShowLastPage = !pageNumbers.includes(totalPages);

  return (
    <div className="min-h-full min-w-0 bg-slate-100 p-1 sm:p-3">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Students"
          value={studentSummary?.students?.total_count ?? 0}
          icon={<FiUser size={22} />}
          color_b="#901b1b"
        />
        <SummaryCard
          title="Photo Saved"
          value={studentSummary?.students?.photo_saved_count ?? 0}
          icon={<FiCheckCircle size={22} />}
          color_b="#0f766e"
        />
        <SummaryCard
          title="Enrolled"
          value={studentSummary?.students?.acs_enrolled_count ?? 0}
          icon={<FiAward size={22} />}
          color_b="#1d4ed8"
        />
        <SummaryCard
          title="Credential Saved"
          value={studentSummary?.students?.credential_saved_count ?? 0}
          icon={<FiAward size={22} />}
          color_b="#7e22ce"
        />
      </div>

      <div className="mt-3 overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="flex flex-col items-center justify-between gap-3 p-3 md:flex-row">
          <h2 className="text-[16px] font-semibold">
            Enrollment & Credential Status
          </h2>
          <div className="flex gap-2">
            <div className="relative">
              <FiSearch className="absolute left-3 top-2.5 text-gray-400" />
              <input
                className="h-[36px] w-64 rounded-lg py-2 pl-9 pr-3 text-[12px] shadow-sm focus:outline-none"
                placeholder="Search Student..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <button className="flex h-[36px] items-center gap-2 rounded-lg px-3 text-[12px] font-medium hover:bg-gray-50">
              <FiFilter />
              Filter
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                {[
                  // "NO",
                  "STUDENT ID",
                  "NAME",
                  "DEGREE",
                  // "PROGRAM",
                  // "EMAIL",
                  // "MOBILE",
                  "PHOTO SAVED",
                  "ENROLLED",
                  "CREDENTIAL SAVED",
                ].map((item) => (
                  <th
                    key={item}
                    className="px-3 py-2.5 text-left text-[11px] font-semibold"
                  >
                    {item}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-3 py-8 text-center text-[12px] text-gray-500"
                  >
                    Loading enrollment details...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-3 py-8 text-center text-[12px] text-red-500"
                  >
                    {error}
                  </td>
                </tr>
              ) : students.length ? (
                students.map((student) => (
                  <tr key={`${student.student_id}-${student.no}`} className="text-[12px]">
                    {/* <td className="px-6 py-2">{student.no}</td> */}
                    <td className="px-3 py-1.5">{student.student_id}</td>
                    <td className="px-3 py-1.5">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-[11px] font-semibold text-blue-700">
                          {getInitials(student.applicant_name)}
                        </div>
                        <span className="font-medium">
                          {student.applicant_name}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-1.5">{student.degree}</td>
                    {/* <td className="px-6 py-2">{student.program}</td> */}
                    {/* <td className="px-6 py-2">{student.officialmail_id}</td> */}
                    {/* <td className="px-6 py-2">{student.stud_mobile_no}</td> */}
                    <td className="px-3 py-1.5">
                      <StatusBadge value={student.photo_saved} />
                    </td>
                    <td className="px-3 py-1.5">
                      <StatusBadge value={student.enrolled} />
                    </td>
                    <td className="px-3 py-1.5">
                      <StatusBadge value={student.credential_saved} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    className="px-3 py-8 text-center text-[12px] text-gray-500"
                  >
                    No enrollment details found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="min-h-[50px] gap-3 px-3 py-2 flex flex-wrap items-center justify-between">
          <p className="text-[12px] text-[#697386]">
            Showing{" "}
            <span className="text-[#202124]">
              {students.length ? (currentPage - 1) * pageSize + 1 : 0}-
              {Math.min(
                (currentPage - 1) * pageSize + students.length,
                totalStudents,
              )}
            </span>{" "}
            of{" "}
            <span className="text-[#202124]">
              {totalStudents.toLocaleString()}
            </span>{" "}
            students
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={currentPage === 1 || isLoading}
              onClick={() => fetchPage(currentPage - 1)}
              className="h-[32px] w-[32px] rounded-[6px] border border-[#CCD3E1] bg-white flex items-center justify-center text-[#747782] disabled:opacity-50"
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
            </button>
            {pageNumbers.map((page) => (
              <button
                type="button"
                key={page}
                disabled={isLoading}
                onClick={() => fetchPage(page)}
                className={`h-[32px] min-w-[32px] rounded-[6px] border text-[12px] ${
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
                className="h-[32px] min-w-[32px] rounded-[6px] border border-[#CCD3E1] bg-white text-[12px] text-[#565D6D]"
              >
                ...
              </button>
            )}
            {shouldShowLastPage && (
              <button
                type="button"
                disabled={isLoading}
                onClick={() => fetchPage(totalPages)}
                className={`h-[32px] min-w-[32px] rounded-[6px] border text-[12px] ${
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
              disabled={currentPage === totalPages || isLoading}
              onClick={() => fetchPage(currentPage + 1)}
              className="h-[32px] w-[32px] rounded-[6px] border border-[#CCD3E1] bg-white flex items-center justify-center text-[#747782] disabled:opacity-50"
              aria-label="Next page"
            >
              <ChevronRight size={16} />
            </button>
            <div className="ml-1 flex items-center gap-2 text-[12px] text-[#697386]">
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
                className="h-[32px] w-[60px] rounded-[6px] border border-[#CCD3E1] bg-white px-2 text-center text-[12px] text-[#202124] outline-none focus:border-[#2459D6]"
                aria-label="Go to page"
              />
              <span>of {totalPages}</span>
              <button
                type="button"
                disabled={isLoading}
                onClick={goToPage}
                className="h-[32px] rounded-[6px] border border-[#2459D6] bg-white px-3 text-[12px] font-semibold text-[#2459D6] disabled:opacity-50"
              >
                Go
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminStudentReg;
