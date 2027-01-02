import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import { useSelector } from "react-redux";
import { message } from "antd";
import type { RootState } from "../redux/store";
import { getPaymentHistory } from "../services/servicesApi";
import {
  Armchair,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock,
  Coffee,
  DoorOpen,
  Download,
  GraduationCap,
  History,
  Loader2,
  Mail,
  MessageSquare,
  Package,
  Phone,
  ShieldCheck,
  TicketCheck,
  User,
  UserCheck,
  Users,
  Utensils,
  X,
} from "lucide-react";
import CustomPanel from "./CustomPanel";
import {
  downloadMockGuestPass,
  downloadMockSelfPass,
} from "./mockPassDownload";
import VerificationPaymentHistoryPanel from "./VerificationPaymentHistoryPanel";
import {
  EMPTY_PAYMENT_HISTORY_SUMMARY,
  parsePaymentHistoryResponse,
  type NormalizedPaymentAttempt,
  type PaymentHistorySummary,
  type StudentHistoryKind,
} from "./studentHistoryUtils";
import { getStudentFaceVerificationHistory } from "../convocation/data/verificationPaymentHistoryMock";

export interface StudentGuestRecord {
  id: string;
  guest_name: string;
  relationship: string;
  phone_number: string;
  aadhaar_number: string;
  guest_photo?: string;
}

export interface StudentAllocationDetails {
  seat_no?: string | null;
  certificate_bundle_id?: string | null;
  bundle_id?: string | null;
  faculty_assigned?: string | null;
}

export type EventFulfilmentStageStatus = "Completed" | "Pending";

export interface StudentEventFulfilmentItem {
  id: string;
  event_name: string;
  status: EventFulfilmentStageStatus;
  time: string;
}

export interface StudentDetailRecord {
  student_id: string;
  registration_no: string;
  student_name: string;
  official_email: string;
  mobile_number: string;
  whatsapp_number: string;
  personal_email: string;
  degree: string;
  programme_name: string;
  study_mode: string;
  receive_type: string;
  login_status: string;
  photo_status: string;
  photo_verification_status: string;
  payment_status: string;
  guest_status: string;
  queries_raised_count: number;
  guests?: StudentGuestRecord[];
  allocation?: StudentAllocationDetails;
  event_fulfilment?: StudentEventFulfilmentItem[];
}

export interface StudentRegistrationDetailPanelProps {
  student: StudentDetailRecord | null;
  onClose: () => void;
  photoUrl?: string | null;
  isLoadingPhoto?: boolean;
  photoLoadFailed?: boolean;
  onPhotoError?: () => void;
  footerExtra?: ReactNode;
  onDownloadGuestPass?: (
    student: StudentDetailRecord,
    guest: StudentGuestRecord,
    guestIndex: number,
  ) => Promise<void> | void;
  onDownloadSelfPass?: (
    student: StudentDetailRecord,
  ) => Promise<void> | void;
}

const STATUS_YES_NO_MAP: Record<string, "Yes" | "No"> = {
  yes: "Yes",
  no: "No",
  loggedin: "Yes",
  "logged in": "Yes",
  "yet to login": "No",
  "photo available": "Yes",
  "photo not available": "No",
  "photo verification completed": "Yes",
  "photo verification not done": "No",
  "payment completed": "Yes",
  "not initiated": "No",
  "guest added": "Yes",
  "guest not added": "No",
};

const createMockAvatarSvg = (
  initials: string,
  bgHex: string,
  accentHex: string,
) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="112" height="128" viewBox="0 0 112 128">` +
      `<rect width="112" height="128" fill="${bgHex}"/>` +
      `<circle cx="56" cy="44" r="21" fill="${accentHex}" opacity="0.22"/>` +
      `<circle cx="56" cy="42" r="18" fill="${accentHex}"/>` +
      `<path d="M22 122c0-21 15-34 34-34s34 13 34 34" fill="${accentHex}" opacity="0.88"/>` +
      `<text x="56" y="48" text-anchor="middle" font-family="Geist, sans-serif" font-size="14" font-weight="700" fill="#ffffff">${initials}</text>` +
      `</svg>`,
  )}`;

const DEFAULT_MOCK_GUESTS: StudentGuestRecord[] = [
  {
    id: "mock-guest-1",
    guest_name: "Venkateswara Rao Aluru",
    relationship: "Father",
    phone_number: "9848012345",
    aadhaar_number: "4829 6174 9023",
    guest_photo: createMockAvatarSvg("VR", "#dbeafe", "#1d4ed8"),
  },
  {
    id: "mock-guest-2",
    guest_name: "Padmavathi Aluru",
    relationship: "Mother",
    phone_number: "9848012346",
    aadhaar_number: "7391 2048 5612",
  },
];

const DEFAULT_MOCK_ALLOCATION: Required<{
  [K in keyof StudentAllocationDetails]: string;
}> = {
  seat_no: "A-12-08",
  certificate_bundle_id: "CERT-BND-2026-041",
  bundle_id: "BND-CSE-104",
  faculty_assigned: "Dr. R. Subramanian",
};

