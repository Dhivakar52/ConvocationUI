import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Drawer, Modal } from "antd";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Mail,
  MoreHorizontal,
  Send,
  TriangleAlert,
  Users,
  X,
} from "lucide-react";

type InvitationStatus = "Delivered" | "Pending" | "Rejected" | "Not Sent";
type InviteTarget = "selected" | "filtered" | "entire";

type InvitationStudent = {
  id: string;
  name: string;
  department: string;
  programme: string;
  graduationYear: string;
  email: string;
  invitationStatus: InvitationStatus;
  lastSent: string;
  rejectReason?: string;
  guestName: string;
  guestRelationship: string;
  guestMobile: string;
  guestCount: number;
};

const initialStudents: InvitationStudent[] = [
  { id: "CS2021001", name: "Aarav Sharma", department: "B.Pharm", programme: "B.Pharm. - Pharmacy (UG-FT-AC)", graduationYear: "2026", email: "aarav.sharma@srmist.edu.in", invitationStatus: "Not Sent", lastSent: "-", guestName: "Rajesh Sharma", guestRelationship: "Father", guestMobile: "+91 98765 43210", guestCount: 1 },
  { id: "CS2021002", name: "Diya Patel", department: "M.Pharm", programme: "M.Pharm", graduationYear: "2026", email: "diya.patel@srmist.edu.in", invitationStatus: "Not Sent", lastSent: "-", guestName: "Meena Patel", guestRelationship: "Mother", guestMobile: "+91 98765 43211", guestCount: 2 },
  { id: "EC2021003", name: "Rahul Menon", department: "B.Pharm", programme: "B.Pharm. - Pharmacy (UG-FT-AC)", graduationYear: "2026", email: "rahul.menon@srmist.edu.in", invitationStatus: "Not Sent", lastSent: "-", guestName: "Suresh Menon", guestRelationship: "Father", guestMobile: "+91 98765 43212", guestCount: 1 },
  { id: "CS2021004", name: "Sneha Iyer", department: "M.Pharm", programme: "M.Pharm", graduationYear: "2026", email: "sneha.iyer@srmist.edu.in", invitationStatus: "Not Sent", lastSent: "-", guestName: "Lakshmi Iyer", guestRelationship: "Mother", guestMobile: "+91 98765 43213", guestCount: 1 },
  { id: "ME2021005", name: "Vikram Reddy", department: "B.Pharm", programme: "B.Pharm. - Pharmacy (UG-FT-AC)", graduationYear: "2026", email: "vikram.reddy@srmist.edu.in", invitationStatus: "Not Sent", lastSent: "-", guestName: "Mohan Reddy", guestRelationship: "Father", guestMobile: "+91 98765 43214", guestCount: 2 },
  { id: "CS2021006", name: "Priya Nair", department: "M.Pharm", programme: "M.Pharm", graduationYear: "2026", email: "priya.nair@srmist.edu.in", invitationStatus: "Not Sent", lastSent: "-", guestName: "Geetha Nair", guestRelationship: "Mother", guestMobile: "+91 98765 43215", guestCount: 1 },
  { id: "EE2021007", name: "Aditya Singh", department: "B.Pharm", programme: "B.Pharm. - Pharmacy (UG-FT-AC)", graduationYear: "2026", email: "aditya.singh@srmist.edu.in", invitationStatus: "Not Sent", lastSent: "-", guestName: "Rakesh Singh", guestRelationship: "Father", guestMobile: "+91 98765 43216", guestCount: 1 },
  { id: "CS2021008", name: "Neha Reddy", department: "M.Pharm", programme: "M.Pharm", graduationYear: "2026", email: "neha.reddy@srmist.edu.in", invitationStatus: "Not Sent", lastSent: "-", guestName: "Sunitha Reddy", guestRelationship: "Mother", guestMobile: "+91 98765 43217", guestCount: 2 },
  { id: "IT2021009", name: "Karan Verma", department: "B.Pharm", programme: "B.Pharm. - Pharmacy (UG-FT-AC)", graduationYear: "2026", email: "karan.verma@srmist.edu.in", invitationStatus: "Not Sent", lastSent: "-", guestName: "Anil Verma", guestRelationship: "Father", guestMobile: "+91 98765 43218", guestCount: 1 },
  { id: "CS2021010", name: "Ananya Gupta", department: "M.Pharm", programme: "M.Pharm", graduationYear: "2026", email: "ananya.gupta@srmist.edu.in", invitationStatus: "Not Sent", lastSent: "-", guestName: "Kavitha Gupta", guestRelationship: "Mother", guestMobile: "+91 98765 43219", guestCount: 1 },
];

