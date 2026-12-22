import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Drawer } from "antd";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Send,
  MapPin,
  MoreHorizontal,
} from "lucide-react";

interface ConvocationStudent {
  id: string;
  name: string;
  department: string;
  fee: "Paid" | "Pending";
  seat: string;
  verified: "Verified" | "Pending";
  attended: "Present" | "Absent";
  inviteStatus: "Delivered" | "Pending" | "Rejected";
  rejectReason?: string;
  guestName: string;
  guestRelationship: string;
  guestMobile: string;
  guestCount: number;
}

type InviteScope = "entire" | "department" | "single" | "selected";

const students: ConvocationStudent[] = [
  {
    id: "SRM001",
    name: "Sathish Kumar",
    department: "B.Pharm",
    fee: "Paid",
    seat: "A-102",
    verified: "Verified",
    attended: "Present",
    inviteStatus: "Delivered",
    guestName: "Kumar",
    guestRelationship: "Father",
    guestMobile: "+91 98765 43210",
    guestCount: 1,
  },
  {
    id: "SRM002",
    name: "Ramasamy",
    department: "M.Pharm",
    fee: "Paid",
    seat: "A-103",
    verified: "Verified",
    attended: "Present",
    inviteStatus: "Delivered",
    guestName: "Lakshmi",
    guestRelationship: "Mother",
    guestMobile: "+91 98765 43211",
    guestCount: 1,
  },
  {
    id: "SRM003",
    name: "Mohan",
    department: "B.Pharm",
    fee: "Pending",
    seat: "B-201",
    verified: "Pending",
    attended: "Absent",
    inviteStatus: "Pending",
    guestName: "Rajendran",
    guestRelationship: "Father",
    guestMobile: "+91 98765 43212",
    guestCount: 1,
  },
  {
    id: "SRM004",
    name: "Manikandan",
    department: "M.Pharm",
    fee: "Paid",
    seat: "A-104",
    verified: "Verified",
    attended: "Present",
    inviteStatus: "Delivered",
    guestName: "Meena",
    guestRelationship: "Mother",
    guestMobile: "+91 98765 43213",
    guestCount: 1,
  },
  {
    id: "SRM005",
    name: "Sreenika",
    department: "B.Pharm",
    fee: "Paid",
    seat: "B-105",
    verified: "Verified",
    attended: "Present",
    inviteStatus: "Rejected",
    rejectReason: "Invalid or unavailable contact information",
    guestName: "Ravi",
    guestRelationship: "Father",
    guestMobile: "+91 98765 43214",
    guestCount: 1,
  },
  {
    id: "SRM006",
    name: "Sathish Kumar",
    department: "M.Pharm",
    fee: "Paid",
    seat: "C-301",
    verified: "Verified",
    attended: "Present",
    inviteStatus: "Delivered",
    guestName: "Selvi",
    guestRelationship: "Mother",
    guestMobile: "+91 98765 43215",
    guestCount: 1,
  },
  {
    id: "SRM007",
    name: "Manikandan",
    department: "B.Pharm",
    fee: "Paid",
    seat: "A-110",
    verified: "Verified",
    attended: "Present",
    inviteStatus: "Pending",
    guestName: "Ganesan",
    guestRelationship: "Father",
    guestMobile: "+91 98765 43216",
    guestCount: 1,
  },
  {
    id: "SRM008",
    name: "Madhumitha",
    department: "M.Pharm",
    fee: "Pending",
    seat: "B-210",
    verified: "Pending",
    attended: "Absent",
    inviteStatus: "Rejected",
    rejectReason: "Invitation delivery was declined",
    guestName: "Priya",
    guestRelationship: "Mother",
    guestMobile: "+91 98765 43217",
    guestCount: 1,
  },
  {
    id: "SRM009",
    name: "Ashmitha",
    department: "B.Pharm",
    fee: "Paid",
    seat: "B-120",
    verified: "Verified",
    attended: "Present",
    inviteStatus: "Delivered",
    guestName: "Murugan",
    guestRelationship: "Father",
    guestMobile: "+91 98765 43218",
    guestCount: 1,
  },
  {
    id: "SRM010",
    name: "Sreenika",
    department: "M.Pharm",
    fee: "Paid",
    seat: "A-102",
    verified: "Verified",
    attended: "Present",
    inviteStatus: "Pending",
    guestName: "Kala",
    guestRelationship: "Mother",
    guestMobile: "+91 98765 43219",
    guestCount: 1,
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

const collegeName = "SRM College of Pharmacy";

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
      className={`inline-flex h-[25px] items-center gap-1.5 rounded-[4px] px-2.5 text-[11px] font-semibold ${styles[tone]}`}
    >
      {tone !== "gray" && (
        <span className={`h-[6px] w-[6px] rounded-full ${dotStyles[tone]}`} />
      )}
      {label}
    </span>
  );
};