const DEFAULT_EVENT_FULFILMENT: StudentEventFulfilmentItem[] = [
  {
    id: "security-entry",
    event_name: "Security Entry",
    status: "Completed",
    time: "9:00 AM",
  },
  {
    id: "registration",
    event_name: "Registration",
    status: "Completed",
    time: "10:00 AM",
  },
  {
    id: "gown-kit",
    event_name: "Gown Kit",
    status: "Completed",
    time: "11:00 AM",
  },
  {
    id: "breakfast",
    event_name: "Breakfast",
    status: "Completed",
    time: "12:00 PM",
  },
  {
    id: "auditorium-entry",
    event_name: "Auditorium Entry",
    status: "Completed",
    time: "12:30 PM",
  },
  {
    id: "lunch",
    event_name: "Lunch",
    status: "Completed",
    time: "12:00 PM",
  },
];

const EVENT_ICON_MAP: Record<
  string,
  ComponentType<{ className?: string }>
> = {
  "security entry": ShieldCheck,
  registration: ClipboardCheck,
  "gown kit": GraduationCap,
  breakfast: Coffee,
  "auditorium entry": DoorOpen,
  lunch: Utensils,
};

const renderPanelStatusValue = (status: string) => {
  const value = status.trim();
  if (!value) {
    return <span className="text-[10px] font-medium text-slate-400">—</span>;
  }

  const mapped = STATUS_YES_NO_MAP[value.toLowerCase()];

  if (mapped === "Yes") {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#15803d]">
        <Check className="h-3 w-3 stroke-[2.5]" />
        <span>Yes</span>
      </span>
    );
  }

  if (mapped === "No") {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#dc2626]">
        <X className="h-3 w-3 stroke-[2.4]" />
        <span>No</span>
      </span>
    );
  }

  return <span className="text-[10px] font-semibold text-slate-700">{value}</span>;
};

const resolveGuests = (student: StudentDetailRecord): StudentGuestRecord[] => {
  if (Array.isArray(student.guests)) {
    return student.guests;
  }
  const mappedGuest =
    STATUS_YES_NO_MAP[student.guest_status.trim().toLowerCase()];
  return mappedGuest === "Yes" ? DEFAULT_MOCK_GUESTS : [];
};

const resolveAllocationField = (
  allocation: StudentAllocationDetails | undefined,
  key: keyof StudentAllocationDetails,
  fallback: string,
): { value: string; isEmpty: boolean } => {
  if (!allocation || allocation[key] === undefined) {
    return { value: fallback, isEmpty: false };
  }
  const trimmed = String(allocation[key] ?? "").trim();
  if (!trimmed) {
    return { value: "Not Assigned", isEmpty: true };
  }
  return { value: trimmed, isEmpty: false };
};

const DEFAULT_OPEN_SECTIONS = {
  contact: true,
  status: true,
  guests: true,
  allocation: true,
  fulfilment: true,
};

interface StudentDetailContentProps {
  student: StudentDetailRecord;
  photoUrl: string | null;
  isLoadingPhoto: boolean;
  photoLoadFailed: boolean;
  onPhotoError?: () => void;
  onDownloadGuestPass?: (
    student: StudentDetailRecord,
    guest: StudentGuestRecord,
    guestIndex: number,
  ) => Promise<void> | void;
  onDownloadSelfPass?: (
    student: StudentDetailRecord,
  ) => Promise<void> | void;
}

