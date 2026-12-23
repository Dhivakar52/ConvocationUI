import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Filter,
  RefreshCw,
  Search,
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

interface TokenData {
  id: string;
  name: string;
  email: string;
  department: string;
}

const fallbackTokens: TokenData[] = [
  {
    id: "SRM001",
    name: "Sathish Kumar",
    email: "sathishkumar@srmist.edu.in",
    department: "B.Tech CSE",
  },
  {
    id: "SRM002",
    name: "Ramasamy",
    email: "ramasamy@srmist.edu.in",
    department: "B.Tech EEE",
  },
  {
    id: "SRM003",
    name: "Mohan",
    email: "mohan@srmist.edu.in",
    department: "B.Tech ECE",
  },
  {
    id: "SRM004",
    name: "Manikandan",
    email: "mohan@srmist.edu.in",
    department: "B.Tech Mechanical",
  },
  {
    id: "SRM005",
    name: "Sreenika",
    email: "sreenika@srmist.edu.in",
    department: "B.Tech Mechanical",
  },
  {
    id: "SRM006",
    name: "Sathish Kumar",
    email: "sathishkumar@srmist.edu.in",
    department: "B.Tech EEE",
  },
  {
    id: "SRM007",
    name: "Manikandan",
    email: "anjali@srmist.edu.in",
    department: "B.Tech ECE",
  },
  {
    id: "SRM008",
    name: "Madhumitha",
    email: "anjali@srmist.edu.in",
    department: "B.Tech CSE",
  },
  {
    id: "SRM009",
    name: "Ashmitha",
    email: "anjali@srmist.edu.in",
    department: "B.Tech CSE",
  },
  {
    id: "SRM010",
    name: "Sreenika",
    email: "anjali@srmist.edu.in",
    department: "B.Tech CSE",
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

const getDepartmentBadgeClass = (department: string) => {
  const value = department?.toLowerCase();

  if (value?.includes("mechanical")) {
    return "bg-[#DFF6F4] text-[#079C94]";
  }

  if (value?.includes("eee")) {
    return "bg-[#FFF1C7] text-[#C85E0C]";
  }

  if (value?.includes("ece")) {
    return "bg-[#F1E6FF] text-[#7C3DFF]";
  }

  return "bg-[#EDF4FF] text-[#1A56DB]";
};

const formatStudentId = (student: StudentData) =>
  `SRM${String(student?.student_id ?? "").padStart(3, "0")}`;

const formatEmail = (student: StudentData) =>
  student?.application_no?.includes("@")
    ? student.application_no
    : `${student?.student_name?.replace(/\s+/g, "")?.toLowerCase()}@srmist.edu.in`;

const AdminTokenRegistration = () => {
  const { token } = useSelector((state: RootState) => state?.authSlice);
  const client = new ApiClient();
  const [tokens, setTokens] = useState<TokenData[]>(fallbackTokens);
  const [filteredTokens, setFilteredTokens] =
    useState<TokenData[]>(fallbackTokens);
  const [loader, setLoader] = useState<boolean>(false);
  const [search, setSearch] = useState<string>("");
  const [totalCount, setTotalCount] = useState<number>(11200);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 10;

  const getTokenDetail = async () => {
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
          email: formatEmail(student),
          department: student?.degree,
        })) ?? [];

      if (manipulated.length) {
        setTokens(manipulated);
        setTotalCount(response?.total_count ?? manipulated.length);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getTokenDetail();
  }, []);

  useEffect(() => {
    const filtered = tokens.filter((student) => {
      if (search.trim().length === 0) return true;

      const value = search.toLowerCase();
      return (
        student.id.toLowerCase().includes(value) ||
        student.name.toLowerCase().includes(value) ||
        student.email.toLowerCase().includes(value) ||
        student.department.toLowerCase().includes(value)
      );
    });

    setFilteredTokens(filtered);
    setCurrentPage(1);
  }, [search, tokens]);

  const totalTokens = search ? filteredTokens.length : totalCount;
  const totalPages = Math.max(1, Math.ceil(filteredTokens.length / pageSize));
  const startIndex = filteredTokens.length ? (currentPage - 1) * pageSize : 0;
  const endIndex = Math.min(startIndex + pageSize, filteredTokens.length);
  const visibleTokens = filteredTokens.slice(startIndex, endIndex);
  const pageNumbers = [1, 2, 3].filter((page) => page <= totalPages);

  return (
    <div className="h-full bg-silver-bg p-2 sm:p-3">
      <section className="w-full h-full overflow-hidden rounded-[12px] border border-[#E0E4ED] bg-white">
        <div className="min-h-[80px] px-4 py-4 sm:px-6 lg:px-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-[#E0E4ED]">
          <h1 className="text-[20px] font-semibold text-black">
            Token Regeneration
          </h1>

          <div className="w-full lg:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
            <label className="h-[40px] w-full sm:w-[290px] rounded-[7px] border border-[#CCD3E1] px-4 flex items-center gap-3 text-[#7A8499]">
              <Search size={22} strokeWidth={2} />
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
              className="h-[40px] rounded-[7px] border border-[#CCD3E1] bg-white px-5 flex items-center justify-between gap-5 text-[16px] text-[#111827]"
            >
              Select Semester
              <ChevronDown size={20} strokeWidth={2} />
            </button>
            <button
              type="button"
              className="h-[40px] rounded-[7px] border border-[#CCD3E1] bg-white px-4 flex items-center gap-3 text-[16px] text-[#111827]"
            >
              <Filter size={24} strokeWidth={2.2} />
              Filter
            </button>
          </div>
        </div>

        <div className="xl:hidden p-4 space-y-3">
          {loader ? (
            <div className="min-h-[260px] flex items-center justify-center text-sm text-[#697386]">
              Loading tokens...
            </div>
          ) : visibleTokens.length ? (
            visibleTokens.map((student) => (
              <div
                key={`${student.id}-${student.email}`}
                className="rounded-[10px] border border-[#EAECEF] bg-white p-4 text-sm text-[#202124]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="h-[42px] w-[42px] shrink-0 rounded-full bg-[#EAF0FF] flex items-center justify-center text-sm font-semibold text-[#2459D6]">
                      {getInitials(student.name)}
                    </span>
                    <span className="min-w-0">
                      <p className="font-semibold truncate">{student.name}</p>
                      <p className="text-[#697386]">{student.id}</p>
                    </span>
                  </span>
                  <span
                    className={`inline-flex h-[34px] shrink-0 items-center rounded-[4px] px-3 text-sm font-semibold ${getDepartmentBadgeClass(
                      student.department,
                    )}`}
                  >
                    {student.department}
                  </span>
                </div>
                <p className="mt-3 break-words text-[#444444]">
                  {student.email}
                </p>
                <button
                  type="button"
                  className="mt-4 h-[39px] w-full rounded-[7px] bg-[#008C62] px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white"
                >
                  <RefreshCw size={18} strokeWidth={2.4} />
                  Regenerate
                </button>
              </div>
            ))
          ) : (
            <div className="min-h-[260px] flex items-center justify-center text-sm text-[#697386]">
              No active tokens found
            </div>
          )}
        </div>

        <div className="hidden xl:block">
          <div>
            <div className="grid grid-cols-[1fr_1.45fr_1.8fr_1.35fr_170px] h-[51px] items-center gap-4 border-b border-[#EAECEF] bg-[#FAFAFB] px-6 text-[14px] font-semibold uppercase tracking-[0.03em] text-[#747782]">
              <span>Student ID</span>
              <span>Name</span>
              <span>Email ID</span>
              <span>Department</span>
              <span className="text-right">Actions</span>
            </div>

            <div className="min-h-[610px]">
              {loader ? (
                <div className="h-[610px] flex items-center justify-center text-sm text-[#697386]">
                  Loading tokens...
                </div>
              ) : visibleTokens.length ? (
                visibleTokens.map((student) => (
                  <div
                    key={`${student.id}-${student.email}`}
                    className="grid grid-cols-[1fr_1.45fr_1.8fr_1.35fr_170px] h-[61px] items-center gap-4 border-b border-[#EAECEF] px-6 text-sm text-[#202124]"
                  >
                    <span className="min-w-0 truncate">{student.id}</span>
                    <span className="min-w-0 flex items-center gap-3">
                      <span className="h-[42px] w-[42px] shrink-0 rounded-full bg-[#EAF0FF] flex items-center justify-center text-sm font-semibold text-[#2459D6]">
                        {getInitials(student.name)}
                      </span>
                      <span className="min-w-0 truncate text-sm font-medium">
                        {student.name}
                      </span>
                    </span>
                    <span className="min-w-0 truncate">{student.email}</span>
                    <span className="min-w-0">
                      <span
                        className={`inline-flex h-[34px] max-w-full items-center rounded-[4px] px-3 text-sm font-semibold ${getDepartmentBadgeClass(
                          student.department,
                        )}`}
                      >
                        <span className="truncate">{student.department}</span>
                      </span>
                    </span>
                    <span className="flex justify-end">
                      <button
                        type="button"
                        className="h-[39px] w-[149px] rounded-[7px] bg-[#008C62] px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white"
                      >
                        <RefreshCw size={18} strokeWidth={2.4} />
                        Regenerate
                      </button>
                    </span>
                  </div>
                ))
              ) : (
                <div className="h-[610px] flex items-center justify-center text-sm text-[#697386]">
                  No active tokens found
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="min-h-[80px] px-4 py-4 sm:px-6 lg:px-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <p className="text-[16px] text-[#697386]">
            Showing{" "}
            <span className="text-[#202124]">
              {filteredTokens.length ? startIndex + 1 : 0}-{endIndex}
            </span>{" "}
            of{" "}
            <span className="text-[#202124]">
              {totalTokens.toLocaleString()}
            </span>{" "}
            active tokens
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              className="h-[40px] w-[40px] shrink-0 rounded-[8px] border border-[#CCD3E1] bg-white flex items-center justify-center text-[#747782] disabled:opacity-50"
            >
              <ChevronLeft size={22} />
            </button>
            {pageNumbers.map((page) => (
              <button
                type="button"
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`h-[40px] min-w-[40px] shrink-0 rounded-[8px] border text-[16px] ${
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
                className="h-[40px] min-w-[40px] shrink-0 rounded-[8px] border border-[#CCD3E1] bg-white text-[16px] text-[#565D6D]"
              >
                ...
              </button>
            )}
            {totalPages > 3 && (
              <button
                type="button"
                onClick={() => setCurrentPage(totalPages)}
                className={`h-[40px] min-w-[40px] shrink-0 rounded-[8px] border text-[16px] ${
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
              className="h-[40px] w-[40px] shrink-0 rounded-[8px] border border-[#CCD3E1] bg-white flex items-center justify-center text-[#747782] disabled:opacity-50"
            >
              <ChevronRight size={22} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdminTokenRegistration;
