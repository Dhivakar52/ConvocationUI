import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ComponentType,
} from "react";
import { useSelector } from "react-redux";
import {
  // ClipboardCheck,
  CreditCard,
  SquareChartGantt,
  LogIn,
  Menu,
  // MoreVertical,
  // RefreshCw,
  ScanFace,
  TicketCheck,
  UserPlus,
  Users,
} from "lucide-react";
import type { RootState } from "../../../redux/store";
import { getConvocationDashboard } from "../../../services/servicesApi";
import {
  StandardModuleTable,
  type ModuleFilterField,
} from "../../../common/StandardModuleTable";
import type { ColumnDef } from "../../../common/Datatable";
import { ActionMenu } from "../../../common/ActionMenu";
import CustomPanel from "../../../common/CustomPanel";
// import { COLOR } from "../../../utils/colors";
import { exportToXlsx } from "../../utils/excel";
import { REGISTRATION_MOCK_DATA } from "./registrationMockData";

const USE_REGISTRATION_MOCK_DATA = true;

export interface RegistrationDashboardKpi {
  total_students: number;
  total_successfully_login_students: number;
  total_face_verified: number;
  total_success_payment: number;
  total_registered_students: number;
  total_guests: number;
  total_pass_generated: number;
}

export interface RegistrationStudentRow {
  student_id: string;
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
}

export interface RegistrationDashboardApiResponse {
  dashboard?: Partial<RegistrationDashboardKpi> & Record<string, unknown>;
  student_grid?: Record<string, unknown>[];
  [key: string]: unknown;
}

export interface RegistrationDashboardPageProps {
  data?: RegistrationDashboardApiResponse;
}

interface KpiCardConfig {
  key: keyof RegistrationDashboardKpi;
  title: string;
  icon: ComponentType<{ className?: string; size?: number }>;
  accentColor: string;
  cardBorderLeft: string;
  softBg: string;
}

const KPI_CARDS: KpiCardConfig[] = [
  // {
  //   key: "total_students",
  //   title: "Total Students",
  //   icon: Users,
  //   accentColor: COLOR.darkBlue,
  //   cardBorderLeft: "#0ea5e9",
  //   softBg: "#eff6ff",
  // },
  {
    key: "total_successfully_login_students",
    title: "Successful Login",
    icon: LogIn,
    accentColor: "#2563eb",
    cardBorderLeft: "#0ea5e9",
    softBg: "#eff6ff",
  },
  {
    key: "total_face_verified",
    title: "Face Verified",
    icon: ScanFace,
    accentColor: "#059669",
    cardBorderLeft: "#0ea5e9",
    softBg: "#ecfdf5",
  },
  {
    key: "total_success_payment",
    title: "Payment Completed",
    icon: CreditCard,
    accentColor: "#15803d",
    cardBorderLeft: "#16a34a",
    softBg: "#f0fdf4",
  },
  // {
  //   key: "total_registered_students",
  //   title: "Registered Students",
  //   icon: ClipboardCheck,
  //   accentColor: "#0284c7",
  //   cardBorderLeft: "#f97316",
  //   softBg: "#f0f9ff",
  // },
  {
    key: "total_guests",
    title: "Guests Added",
    icon: UserPlus,
    accentColor: "#d97706",
    cardBorderLeft: "#f97316",
    softBg: "#fff7ed",
  },
  {
    key: "total_pass_generated",
    title: "Pass Generated",
    icon: TicketCheck,

    accentColor: "#d97706",
    cardBorderLeft: "#f97316",
    softBg: "#fff7ed",
  },
];

const EMPTY_KPI: RegistrationDashboardKpi = {
  total_students: 0,
  total_successfully_login_students: 0,
  total_face_verified: 0,
  total_success_payment: 0,
  total_registered_students: 0,
  total_guests: 0,
  total_pass_generated: 0,
};

const readNumber = (record: Record<string, unknown>, key: string): number => {
  const value = Number(record[key]);
  return Number.isFinite(value) && value >= 0 ? value : 0;
};

const readText = (
  record: Record<string, unknown>,
  keys: string[],
): string => {
  for (const key of keys) {
    const val = record[key];
    if (val !== undefined && val !== null && String(val).trim() !== "") {
      return String(val).trim();
    }
  }
  return "";
};

