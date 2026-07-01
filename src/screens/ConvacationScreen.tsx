import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Drawer } from "antd";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";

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
    department: "BTECH",
    fee: "Paid",
    seat: "A-102",
    verified: "Verified",
    attended: "Present",
  },
  {
    id: "SRM002",
    name: "Ramasamy",
    department: "MBA",
    fee: "Paid",
    seat: "A-103",
    verified: "Verified",
    attended: "Present",
  },
  {
    id: "SRM003",
    name: "Mohan",
    department: "BTECH",
    fee: "Pending",
    seat: "B-201",
    verified: "Pending",
    attended: "Absent",
  },
  {
    id: "SRM004",
    name: "Manikandan",
    department: "MBA",
    fee: "Paid",
    seat: "A-104",
    verified: "Verified",
    attended: "Present",
  },
  {
    id: "SRM005",
    name: "Sreenika",
    department: "BTECH",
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
    department: "BTECH",
    fee: "Paid",
    seat: "A-110",
    verified: "Verified",
    attended: "Present",
  },
  {
    id: "SRM008",
    name: "Madhumitha",
    department: "MBA",
    fee: "Pending",
    seat: "B-210",
    verified: "Pending",
    attended: "Absent",
  },
  {
    id: "SRM009",
    name: "Ashmitha",
    department: "BTECH",
    fee: "Paid",
    seat: "B-120",
    verified: "Verified",
    attended: "Present",
  },
  {
    id: "SRM010",
    name: "Sreenika",
    department: "MBA",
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

const dummyConvocationDetails = [
  ["Student ID", "SRM001"],
  ["Student Name", "Sathish Kumar"],
  ["Department", "BTECH"],
  ["Program", "Computer Science and Engineering"],
  ["Fee Status", "Paid"],
  ["Seat No", "A-102"],
  ["Bay No", "B2"],
  ["Registration Status", "Registered"],
  ["Verification Status", "Verified"],
  ["Attendance", "Present"],
  ["Check-in Gate", "Gate A"],
  ["Check-in Time", "2026-05-20 09:12:34"],
];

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
  const [searchParams] = useSearchParams();
  const search = searchParams.get("convocationSearch") ?? "";
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedStudent, setSelectedStudent] =
    useState<ConvocationStudent | null>(null);
  const pageSize = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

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
  const startIndex = filteredStudents.length ? (currentPage - 1) * pageSize : 0;
  const endIndex = Math.min(startIndex + pageSize, filteredStudents.length);
  const visibleStudents = filteredStudents.slice(startIndex, endIndex);
  const pageNumbers = [1, 2, 3].filter((page) => page <= totalPages);
  const feePaidCount = students.filter((student) => student.fee === "Paid").length;
  const verifiedCount = students.filter(
    (student) => student.verified === "Verified",
  ).length;
  const attendedCount = students.filter(
    (student) => student.attended === "Present",
  ).length;

  return (
    <div className="h-full bg-silver-bg p-2 sm:p-3">
      <section className="w-full h-full overflow-auto bg-[#F5F5F8]">
        <div className="space-y-3">
          <section className="overflow-hidden rounded-[9px] bg-[#174BD2] flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:gap-7 lg:px-8 text-white">
            <div className="w-full lg:w-[320px]">
              <h2 className="text-[20px] font-semibold">Convocation</h2>
              <p className="mt-2 max-w-[260px] text-[16px] leading-6 text-[#CFDCFF]">
                Manage registration, fees, seats & attendance
              </p>
            </div>
            <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:flex-1 lg:grid-cols-5">
              {[
                [students.length.toString(), "Total Registered"],
                [feePaidCount.toString(), "Fee Paid"],
                [students.length.toString(), "Seat Allocated"],
                [verifiedCount.toString(), "Verified"],
                [attendedCount.toString(), "Attended"],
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

          <section className="overflow-hidden rounded-[10px] border border-[#E0E4ED] bg-white">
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
                      onClick={() => setSelectedStudent(student)}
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
                          onClick={() => setSelectedStudent(student)}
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
                of{" "}
                <span className="text-[#202124]">
                  {filteredStudents.length}
                </span>{" "}
                students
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
      <Drawer
        title={`${selectedStudent?.name ?? "Student"} Details`}
        placement="right"
        width={480}
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
      >
        <section className="rounded-[12px] border border-[#E0E4ED] bg-white p-5">
          <div className="flex items-center gap-4 border-b border-[#EAECEF] pb-5">
            <div className="flex h-[64px] w-[64px] shrink-0 items-center justify-center rounded-full bg-[#EAF0FF] text-lg font-semibold text-[#2459D6]">
              {selectedStudent ? getInitials(selectedStudent.name) : "ST"}
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-[18px] font-semibold text-[#202124]">
                Convocation Student Detail
              </h2>
              <p className="mt-1 text-sm text-[#697386]">
                Static sample convocation data
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {dummyConvocationDetails.map(([label, value]) => (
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

export default ConvacationScreen;
