import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Drawer } from "antd";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { ApiClient } from "../utils/api";
import type { ConvocationListProps } from "../constants/commonTypes";
import type { RootState } from "../redux/store";

interface ConvocationLogRow {
  logId: string;
  netId: string;
  name: string;
  department: string;
  gate: string;
  timestamp: string;
  status: "Verified" | "Pending";
}

interface ConvocationLogResponse {
  total_records?: number;
  record_count?: number;
  data?: Array<{
    student_id?: number | string;
    net_id?: string;
    person_name?: string;
    degree?: string;
    edge_name?: string;
    verified_time?: string;
    verified?: string;
  }>;
}

const fallbackRows: ConvocationLogRow[] = [
  {
    logId: "LOG-2001",
    netId: "NET-ARK-001",
    name: "Arun Kumar",
    department: "B.Tech",
    gate: "Gate A",
    timestamp: "2026-05-20 09:12:34",
    status: "Verified",
  },
  {
    logId: "LOG-2001",
    netId: "NET-ARK-001",
    name: "Arun Kumar",
    department: "MBA",
    gate: "Gate A",
    timestamp: "2026-05-20 09:12:34",
    status: "Verified",
  },
  {
    logId: "LOG-2001",
    netId: "NET-ARK-001",
    name: "Arun Kumar",
    department: "B.Tech",
    gate: "Gate A",
    timestamp: "2026-05-20 09:12:34",
    status: "Pending",
  },
  {
    logId: "LOG-2001",
    netId: "NET-ARK-001",
    name: "Arun Kumar",
    department: "MBA",
    gate: "Gate A",
    timestamp: "2026-05-20 09:12:34",
    status: "Verified",
  },
  {
    logId: "LOG-2001",
    netId: "NET-ARK-001",
    name: "Arun Kumar",
    department: "B.Tech",
    gate: "Gate A",
    timestamp: "2026-05-20 09:12:34",
    status: "Verified",
  },
  {
    logId: "LOG-2001",
    netId: "NET-ARK-001",
    name: "Arun Kumar",
    department: "MBA",
    gate: "Gate A",
    timestamp: "2026-05-20 09:12:34",
    status: "Verified",
  },
  {
    logId: "LOG-2001",
    netId: "NET-ARK-001",
    name: "Arun Kumar",
    department: "B.Tech",
    gate: "Gate A",
    timestamp: "2026-05-20 09:12:34",
    status: "Verified",
  },
  {
    logId: "LOG-2001",
    netId: "NET-ARK-001",
    name: "Arun Kumar",
    department: "MBA",
    gate: "Gate A",
    timestamp: "2026-05-20 09:12:34",
    status: "Pending",
  },
  {
    logId: "LOG-2001",
    netId: "NET-ARK-001",
    name: "Arun Kumar",
    department: "B.Tech",
    gate: "Gate A",
    timestamp: "2026-05-20 09:12:34",
    status: "Verified",
  },
  {
    logId: "LOG-2001",
    netId: "NET-ARK-001",
    name: "Arun Kumar",
    department: "MBA",
    gate: "Gate A",
    timestamp: "2026-05-20 09:12:34",
    status: "Verified",
  },
];

const initials = ["SK", "RA", "MO", "MA", "SR", "SK", "MA", "MA", "AS", "SR"];
const departments = ["B.Tech", "MBA"];
const dummyLogDetails = [
  ["Student ID", "CT-2026-001"],
  ["Student Name", "Nithish Raj"],
  ["Department", "B.Tech"],
  ["Program", "Computer Science and Engineering"],
  ["Gate", "Gate A"],
  ["Seat No", "A-24"],
  ["Bay No", "B2"],
  ["Verified By", "Admin Officer"],
  ["Verified Time", "2026-05-20 09:12:34"],
  ["Status", "Verified"],
];

const getDepartment = (index: number) => departments[index % departments.length];

const getStatusFromApi = (status?: string): ConvocationLogRow["status"] =>
  status?.toLowerCase() === "success" || status?.toLowerCase() === "verified"
    ? "Verified"
    : "Pending";