function StudentDetailContent({
  student,
  photoUrl,
  isLoadingPhoto,
  photoLoadFailed,
  onPhotoError,
  onDownloadGuestPass,
  onDownloadSelfPass,
}: StudentDetailContentProps) {
  const [openSections, setOpenSections] = useState(DEFAULT_OPEN_SECTIONS);
  const [failedGuestPhotoIds, setFailedGuestPhotoIds] = useState<
    Record<string, boolean>
  >({});
  const [downloadingGuestId, setDownloadingGuestId] = useState<string | null>(
    null,
  );
  const [isDownloadingSelfPass, setIsDownloadingSelfPass] = useState(false);

  const authState = useSelector((state: RootState) => state.authSlice);
  const { token, userid, emp_id, userDetails } = authState;
  const effectiveUserId =
    userid || userDetails?.userId || userDetails?.userRefId || emp_id || "";

  const [activeHistoryTab, setActiveHistoryTab] =
    useState<StudentHistoryKind | null>(null);
  const [renderedHistoryTab, setRenderedHistoryTab] =
    useState<StudentHistoryKind | null>(null);

  const [paymentSummary, setPaymentSummary] = useState<PaymentHistorySummary>(
    EMPTY_PAYMENT_HISTORY_SUMMARY,
  );
  const [paymentAttempts, setPaymentAttempts] = useState<
    NormalizedPaymentAttempt[]
  >([]);
  const [isLoadingPayment, setIsLoadingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const paymentRequestIdRef = useRef(0);
  const inFlightPaymentStudentIdRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      paymentRequestIdRef.current += 1;
    };
  }, []);

  const faceAttempts = useMemo(
    () =>
      getStudentFaceVerificationHistory({
        student_id: student.student_id,
        registration_no: student.registration_no,
        photo_verification_status: student.photo_verification_status,
        payment_status: student.payment_status,
      }),
    [
      student.student_id,
      student.registration_no,
      student.photo_verification_status,
      student.payment_status,
    ],
  );

  const loadPaymentHistory = useCallback(async () => {
    const targetStudentId = String(student.student_id ?? "").trim();
    if (!targetStudentId) {
      setPaymentError("Student ID is unavailable for payment history.");
      setPaymentSummary(EMPTY_PAYMENT_HISTORY_SUMMARY);
      setPaymentAttempts([]);
      return;
    }
    if (!effectiveUserId) {
      setPaymentError("Logged-in user ID is unavailable.");
      setPaymentSummary(EMPTY_PAYMENT_HISTORY_SUMMARY);
      setPaymentAttempts([]);
      return;
    }

    if (inFlightPaymentStudentIdRef.current === targetStudentId) {
      return;
    }

    const requestId = ++paymentRequestIdRef.current;
    inFlightPaymentStudentIdRef.current = targetStudentId;

    setPaymentSummary(EMPTY_PAYMENT_HISTORY_SUMMARY);
    setPaymentAttempts([]);
    setPaymentError(null);
    setIsLoadingPayment(true);

    try {
      const response = await getPaymentHistory(
        {
          userid: effectiveUserId,
          studentid: targetStudentId,
        },
        token || undefined,
      );
      if (paymentRequestIdRef.current !== requestId) return;

      const parsed = parsePaymentHistoryResponse(response);
      setPaymentSummary(parsed.dashboard);
      setPaymentAttempts(parsed.attempts);
    } catch (err) {
      if (paymentRequestIdRef.current !== requestId) return;
      const errMsg =
        err instanceof Error ? err.message : "Failed to load payment history.";
      setPaymentError(errMsg);
      setPaymentSummary(EMPTY_PAYMENT_HISTORY_SUMMARY);
      setPaymentAttempts([]);
      message.error(errMsg);
    } finally {
      if (inFlightPaymentStudentIdRef.current === targetStudentId) {
        inFlightPaymentStudentIdRef.current = null;
      }
      if (paymentRequestIdRef.current === requestId) {
        setIsLoadingPayment(false);
      }
    }
  }, [student.student_id, effectiveUserId, token]);

  const handleToggleHistoryTab = useCallback(
    (tab: StudentHistoryKind) => {
      if (activeHistoryTab === tab) {
        setActiveHistoryTab(null);
        return;
      }
      setRenderedHistoryTab(tab);
      setActiveHistoryTab(tab);
      if (tab === "payment") {
        void loadPaymentHistory();
      }
    },
    [activeHistoryTab, loadPaymentHistory],
  );

  const handleGuestPassDownload = async (
    guest: StudentGuestRecord,
    guestIndex: number,
  ) => {
    if (downloadingGuestId !== null) return;
    setDownloadingGuestId(guest.id);
    try {
      if (onDownloadGuestPass) {
        await onDownloadGuestPass(student, guest, guestIndex);
      } else {
        const filename = await downloadMockGuestPass(
          student,
          guest,
          guestIndex,
        );
        message.success(
          `Downloaded Guest Pass for ${guest.guest_name || `Guest ${guestIndex + 1}`} (${filename})`,
        );
      }
    } catch (err) {
      message.error(
        err instanceof Error ? err.message : "Failed to download Guest Pass.",
      );
    } finally {
      setDownloadingGuestId(null);
    }
  };

  const handleSelfPassDownload = async () => {
    if (isDownloadingSelfPass) return;
    setIsDownloadingSelfPass(true);
    try {
      if (onDownloadSelfPass) {
        await onDownloadSelfPass(student);
      } else {
        const filename = await downloadMockSelfPass(student);
        message.success(
          `Downloaded Self Pass for ${student.student_name || student.student_id} (${filename})`,
        );
      }
    } catch (err) {
      message.error(
        err instanceof Error ? err.message : "Failed to download Self Pass.",
      );
    } finally {
      setIsDownloadingSelfPass(false);
    }
  };

  const toggleSection = (key: keyof typeof openSections) => {
    setOpenSections((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const guestRecords = resolveGuests(student);
  const fulfilmentStages =
    student.event_fulfilment && student.event_fulfilment.length > 0
      ? student.event_fulfilment
      : DEFAULT_EVENT_FULFILMENT;

  const seatField = resolveAllocationField(
    student.allocation,
    "seat_no",
    DEFAULT_MOCK_ALLOCATION.seat_no,
  );
  const certBundleField = resolveAllocationField(
    student.allocation,
    "certificate_bundle_id",
    DEFAULT_MOCK_ALLOCATION.certificate_bundle_id,
  );
  const bundleField = resolveAllocationField(
    student.allocation,
    "bundle_id",
    DEFAULT_MOCK_ALLOCATION.bundle_id,
  );
  const facultyField = resolveAllocationField(
    student.allocation,
    "faculty_assigned",
    DEFAULT_MOCK_ALLOCATION.faculty_assigned,
  );

  return (
    <div className="-m-5 min-h-full bg-[#f8fafc] p-5 font-sans">
      <div className="space-y-3.5">
        {/* Hero Profile Card */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0c275a] via-[#123986] to-[#1a4dc7] text-white shadow-md">
          <GraduationCap
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 right-4 h-28 w-28 text-white/[0.08]"
          />
          <div className="relative flex items-center gap-4 p-4">
            <div className="flex h-24 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-white/85 bg-[#dbeafe] shadow-md">
              {isLoadingPhoto ? (
                <div
                  role="status"
                  aria-label="Loading student photo"
                  className="flex flex-col items-center justify-center gap-1.5 text-[#00458f]"
                >
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span className="text-[10px] font-semibold">Loading...</span>
                </div>
              ) : photoUrl && !photoLoadFailed ? (
                <img
                  src={photoUrl}
                  alt={
                    student.student_name || student.student_id || "Student photo"
                  }
                  className="h-full w-full object-cover object-top"
                  onError={onPhotoError}
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-1 px-2 text-center text-[#334155]">
                  <User className="h-8 w-8 text-[#334155]/75" />
                  <span className="text-[9.5px] font-semibold leading-tight text-[#334155]/85">
                    Photo Not Available
                  </span>
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h4 className="m-0 truncate text-[14px] font-bold tracking-tight text-white">
                {student.student_name || "—"}
              </h4>
              <p className="m-0 mt-1 line-clamp-2 text-[10px] font-medium text-blue-100/95">
                {student.programme_name &&
                student.programme_name !== student.degree
                  ? [student.degree, student.programme_name]
                      .filter(Boolean)
                      .join(" · ")
                  : student.degree || student.programme_name || "—"}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {student.degree && (
                  <span className="inline-flex items-center rounded border border-white/15 bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                    Degree: {student.degree}
                  </span>
                )}
                <span className="inline-flex items-center rounded border border-white/15 bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                  Study mode: {student.study_mode || "—"}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 divide-x divide-white/15 border-t border-white/15 bg-[#091f49]/45">
            <div className="px-4 py-2.5">
              <span className="block text-[12px] font-semibold text-blue-100/90">
                Student ID
              </span>
              <span className="mt-0.5 block text-[10px] font-medium tracking-wide text-white tabular-nums">
                {student.student_id || "—"}
              </span>
            </div>
            <div className="min-w-0 px-4 py-2.5">
              <span className="block text-[12px] font-semibold text-blue-100/90">
                Register Number
              </span>
              <span className="mt-0.5 block truncate text-[10px] font-medium tracking-wide text-white tabular-nums">
                {student.registration_no || "—"}
              </span>
            </div>
          </div>
        </section>

        {/* 1. Contact Information */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
          <button
            type="button"
            aria-expanded={openSections.contact}
            onClick={() => toggleSection("contact")}
            className="flex w-full cursor-pointer items-center justify-between gap-3 bg-white px-4 py-3 text-left transition-colors hover:bg-slate-50/70"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#eff6ff] text-[#1d4ed8]">
                <Mail className="h-3.5 w-3.5" />
              </div>
              <h4 className="m-0 text-[12px] font-bold uppercase tracking-[0.05em] text-[#1e3a8a]">
                Contact Information
              </h4>
            </div>
            <ChevronDown
              className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                openSections.contact ? "rotate-180" : ""
              }`}
            />
          </button>
          {openSections.contact && (
            <div className="border-t border-slate-100 p-3.5">
              <dl className="m-0 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="flex items-start justify-between gap-2.5 rounded-xl bg-[#f8fafc] px-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <dt className="text-[12px] font-semibold text-slate-700">
                      Official Email
                    </dt>
                    <dd className="m-0 mt-1 break-all text-[10px] font-medium text-slate-600">
                      {student.official_email || "—"}
                    </dd>
                  </div>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-blue-100 bg-[#eff6ff]/70 text-[#2563eb]">
                    <Mail className="h-3.5 w-3.5" />
                  </span>
                </div>
                <div className="flex items-start justify-between gap-2.5 rounded-xl bg-[#f8fafc] px-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <dt className="text-[12px] font-semibold text-slate-700">
                      Personal Email
                    </dt>
                    <dd className="m-0 mt-1 break-all text-[10px] font-medium text-slate-600">
                      {student.personal_email || "—"}
                    </dd>
                  </div>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-blue-100 bg-[#eff6ff]/70 text-[#2563eb]">
                    <Mail className="h-3.5 w-3.5" />
                  </span>
                </div>
                <div className="flex items-start justify-between gap-2.5 rounded-xl bg-[#f8fafc] px-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <dt className="text-[12px] font-semibold text-slate-700">
                      Mobile Number
                    </dt>
                    <dd className="m-0 mt-1 text-[10px] font-medium text-slate-600 tabular-nums">
                      {student.mobile_number || "—"}
                    </dd>
                  </div>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-blue-100 bg-[#eff6ff]/70 text-[#2563eb]">
                    <Phone className="h-3.5 w-3.5" />
                  </span>
                </div>
                <div className="flex items-start justify-between gap-2.5 rounded-xl bg-[#f8fafc] px-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <dt className="text-[12px] font-semibold text-slate-700">
                      WhatsApp Number
                    </dt>
                    <dd className="m-0 mt-1 text-[10px] font-medium text-slate-600 tabular-nums">
                      {student.whatsapp_number || "—"}
                    </dd>
                  </div>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-blue-100 bg-[#eff6ff]/70 text-[#2563eb]">
                    <MessageSquare className="h-3.5 w-3.5" />
                  </span>
                </div>
              </dl>
            </div>
          )}
        </section>

        {/* 2. Registration & Verification Status */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
          <button
            type="button"
            aria-expanded={openSections.status}
            onClick={() => toggleSection("status")}
            className="flex w-full cursor-pointer items-center justify-between gap-3 bg-white px-4 py-3 text-left transition-colors hover:bg-slate-50/70"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#eff6ff] text-[#1d4ed8]">
                <ShieldCheck className="h-3.5 w-3.5" />
              </div>
              <h4 className="m-0 text-[12px] font-bold uppercase tracking-[0.05em] text-[#1e3a8a]">
                Registration &amp; Verification Status
              </h4>
            </div>
            <ChevronDown
              className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                openSections.status ? "rotate-180" : ""
              }`}
            />
          </button>
          {openSections.status && (
            <div className="border-t border-slate-100 p-3.5">
              <dl className="m-0 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                <div className="rounded-xl bg-[#f8fafc] px-3 py-2.5">
                  <dt className="text-[12px] font-semibold text-slate-700">
                    Photo
                  </dt>
                  <dd className="m-0 mt-1">
                    {renderPanelStatusValue(student.photo_status)}
                  </dd>
                </div>
                <div className="rounded-xl bg-[#f8fafc] px-3 py-2.5">
                  <dt className="text-[12px] font-semibold text-slate-700">
                    Login
                  </dt>
                  <dd className="m-0 mt-1">
                    {renderPanelStatusValue(student.login_status)}
                  </dd>
                </div>
                <button
                  type="button"
                  aria-expanded={activeHistoryTab === "face"}
                  onClick={() => handleToggleHistoryTab("face")}
                  className={`cursor-pointer rounded-xl border px-3 py-2.5 text-left transition ${
                    activeHistoryTab === "face"
                      ? "border-[#2563eb] bg-[#eff6ff] ring-1 ring-[#2563eb]/20"
                      : "border-transparent bg-[#f8fafc] hover:border-[#93c5fd] hover:bg-[#f0f7ff]"
                  }`}
                >
                  <dt className="flex items-center justify-between gap-1 text-[12px] font-semibold text-slate-700">
                    <span>Face verified</span>
                    <History
                      className={`h-3 w-3 shrink-0 ${
                        activeHistoryTab === "face"
                          ? "text-[#1d4ed8]"
                          : "text-slate-400"
                      }`}
                    />
                  </dt>
                  <dd className="m-0 mt-1">
                    {renderPanelStatusValue(student.photo_verification_status)}
                  </dd>
                </button>
                <button
                  type="button"
                  aria-expanded={activeHistoryTab === "payment"}
                  onClick={() => handleToggleHistoryTab("payment")}
                  className={`cursor-pointer rounded-xl border px-3 py-2.5 text-left transition ${
                    activeHistoryTab === "payment"
                      ? "border-[#2563eb] bg-[#eff6ff] ring-1 ring-[#2563eb]/20"
                      : "border-transparent bg-[#f8fafc] hover:border-[#93c5fd] hover:bg-[#f0f7ff]"
                  }`}
                >
                  <dt className="flex items-center justify-between gap-1 text-[12px] font-semibold text-slate-700">
                    <span>Payment</span>
                    <History
                      className={`h-3 w-3 shrink-0 ${
                        activeHistoryTab === "payment"
                          ? "text-[#1d4ed8]"
                          : "text-slate-400"
                      }`}
                    />
                  </dt>
                  <dd className="m-0 mt-1">
                    {renderPanelStatusValue(student.payment_status)}
                  </dd>
                </button>
                <div className="rounded-xl bg-[#f8fafc] px-3 py-2.5">
                  <dt className="text-[12px] font-semibold text-slate-700">
                    Guest
                  </dt>
                  <dd className="m-0 mt-1">
                    {renderPanelStatusValue(student.guest_status)}
                  </dd>
                </div>
                <div className="rounded-xl bg-[#f8fafc] px-3 py-2.5">
                  <dt className="text-[12px] font-semibold text-slate-700">
                    Queries raised
                  </dt>
                  <dd className="m-0 mt-1 text-[10px] font-semibold text-[#1e3a8a] tabular-nums">
                    {student.queries_raised_count ?? 0}
                  </dd>
                </div>
              </dl>

              <div
                className={`grid transition-all duration-300 ease-in-out ${
                  activeHistoryTab
                    ? "mt-3 grid-rows-[1fr] opacity-100"
                    : "mt-0 grid-rows-[0fr] opacity-0 pointer-events-none"
                }`}
              >
                <div className="overflow-hidden">
                  {renderedHistoryTab && (
                    <VerificationPaymentHistoryPanel
                      kind={renderedHistoryTab}
                      studentId={student.student_id}
                      registrationNo={student.registration_no}
                      faceAttempts={faceAttempts}
                      paymentAttempts={paymentAttempts}
                      paymentSummary={paymentSummary}
                      isLoading={
                        renderedHistoryTab === "payment"
                          ? isLoadingPayment
                          : false
                      }
                      error={
                        renderedHistoryTab === "payment" ? paymentError : null
                      }
                      onRetry={
                        renderedHistoryTab === "payment"
                          ? () => void loadPaymentHistory()
                          : undefined
                      }
                    />
                  )}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 3. Guest Details and Pass */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
          <button
            type="button"
            aria-expanded={openSections.guests}
            onClick={() => toggleSection("guests")}
            className="flex w-full cursor-pointer items-center justify-between gap-3 bg-white px-4 py-3 text-left transition-colors hover:bg-slate-50/70"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#eff6ff] text-[#1d4ed8]">
                <Users className="h-3.5 w-3.5" />
              </div>
              <h4 className="m-0 text-[12px] font-bold uppercase tracking-[0.05em] text-[#1e3a8a]">
                Guest Details and Pass
              </h4>
            </div>
            <ChevronDown
              className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                openSections.guests ? "rotate-180" : ""
              }`}
            />
          </button>
          {openSections.guests && (
            <div className="border-t border-slate-100 p-3.5">
              {guestRecords.length > 0 ? (
                <div className="space-y-2.5">
                  {guestRecords.map((guest, index) => {
                    const showPhoto =
                      Boolean(guest.guest_photo) &&
                      !failedGuestPhotoIds[guest.id];
                    return (
                      <div
                        key={guest.id}
                        className="rounded-xl border border-slate-200/80 bg-[#f8fafc] p-2.5 sm:p-3"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-12 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-[#dbeafe]">
                            {showPhoto ? (
                              <img
                                src={guest.guest_photo}
                                alt={guest.guest_name || `Guest ${index + 1}`}
                                className="h-full w-full object-cover object-top"
                                onError={() =>
                                  setFailedGuestPhotoIds((prev) => ({
                                    ...prev,
                                    [guest.id]: true,
                                  }))
                                }
                              />
                            ) : (
                              <div className="flex flex-col items-center justify-center px-1 text-center text-[#334155]">
                                <User className="h-5 w-5 text-[#1e3a8a]/75" />
                              </div>
                            )}
                          </div>

                          <div className="grid min-w-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
                            <div className="min-w-0">
                              <span className="block text-[12px] font-semibold text-slate-700">
                                Guest Name
                              </span>
                              <span className="mt-0.5 block truncate text-[10px] font-medium text-slate-600">
                                {guest.guest_name || "—"}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <span className="block text-[12px] font-semibold text-slate-700">
                                Relationship
                              </span>
                              <span className="mt-0.5 inline-flex items-center rounded-[4px] border border-[#bfdbfe] bg-[#eff6ff] px-2 py-0.5 text-[10px] font-semibold text-[#1d4ed8]">
                                {guest.relationship || "—"}
                              </span>
                            </div>
                          </div>
                        </div>

                        <dl className="m-0 mt-2.5 grid grid-cols-1 gap-2 border-t border-slate-200/70 pt-2 sm:grid-cols-2">
                          <div className="rounded-lg border border-slate-200/70 bg-white px-2.5 py-2">
                            <dt className="text-[12px] font-semibold text-slate-700">
                              Phone Number
                            </dt>
                            <dd className="m-0 mt-0.5 text-[10px] font-medium text-slate-600 tabular-nums">
                              {guest.phone_number || "—"}
                            </dd>
                          </div>
                          <div className="rounded-lg border border-slate-200/70 bg-white px-2.5 py-2">
                            <dt className="text-[12px] font-semibold text-slate-700">
                              Aadhaar Number
                            </dt>
                            <dd className="m-0 mt-0.5 text-[10px] font-medium text-slate-600 tabular-nums">
                              {guest.aadhaar_number || "—"}
                            </dd>
                          </div>
                        </dl>

                        <div className="mt-2 flex items-center justify-end border-t border-slate-200/60 pt-2">
                          <button
                            type="button"
                            disabled={downloadingGuestId === guest.id}
                            onClick={() =>
                              void handleGuestPassDownload(guest, index)
                            }
                            className="inline-flex h-6.5 cursor-pointer items-center justify-center gap-1 rounded-[4px] border border-[#bfdbfe] bg-white px-2.5 text-[10px] font-semibold text-[#1d4ed8] transition hover:bg-[#eff6ff] disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {downloadingGuestId === guest.id ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Download className="h-3 w-3" />
                            )}
                            <span>Download Guest Pass</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 bg-[#f8fafc] px-4 py-4 text-center text-[10px] font-medium text-slate-500">
                  No guest records available for this graduate.
                </div>
              )}

              {/* Divider */}
              <div
                role="separator"
                className="my-3 border-t border-slate-200/80"
              />

              {/* Self Pass Section */}
              <div className="flex flex-col gap-2 rounded-xl border border-[#bfdbfe]/80 bg-[#eff6ff]/60 p-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#00458f] text-white">
                    <TicketCheck className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0">
                    <h5 className="m-0 text-[12px] font-bold text-[#0f172a]">
                      Self Pass
                    </h5>
                    <p className="m-0 mt-0.5 truncate text-[10px] font-medium text-slate-600">
                      {student.student_name || "Graduate"} (
                      {student.registration_no || student.student_id || "—"})
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isDownloadingSelfPass}
                  onClick={() => void handleSelfPassDownload()}
                  className="inline-flex h-7 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-[4px] bg-[#00458f] px-2.5 text-[10px] font-semibold text-white shadow-2xs transition hover:bg-[#003570] disabled:cursor-not-allowed disabled:opacity-60 self-end sm:self-auto"
                >
                  {isDownloadingSelfPass ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Download className="h-3 w-3" />
                  )}
                  <span>Download Self Pass</span>
                </button>
              </div>
            </div>
          )}
        </section>

        {/* 4. Seat and Bundle Allocation Details */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
          <button
            type="button"
            aria-expanded={openSections.allocation}
            onClick={() => toggleSection("allocation")}
            className="flex w-full cursor-pointer items-center justify-between gap-3 bg-white px-4 py-3 text-left transition-colors hover:bg-slate-50/70"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#eff6ff] text-[#1d4ed8]">
                <Armchair className="h-3.5 w-3.5" />
              </div>
              <h4 className="m-0 text-[12px] font-bold uppercase tracking-[0.05em] text-[#1e3a8a]">
                Seat and Bundle Allocation Details
              </h4>
            </div>
            <ChevronDown
              className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                openSections.allocation ? "rotate-180" : ""
              }`}
            />
          </button>
          {openSections.allocation && (
            <div className="border-t border-slate-100 p-3.5">
              <dl className="m-0 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="flex items-start justify-between gap-2.5 rounded-xl bg-[#f8fafc] px-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <dt className="text-[12px] font-semibold text-slate-700">
                      Seat No
                    </dt>
                    <dd
                      className={`m-0 mt-1 text-[10px] tabular-nums ${
                        seatField.isEmpty
                          ? "text-slate-400 font-medium"
                          : "font-medium text-slate-600"
                      }`}
                    >
                      {seatField.value}
                    </dd>
                  </div>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-blue-100 bg-[#eff6ff]/70 text-[#2563eb]">
                    <Armchair className="h-3.5 w-3.5" />
                  </span>
                </div>

                <div className="flex items-start justify-between gap-2.5 rounded-xl bg-[#f8fafc] px-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <dt className="text-[12px] font-semibold text-slate-700">
                      Certificate Bundle ID
                    </dt>
                    <dd
                      className={`m-0 mt-1 break-all text-[10px] tabular-nums ${
                        certBundleField.isEmpty
                          ? "text-slate-400 font-medium"
                          : "font-medium text-slate-600"
                      }`}
                    >
                      {certBundleField.value}
                    </dd>
                  </div>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-blue-100 bg-[#eff6ff]/70 text-[#2563eb]">
                    <Package className="h-3.5 w-3.5" />
                  </span>
                </div>

                <div className="flex items-start justify-between gap-2.5 rounded-xl bg-[#f8fafc] px-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <dt className="text-[12px] font-semibold text-slate-700">
                      Bundle ID
                    </dt>
                    <dd
                      className={`m-0 mt-1 break-all text-[10px] tabular-nums ${
                        bundleField.isEmpty
                          ? "text-slate-400 font-medium"
                          : "font-medium text-slate-600"
                      }`}
                    >
                      {bundleField.value}
                    </dd>
                  </div>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-blue-100 bg-[#eff6ff]/70 text-[#2563eb]">
                    <Package className="h-3.5 w-3.5" />
                  </span>
                </div>

                <div className="flex items-start justify-between gap-2.5 rounded-xl bg-[#f8fafc] px-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <dt className="text-[12px] font-semibold text-slate-700">
                      Faculty Assigned
                    </dt>
                    <dd
                      className={`m-0 mt-1 text-[10px] ${
                        facultyField.isEmpty
                          ? "text-slate-400 font-medium"
                          : "font-medium text-slate-600"
                      }`}
                    >
                      {facultyField.value}
                    </dd>
                  </div>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-blue-100 bg-[#eff6ff]/70 text-[#2563eb]">
                    <UserCheck className="h-3.5 w-3.5" />
                  </span>
                </div>
              </dl>
            </div>
          )}
        </section>

        {/* 5. Event Fulfilment */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
          <button
            type="button"
            aria-expanded={openSections.fulfilment}
            onClick={() => toggleSection("fulfilment")}
            className="flex w-full cursor-pointer items-center justify-between gap-3 bg-white px-4 py-3 text-left transition-colors hover:bg-slate-50/70"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#eff6ff] text-[#1d4ed8]">
                <CalendarCheck2 className="h-3.5 w-3.5" />
              </div>
              <h4 className="m-0 text-[12px] font-bold uppercase tracking-[0.05em] text-[#1e3a8a]">
                Event Fulfilment
              </h4>
            </div>
            <ChevronDown
              className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                openSections.fulfilment ? "rotate-180" : ""
              }`}
            />
          </button>
          {openSections.fulfilment && (
            <div className="border-t border-slate-100 p-3.5">
              <ol className="m-0 list-none space-y-2 p-0">
                {fulfilmentStages.map((stage, index) => {
                  const EventIcon =
                    EVENT_ICON_MAP[stage.event_name.trim().toLowerCase()] ??
                    CheckCircle2;
                  const isCompleted = stage.status === "Completed";
                  const isLast = index === fulfilmentStages.length - 1;

                  return (
                    <li
                      key={stage.id}
                      className="relative flex items-stretch gap-3"
                    >
                      <div className="relative flex flex-col items-center">
                        <span
                          className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${
                            isCompleted
                              ? "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]"
                              : "border-slate-200 bg-slate-50 text-slate-500"
                          }`}
                        >
                          <EventIcon className="h-3.5 w-3.5" />
                        </span>
                        {!isLast && (
                          <span
                            aria-hidden="true"
                            className="mt-1 h-full w-px bg-slate-200"
                          />
                        )}
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col gap-1.5 rounded-xl border border-slate-200/75 bg-[#f8fafc] px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0 flex-1">
                          <span className="block truncate text-[12px] font-semibold text-slate-700">
                            {stage.event_name}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-2.5">
                          {isCompleted ? (
                            <span className="inline-flex items-center gap-1 rounded border border-[#bbf7d0] bg-[#f0fdf4] px-2 py-0.5 text-[10px] font-semibold text-[#15803d] whitespace-nowrap">
                              <Check className="h-3 w-3 stroke-[2.5]" />
                              <span>Completed</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 whitespace-nowrap">
                              {stage.status}
                            </span>
                          )}

                          <span className="inline-flex min-w-[64px] items-center justify-end gap-1 text-[10px] font-medium text-slate-600 tabular-nums whitespace-nowrap">
                            <Clock className="h-3 w-3 text-slate-400" />
                            <span>{stage.time || "—"}</span>
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export function StudentRegistrationDetailPanel({
  student,
  onClose,
  photoUrl = null,
  isLoadingPhoto = false,
  photoLoadFailed = false,
  onPhotoError,
  footerExtra,
  onDownloadGuestPass,
  onDownloadSelfPass,
}: StudentRegistrationDetailPanelProps) {
  return (
    <CustomPanel
      isOpen={Boolean(student)}
      onClose={onClose}
      title={
        student
          ? `${student.student_name || "Student"} (${student.student_id})`
          : "Student Details"
      }
      headerTitle={
        student ? (
          <div className="min-w-0 font-sans">
            <p className="m-0 text-[10px] font-bold uppercase tracking-[0.08em] text-[#1d4ed8]">
              Student Registration Profile
            </p>
            <h3 className="m-0 mt-0.5 truncate text-sm font-bold text-[#0f172a]">
              {student.student_name || "Student Details"}
            </h3>
          </div>
        ) : undefined
      }
      footerExtra={footerExtra}
      width={520}
      cancelLabel="Close"
    >
      {student && (
        <StudentDetailContent
          key={student.student_id}
          student={student}
          photoUrl={photoUrl}
          isLoadingPhoto={isLoadingPhoto}
          photoLoadFailed={photoLoadFailed}
          onPhotoError={onPhotoError}
          onDownloadGuestPass={onDownloadGuestPass}
          onDownloadSelfPass={onDownloadSelfPass}
        />
      )}
    </CustomPanel>
  );
}

export default StudentRegistrationDetailPanel;
