import React, { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  MoreHorizontal,
  Search,
} from "lucide-react";

interface ConvocationStudent {
  id: string;
  name: string;
  department: string;
  fee: "Paid" | "Pending";
  seat: string;
  verified: "Verified" | "Pending";
  attended: "Present" | "Absent";
}

const students: ConvocationStudent[] = [
  {
    id: "SRM001",
    name: "Sathish Kumar",
    department: "B.Tech CSE",
    fee: "Paid",
    seat: "A-102",
    verified: "Verified",
    attended: "Present",
  },
  {
    id: "SRM002",
    name: "Ramasamy",
    department: "EEE",
    fee: "Paid",
    seat: "A-103",
    verified: "Verified",
    attended: "Present",
  },
  {
    id: "SRM003",
    name: "Mohan",
    department: "Mechanical",
    fee: "Pending",
    seat: "B-201",
    verified: "Pending",
    attended: "Absent",
  },
  {
    id: "SRM004",
    name: "Manikandan",
    department: "IT",
    fee: "Paid",
    seat: "A-104",
    verified: "Verified",
    attended: "Present",
  },
  {
    id: "SRM005",
    name: "Sreenika",
    department: "Civil",
    fee: "Paid",
    seat: "B-105",
    verified: "Verified",
    attended: "Present",
  },
  {
    id: "SRM006",
    name: "Sathish Kumar",
    department: "MBA",
    fee: "Paid",
    seat: "C-301",
    verified: "Verified",
    attended: "Present",
  },
  {
    id: "SRM007",
    name: "Manikandan",
    department: "B.Tech CSE",
    fee: "Paid",
    seat: "A-110",
    verified: "Verified",
    attended: "Present",
  },
  {
    id: "SRM008",
    name: "Madhumitha",
    department: "Biotechnology",
    fee: "Pending",
    seat: "B-210",
    verified: "Pending",
    attended: "Absent",
  },
  {
    id: "SRM009",
    name: "Ashmitha",
    department: "B.Tech CSE",
    fee: "Paid",
    seat: "B-120",
    verified: "Verified",
    attended: "Present",
  },
  {
    id: "SRM010",
    name: "Sreenika",
    department: "B.Tech CSE",
    fee: "Paid",
    seat: "A-102",
    verified: "Verified",
    attended: "Present",
  },
];

const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

const Pill = ({
  label,
  tone,
}: {
  label: string;
  tone: "green" | "blue" | "yellow" | "red" | "gray";
}) => {
  const styles = {
    green: "bg-[#DFF8ED] text-[#00956B]",
    blue: "bg-[#EDF4FF] text-[#1A56DB]",
    yellow: "bg-[#FFF1C7] text-[#C86400]",
    red: "bg-[#FFE4E2] text-[#D93025]",
    gray: "bg-[#F1F1F1] text-[#747782]",
  };

  const dotStyles = {
    green: "bg-[#00956B]",
    blue: "bg-[#1A56DB]",
    yellow: "bg-[#C86400]",
    red: "bg-[#D93025]",
    gray: "bg-[#747782]",
  };

  return (
    <span
      className={`inline-flex h-[32px] items-center gap-2 rounded-full px-4 text-sm font-semibold ${styles[tone]}`}
    >
      {tone !== "gray" && (
        <span className={`h-[7px] w-[7px] rounded-full ${dotStyles[tone]}`} />
      )}
      {label}
    </span>
  );
};