const AdminConvocationLog: React.FC<ConvocationListProps> = ({
  className = "",
}) => {
  const { token } = useSelector((state: RootState) => state.authSlice);
  const client = new ApiClient();
  const [rows, setRows] = useState<ConvocationLogRow[]>(fallbackRows);
  const [search] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<ConvocationLogRow | null>(
    null,
  );
  const pageSize = 10;

  const getConvocationData = async () => {
    try {
      const response: ConvocationLogResponse = await client.getMethod(
        `authpersonlog/15`,
        token,
      );
      const mapped =
        response?.data?.map((item, index) => {
          const fallback = fallbackRows[index % fallbackRows.length];

          return {
            logId: item?.student_id ? `LOG-${item.student_id}` : fallback.logId,
            netId: item?.net_id ?? fallback.netId,
            name: item?.person_name ?? fallback.name,
            department: getDepartment(index),
            gate: item?.edge_name?.trim() || fallback.gate,
            timestamp: item?.verified_time ?? fallback.timestamp,
            status: getStatusFromApi(item?.verified),
          };
        }) ?? [];

      if (mapped.length) {
        setRows(mapped);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getConvocationData();
  }, []);

  const filteredRows = useMemo(() => {
    if (!search.trim()) return rows;

    const value = search.toLowerCase();
    return rows.filter(
      (row) =>
        row.logId.toLowerCase().includes(value) ||
        row.netId.toLowerCase().includes(value) ||
        row.name.toLowerCase().includes(value) ||
        row.department.toLowerCase().includes(value),
    );
  }, [rows, search]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const startIndex = filteredRows.length ? (currentPage - 1) * pageSize : 0;
  const endIndex = Math.min(startIndex + pageSize, filteredRows.length);
  const visibleRows = filteredRows.slice(startIndex, endIndex);
  const pageNumbers = [1, 2, 3].filter((page) => page <= totalPages);
  const totalLogs = filteredRows.length;
  const verifiedCount = filteredRows.filter(
    (row) => row.status === "Verified",
  ).length;
  const failedCount = filteredRows.filter(
    (row) => row.status !== "Verified",
  ).length;

  return (
    <div className={`h-full bg-silver-bg p-2 sm:p-3 ${className}`}>
      <section className="w-full h-full overflow-auto bg-[#F5F5F8]">
        <section className="overflow-hidden rounded-[9px] bg-[#174BD2] flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:gap-7 lg:px-8 text-white">
          <div className="w-full lg:w-[320px]">
            <h2 className="text-[20px] font-semibold">Convocation</h2>
            <p className="mt-2 max-w-[260px] text-[16px] leading-6 text-[#CFDCFF]">
              Track registration, fee, seat allocation and attendance for
              convocation
            </p>
          </div>
          <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3 lg:flex-1">
            {[
              [totalLogs.toString(), "Total Logs"],
              [verifiedCount.toString(), "Verified"],
              [failedCount.toString(), "Failed"],
            ].map(([value, label]) => (
              <div
                key={label}
                className="min-h-[78px] rounded-[14px] border border-white/25 bg-white/5 px-4 flex flex-col items-center justify-center"
              >
                <h3 className="text-[20px] font-semibold">{value}</h3>
                <p className="text-center text-[15px] text-[#CFDCFF]">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-3 overflow-hidden rounded-[10px] border border-[#E0E4ED] bg-white">
          {/* <div className="min-h-[99px] px-4 py-4 sm:px-6 lg:px-9 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between border-b border-[#E0E4ED]">
            <h2 className="text-[20px] font-semibold text-black">
              Student List
            </h2>
            <div className="w-full xl:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
              <label className="h-[48px] w-full sm:w-[292px] rounded-[7px] border border-[#CCD3E1] px-4 flex items-center gap-3 text-[#7A8499]">
                <Search size={24} strokeWidth={2} />
                <input
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-full w-full bg-transparent text-[16px] text-black outline-none placeholder:text-[#7A8499]"
                  placeholder="Search Student..."
                  type="text"
                />
              </label>
              {["All Gate", "All Status"].map((label) => (
                <button
                  type="button"
                  key={label}
                  className="h-[48px] min-w-[198px] rounded-[7px] border border-[#CCD3E1] bg-white px-5 flex items-center justify-between gap-5 text-[16px] text-[#111827]"
                >
                  {label}
                  <ChevronDown size={20} strokeWidth={2} />
                </button>
              ))}
            </div>
          </div> */}

          <div className="xl:hidden p-4 space-y-3">
            {visibleRows.map((row, index) => (
              <div
                key={`${row.logId}-${row.netId}-${index}`}
                className="rounded-[10px] border border-[#EAECEF] bg-white p-4 text-sm text-[#444444]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex items-center gap-3 min-w-0 text-[#202124]">
                    <span className="h-[42px] w-[42px] shrink-0 rounded-full bg-[#EAF0FF] flex items-center justify-center text-sm font-semibold text-[#2459D6]">
                      {initials[index % initials.length]}
                    </span>
                    <span className="min-w-0">
                      <p className="font-semibold truncate">{row.name}</p>
                      <p className="text-[#697386]">{row.netId}</p>
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedLog(row)}
                    className="h-[42px] w-[44px] shrink-0 rounded-[7px] border border-[#CCD3E1] bg-white flex items-center justify-center text-[#747782]"
                  >
                    <MoreHorizontal size={27} strokeWidth={2.4} />
                  </button>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <span>
                    <p className="text-xs uppercase text-[#747782]">Log ID</p>
                    <p>{row.logId}</p>
                  </span>
                  <span>
                    <p className="text-xs uppercase text-[#747782]">
                      Department
                    </p>
                    <span className="inline-flex h-[34px] items-center rounded-[4px] bg-[#F1F1F1] px-3 text-sm font-semibold text-[#747782]">
                      {row.department}
                    </span>
                  </span>
                  <span>
                    <p className="text-xs uppercase text-[#747782]">Gate</p>
                    <span className="inline-flex h-[34px] items-center gap-2 rounded-[4px] bg-[#DFF8ED] px-4 text-sm font-semibold text-[#00956B]">
                      {row.gate}
                    </span>
                  </span>
                  <span>
                    <p className="text-xs uppercase text-[#747782]">Status</p>
                    <span
                      className={`inline-flex h-[32px] items-center gap-2 rounded-[4px] px-4 text-sm font-semibold ${
                        row.status === "Verified"
                          ? "bg-[#EDF4FF] text-[#1A56DB]"
                          : "bg-[#FFF1C7] text-[#C86400]"
                      }`}
                    >
                      <span
                        className={`h-[7px] w-[7px] rounded-full ${
                          row.status === "Verified"
                            ? "bg-[#1A56DB]"
                            : "bg-[#C86400]"
                        }`}
                      />
                      {row.status}
                    </span>
                  </span>
                  <span className="col-span-2">
                    <p className="text-xs uppercase text-[#747782]">
                      Timestamp
                    </p>
                    <p>{row.timestamp}</p>
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden xl:block">
            <div>
              <div className="grid grid-cols-[1fr_1.1fr_1.75fr_1.25fr_1.05fr_1.55fr_1.15fr_72px] h-[51px] items-center gap-4 border-b border-[#EAECEF] bg-[#FAFAFB] px-6 text-[14px] font-semibold uppercase tracking-[0.03em] text-[#747782]">
                <span>Log ID</span>
                <span>Net ID</span>
                <span>Name</span>
                <span>Department</span>
                <span>Gate</span>
                <span>Timestamp</span>
                <span>Status</span>
                <span className="text-right">Action</span>
              </div>

              <div className="min-h-[764px]">
                {visibleRows.map((row, index) => (
                  <div
                    key={`${row.logId}-${row.netId}-${index}`}
                    className="grid grid-cols-[1fr_1.1fr_1.75fr_1.25fr_1.05fr_1.55fr_1.15fr_72px] h-[76px] items-center gap-4 border-b border-[#EAECEF] px-6 text-sm text-[#444444]"
                  >
                    <span className="min-w-0 truncate">{row.logId}</span>
                    <span className="min-w-0 truncate">{row.netId}</span>
                    <span className="min-w-0 flex items-center gap-3 text-[#202124]">
                      <span className="h-[42px] w-[42px] shrink-0 rounded-full bg-[#EAF0FF] flex items-center justify-center text-sm font-semibold text-[#2459D6]">
                        {initials[index % initials.length]}
                      </span>
                      <span className="min-w-0 truncate text-sm font-medium">
                        {row.name}
                      </span>
                    </span>
                    <span className="min-w-0">
                      <span className="inline-flex h-[34px] max-w-full items-center rounded-[4px] bg-[#F1F1F1] px-3 text-sm font-semibold text-[#747782]">
                        <span className="truncate">{row.department}</span>
                      </span>
                    </span>
                    <span className="min-w-0">
                      <span className="inline-flex h-[34px] max-w-full items-center gap-2 rounded-[4px] bg-[#DFF8ED] px-4 text-sm font-semibold text-[#00956B]">
                        <span className="truncate">{row.gate}</span>
                      </span>
                    </span>
                    <span className="min-w-0 truncate">{row.timestamp}</span>
                    <span>
                      <span
                        className={`inline-flex h-[32px] items-center gap-2 rounded-[4px] px-4 text-sm font-semibold ${
                          row.status === "Verified"
                            ? "bg-[#EDF4FF] text-[#1A56DB]"
                            : "bg-[#FFF1C7] text-[#C86400]"
                        }`}
                      >
                        <span
                          className={`h-[7px] w-[7px] rounded-full ${
                            row.status === "Verified"
                              ? "bg-[#1A56DB]"
                              : "bg-[#C86400]"
                          }`}
                        />
                        {row.status}
                      </span>
                    </span>
                    <span className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setSelectedLog(row)}
                        className="h-[42px] w-[44px] rounded-[7px] border border-[#CCD3E1] bg-white flex items-center justify-center text-[#747782]"
                      >
                        <MoreHorizontal size={27} strokeWidth={2.4} />
                      </button>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="min-h-[105px] px-4 py-4 sm:px-6 lg:px-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <p className="text-[16px] text-[#697386]">
              Showing{" "}
              <span className="text-[#202124]">
                {filteredRows.length ? startIndex + 1 : 0}-{endIndex}
              </span>{" "}
              of <span className="text-[#202124]">{filteredRows.length}</span>{" "}
              students
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                className="h-[43px] w-[43px] shrink-0 rounded-[8px] border border-[#CCD3E1] bg-white flex items-center justify-center text-[#747782] disabled:opacity-50"
              >
                <ChevronLeft size={22} />
              </button>
              {pageNumbers.map((page) => (
                <button
                  type="button"
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`h-[43px] min-w-[43px] shrink-0 rounded-[8px] border text-[16px] ${
                    currentPage === page
                      ? "border-[#2459D6] bg-[#2459D6] text-white"
                      : "border-[#CCD3E1] bg-white text-[#565D6D]"
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                type="button"
                className="h-[43px] min-w-[43px] shrink-0 rounded-[8px] border border-[#CCD3E1] bg-white text-[16px] text-[#565D6D]"
              >
                ...
              </button>
              <button
                type="button"
                className="h-[43px] min-w-[43px] shrink-0 rounded-[8px] border border-[#CCD3E1] bg-white text-[16px] text-[#565D6D]"
              >
                10
              </button>
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() =>
                  setCurrentPage((page) => Math.min(totalPages, page + 1))
                }
                className="h-[43px] w-[43px] shrink-0 rounded-[8px] border border-[#CCD3E1] bg-white flex items-center justify-center text-[#747782] disabled:opacity-50"
              >
                <ChevronRight size={22} />
              </button>
            </div>
          </div>
        </section>
      </section>
      <Drawer
        title={`${selectedLog?.name ?? "Student"} Details`}
        placement="right"
        width={480}
        open={Boolean(selectedLog)}
        onClose={() => setSelectedLog(null)}
      >
        <section className="rounded-[12px] border border-[#E0E4ED] bg-white p-5">
          <div className="flex items-center gap-4 border-b border-[#EAECEF] pb-5">
            <div className="flex h-[64px] w-[64px] shrink-0 items-center justify-center rounded-full bg-[#EAF0FF] text-lg font-semibold text-[#2459D6]">
              {selectedLog ? selectedLog.name.slice(0, 2).toUpperCase() : "ST"}
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-[18px] font-semibold text-[#202124]">
                Convocation Log Detail
              </h2>
              <p className="mt-1 text-sm text-[#697386]">
                Static sample attendance verification data
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {dummyLogDetails.map(([label, value]) => (
              <div key={label}>
                <p className="text-xs font-medium uppercase text-[#747782]">
                  {label}
                </p>
                <p className="mt-1 break-words text-sm font-medium text-[#202124]">
                  {value}
                </p>
              </div>
            ))}
          </div>
        </section>
      </Drawer>
    </div>
  );
};

export default AdminConvocationLog;