const parseDashboardKpi = (raw: unknown): RegistrationDashboardKpi => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return EMPTY_KPI;
  }
  const source = raw as Record<string, unknown>;
  const dash =
    source.dashboard &&
      typeof source.dashboard === "object" &&
      !Array.isArray(source.dashboard)
      ? (source.dashboard as Record<string, unknown>)
      : source;

  return {
    total_students: readNumber(dash, "total_students"),
    total_successfully_login_students: readNumber(
      dash,
      "total_successfully_login_students",
    ),
    total_face_verified: readNumber(dash, "total_face_verified"),
    total_success_payment: readNumber(dash, "total_success_payment"),
    total_registered_students: readNumber(dash, "total_registered_students"),
    total_guests: readNumber(dash, "total_guests"),
    total_pass_generated: readNumber(dash, "total_pass_generated"),
  };
};

const parseStudentGrid = (raw: unknown): RegistrationStudentRow[] => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return [];
  }
  const source = raw as Record<string, unknown>;
  const rows = Array.isArray(source.student_grid) ? source.student_grid : [];

  return rows
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item, idx) => ({
      student_id: readText(item, ["student_id", "stud_id", "reg_no", "register_no"]) || String(idx + 1),
      student_name: readText(item, ["student_name", "name"]),
      official_email: readText(item, ["official_email", "officialmail_id", "email"]),
      mobile_number: readText(item, ["mobile_number", "mobile_no", "mobile"]),
      whatsapp_number: readText(item, ["whatsapp_number", "whatsapp_no", "whatsapp"]),
      personal_email: readText(item, ["personal_email", "personalmail_id"]),
      degree: readText(item, ["degree", "stud_degree", "deg_name"]),
      programme_name: readText(item, ["programme_name", "program_name", "stud_program", "program"]),
      study_mode: readText(item, ["study_mode", "degree_mode", "mode"]),
      receive_type: readText(item, ["receive_type", "grad_type", "graduation_type"]),
      login_status: readText(item, ["login_status"]),
      photo_status: readText(item, ["photo_status"]),
      photo_verification_status: readText(item, ["photo_verification_status", "face_verification_status"]),
      payment_status: readText(item, ["payment_status"]),
      guest_status: readText(item, ["guest_status"]),
      queries_raised_count: readNumber(item, "queries_raised_count"),
    }));
};

const getUniqueOptions = (
  rows: RegistrationStudentRow[],
  key: keyof RegistrationStudentRow,
): string[] =>
  Array.from(
    new Set(
      rows
        .map((row) => String(row[key] ?? "").trim())
        .filter((val) => val !== ""),
    ),
  ).sort((a, b) => a.localeCompare(b));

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

const YES_NO_FILTER_OPTIONS = [
  { label: "Yes", value: "Yes" },
  { label: "No", value: "No" },
];

const matchYesNoStatus = (value: unknown, filterValue: string): boolean => {
  const normalized = String(value ?? "").trim().toLowerCase();
  const mapped = STATUS_YES_NO_MAP[normalized] ?? String(value ?? "").trim();
  return mapped.toLowerCase() === filterValue.toLowerCase();
};