type ConvacationScreenProps = {
  inviteMode?: boolean;
};

const ConvacationScreen: React.FC<ConvacationScreenProps> = ({
  inviteMode = false,
}) => {
  const [searchParams] = useSearchParams();
  const search = searchParams.get("convocationSearch") ?? "";
  const hiddenColumns = new Set(
    (searchParams.get("hiddenConvocationColumns") ?? "")
      .split(",")
      .filter(Boolean),
  );
  const columnWidths: Record<string, string> = {
    id: "minmax(90px, 1fr)",
    name: "minmax(150px, 1.8fr)",
    department: "minmax(110px, 1.25fr)",
    fee: "minmax(90px, 1fr)",
    seat: "minmax(70px, .8fr)",
    verified: "minmax(100px, 1.2fr)",
    attended: "minmax(100px, 1.2fr)",
    action: "54px",
  };
  const visibleColumnKeys = Object.keys(columnWidths).filter(
    (key) =>
      (key === "action" || !hiddenColumns.has(key)) &&
      (!inviteMode ||
        (key !== "fee" && key !== "seat" && key !== "verified")),
  );
  const tableGridStyle = {
    gridTemplateColumns: `${inviteMode ? "36px " : ""}${visibleColumnKeys
      .map((key) => columnWidths[key])
      .join(" ")}`,
  };
  const isColumnVisible = (key: string) => !hiddenColumns.has(key);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [inviteScope, setInviteScope] = useState<InviteScope>("entire");
  const [selectedInviteStudentId, setSelectedInviteStudentId] = useState("");
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [inviteConfirmation, setInviteConfirmation] = useState("");
  const [invitedStudentIds, setInvitedStudentIds] = useState<string[]>([]);
  const [selectedStudent, setSelectedStudent] =
    useState<ConvocationStudent | null>(null);
  const selectedStudentDetails = selectedStudent
    ? [
        ["Student ID", selectedStudent.id],
        ["Student Name", selectedStudent.name],
        ["Department", selectedStudent.department],
        ["College", collegeName],
        ["Fee Status", selectedStudent.fee],
        ...(!inviteMode ? [["Seat No", selectedStudent.seat]] : []),
        ["Registration Status", "Registered"],
        ["Verification Status", selectedStudent.verified],
        [
          inviteMode ? "Invite Status" : "Attendance",
          inviteMode ? selectedStudent.inviteStatus : selectedStudent.attended,
        ],
        ...(inviteMode && selectedStudent.inviteStatus === "Rejected"
          ? [["Reject Reason", selectedStudent.rejectReason ?? "-"]]
          : []),
      ]
    : [];
  const selectedGuestDetails = selectedStudent
    ? [
        ["Guest Name", selectedStudent.guestName],
        ["Relationship", selectedStudent.guestRelationship],
        ["Mobile Number", selectedStudent.guestMobile],
        ["Guest Count", selectedStudent.guestCount.toString()],
      ]
    : [];
  const pageSize = 10;
  const departments = useMemo(
    () => [...new Set(students.map((student) => student.department))].sort(),
    [],
  );
  const studentsForInvite = useMemo(
    () =>
      selectedDepartment
        ? students.filter(
            (student) => student.department === selectedDepartment,
          )
        : students,
    [selectedDepartment],
  );

  const handleInvite = () => {
    if (inviteScope === "department") {
      if (!selectedDepartment) return;
      const departmentStudents = students.filter(
        (student) => student.department === selectedDepartment,
      );
      setInvitedStudentIds((current) => [
        ...new Set([
          ...current,
          ...departmentStudents.map((student) => student.id),
        ]),
      ]);
      setInviteConfirmation(
        `Invited ${departmentStudents.length} students in ${selectedDepartment}.`,
      );
      return;
    }

    if (inviteScope === "single") {
      const student = students.find(
        (item) => item.id === selectedInviteStudentId,
      );
      if (!student) return;
      setInvitedStudentIds((current) => [
        ...new Set([...current, student.id]),
      ]);
      setInviteConfirmation(`Invited ${student.name}.`);
      return;
    }

    if (inviteScope === "selected") {
      if (!selectedStudentIds.length) return;
      setInvitedStudentIds((current) => [
        ...new Set([...current, ...selectedStudentIds]),
      ]);
      setInviteConfirmation(
        `Invited ${selectedStudentIds.length} selected student${
          selectedStudentIds.length === 1 ? "" : "s"
        }.`,
      );
      return;
    }

    setInvitedStudentIds(students.map((student) => student.id));
    setInviteConfirmation(`Invited all ${students.length} students.`);
  };

  const isInviteDisabled =
    (inviteScope === "department" && !selectedDepartment) ||
    (inviteScope === "single" && !selectedInviteStudentId) ||
    (inviteScope === "selected" && !selectedStudentIds.length);

  const filteredStudents = useMemo(() => {
    const value = search.toLowerCase();
    return students.filter((student) => {
      const matchesSearch =
        !search.trim() ||
        student.id.toLowerCase().includes(value) ||
        student.name.toLowerCase().includes(value) ||
        student.department.toLowerCase().includes(value);
      const matchesDepartment =
        !inviteMode ||
        !selectedDepartment ||
        student.department === selectedDepartment;

      return matchesSearch && matchesDepartment;
    });
  }, [inviteMode, search, selectedDepartment]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const startIndex = filteredStudents.length ? (currentPage - 1) * pageSize : 0;
  const endIndex = Math.min(startIndex + pageSize, filteredStudents.length);
  const visibleStudents = filteredStudents.slice(startIndex, endIndex);
  const allVisibleStudentsSelected =
    visibleStudents.length > 0 &&
    visibleStudents.every((student) => selectedStudentIds.includes(student.id));
  const toggleStudentSelection = (studentId: string) => {
    setSelectedStudentIds((current) =>
      current.includes(studentId)
        ? current.filter((id) => id !== studentId)
        : [...current, studentId],
    );
    setInviteConfirmation("");
  };
  const toggleVisibleStudents = () => {
    const visibleIds = visibleStudents.map((student) => student.id);
    setSelectedStudentIds((current) =>
      allVisibleStudentsSelected
        ? current.filter((id) => !visibleIds.includes(id))
        : [...new Set([...current, ...visibleIds])],
    );
    setInviteConfirmation("");
  };
  const pageNumbers = [1, 2, 3].filter((page) => page <= totalPages);
  const feePaidCount = students.filter(
    (student) => student.fee === "Paid",
  ).length;
  const verifiedCount = students.filter(
    (student) => student.verified === "Verified",
  ).length;
  // const attendedCount = students.filter(
  //   (student) => student.attended === "Present",
  // ).length;

  return (
    <div className="min-h-full bg-silver-bg p-2 sm:p-3">
      <section className="min-h-full w-full bg-[#F5F5F8]">
        <div className="space-y-3">
          <section className="flex flex-col gap-3 overflow-hidden rounded-[9px] bg-[#174BD2] p-3 text-white lg:flex-row lg:items-center lg:gap-5 lg:px-5">
            <div className="w-full lg:w-[280px]">
              <h2 className="text-[16px] font-semibold">
                {inviteMode ? "Convocation Invite" : "Convocation"}
              </h2>
              <p className="mt-1 max-w-[260px] text-[12px] leading-4 text-[#CFDCFF]">
                Manage registration, fees, seats & attendance
              </p>
            </div>
            <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-4 lg:flex-1 lg:grid-cols-4">
              {[
                [
                  (inviteMode
                    ? invitedStudentIds.length
                    : students.length
                  ).toString(),
                  "Invited",
                ],
                [students.length.toString(), "Registered"],
                [feePaidCount.toString(), "Fee Paid"],
                [verifiedCount.toString(), "Verified"],
              ].map(([value, label]) => (
                <div
                  key={label}
                  className="flex min-h-[54px] flex-col items-center justify-center rounded-[9px] border border-white/25 bg-white/5 px-3"
                >
                  <h3 className="text-[16px] font-semibold">{value}</h3>
                  <p className="text-center text-[11px] text-[#CFDCFF]">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {!inviteMode && (
            <section
              aria-label="Convocation event details"
              className="grid overflow-hidden rounded-[10px] border border-[#E0E4ED] bg-white shadow-sm sm:grid-cols-2"
            >
            <div className="flex min-w-0 items-center gap-2 px-3 py-2 sm:px-4 sm:py-2.5 lg:px-5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[#EEF1FF] text-[#554EE8]">
                <CalendarDays size={18} strokeWidth={2} />
              </span>
              <div className="min-w-0">
                <p className="text-[9px] font-medium leading-tight text-[#7A8193] sm:text-[10px]">
                  Date &amp; Time
                </p>
                <p className="mt-0.5 break-words text-[11px] font-semibold leading-tight text-[#20242F] sm:text-[12px]">
                  24 May 2025, 09:00 AM
                </p>
              </div>
            </div>

            <div className="flex min-w-0 items-center gap-2 border-t border-[#E6E8EF] px-3 py-2 sm:border-l sm:border-t-0 sm:px-4 sm:py-2.5 lg:px-5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[#EEF1FF] text-[#554EE8]">
                <MapPin size={18} strokeWidth={2} />
              </span>
              <div className="min-w-0">
                <p className="text-[9px] font-medium leading-tight text-[#7A8193] sm:text-[10px]">
                  Venue
                </p>
                <p className="mt-0.5 break-words text-[11px] font-semibold leading-tight text-[#20242F] sm:text-[12px]">
                  Dr. T. P. Ganesan Auditorium
                </p>
              </div>
            </div>
            </section>
          )}

          {inviteMode && (
            <section className="rounded-[10px] border border-[#E0E4ED] bg-white px-3 py-3 shadow-sm sm:px-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:max-w-[750px] lg:grid-cols-3">
                  <label className="flex w-full flex-col gap-1 text-[10px] font-medium text-[#697386]">
                    Invite By
                    <select
                      value={inviteScope}
                      onChange={(event) => {
                        setInviteScope(event.target.value as InviteScope);
                        setInviteConfirmation("");
                      }}
                      className="h-[34px] w-full rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[12px] font-medium text-[#202124] outline-none focus:border-[#2459D6]"
                    >
                      <option value="entire">Entire Student List</option>
                      <option value="department">Department</option>
                      <option value="single">Single Student</option>
                      <option value="selected">Selected Students</option>
                    </select>
                  </label>

                  <label className="flex w-full flex-col gap-1 text-[10px] font-medium text-[#697386]">
                    Department
                    <select
                      value={selectedDepartment}
                      onChange={(event) => {
                        setSelectedDepartment(event.target.value);
                        setSelectedInviteStudentId("");
                        setInviteConfirmation("");
                        setCurrentPage(1);
                      }}
                      className="h-[34px] w-full rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[12px] font-medium text-[#202124] outline-none focus:border-[#2459D6]"
                    >
                      <option value="">All Departments</option>
                      {departments.map((department) => (
                        <option key={department} value={department}>
                          {department}
                        </option>
                      ))}
                    </select>
                  </label>

                  {inviteScope === "single" && (
                    <label className="flex w-full flex-col gap-1 text-[10px] font-medium text-[#697386]">
                      Student
                      <select
                        value={selectedInviteStudentId}
                        onChange={(event) => {
                          setSelectedInviteStudentId(event.target.value);
                          setInviteConfirmation("");
                        }}
                        className="h-[34px] w-full rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[12px] font-medium text-[#202124] outline-none focus:border-[#2459D6]"
                      >
                        <option value="">Select Student</option>
                        {studentsForInvite.map((student) => (
                          <option key={student.id} value={student.id}>
                            {student.name} ({student.id})
                          </option>
                        ))}
                      </select>
                    </label>
                  )}

                  {inviteScope === "selected" && (
                    <div className="flex h-[34px] items-center self-end rounded-[6px] bg-[#F3F6FC] px-3 text-[11px] font-medium text-[#2459D6]">
                      {selectedStudentIds.length} student
                      {selectedStudentIds.length === 1 ? "" : "s"} selected
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  disabled={isInviteDisabled}
                  onClick={handleInvite}
                  className="flex h-[36px] items-center justify-center gap-2 rounded-[6px] bg-[#2459D6] px-4 text-[12px] font-semibold text-white shadow-sm hover:bg-[#1948BD] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Send size={15} />
                  Invite
                </button>
              </div>

              {inviteConfirmation && (
                <p className="mt-2 text-[11px] font-medium text-[#00956B]">
                  {inviteConfirmation}
                </p>
              )}
            </section>
          )}

          <section className="overflow-hidden rounded-[10px] border border-[#E0E4ED] bg-white">
            <div className="xl:hidden p-4 space-y-3">
              {visibleStudents.map((student) => (
                <div
                  key={student.id}
                  className="rounded-[10px] border border-[#EAECEF] bg-white p-4 text-sm text-[#202124]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex items-center gap-3 min-w-0">
                      {inviteMode && (
                        <input
                          type="checkbox"
                          aria-label={`Select ${student.name}`}
                          checked={selectedStudentIds.includes(student.id)}
                          onChange={() => toggleStudentSelection(student.id)}
                          className="h-4 w-4 shrink-0 accent-[#2459D6]"
                        />
                      )}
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
                      <span className="inline-flex h-[34px] items-center rounded-[4px] bg-[#F1F1F1] px-3 text-sm font-semibold text-[#747782]">
                        {student.department}
                      </span>
                    </span>
                    {!inviteMode && (
                      <span>
                        <p className="text-xs uppercase text-[#747782]">Seat</p>
                        <p>{student.seat}</p>
                      </span>
                    )}
                    {!inviteMode && (
                      <>
                        <span>
                          <p className="text-xs uppercase text-[#747782]">
                            Fee
                          </p>
                          <Pill
                            label={student.fee}
                            tone={
                              student.fee === "Paid" ? "green" : "yellow"
                            }
                          />
                        </span>
                        <span>
                          <p className="text-xs uppercase text-[#747782]">
                            Verified
                          </p>
                          <Pill
                            label={student.verified}
                            tone={
                              student.verified === "Verified"
                                ? "blue"
                                : "yellow"
                            }
                          />
                        </span>
                      </>
                    )}
                    <span>
                      <p className="text-xs uppercase text-[#747782]">
                        {inviteMode ? "Status" : "Attended"}
                      </p>
                      <Pill
                        label={
                          inviteMode
                            ? student.inviteStatus
                            : student.attended
                        }
                        tone={
                          inviteMode
                            ? student.inviteStatus === "Delivered"
                              ? "green"
                              : student.inviteStatus === "Pending"
                                ? "yellow"
                                : "red"
                            : student.attended === "Present"
                              ? "green"
                              : "red"
                        }
                      />
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden xl:block">
              <div>
                <div style={tableGridStyle} className="grid h-[36px] items-center gap-2 border-b border-[#EAECEF] bg-[#FAFAFB] px-3 text-[11px] font-semibold uppercase tracking-[0.03em] text-[#747782]">
                  {inviteMode && (
                    <input
                      type="checkbox"
                      aria-label="Select all students on this page"
                      checked={allVisibleStudentsSelected}
                      onChange={toggleVisibleStudents}
                      className="h-4 w-4 accent-[#2459D6]"
                    />
                  )}
                  {isColumnVisible("id") && <span>ID</span>}
                  {isColumnVisible("name") && <span>Name</span>}
                  {isColumnVisible("department") && <span>Department</span>}
                  {!inviteMode && isColumnVisible("fee") && <span>Fee</span>}
                  {!inviteMode && isColumnVisible("seat") && <span>Seat</span>}
                  {!inviteMode && isColumnVisible("verified") && (
                    <span>Verified</span>
                  )}
                  {isColumnVisible("attended") && (
                    <span>{inviteMode ? "Status" : "Attended"}</span>
                  )}
                  <span className="text-right">Action</span>
                </div>

                <div className="min-h-[460px]">
                  {visibleStudents.map((student) => (
                    <div
                      key={student.id}
                      style={tableGridStyle}
                      className="grid h-[46px] items-center gap-2 border-b border-[#EAECEF] px-3 text-[12px] text-[#202124]"
                    >
                      {inviteMode && (
                        <input
                          type="checkbox"
                          aria-label={`Select ${student.name}`}
                          checked={selectedStudentIds.includes(student.id)}
                          onChange={() => toggleStudentSelection(student.id)}
                          className="h-4 w-4 accent-[#2459D6]"
                        />
                      )}
                      {isColumnVisible("id") && <span className="min-w-0 truncate">{student.id}</span>}
                      {isColumnVisible("name") && <span className="flex min-w-0 items-center gap-2">
                        <span className="flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full bg-[#EAF0FF] text-[11px] font-semibold text-[#2459D6]">
                          {getInitials(student.name)}
                        </span>
                        <span className="min-w-0 truncate font-medium">
                          {student.name}
                        </span>
                      </span>}
                      {isColumnVisible("department") && <span className="min-w-0">
                        <span className="inline-flex h-[25px] max-w-full items-center rounded-[4px] bg-[#F1F1F1] px-2 text-[11px] font-semibold text-[#747782]">
                          <span className="truncate">{student.department}</span>
                        </span>
                      </span>}
                      {!inviteMode && isColumnVisible("fee") && <span>
                        <Pill
                          label={student.fee}
                          tone={student.fee === "Paid" ? "green" : "yellow"}
                        />
                      </span>}
                      {!inviteMode && isColumnVisible("seat") && (
                        <span className="truncate">{student.seat}</span>
                      )}
                      {!inviteMode && isColumnVisible("verified") && <span>
                        <Pill
                          label={student.verified}
                          tone={
                            student.verified === "Verified" ? "blue" : "yellow"
                          }
                        />
                      </span>}
                      {isColumnVisible("attended") && <span>
                        <Pill
                          label={
                            inviteMode
                              ? student.inviteStatus
                              : student.attended
                          }
                          tone={
                            inviteMode
                              ? student.inviteStatus === "Delivered"
                                ? "green"
                                : student.inviteStatus === "Pending"
                                  ? "yellow"
                                  : "red"
                              : student.attended === "Present"
                                ? "green"
                                : "red"
                          }
                        />
                      </span>}
                      <span className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => setSelectedStudent(student)}
                          className="flex h-[32px] w-[38px] items-center justify-center rounded-[6px] border border-[#CCD3E1] bg-white text-[#747782]"
                        >
                          <MoreHorizontal size={22} strokeWidth={2.4} />
                        </button>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex min-h-[44px] flex-col gap-1.5 px-2.5 py-1.5 md:flex-row md:items-center md:justify-between">
              <p className="text-[11px] text-[#697386]">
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

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  className="flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-[5px] border border-[#CCD3E1] bg-white text-[#747782] disabled:opacity-50"
                >
                  <ChevronLeft size={14} />
                </button>
                {pageNumbers.map((page) => (
                  <button
                    type="button"
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`h-[30px] min-w-[30px] shrink-0 rounded-[6px] border text-[11px] ${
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
                  className="h-[30px] min-w-[30px] shrink-0 rounded-[6px] border border-[#CCD3E1] bg-white text-[11px] text-[#565D6D]"
                >
                  ...
                </button>
                <button
                  type="button"
                  className="h-[30px] min-w-[30px] shrink-0 rounded-[6px] border border-[#CCD3E1] bg-white text-[11px] text-[#565D6D]"
                >
                  10
                </button>
                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
                  className="flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-[5px] border border-[#CCD3E1] bg-white text-[#747782] disabled:opacity-50"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </section>
        </div>
      </section>
      <Drawer
        title={`${selectedStudent?.name ?? "Student"} Details`}
        placement="right"
        width={380}
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
      >
        <section className="rounded-[9px] border border-[#E0E4ED] bg-white p-3">
          <div className="flex items-center gap-3 border-b border-[#EAECEF] pb-3">
            <div className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full bg-[#EAF0FF] text-[14px] font-semibold text-[#2459D6]">
              {selectedStudent ? getInitials(selectedStudent.name) : "ST"}
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-[14px] font-semibold text-[#202124]">
                Convocation Student Detail
              </h2>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5">
            {selectedStudentDetails.map(([label, value]) => (
              <div key={label}>
                <p className="text-[9px] font-medium uppercase text-[#747782]">
                  {label}
                </p>
                <p
                  className={`mt-0.5 break-words text-[11px] font-medium ${
                    label === "Reject Reason"
                      ? "text-[#D93025]"
                      : "text-[#202124]"
                  }`}
                >
                  {value}
                </p>
              </div>
            ))}
          </div>
        </section>

        {selectedStudent && (
          <section className="mt-3 rounded-[9px] border border-[#E0E4ED] bg-white p-3">
            <div className="border-b border-[#EAECEF] pb-3">
              <h2 className="text-[14px] font-semibold text-[#202124]">
                Guest Detail
              </h2>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5">
              {selectedGuestDetails.map(([label, value]) => (
                <div key={label}>
                  <p className="text-[9px] font-medium uppercase text-[#747782]">
                    {label}
                  </p>
                  <p className="mt-0.5 break-words text-[11px] font-medium text-[#202124]">
                    {value}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </Drawer>
    </div>
  );
};

export default ConvacationScreen;