const ConvacationScreen: React.FC = () => {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const filteredStudents = useMemo(() => {
    if (!search.trim()) return students;

    const value = search.toLowerCase();
    return students.filter(
      (student) =>
        student.id.toLowerCase().includes(value) ||
        student.name.toLowerCase().includes(value) ||
        student.department.toLowerCase().includes(value),
    );
  }, [search]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const startIndex = filteredStudents.length
    ? (currentPage - 1) * pageSize
    : 0;
  const endIndex = Math.min(startIndex + pageSize, filteredStudents.length);
  const visibleStudents = filteredStudents.slice(startIndex, endIndex);
  const pageNumbers = [1, 2, 3].filter((page) => page <= totalPages);

  return (
    <div className="h-full bg-silver-bg p-2 sm:p-3">
      <section className="w-full h-full overflow-auto bg-[#F5F5F8]">
        <div className="space-y-3">
          <section className="min-h-[134px] overflow-hidden rounded-[9px] bg-[#174BD2] flex flex-col gap-5 p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between lg:px-10 text-white">
            <div className="w-full lg:w-[300px] lg:self-stretch lg:py-7 lg:bg-[radial-gradient(circle_at_left_center,rgba(12,48,169,0.88)_0,rgba(12,48,169,0.88)_54%,transparent_55%)]">
              <h2 className="text-[20px] font-semibold">Convocation</h2>
              <p className="mt-3 max-w-[210px] text-[16px] leading-6 text-[#CFDCFF]">
                Manage registration, fees, seats & attendance
              </p>
            </div>
            <div className="grid w-full grid-cols-1 sm:grid-cols-2 lg:w-auto lg:grid-cols-5 gap-3">
              {[
                ["10", "Total Registered"],
                ["10", "Fee Paid"],
                ["16", "Seat Allocated"],
                ["10", "Verified"],
                ["10", "Attended"],
              ].map(([value, label]) => (
                <div
                  key={label}
                  className="min-h-[90px] rounded-[18px] border border-white/25 bg-white/5 px-7 flex flex-col items-center justify-center lg:min-w-[135px]"
                >
                  <h3 className="text-[20px] font-semibold">{value}</h3>
                  <p className="text-[16px] text-[#CFDCFF] whitespace-nowrap">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="overflow-hidden rounded-[10px] border border-[#E0E4ED] bg-white">
            <div className="min-h-[99px] px-4 py-4 sm:px-6 lg:px-9 flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-[#E0E4ED]">
              <h2 className="text-[20px] font-semibold text-black">
                Student List
              </h2>
              <div className="w-full md:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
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
                <button
                  type="button"
                  className="h-[48px] rounded-[7px] border border-[#CCD3E1] bg-white px-5 flex items-center gap-3 text-[16px] text-[#111827]"
                >
                  <Filter size={24} strokeWidth={2.2} />
                  Filter
                </button>
              </div>
            </div>

            <div className="xl:hidden p-4 space-y-3">
              {visibleStudents.map((student) => (
                <div
                  key={student.id}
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
                    <button
                      type="button"
                      className="h-[42px] w-[44px] shrink-0 rounded-[7px] border border-[#CCD3E1] bg-white flex items-center justify-center text-[#747782]"
                    >
                      <MoreHorizontal size={27} strokeWidth={2.4} />
                    </button>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <span>
                      <p className="text-xs uppercase text-[#747782]">
                        Department
                      </p>
                      <span className="inline-flex h-[34px] items-center rounded-[7px] bg-[#F1F1F1] px-3 text-sm font-semibold text-[#747782]">
                        {student.department}
                      </span>
                    </span>
                    <span>
                      <p className="text-xs uppercase text-[#747782]">Seat</p>
                      <p>{student.seat}</p>
                    </span>
                    <span>
                      <p className="text-xs uppercase text-[#747782]">Fee</p>
                      <Pill
                        label={student.fee}
                        tone={student.fee === "Paid" ? "green" : "yellow"}
                      />
                    </span>
                    <span>
                      <p className="text-xs uppercase text-[#747782]">
                        Verified
                      </p>
                      <Pill
                        label={student.verified}
                        tone={
                          student.verified === "Verified" ? "blue" : "yellow"
                        }
                      />
                    </span>
                    <span>
                      <p className="text-xs uppercase text-[#747782]">
                        Atteded
                      </p>
                      <Pill
                        label={student.attended}
                        tone={student.attended === "Present" ? "green" : "red"}
                      />
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden xl:block">
              <div>
                <div className="grid grid-cols-[1fr_1.8fr_1.25fr_1fr_0.8fr_1.2fr_1.2fr_72px] h-[52px] items-center gap-4 border-b border-[#EAECEF] bg-[#FAFAFB] px-6 text-[14px] font-semibold uppercase tracking-[0.03em] text-[#747782]">
                  <span>ID</span>
                  <span>Name</span>
                  <span>Department</span>
                  <span>Fee</span>
                  <span>Seat</span>
                  <span>Verified</span>
                  <span>Atteded</span>
                  <span className="text-right">Action</span>
                </div>

                <div className="min-h-[760px]">
                  {visibleStudents.map((student) => (
                    <div
                      key={student.id}
                      className="grid grid-cols-[1fr_1.8fr_1.25fr_1fr_0.8fr_1.2fr_1.2fr_72px] h-[76px] items-center gap-4 border-b border-[#EAECEF] px-6 text-sm text-[#202124]"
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
                      <span className="min-w-0">
                        <span className="inline-flex h-[34px] max-w-full items-center rounded-[7px] bg-[#F1F1F1] px-3 text-sm font-semibold text-[#747782]">
                          <span className="truncate">{student.department}</span>
                        </span>
                      </span>
                      <span>
                        <Pill
                          label={student.fee}
                          tone={student.fee === "Paid" ? "green" : "yellow"}
                        />
                      </span>
                      <span className="truncate">{student.seat}</span>
                      <span>
                        <Pill
                          label={student.verified}
                          tone={
                            student.verified === "Verified" ? "blue" : "yellow"
                          }
                        />
                      </span>
                      <span>
                        <Pill
                          label={student.attended}
                          tone={
                            student.attended === "Present" ? "green" : "red"
                          }
                        />
                      </span>
                      <span className="flex justify-end">
                        <button
                          type="button"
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
                  {filteredStudents.length ? startIndex + 1 : 0}-{endIndex}
                </span>{" "}
                of <span className="text-[#202124]">20</span> students
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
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
        </div>
      </section>
    </div>
  );
};

export default ConvacationScreen;