const statusClass: Record<InvitationStatus, string> = {
  Delivered: "bg-[#E2F2FF] text-[#1672D4]",
  Pending: "bg-[#FFF1D8] text-[#D66A00]",
  Rejected: "bg-[#FFE5E5] text-[#D93025]",
  "Not Sent": "bg-[#FFE8E8] text-[#C63A3A]",
};

const emptyFilters = {
  department: "",
  programme: "",
  invitationStatus: "",
};

const getPersonalEmail = (email: string) =>
  email.replace("@srmist.edu.in", "@gmail.com");

const TOTAL_STUDENTS = 5300;
const INITIAL_INVITATIONS_SENT = 3689;
const INITIAL_FAILED_INVITATIONS = 30;

const ConvocationInviteScreen = () => {
  const [searchParams] = useSearchParams();
  const [students, setStudents] = useState(initialStudents);
  const [department, setDepartment] = useState("");
  const [programme, setProgramme] = useState("");
  const [invitationStatus, setInvitationStatus] = useState("");
  const [appliedFilters, setAppliedFilters] = useState(emptyFilters);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isInviteMenuOpen, setIsInviteMenuOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] =
    useState<InvitationStudent | null>(null);
  const [confirmation, setConfirmation] = useState("");
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [progress, setProgress] = useState(0);
  const [pendingInviteIds, setPendingInviteIds] = useState<string[]>([]);
  const [sendResult, setSendResult] = useState<{
    sent: number;
    failed: number;
  } | null>(null);

  const departments = useMemo(
    () => [...new Set(students.map((student) => student.department))].sort(),
    [students],
  );
  const programmes = useMemo(
    () => [...new Set(students.map((student) => student.programme))].sort(),
    [students],
  );
  const headerSearch = searchParams.get("convocationSearch") ?? "";

  useEffect(() => {
    const openFilter = () => setIsFilterDrawerOpen(true);
    window.addEventListener("admin-convocation-invite-open-filter", openFilter);
    return () =>
      window.removeEventListener(
        "admin-convocation-invite-open-filter",
        openFilter,
      );
  }, []);

  const filteredStudents = useMemo(() => {
    const query = headerSearch.toLowerCase().trim();
    return students.filter(
      (student) =>
        (!appliedFilters.department ||
          student.department === appliedFilters.department) &&
        (!appliedFilters.programme ||
          student.programme === appliedFilters.programme) &&
        (!appliedFilters.invitationStatus ||
          student.invitationStatus === appliedFilters.invitationStatus) &&
        (!query ||
          student.name.toLowerCase().includes(query) ||
          student.id.toLowerCase().includes(query) ||
          student.email.toLowerCase().includes(query) ||
          getPersonalEmail(student.email).toLowerCase().includes(query)),
    );
  }, [appliedFilters, headerSearch, students]);
  const invitationSummary = useMemo(() => {
    const newlySent = students.filter(
      (student) => student.invitationStatus === "Delivered",
    ).length;
    const total = TOTAL_STUDENTS;
    const sent = Math.min(total, INITIAL_INVITATIONS_SENT + newlySent);
    const newlyFailed = students.filter(
      (student) => student.invitationStatus === "Rejected",
    ).length;
    const failed = INITIAL_FAILED_INVITATIONS + newlyFailed;
    const notSending = Math.max(total - sent - failed, 0);
    const percentage = (value: number) =>
      total ? `${Math.round((value / total) * 100)}%` : "0%";

    return { total, sent, notSending, failed, percentage };
  }, [students]);

  const allVisibleSelected =
    filteredStudents.length > 0 &&
    filteredStudents.every((student) => selectedIds.includes(student.id));
  const toggleAll = () =>
    setSelectedIds(
      allVisibleSelected
        ? selectedIds.filter(
            (id) => !filteredStudents.some((student) => student.id === id),
          )
        : [
            ...new Set([
              ...selectedIds,
              ...filteredStudents.map((student) => student.id),
            ]),
          ],
    );
  const toggleStudent = (id: string) =>
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((studentId) => studentId !== id)
        : [...current, id],
    );

  const resetFilters = () => {
    setDepartment("");
    setProgramme("");
    setInvitationStatus("");
    setAppliedFilters(emptyFilters);
  };

  const requestInvitations = (target: InviteTarget) => {
    const targetIds =
      target === "entire"
        ? students.map((student) => student.id)
        : target === "filtered"
          ? filteredStudents.map((student) => student.id)
          : selectedIds;
    if (!targetIds.length) return;
    setPendingInviteIds(targetIds);
    setSendResult(null);
    setIsConfirmOpen(true);
    setIsInviteMenuOpen(false);
  };

  const confirmInvitations = () => {
    const targetIds = [...pendingInviteIds];
    const failedCount = students.filter(
      (student) =>
        targetIds.includes(student.id) &&
        student.invitationStatus === "Rejected",
    ).length;
    const sentCount = targetIds.length - failedCount;
    setIsConfirmOpen(false);
    setIsSending(true);
    setProgress(0);

    let currentProgress = 0;
    const progressTimer = window.setInterval(() => {
      currentProgress = Math.min(currentProgress + 8, 100);
      setProgress(currentProgress);

      if (currentProgress === 100) {
        window.clearInterval(progressTimer);
        window.setTimeout(() => {
          const lastSentAt = new Intl.DateTimeFormat("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          }).format(new Date());
          setStudents((current) =>
            current.map((student) =>
              targetIds.includes(student.id) &&
              student.invitationStatus !== "Rejected"
                ? {
                    ...student,
                    invitationStatus: "Delivered",
                    lastSent: lastSentAt,
                    rejectReason: undefined,
                  }
                : student,
            ),
          );
          setConfirmation(
            `Invitation processing completed for ${targetIds.length} student${targetIds.length === 1 ? "" : "s"}.`,
          );
          setSendResult({ sent: sentCount, failed: failedCount });
          setPendingInviteIds([]);
          setIsSending(false);
        }, 250);
      }
    }, 120);
  };
  const studentDetails = selectedStudent
    ? [
        ["Register No.", selectedStudent.id],
        ["Student Name", selectedStudent.name],
        ["Department", selectedStudent.department],
        ["Programme", selectedStudent.programme],
        ["Email Address", selectedStudent.email],
        ["Invitation Status", selectedStudent.invitationStatus],
        ["Last Sent", selectedStudent.lastSent],
      ]
    : [];

  return (
    <div className="min-h-full bg-[#F5F7FB] p-2 sm:p-3">
      <div className="space-y-3">
        <section>
          <div>
            <h1 className="text-[16px] font-semibold text-[#111827]">
              Convocation – Student Invitations
            </h1>
            <p className="mt-0.5 text-[11px] text-[#697386]">
              Manage students and send convocation invitations
            </p>
          </div>
        </section>

        {confirmation && (
          <div
            role="status"
            className="rounded-[7px] border border-[#B9E8D3] bg-[#EAF9F2] px-3 py-2 text-[11px] font-semibold text-[#00875F] shadow-sm"
          >
            {confirmation}
          </div>
        )}

        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              value: invitationSummary.total.toLocaleString(),
              label: "Total Students",
              icon: <Users size={22} />,
              tone: "bg-[#E5F0FF] text-[#1465D8]",
              badge: "",
            },
            {
              value: invitationSummary.sent.toLocaleString(),
              label: "Invitations Sent",
              icon: <Mail size={22} />,
              tone: "bg-[#DFF8ED] text-[#00956B]",
              badge: invitationSummary.percentage(invitationSummary.sent),
            },
            {
              value: invitationSummary.notSending.toLocaleString(),
              label: "Invitations Not Sending",
              icon: <Clock3 size={22} />,
              tone: "bg-[#FFF0D8] text-[#F07800]",
              badge: invitationSummary.percentage(
                invitationSummary.notSending,
              ),
            },
            {
              value: invitationSummary.failed.toLocaleString(),
              label: "Failed Invitations",
              icon: <TriangleAlert size={22} />,
              tone: "bg-[#FFE4E4] text-[#DA3030]",
              badge: invitationSummary.percentage(invitationSummary.failed),
            },
          ].map((item) => (
            <div
              key={item.label}
              className="flex min-h-[82px] items-center gap-3 rounded-[9px] border border-[#DEE4EE] bg-white px-4 shadow-sm"
            >
              <span
                className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${item.tone}`}
              >
                {item.icon}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[16px] font-semibold leading-none text-[#111827]">
                  {item.value}
                </p>
                <p className="mt-2 truncate text-[11px] font-medium text-[#4B5870]">
                  {item.label}
                </p>
              </div>
              {item.badge && (
                <span
                  className={`rounded-[5px] px-2 py-1 text-[10px] font-semibold ${item.tone}`}
                >
                  {item.badge}
                </span>
              )}
            </div>
          ))}
        </section>

        <section className="relative flex flex-col gap-3 rounded-[9px] border border-[#DEE4EE] bg-white p-3 shadow-sm md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-3 text-[11px]">
            <label className="flex items-center gap-2 font-semibold text-[#334155]"><input type="checkbox" checked={allVisibleSelected} onChange={toggleAll} className="h-4 w-4 accent-[#1465D8]" />Select all on this page ({filteredStudents.length})</label>
            <button onClick={() => setSelectedIds(filteredStudents.map((student) => student.id))} className="font-medium text-[#1465D8] underline">Select all {filteredStudents.length} filtered students</button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 text-[11px] font-semibold text-[#334155]">{selectedIds.length} students selected</span>
            <div className="relative flex">
              <button
                type="button"
                disabled={!selectedIds.length}
                onClick={() => requestInvitations("selected")}
                className="flex h-[36px] items-center gap-2 rounded-l-[6px] bg-[#1465D8] px-4 text-[11px] font-semibold text-white disabled:cursor-not-allowed disabled:bg-[#B8C7DC]"
              >
                <Send size={14} />
                Send Convocation Invitation
              </button>
              <button
                type="button"
                aria-label="Choose invitation recipients"
                aria-expanded={isInviteMenuOpen}
                onClick={() => setIsInviteMenuOpen((open) => !open)}
                className="grid h-[36px] w-9 place-items-center rounded-r-[6px] border-l border-white/25 bg-[#1465D8] text-white"
              >
                <ChevronDown size={15} />
              </button>

              {isInviteMenuOpen && (
                <div className="absolute right-0 top-[40px] z-30 min-w-[280px] overflow-hidden rounded-[6px] border border-[#D8DFEA] bg-white py-1 shadow-[0_8px_24px_rgba(15,23,42,0.18)]">
                  <button
                    type="button"
                    disabled={!selectedIds.length}
                    onClick={() => requestInvitations("selected")}
                    className="block w-full px-4 py-2.5 text-left text-[12px] font-medium text-[#263246] hover:bg-[#F3F7FC] disabled:cursor-not-allowed disabled:text-[#A2AABA]"
                  >
                    Send to Selected ({selectedIds.length})
                  </button>
                  <button
                    type="button"
                    disabled={!filteredStudents.length}
                    onClick={() => requestInvitations("filtered")}
                    className="block w-full px-4 py-2.5 text-left text-[12px] font-medium text-[#263246] hover:bg-[#F3F7FC] disabled:cursor-not-allowed disabled:text-[#A2AABA]"
                  >
                    Send to All Filtered Students ({filteredStudents.length})
                  </button>
                  <button
                    type="button"
                    disabled={!students.length}
                    onClick={() => requestInvitations("entire")}
                    className="block w-full px-4 py-2.5 text-left text-[12px] font-medium text-[#263246] hover:bg-[#F3F7FC] disabled:cursor-not-allowed disabled:text-[#A2AABA]"
                  >
                    Send to All Students ({students.length})
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-[9px] border border-[#DEE4EE] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1080px] border-collapse text-left text-[9px]">
              <thead className="bg-[#F6F8FB] text-[8px] font-semibold text-[#4B5870]">
                <tr>
                  <th className="w-10 px-3 py-3"><input type="checkbox" checked={allVisibleSelected} onChange={toggleAll} className="h-4 w-4 accent-[#1465D8]" /></th>
                  {["Register No.", "Student Name", "Programme", "Email Address", "Personal Email ID", "Invitation Status", "Last Sent", "Actions"].map((heading) => <th key={heading} className="whitespace-nowrap px-3 py-3">{heading}</th>)}
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="border-t border-[#E5EAF1] text-[#334155] hover:bg-[#FAFBFD]">
                    <td className="px-3 py-2"><input type="checkbox" checked={selectedIds.includes(student.id)} onChange={() => toggleStudent(student.id)} className="h-4 w-4 accent-[#1465D8]" /></td>
                    <td className="whitespace-nowrap px-3 py-2 font-medium">{student.id}</td><td className="whitespace-nowrap px-3 py-2">{student.name}</td><td className="px-3 py-2">{student.programme}</td><td className="px-3 py-2">{student.email}</td><td className="px-3 py-2">{getPersonalEmail(student.email)}</td>
                    <td className="px-3 py-2"><span className={`rounded-[5px] px-2 py-1 font-medium ${statusClass[student.invitationStatus]}`}>{student.invitationStatus}</span></td>
                    <td className="whitespace-nowrap px-3 py-2">{student.lastSent}</td>
                    <td className="px-3 py-2"><button onClick={() => setSelectedStudent(student)} className="grid h-7 w-8 place-items-center rounded-[5px] border border-[#CCD3E1]"><MoreHorizontal size={17} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col gap-2 border-t border-[#E5EAF1] px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] text-[#697386]">Showing 1 - {filteredStudents.length} of 1,250 students</p>
            <div className="flex items-center gap-1"><button className="grid h-8 w-8 place-items-center rounded-[5px] border border-[#CCD3E1]"><ChevronLeft size={14} /></button>{[1, 2, 3, 4, 5].map((page) => <button key={page} className={`h-8 min-w-8 rounded-[5px] border text-[11px] ${page === 1 ? "border-[#1465D8] bg-[#1465D8] text-white" : "border-[#CCD3E1] bg-white"}`}>{page}</button>)}<span className="px-1">...</span><button className="h-8 min-w-9 rounded-[5px] border border-[#CCD3E1]">125</button><button className="grid h-8 w-8 place-items-center rounded-[5px] border border-[#CCD3E1]"><ChevronRight size={14} /></button></div>
          </div>
        </section>
      </div>

      {isFilterDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end overflow-hidden">
          <button
            type="button"
            aria-label="Close filters overlay"
            className="absolute inset-0 cursor-default bg-black/25"
            onClick={() => setIsFilterDrawerOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-full max-w-[400px] flex-col bg-white shadow-2xl">
            <div className="flex h-[72px] items-center justify-between border-b border-[#D9DDE5] bg-[#F7F8FB] px-6">
              <div>
                <h2 className="text-[20px] font-semibold text-[#101218]">Filters</h2>
                <p className="mt-0.5 text-[13px] text-[#697386]">
                  {[department, programme, invitationStatus].filter(Boolean).length} selected
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={![department, programme, invitationStatus].some(Boolean)}
                  onClick={resetFilters}
                  className="h-[28px] rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[11px] font-semibold text-[#D64232] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Clear Filters
                </button>
                <button type="button" onClick={() => setIsFilterDrawerOpen(false)} className="text-[#101218]" aria-label="Close filters">
                  <X size={24} strokeWidth={2.2} />
                </button>
              </div>
            </div>

            <div className="grid flex-1 auto-rows-min grid-cols-1 gap-3 overflow-y-auto px-4 py-4 sm:grid-cols-2">
              <FilterSelect label="Academic Year" value="2025-2026" options={["2025-2026"]} onChange={() => {}} />
              <FilterSelect label="Department" value={department} options={departments} placeholder="All Departments" onChange={setDepartment} />
              <FilterSelect label="Programme / Course" value={programme} options={programmes} placeholder="All Programmes" onChange={setProgramme} />
              <FilterSelect label="Invitation Status" value={invitationStatus} options={["Delivered", "Pending", "Rejected", "Not Sent"]} placeholder="All" onChange={setInvitationStatus} />
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-[#E2E4EA] px-4 py-3">
              <button type="button" onClick={() => setIsFilterDrawerOpen(false)} className="h-[34px] flex-1 rounded-[6px] border border-[#CCD3E1] bg-white text-[11px] font-semibold text-[#1F2430]">
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setAppliedFilters({ department, programme, invitationStatus });
                  setIsFilterDrawerOpen(false);
                }}
                className="h-[34px] flex-1 rounded-[6px] border border-[#2459D6] bg-[#2459D6] text-[11px] font-semibold text-white"
              >
                Search
              </button>
            </div>
          </aside>
        </div>
      )}

      <Drawer title={`${selectedStudent?.name ?? "Student"} Details`} placement="right" width={400} open={Boolean(selectedStudent)} onClose={() => setSelectedStudent(null)}>
        <DrawerSection title="Student Detail" rows={studentDetails} rejectReason={selectedStudent?.invitationStatus === "Rejected" ? selectedStudent.rejectReason : undefined} />
        {selectedStudent && <div className="mt-3"><DrawerSection title="Guest Detail" rows={[["Guest Name", selectedStudent.guestName], ["Relationship", selectedStudent.guestRelationship], ["Mobile Number", selectedStudent.guestMobile], ["Guest Count", String(selectedStudent.guestCount)]]} /></div>}
      </Drawer>

      <Modal
        open={isConfirmOpen || isSending || Boolean(sendResult)}
        footer={null}
        centered
        width={520}
        closable={!isSending}
        maskClosable={!isSending}
        onCancel={() => {
          if (isSending) return;
          setIsConfirmOpen(false);
          setSendResult(null);
          setPendingInviteIds([]);
        }}
      >
        {isSending ? (
          <div className="px-2 py-5 sm:px-5">
            <div className="flex items-center gap-4">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full border-2 border-[#1465D8] text-[#1465D8]">
                <Send size={30} />
              </span>
              <div>
                <h2 className="text-[16px] font-semibold text-[#111827]">
                  Sending Invitations...
                </h2>
                <p className="mt-1 text-[12px] text-[#697386]">
                  Please do not close this page. This may take a few moments.
                </p>
              </div>
            </div>

            <div className="mt-7 flex items-center gap-4">
              <div className="h-3 flex-1 overflow-hidden rounded-full bg-[#E5EAF1]">
                <div
                  className="h-full rounded-full bg-[#1465D8] transition-[width] duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="w-11 text-right text-[15px] font-semibold text-[#334155]">
                {progress}%
              </span>
            </div>
          </div>
        ) : sendResult ? (
          <div className="px-2 py-4 sm:px-5">
            <div className="flex items-start gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#20B15A] text-white shadow-sm">
                <Check size={27} strokeWidth={2.8} />
              </span>
              <div>
                <h2 className="text-[16px] font-semibold text-[#111827]">
                  Convocation Invitations Sent Successfully
                </h2>
                <p className="mt-1 text-[12px] text-[#5D687A]">
                  The email invitations have been processed.
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-[7px] border border-[#DCE5E0] bg-white px-3 py-4 text-center shadow-sm">
                <p className="text-[20px] font-semibold leading-none text-[#159447]">
                  {sendResult.sent}
                </p>
                <p className="mt-2 text-[11px] font-medium text-[#4B5870]">
                  Invitations sent successfully
                </p>
              </div>
              <div className="rounded-[7px] border border-[#E8DEDE] bg-white px-3 py-4 text-center shadow-sm">
                <p className="text-[20px] font-semibold leading-none text-[#D93025]">
                  {sendResult.failed}
                </p>
                <p className="mt-2 text-[11px] font-medium text-[#4B5870]">
                  Invitations failed
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSendResult(null)}
                className="h-9 rounded-[6px] bg-[#1465D8] px-5 text-[12px] font-semibold text-white"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <div className="px-2 py-4 text-center sm:px-8">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full border-4 border-[#FFE3B3] bg-[#FFAA2B] text-white shadow-sm">
              <TriangleAlert size={30} />
            </span>
            <h2 className="mt-5 text-[18px] font-semibold text-[#111827]">
              Confirm Invitation
            </h2>
            <p className="mx-auto mt-3 max-w-[390px] text-[13px] leading-5 text-[#5D687A]">
              You are about to send convocation invitations to
              <strong className="mx-1 text-[#111827]">
                {pendingInviteIds.length} student
                {pendingInviteIds.length === 1 ? "" : "s"}.
              </strong>
              Do you want to continue?
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsConfirmOpen(false);
                  setPendingInviteIds([]);
                }}
                className="h-11 rounded-[6px] border border-[#CCD3E1] bg-white text-[13px] font-semibold text-[#334155]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmInvitations}
                className="h-11 rounded-[6px] bg-[#1465D8] text-[13px] font-semibold text-white"
              >
                Send Invitations
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

const FilterSelect = ({ label, value, options, placeholder, onChange }: { label: string; value: string; options: string[]; placeholder?: string; onChange: (value: string) => void }) => (
  <label className="flex flex-col gap-1 text-[11px] font-medium text-[#4B5870]">{label}<select value={value} onChange={(event) => onChange(event.target.value)} className="h-[34px] rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[12px] text-[#334155] outline-none focus:border-[#1465D8]">{placeholder && <option value="">{placeholder}</option>}{options.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>
);

const DrawerSection = ({ title, rows, rejectReason }: { title: string; rows: string[][]; rejectReason?: string }) => (
  <section className="rounded-[9px] border border-[#E0E4ED] bg-white p-3"><h2 className="border-b border-[#EAECEF] pb-3 text-[14px] font-semibold text-[#202124]">{title}</h2><div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5">{rows.map(([label, value]) => <div key={label}><p className="text-[9px] font-medium uppercase text-[#747782]">{label}</p><p className="mt-0.5 break-words text-[11px] font-medium text-[#202124]">{value}</p></div>)}{rejectReason && <div className="col-span-2"><p className="text-[9px] font-medium uppercase text-[#747782]">Reject Reason</p><p className="mt-0.5 text-[11px] font-semibold text-[#D93025]">{rejectReason}</p></div>}</div></section>
);

export default ConvocationInviteScreen;