const renderStatusBadge = (status: string) => {
  const value = status.trim();
  if (!value) return <span className="text-slate-400">—</span>;

  const mapped = STATUS_YES_NO_MAP[value.toLowerCase()];

  if (mapped === "Yes") {
    return (
      <span className="inline-flex items-center rounded border border-[#bbf7d0] bg-[#f0fdf4] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803d] whitespace-nowrap">
        Yes
      </span>
    );
  }

  if (mapped === "No") {
    return (
      <span className="inline-flex items-center rounded border border-[#fecaca] bg-[#fef2f2] px-2.5 py-0.5 text-[11px] font-semibold text-[#b91c1c] whitespace-nowrap">
        No
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 whitespace-nowrap">
      {value}
    </span>
  );
};

export function RegistrationDashboardPage({
  data: propData,
}: RegistrationDashboardPageProps = {}) {
  const { token } = useSelector((state: RootState) => state.authSlice);
  const [kpi, setKpi] = useState<RegistrationDashboardKpi>(() =>
    propData ? parseDashboardKpi(propData) : EMPTY_KPI,
  );
  const [students, setStudents] = useState<RegistrationStudentRow[]>(() =>
    propData ? parseStudentGrid(propData) : [],
  );
  const [isLoading, setIsLoading] = useState<boolean>(
    !propData && !USE_REGISTRATION_MOCK_DATA,
  );
  const [error, setError] = useState<string | null>(null);
  const [selectedStudent, setSelectedStudent] =
    useState<RegistrationStudentRow | null>(null);

  const fetchDashboard = useCallback(async () => {
    if (propData || USE_REGISTRATION_MOCK_DATA) return;
    setIsLoading(true);
    setError(null);
    try {
      const response = await getConvocationDashboard(
        {
          convocID: "",
          gradTypeID: "",
          degID: "",
          statusID: "",
        },
        token || undefined,
      );
      setKpi(parseDashboardKpi(response));
      setStudents(parseStudentGrid(response));
    } catch (err) {
      setKpi(EMPTY_KPI);
      setStudents([]);
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load registration dashboard data.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [propData, token]);

  useEffect(() => {
    if (!propData && !USE_REGISTRATION_MOCK_DATA) {
      fetchDashboard();
    }
  }, [propData, fetchDashboard]);

  const effectiveSource =
    propData ?? (USE_REGISTRATION_MOCK_DATA ? REGISTRATION_MOCK_DATA : undefined);
  const activeKpi = effectiveSource ? parseDashboardKpi(effectiveSource) : kpi;
  const activeStudents = effectiveSource
    ? parseStudentGrid(effectiveSource)
    : students;

  const handleExportExcel = useCallback(() => {
    const headers = [
      "S.No",
      "Student ID",
      "Student Name",
      "Official Email",
      "Mobile Number",
      "WhatsApp Number",
      "Personal Email",
      "Degree",
      "Study Mode",
      "Login Status",
      "Photo Available",
      "Photo Verification",
      "Payment Status",
      "Guest Status",
      "No. of Queries Raised",
    ];

    const rows = activeStudents.map((row, index) => [
      index + 1,
      row.student_id,
      row.student_name,
      row.official_email,
      row.mobile_number,
      row.whatsapp_number,
      row.personal_email,
      row.degree,
      row.study_mode,
      STATUS_YES_NO_MAP[row.login_status.trim().toLowerCase()] ?? row.login_status,
      STATUS_YES_NO_MAP[row.photo_status.trim().toLowerCase()] ?? row.photo_status,
      STATUS_YES_NO_MAP[row.photo_verification_status.trim().toLowerCase()] ??
      row.photo_verification_status,
      STATUS_YES_NO_MAP[row.payment_status.trim().toLowerCase()] ?? row.payment_status,
      STATUS_YES_NO_MAP[row.guest_status.trim().toLowerCase()] ?? row.guest_status,
      row.queries_raised_count ?? 0,
    ]);

    exportToXlsx("Student_Data_Export", "Students", headers, rows);
  }, [activeStudents]);

  const filterFields = useMemo<ModuleFilterField[]>(
    () => [
      { label: "Degree", key: "degree", type: "select", options: getUniqueOptions(activeStudents, "degree") },
      { label: "Study Mode", key: "study_mode", type: "select", options: getUniqueOptions(activeStudents, "study_mode") },
      { label: "Login Status", key: "login_status", type: "select", options: YES_NO_FILTER_OPTIONS, match: matchYesNoStatus },
      { label: "Payment Status", key: "payment_status", type: "select", options: YES_NO_FILTER_OPTIONS, match: matchYesNoStatus },
      { label: "Photo Verification Status", key: "photo_verification_status", type: "select", options: YES_NO_FILTER_OPTIONS, match: matchYesNoStatus },
      { label: "Photo Available", key: "photo_status", type: "select", options: YES_NO_FILTER_OPTIONS, match: matchYesNoStatus },
      { label: "Guest Status", key: "guest_status", type: "select", options: YES_NO_FILTER_OPTIONS, match: matchYesNoStatus },
      {
        label: "No of Queries",
        key: "queries_raised_count",
        type: "select",
        options: [
          { label: "0", value: "0" },
          { label: "More than 0", value: "More than 0" },
        ],
        match: (value, filterValue) => {
          const count = Number(value ?? 0);
          if (filterValue === "0") return Number.isFinite(count) && count === 0;
          if (filterValue === "More than 0") return Number.isFinite(count) && count > 0;
          return true;
        },
      },
    ],
    [activeStudents],
  );

  const columns = useMemo<ColumnDef<RegistrationStudentRow>[]>(
    () => [
      {
        id: "sno",
        header: "S.No",
        enableSorting: false,
        enableHiding: false,
        width: 64,
        render: (_val, _row, index) => (
          <span className="text-slate-600 font-medium">{index + 1}</span>
        ),
      },
      {
        id: "student_id",
        accessorKey: "student_id",
        header: "Student ID",
        enableHiding: false,
        render: (_val, row) => (
          <span className="font-semibold text-[#00458f]">{row.student_id || "—"}</span>
        ),
      },
      {
        id: "student_name",
        accessorKey: "student_name",
        header: "Student Name",
        enableHiding: false,
        render: (_val, row) => (
          <strong className="text-slate-900">{row.student_name || "—"}</strong>
        ),
      },
      { id: "official_email", accessorKey: "official_email", header: "Official Email" },
      { id: "mobile_number", accessorKey: "mobile_number", header: "Mobile Number" },
      { id: "degree", accessorKey: "degree", header: "Degree" },
      { id: "study_mode", accessorKey: "study_mode", header: "Study Mode" },
      {
        id: "login_status",
        accessorKey: "login_status",
        header: "Login Status",
        align: "center",
        render: (_val, row) => renderStatusBadge(row.login_status),
      },
      {
        id: "photo_status",
        accessorKey: "photo_status",
        header: "Photo Available",
        align: "center",
        render: (_val, row) => renderStatusBadge(row.photo_status),
      },
      {
        id: "photo_verification_status",
        accessorKey: "photo_verification_status",
        header: "Photo Verification",
        align: "center",
        render: (_val, row) => renderStatusBadge(row.photo_verification_status),
      },
      {
        id: "payment_status",
        accessorKey: "payment_status",
        header: "Payment Status",
        align: "center",
        render: (_val, row) => renderStatusBadge(row.payment_status),
      },
      {
        id: "guest_status",
        accessorKey: "guest_status",
        header: "Guest Status",
        align: "center",
        render: (_val, row) => renderStatusBadge(row.guest_status),
      },
      {
        id: "queries_raised_count",
        accessorKey: "queries_raised_count",
        header: "No. of Queries Raised",
        align: "center",
        render: (_val, row) => (
          <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#eff6ff] px-2 text-[11.5px] font-semibold text-[#00458f] tabular-nums">
            {row.queries_raised_count ?? 0}
          </span>
        ),
      },
      {
        id: "action",
        header: "Action",
        enableSorting: false,
        enableHiding: false,
        meta: { type: "actions", sticky: "right" },
        width: 76,
        render: (_val, row) => (
          <ActionMenu<RegistrationStudentRow>
            item={row}
            triggerIcon={
              <Menu className="h-4 w-4 text-slate-600" strokeWidth={2} />
            }
            actions={[
              {
                label: "View",
                icon: <SquareChartGantt className="h-4 w-4 text-[#00458f]" />,
                onClick: (item) => setSelectedStudent(item),
              },
            ]}
          />
        ),
      },
    ],
    [],
  );

  return (
    <div className="w-full space-y-5 font-sans">
      <section className="flex flex-col gap-3  sm:flex-row sm:items-center sm:justify-between">
        <div>

          <h1 className="m-0 mt-0.5 text-lg font-bold tracking-tight text-[#0a192e] sm:text-xl">
            Registration Dashboard
          </h1>
          <p className="m-0 mt-0.5 text-xs text-slate-500">
            Student registration metrics and live status overview
          </p>
        </div>

        {/* {!propData && (
          <button
            type="button"
            disabled={isLoading}
            onClick={fetchDashboard}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
            {isLoading ? "Refreshing..." : "Refresh"}
          </button>
        )} */}
      </section>

      {/* {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchDashboard}
            className="rounded-md border border-rose-300 bg-white px-2.5 py-1 font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )} */}

      <section
        aria-label="Registration KPI metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
      >
        {KPI_CARDS.map((card) => {
          const CardIcon = card.icon;
          const count = activeKpi[card.key];
          return (
            <article
              key={card.key}
              style={{ borderLeftColor: card.cardBorderLeft }}
              className="group flex h-full items-center gap-4 rounded-2xl border border-l-[4px] border-slate-200/90 bg-white px-5 py-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105"
                style={{
                  backgroundColor: card.softBg,
                  color: card.accentColor,
                }}
              >
                <CardIcon size={22} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="m-0 truncate text-[12.5px] font-semibold text-slate-600">
                  {card.title}
                </p>
                <p className="m-0 mt-0.5 text-2xl font-bold leading-tight tracking-tight text-[#0a192e] tabular-nums">
                  {isLoading ? "—" : count.toLocaleString()}
                </p>
              </div>
            </article>
          );
        })}
      </section>

      <StandardModuleTable<RegistrationStudentRow>
        eyebrow="Event Operations"
        title="Student Registration Details"
        icon={Users}
        columns={columns}
        data={activeStudents}
        rowKey="student_id"
        isLoading={isLoading}
        searchPlaceholder="Search by Student ID, name, email, mobile..."
        searchKeys={[
          "student_id",
          "student_name",
          "official_email",
          "personal_email",
          "mobile_number",
          "whatsapp_number",
          "degree",
          "queries_raised_count",
        ]}
        filterFields={filterFields}
        itemLabel="students"
        emptyMessage="No student registration records found."
        pageSizeOptions={[10, 25, 50, 100]}
        onExport={handleExportExcel}
      />

      <CustomPanel
        isOpen={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title={
          selectedStudent
            ? `${selectedStudent.student_name || "Student"} (${selectedStudent.student_id})`
            : "Student Details"
        }
        width={560}
        cancelLabel="Close"
      >
        {selectedStudent && (
          <div className="space-y-5 text-xs">
            <section className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <h4 className="m-0 mb-3 text-[11px] font-bold uppercase tracking-wider text-[#00458f]">
                Personal &amp; Contact Information
              </h4>
              <dl className="m-0 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <dt className="text-[11px] text-slate-500">Student ID</dt>
                  <dd className="m-0 mt-0.5 font-semibold text-slate-900">
                    {selectedStudent.student_id || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500">Student Name</dt>
                  <dd className="m-0 mt-0.5 font-semibold text-slate-900">
                    {selectedStudent.student_name || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500">Official Email</dt>
                  <dd className="m-0 mt-0.5 break-all font-medium text-slate-800">
                    {selectedStudent.official_email || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500">Personal Email</dt>
                  <dd className="m-0 mt-0.5 break-all font-medium text-slate-800">
                    {selectedStudent.personal_email || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500">Mobile Number</dt>
                  <dd className="m-0 mt-0.5 font-medium text-slate-800">
                    {selectedStudent.mobile_number || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500">WhatsApp Number</dt>
                  <dd className="m-0 mt-0.5 font-medium text-slate-800">
                    {selectedStudent.whatsapp_number || "—"}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <h4 className="m-0 mb-3 text-[11px] font-bold uppercase tracking-wider text-[#00458f]">
                Academic Details
              </h4>
              <dl className="m-0 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <dt className="text-[11px] text-slate-500">Degree</dt>
                  <dd className="m-0 mt-0.5 font-semibold text-slate-900">
                    {selectedStudent.degree || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500">Study Mode</dt>
                  <dd className="m-0 mt-0.5 font-medium text-slate-800">
                    {selectedStudent.study_mode || "—"}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <h4 className="m-0 mb-3 text-[11px] font-bold uppercase tracking-wider text-[#00458f]">
                Registration &amp; Verification Status
              </h4>
              <dl className="m-0 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <dt className="mb-1 text-[11px] text-slate-500">Login Status</dt>
                  <dd className="m-0">{renderStatusBadge(selectedStudent.login_status)}</dd>
                </div>
                <div>
                  <dt className="mb-1 text-[11px] text-slate-500">Photo Available</dt>
                  <dd className="m-0">{renderStatusBadge(selectedStudent.photo_status)}</dd>
                </div>
                <div>
                  <dt className="mb-1 text-[11px] text-slate-500">
                    Photo Verification Status
                  </dt>
                  <dd className="m-0">
                    {renderStatusBadge(selectedStudent.photo_verification_status)}
                  </dd>
                </div>
                <div>
                  <dt className="mb-1 text-[11px] text-slate-500">Payment Status</dt>
                  <dd className="m-0">{renderStatusBadge(selectedStudent.payment_status)}</dd>
                </div>
                <div>
                  <dt className="mb-1 text-[11px] text-slate-500">Guest Status</dt>
                  <dd className="m-0">{renderStatusBadge(selectedStudent.guest_status)}</dd>
                </div>
                <div>
                  <dt className="mb-1 text-[11px] text-slate-500">
                    No. of Queries Raised
                  </dt>
                  <dd className="m-0 font-semibold text-[#00458f] tabular-nums">
                    {selectedStudent.queries_raised_count ?? 0}
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        )}
      </CustomPanel>
    </div>
  );
}

export default RegistrationDashboardPage;
