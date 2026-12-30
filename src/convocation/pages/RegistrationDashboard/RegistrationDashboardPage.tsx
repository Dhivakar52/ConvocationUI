import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
} from "react";
import { useSelector } from "react-redux";
import { message } from "antd";
import {
  BadgeCheck,
  BookOpen,
  ChevronDown,
  // ClipboardCheck,
  CreditCard,
  Download,
  GraduationCap,
  Hash,
  Loader2,
  SquareChartGantt,
  LogIn,
  Mail,
  Menu,
  MessageSquare,
  // MoreVertical,
  // RefreshCw,
  Phone,
  ScanFace,
  ShieldCheck,
  TicketCheck,
  User,
  UserPlus,
  Users,
} from "lucide-react";
import { createStyles } from "antd-style";
import type { RootState } from "../../../redux/store";
import {
  fetchStudentBase64Photo,
  getConvocationAdminRegDashboard,
  getConvocationDegreeProgram,
} from "../../../services/servicesApi";
import {
  StandardModuleTable,
  type ModuleFilterField,
} from "../../../common/StandardModuleTable";
import type { ColumnDef, TableSortState } from "../../../common/Datatable";
import {
  compareValuesWithOrder,
  getNestedValue,
  resolveColumnId,
} from "../../../common/tableSortUtils";
import { ActionMenu } from "../../../common/ActionMenu";
import CustomPanel from "../../../common/CustomPanel";
import { COLOR } from "../../../utils/colors";
import { exportLargeToXlsx } from "../../utils/excel";

const USE_REGISTRATION_MOCK_DATA = false;

export interface RegistrationDashboardKpi {
  total_students: number;
  total_successfully_login_students: number;
  total_face_verified: number;
  total_success_payment: number;
  total_payment_failed: number;
  total_payment_initiated: number;
  total_registered_students: number;
  total_guests: number;
  total_pass_generated: number;
}

export interface RegistrationStudentRow {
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
  {
    key: "total_students",
    title: "Total Students",
    icon: Users,
    accentColor: COLOR.darkBlue,
    cardBorderLeft: "#0ea5e9",
    softBg: "#eff6ff",
  },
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
  total_payment_failed: 0,
  total_payment_initiated: 0,
  total_registered_students: 0,
  total_guests: 0,
  total_pass_generated: 0,
};

const readNumber = (
  record: Record<string, unknown>,
  keys: string | string[],
): number => {
  const keyList = Array.isArray(keys) ? keys : [keys];
  for (const key of keyList) {
    const raw = record[key];
    if (raw === undefined || raw === null || raw === "") continue;
    const value = Number(raw);
    if (Number.isFinite(value) && value >= 0) {
      return value;
    }
  }
  return 0;
};

const parseDegreeDropdownOptions = (
  response: unknown,
): Array<{ label: string; value: string }> => {
  const rawList = Array.isArray(response)
    ? response
    : response && typeof response === "object"
      ? (response as Record<string, unknown>).data
      : null;

  if (!Array.isArray(rawList)) return [];

  const seen = new Set<string>();
  const options: Array<{ label: string; value: string }> = [];

  for (const item of rawList) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const record = item as Record<string, unknown>;
    const rawId = record.deg_id ?? record.degree_id ?? record.id;
    const idNum = Number(rawId);
    const label = readText(record, [
      "deg_name",
      "degree_name",
      "degreeName",
      "degree",
      "name",
      "label",
    ]);

    if (!Number.isFinite(idNum) || idNum <= 0 || !label) continue;
    const value = String(idNum);
    if (seen.has(value)) continue;
    seen.add(value);
    options.push({ label, value });
  }

  return options;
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
    total_payment_failed: readNumber(dash, "total_payment_failed"),
    total_payment_initiated: readNumber(dash, "total_payment_initiated"),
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
      registration_no: readText(item, ["registration_no", "reg_no", "register_no", "stud_reg_no"]),
      student_name: readText(item, ["student_name", "name"]),
      official_email: readText(item, ["officialmail_id", "official_email", "email"]),
      mobile_number: readText(item, ["stud_mobile_no", "mobile_number", "mobile_no", "mobile"]),
      whatsapp_number: readText(item, ["whatsapp_no", "whatsapp_number", "whatsapp"]),
      personal_email: readText(item, ["personal_email", "personalmail_id"]),
      degree: readText(item, ["degree", "stud_degree", "deg_name"]),
      programme_name: readText(item, ["prog_name", "programme_name", "program_name", "stud_program", "program"]),
      study_mode: readText(item, ["study_mode", "degree_mode", "mode"]),
      receive_type: readText(item, ["receive_type", "grad_type", "graduation_type"]),
      login_status: readText(item, ["LoginStatus", "login_status"]),
      photo_status: readText(item, ["PhotoStatus", "photo_status"]),
      photo_verification_status: readText(item, [
        "PhotoVerificationStatus",
        "photo_verification_status",
        "face_verification_status",
      ]),
      payment_status: readText(item, ["PaymentStatus", "payment_status"]),
      guest_status: readText(item, ["GuestStatus", "guest_status"]),
      queries_raised_count: readNumber(item, [
        "no_of_queries",
        "queries_raised_count",
      ]),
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

const EXPORT_MESSAGE_KEY = "registration-dashboard-excel-export";

const EXPORT_HEADERS = [
  "S.No",
  "Student ID",
  "Registration",
  "Student Name",
  "Official Email",
  "Mobile Number",
  "WhatsApp Number",
  "Personal Email",
  "Degree",
  "Study Mode",
  "Photo Available",
  "Login Status",
  "Face Verified",
  "Payment Status",
  "Guest Status",
  "No. of Queries Raised",
];

const SEARCH_KEYS: (keyof RegistrationStudentRow)[] = [
  "student_id",
  "registration_no",
  "student_name",
  "official_email",
  "personal_email",
  "mobile_number",
  "whatsapp_number",
  "degree",
  "queries_raised_count",
];

const useTableStickyStyles = createStyles(({ css }) => ({
  registrationTable: css`
    @media (min-width: 1024px) {
      .ant-table-thead > tr > th.ant-table-cell-fix {
        background-color: #00458f !important;
        z-index: calc(var(--z-offset-reverse, 1) + 20) !important;
      }

      .ant-table-thead > tr > th.ant-table-cell-fix.ant-table-column-sort,
      .ant-table-thead > tr > th.ant-table-cell-fix.ant-table-column-has-sorters:hover {
        background-color: #003a78 !important;
      }

      .ant-table-tbody > tr.ant-table-row > td.ant-table-cell-fix {
        background-color: #ffffff !important;
        z-index: calc(var(--z-offset-reverse, 1) + 5) !important;
      }

      .ant-table-tbody > tr.ant-table-row:hover > td.ant-table-cell-fix {
        background-color: #eff6ff !important;
      }

      .ant-table-cell-fix-start-shadow-show::after {
        box-shadow: inset 10px 0 8px -8px rgba(15, 23, 42, 0.16);
      }

      .ant-table-cell-fix-end-shadow-show::after {
        box-shadow: inset -10px 0 8px -8px rgba(15, 23, 42, 0.14);
      }
    }

    @media (max-width: 1023px) {
      .ant-table-cell-fix {
        position: static !important;
        inset-inline-start: auto !important;
        inset-inline-end: auto !important;
        left: auto !important;
        right: auto !important;
        z-index: auto !important;
      }

      .ant-table-cell-fix::after {
        display: none !important;
      }
    }
  `,
}));

const mapStudentToExportRow = (
  row: RegistrationStudentRow,
  serialNo: number,
): (string | number)[] => [
    serialNo,
    row.student_id,
    row.registration_no,
    row.student_name,
    row.official_email,
    row.mobile_number,
    row.whatsapp_number,
    row.personal_email,
    row.degree,
    row.study_mode,
    STATUS_YES_NO_MAP[row.photo_status.trim().toLowerCase()] ?? row.photo_status,
    STATUS_YES_NO_MAP[row.login_status.trim().toLowerCase()] ?? row.login_status,
    STATUS_YES_NO_MAP[row.photo_verification_status.trim().toLowerCase()] ??
    row.photo_verification_status,
    STATUS_YES_NO_MAP[row.payment_status.trim().toLowerCase()] ?? row.payment_status,
    STATUS_YES_NO_MAP[row.guest_status.trim().toLowerCase()] ?? row.guest_status,
    row.queries_raised_count ?? 0,
  ];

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
  const { styles } = useTableStickyStyles();
  const { token, userid, userDetails } = useSelector(
    (state: RootState) => state.authSlice,
  );
  const effectiveUserId = Number(userid || userDetails?.userId || 0);

  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window === "undefined"
      ? true
      : window.matchMedia("(min-width: 1024px)").matches,
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(min-width: 1024px)");
    const handleMediaChange = (event: MediaQueryListEvent) => {
      setIsDesktop(event.matches);
    };
    setIsDesktop(mediaQuery.matches);
    mediaQuery.addEventListener("change", handleMediaChange);
    return () => mediaQuery.removeEventListener("change", handleMediaChange);
  }, []);

  const [kpi, setKpi] = useState<RegistrationDashboardKpi>(() =>
    propData ? parseDashboardKpi(propData) : EMPTY_KPI,
  );
  const [students, setStudents] = useState<RegistrationStudentRow[]>(() =>
    propData ? parseStudentGrid(propData) : [],
  );
  const [isLoading, setIsLoading] = useState<boolean>(
    !propData && !USE_REGISTRATION_MOCK_DATA,
  );
  const [selectedStudent, setSelectedStudent] =
    useState<RegistrationStudentRow | null>(null);
  const [openDetailSections, setOpenDetailSections] = useState({
    contact: true,
    academic: true,
    status: true,
  });
  const [degreeDropdownOptions, setDegreeDropdownOptions] = useState<
    Array<{ label: string; value: string }>
  >([]);
  const [isLoadingDegrees, setIsLoadingDegrees] = useState<boolean>(false);
  const loadedDegreesTokenRef = useRef<string | null>(null);
  const [searchText, setSearchText] = useState("");
  const [appliedFilters, setAppliedFilters] = useState<Record<string, string>>({});
  const [selectedDegId, setSelectedDegId] = useState<number | undefined>(undefined);
  const [sortState, setSortState] = useState<TableSortState | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState("");
  const isExportingRef = useRef(false);
  const [downloadingPhotoStudentId, setDownloadingPhotoStudentId] = useState<
    string | null
  >(null);
  const downloadingPhotoIdRef = useRef<string | null>(null);
  const [selectedPhotoUrl, setSelectedPhotoUrl] = useState<string | null>(null);
  const [isLoadingPhoto, setIsLoadingPhoto] = useState(false);
  const [photoLoadFailed, setPhotoLoadFailed] = useState(false);
  const photoObjectUrlRef = useRef<string | null>(null);
  const photoRequestIdRef = useRef(0);
  const dashboardRequestIdRef = useRef(0);

  useEffect(() => {
    if (propData || USE_REGISTRATION_MOCK_DATA) return;
    const tokenKey = token || "";
    if (loadedDegreesTokenRef.current === tokenKey) return;

    let cancelled = false;

    const loadDegreeOptions = async () => {
      setIsLoadingDegrees(true);
      try {
        const degreeRes = await getConvocationDegreeProgram(
          { isdegree: true },
          token || undefined,
        );
        if (cancelled) return;
        loadedDegreesTokenRef.current = tokenKey;
        setDegreeDropdownOptions(parseDegreeDropdownOptions(degreeRes));
      } catch (err) {
        if (cancelled) return;
        setDegreeDropdownOptions([]);
        message.error(
          err instanceof Error
            ? err.message
            : "Failed to load degree options.",
        );
      } finally {
        if (!cancelled) {
          setIsLoadingDegrees(false);
        }
      }
    };

    loadDegreeOptions();

    return () => {
      cancelled = true;
    };
  }, [propData, token]);

  useEffect(() => {
    if (propData || USE_REGISTRATION_MOCK_DATA) return;
    if (!effectiveUserId) {
      setKpi(EMPTY_KPI);
      setStudents([]);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    const requestId = ++dashboardRequestIdRef.current;

    const loadDashboard = async () => {
      setIsLoading(true);
      try {
        const response = await getConvocationAdminRegDashboard(
          {
            searchText: "",
            pageNo: 1,
            recordCount: 4000,
            userid: effectiveUserId,
            ...(selectedDegId !== undefined ? { degid: selectedDegId } : {}),
          },
          token || undefined,
        );
        if (cancelled || dashboardRequestIdRef.current !== requestId) return;

        setKpi(parseDashboardKpi(response));
        setStudents(parseStudentGrid(response));
      } catch (err) {
        if (cancelled || dashboardRequestIdRef.current !== requestId) return;
        setKpi(EMPTY_KPI);
        setStudents([]);
        message.error(
          err instanceof Error
            ? err.message
            : "Failed to load registration dashboard data.",
        );
      } finally {
        if (!cancelled && dashboardRequestIdRef.current === requestId) {
          setIsLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [propData, effectiveUserId, selectedDegId, token]);

  useEffect(() => {
    const revokeActivePhotoUrl = () => {
      if (photoObjectUrlRef.current) {
        URL.revokeObjectURL(photoObjectUrlRef.current);
        photoObjectUrlRef.current = null;
      }
    };

    const studentId = String(selectedStudent?.student_id ?? "").trim();
    if (!studentId) {
      revokeActivePhotoUrl();
      setSelectedPhotoUrl(null);
      setPhotoLoadFailed(false);
      setIsLoadingPhoto(false);
      return revokeActivePhotoUrl;
    }

    let cancelled = false;
    const requestId = ++photoRequestIdRef.current;

    revokeActivePhotoUrl();
    setSelectedPhotoUrl(null);
    setPhotoLoadFailed(false);
    setIsLoadingPhoto(true);

    const loadStudentPhoto = async () => {
      try {
        const { blob } = await fetchStudentBase64Photo(
          studentId,
          token || undefined,
        );
        if (cancelled || photoRequestIdRef.current !== requestId) return;

        const nextObjectUrl = URL.createObjectURL(blob);
        if (cancelled || photoRequestIdRef.current !== requestId) {
          URL.revokeObjectURL(nextObjectUrl);
          return;
        }

        revokeActivePhotoUrl();
        photoObjectUrlRef.current = nextObjectUrl;
        setSelectedPhotoUrl(nextObjectUrl);
      } catch {
        if (cancelled || photoRequestIdRef.current !== requestId) return;
        revokeActivePhotoUrl();
        setSelectedPhotoUrl(null);
        setPhotoLoadFailed(true);
      } finally {
        if (!cancelled && photoRequestIdRef.current === requestId) {
          setIsLoadingPhoto(false);
        }
      }
    };

    void loadStudentPhoto();

    return () => {
      cancelled = true;
      revokeActivePhotoUrl();
    };
  }, [selectedStudent, token]);

  const handleFiltersChange = useCallback((filters: Record<string, string>) => {
    setAppliedFilters(filters);
    const rawDegree = (filters.degree || "").trim();
    const parsedDegId = Number(rawDegree);
    const nextDegId =
      rawDegree !== "" && Number.isInteger(parsedDegId) && parsedDegId > 0
        ? parsedDegId
        : undefined;
    setSelectedDegId((prev) => (prev === nextDegId ? prev : nextDegId));
  }, []);

  const activeKpi = propData ? parseDashboardKpi(propData) : kpi;
  const activeStudents = propData ? parseStudentGrid(propData) : students;

  const degreeOptions = useMemo(() => {
    if (propData || USE_REGISTRATION_MOCK_DATA) {
      return getUniqueOptions(activeStudents, "degree");
    }
    return degreeDropdownOptions;
  }, [propData, activeStudents, degreeDropdownOptions]);

  const degreeNameById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const opt of degreeDropdownOptions) {
      map[opt.value] = opt.label;
    }
    return map;
  }, [degreeDropdownOptions]);

  const filterFields = useMemo<ModuleFilterField[]>(
    () => [
      {
        label: "Degree",
        key: "degree",
        type: "select",
        options: degreeOptions,
        loading: isLoadingDegrees,
        placeholder: isLoadingDegrees ? "Loading degrees..." : "Select Degree...",
        match: (value, filterValue) => {
          const parsedFilterId = Number(filterValue);
          if (
            !propData &&
            !USE_REGISTRATION_MOCK_DATA &&
            Number.isInteger(parsedFilterId) &&
            parsedFilterId > 0
          ) {
            return true;
          }
          const targetDegree = (degreeNameById[filterValue] ?? filterValue)
            .trim()
            .toLowerCase();
          return (
            String(value ?? "").trim().toLowerCase() === targetDegree
          );
        },
      },
      { label: "Study Mode", key: "study_mode", type: "select", options: getUniqueOptions(activeStudents, "study_mode") },
      { label: "Photo Available", key: "photo_status", type: "select", options: YES_NO_FILTER_OPTIONS, match: matchYesNoStatus },
      { label: "Login Status", key: "login_status", type: "select", options: YES_NO_FILTER_OPTIONS, match: matchYesNoStatus },

      { label: "Face Verified Status", key: "photo_verification_status", type: "select", options: YES_NO_FILTER_OPTIONS, match: matchYesNoStatus },
      { label: "Payment Status", key: "payment_status", type: "select", options: YES_NO_FILTER_OPTIONS, match: matchYesNoStatus },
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
    [propData, activeStudents, degreeOptions, degreeNameById, isLoadingDegrees],
  );

  const matchesSearchAndFilters = useCallback(
    (row: RegistrationStudentRow, query: string, filters: Record<string, string>) => {
      if (query) {
        const lowerQuery = query.toLowerCase();
        const matchesQuery = SEARCH_KEYS.some((key) => {
          const val = row[key];
          return val != null && String(val).toLowerCase().includes(lowerQuery);
        });
        if (!matchesQuery) return false;
      }

      for (const [key, filterValue] of Object.entries(filters)) {
        if (!filterValue || filterValue.trim() === "") continue;
        const itemVal = row[key as keyof RegistrationStudentRow];
        const field = filterFields.find((f) => f.key === key);
        if (field?.match) {
          if (!field.match(itemVal, filterValue)) return false;
          continue;
        }
        if (itemVal == null) return false;
        if (String(itemVal).toLowerCase() !== filterValue.toLowerCase()) {
          return false;
        }
      }

      return true;
    },
    [filterFields],
  );

  const handleDownloadStudentPhoto = useCallback(
    async (student: RegistrationStudentRow) => {
      const studentId = String(student.student_id ?? "").trim();
      if (!studentId) {
        message.error("Student ID is unavailable for photo download.");
        return;
      }

      if (downloadingPhotoIdRef.current) {
        message.info("A photo download is already in progress.");
        return;
      }

      const photoMessageKey = `photo-download-${studentId}`;
      downloadingPhotoIdRef.current = studentId;
      setDownloadingPhotoStudentId(studentId);
      message.loading({
        content: "Downloading student photo...",
        key: photoMessageKey,
        duration: 0,
      });

      let objectUrl: string | null = null;
      try {
        const { blob, fileName } = await fetchStudentBase64Photo(
          studentId,
          token || undefined,
        );
        const extMatch = /(\.(?:jpe?g|png|webp))$/i.exec(fileName.trim());
        const fileExtension = extMatch?.[1] || ".jpeg";
        const rawRegNo = String(student.registration_no ?? "").trim();
        const safeBaseName = (rawRegNo || studentId).replace(
          /[\\/:*?"<>|]+/g,
          "_",
        );
        const downloadFileName = `${safeBaseName}${fileExtension}`;

        objectUrl = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = objectUrl;
        anchor.download = downloadFileName;
        anchor.style.display = "none";
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();

        message.success({
          content: `Downloaded ${downloadFileName}`,
          key: photoMessageKey,
          duration: 3,
        });
      } catch (err) {
        message.error({
          content:
            err instanceof Error
              ? err.message
              : "Student photo is unavailable.",
          key: photoMessageKey,
          duration: 4,
        });
      } finally {
        if (objectUrl) {
          const urlToRevoke = objectUrl;
          window.setTimeout(() => URL.revokeObjectURL(urlToRevoke), 10000);
        }
        downloadingPhotoIdRef.current = null;
        setDownloadingPhotoStudentId(null);
      }
    },
    [token],
  );

  const columns = useMemo<ColumnDef<RegistrationStudentRow>[]>(
    () => [
      {
        id: "sno",
        header: "S.No",
        enableSorting: false,
        enableHiding: false,
        width: 66,
        fixed: isDesktop ? "left" : undefined,
        render: (_val, _row, index) => (
          <span className="text-slate-600 font-medium">{index + 1}</span>
        ),
      },
      // {
      //   id: "student_id",
      //   accessorKey: "student_id",
      //   header: "Student ID",
      //   enableHiding: false,
      //   width: 118,
      //   fixed: isDesktop ? "left" : undefined,
      //   render: (_val, row) => (
      //     <span className="font-semibold text-[#00458f]">{row.student_id || "—"}</span>
      //   ),
      // },
      {
        id: "registration_no",
        accessorKey: "registration_no",
        header: "Registration",
        width: 145,
        fixed: isDesktop ? "left" : undefined,
        render: (_val, row) => (
          <span className="font-medium text-slate-800">{row.registration_no || "—"}</span>
        ),
      },
      {
        id: "student_name",
        accessorKey: "student_name",
        header: "Student Name",
        enableHiding: false,
        width: 175,
        fixed: isDesktop ? "left" : undefined,
        render: (_val, row) => (
          <strong className="text-slate-900">{row.student_name || "—"}</strong>
        ),
      },
      {
        id: "official_email",
        accessorKey: "official_email",
        header: "Official Email",
        width: 210,
        fixed: isDesktop ? "left" : undefined,
      },
      { id: "mobile_number", accessorKey: "mobile_number", header: "Mobile Number" },
      { id: "degree", accessorKey: "degree", header: "Degree" },
      { id: "study_mode", accessorKey: "study_mode", header: "Study Mode" },
      {
        id: "photo_status",
        accessorKey: "photo_status",
        header: "Photo Available",
        align: "center",
        render: (_val, row) => renderStatusBadge(row.photo_status),
      },
      {
        id: "login_status",
        accessorKey: "login_status",
        header: "Login Status",
        align: "center",
        render: (_val, row) => renderStatusBadge(row.login_status),
      },
      {
        id: "photo_verification_status",
        accessorKey: "photo_verification_status",
        header: "Face Verified",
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
        header: "No. of Queries",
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
                onClick: (item) => {
                  setOpenDetailSections({
                    contact: true,
                    academic: true,
                    status: true,
                  });
                  setSelectedStudent(item);
                },
              },
              {
                label:
                  downloadingPhotoStudentId === row.student_id
                    ? "Downloading..."
                    : "Photo Download",
                icon:
                  downloadingPhotoStudentId === row.student_id ? (
                    <Loader2 className="h-4 w-4 animate-spin text-[#00458f]" />
                  ) : (
                    <Download className="h-4 w-4 text-[#00458f]" />
                  ),
                disabled: downloadingPhotoStudentId !== null,
                onClick: (item) => {
                  void handleDownloadStudentPhoto(item);
                },
              },
            ]}
          />
        ),
      },
    ],
    [isDesktop, downloadingPhotoStudentId, handleDownloadStudentPhoto],
  );

  const handleExportExcel = useCallback(async () => {
    if (isExportingRef.current) {
      message.info("Excel export is already in progress.");
      return;
    }

    isExportingRef.current = true;
    setIsExporting(true);
    setExportProgress("Preparing export...");
    message.loading({
      content: "Preparing Excel export...",
      key: EXPORT_MESSAGE_KEY,
      duration: 0,
    });

    try {
      const trimmedSearch = searchText.trim();
      const matchingRows = activeStudents.filter((row) =>
        matchesSearchAndFilters(row, trimmedSearch, appliedFilters),
      );

      if (sortState) {
        const targetCol = columns.find(
          (col, idx) => resolveColumnId(col, idx) === sortState.columnKey,
        );
        if (targetCol) {
          const rawPath = targetCol.dataIndex ?? targetCol.accessorKey;
          const customSorter =
            typeof targetCol.sorter === "function" ? targetCol.sorter : null;
          const dir = sortState.order === "descend" ? -1 : 1;

          matchingRows.sort((a, b) => {
            if (customSorter) {
              return customSorter(a, b) * dir;
            }
            const valA = targetCol.accessorFn
              ? targetCol.accessorFn(a, 0)
              : getNestedValue(a, rawPath);
            const valB = targetCol.accessorFn
              ? targetCol.accessorFn(b, 0)
              : getNestedValue(b, rawPath);
            return compareValuesWithOrder(valA, valB, sortState.order);
          });
        }
      }

      if (matchingRows.length === 0) {
        message.warning({
          content: "No matching student records found to export.",
          key: EXPORT_MESSAGE_KEY,
          duration: 3,
        });
        return;
      }

      const exportRows = matchingRows.map((row, index) =>
        mapStudentToExportRow(row, index + 1),
      );

      const generatingText = `Generating Excel (${exportRows.length.toLocaleString()} records)...`;
      setExportProgress(generatingText);
      message.loading({
        content: generatingText,
        key: EXPORT_MESSAGE_KEY,
        duration: 0,
      });

      await exportLargeToXlsx(
        "Student_Data_Export",
        "Students",
        EXPORT_HEADERS,
        exportRows,
        (percent) => {
          const pctText = `Generating Excel (${percent}%)...`;
          setExportProgress(pctText);
        },
      );

      message.success({
        content: `Exported ${exportRows.length.toLocaleString()} student records to Excel.`,
        key: EXPORT_MESSAGE_KEY,
        duration: 4,
      });
    } catch (err) {
      message.error({
        content:
          err instanceof Error
            ? err.message
            : "Failed to export student registration records.",
        key: EXPORT_MESSAGE_KEY,
        duration: 5,
      });
    } finally {
      isExportingRef.current = false;
      setIsExporting(false);
      setExportProgress("");
    }
  }, [
    activeStudents,
    searchText,
    appliedFilters,
    sortState,
    columns,
    matchesSearchAndFilters,
  ]);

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
        className={styles.registrationTable}
        eyebrow="Event Operations"
        title="Student Registration Details"
        icon={Users}
        columns={columns}
        data={activeStudents}
        rowKey="student_id"
        isLoading={isLoading}
        searchPlaceholder="Search by Student ID, name, email, mobile..."
        serverSearch={{
          value: searchText,
          onChange: setSearchText,
        }}
        searchKeys={SEARCH_KEYS}
        filterFields={filterFields}
        onFiltersChange={handleFiltersChange}
        onSortChange={setSortState}
        itemLabel="students"
        emptyMessage="No student registration records found."
        pageSizeOptions={[5, 10, 25, 50, 100]}
        onExport={handleExportExcel}
        headerExtra={
          isExporting ? (
            <span
              role="status"
              aria-live="polite"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-3 text-xs font-semibold text-[#00458f] whitespace-nowrap"
            >
              <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
              <span>{exportProgress || "Exporting..."}</span>
            </span>
          ) : undefined
        }
      />

      <CustomPanel
        isOpen={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title={
          selectedStudent
            ? `${selectedStudent.student_name || "Student"} (${selectedStudent.student_id})`
            : "Student Details"
        }
        headerTitle={
          selectedStudent ? (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff] text-[#00458f] border border-[#bfdbfe]">
                <User className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="m-0 text-[10px] font-bold uppercase tracking-[0.09em] text-[#00458f]">
                  Convocation Registration Dossier
                </p>
                <h3 className="m-0 truncate text-sm font-bold text-[#0a192e]">
                  Student Profile Overview
                </h3>
              </div>
            </div>
          ) : undefined
        }
        footerExtra={
          selectedStudent ? (
            <button
              type="button"
              disabled={downloadingPhotoStudentId !== null}
              onClick={() => void handleDownloadStudentPhoto(selectedStudent)}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#00458f]/20 bg-[#00458f] px-3.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#003a78] disabled:cursor-not-allowed disabled:opacity-55"
            >
              {downloadingPhotoStudentId === selectedStudent.student_id ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              <span>
                {downloadingPhotoStudentId === selectedStudent.student_id
                  ? "Downloading..."
                  : "Download Photo"}
              </span>
            </button>
          ) : undefined
        }
        width={620}
        cancelLabel="Close"
      >
        {selectedStudent && (
          <div className="-m-5 min-h-full bg-[#f8fafc] p-5 text-xs">
            <div className="space-y-4">
              <section className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
                <div className="relative h-20 overflow-hidden bg-gradient-to-r from-[#00346d] via-[#00458f] to-[#1769e8]">
                  <div className="pointer-events-none absolute -top-10 -right-8 h-36 w-36 rounded-full bg-white/10 blur-xl" />
                  <div className="pointer-events-none absolute -bottom-10 left-10 h-28 w-28 rounded-full bg-sky-300/15 blur-xl" />
                  <div className="relative flex h-full items-start justify-end px-4 pt-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/12 px-2.5 py-1 text-[10.5px] font-semibold text-white/95 backdrop-blur-xs">
                      <BadgeCheck className="h-3.5 w-3.5 text-sky-200" />
                      {selectedStudent.study_mode || "Registered Candidate"}
                    </span>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end">
                    <div className="relative flex h-32 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-[3px] border-white bg-slate-100 shadow-lg ring-1 ring-slate-200/80">
                      {isLoadingPhoto ? (
                        <div
                          role="status"
                          aria-label="Loading student photo"
                          className="flex flex-col items-center justify-center gap-1.5 text-slate-500"
                        >
                          <Loader2 className="h-5 w-5 animate-spin text-[#00458f]" />
                          <span className="text-[10px] font-semibold">
                            Loading...
                          </span>
                        </div>
                      ) : selectedPhotoUrl && !photoLoadFailed ? (
                        <img
                          src={selectedPhotoUrl}
                          alt={
                            selectedStudent.student_name ||
                            selectedStudent.student_id ||
                            "Student photo"
                          }
                          className="h-full w-full object-cover object-top"
                          onError={() => {
                            if (photoObjectUrlRef.current) {
                              URL.revokeObjectURL(photoObjectUrlRef.current);
                              photoObjectUrlRef.current = null;
                            }
                            setSelectedPhotoUrl(null);
                            setPhotoLoadFailed(true);
                          }}
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center gap-1.5 px-2 text-center text-slate-400">
                          <User className="h-8 w-8 text-slate-300" />
                          <span className="text-[10px] font-medium leading-tight">
                            Photo Not Available
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 pt-1 sm:pb-0.5">
                      <h4 className="m-0 truncate text-lg font-bold tracking-tight text-[#0a192e]">
                        {selectedStudent.student_name || "—"}
                      </h4>
                      <p className="m-0 mt-0.5 truncate text-xs font-medium text-slate-500">
                        {selectedStudent.programme_name ||
                          selectedStudent.degree ||
                          "Programme details unavailable"}
                      </p>

                      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <div className="flex items-center gap-2 rounded-xl border border-[#bfdbfe]/80 bg-[#eff6ff]/70 px-3 py-1.5">
                          <Hash className="h-3.5 w-3.5 shrink-0 text-[#00458f]" />
                          <div className="min-w-0">
                            <span className="block text-[9.5px] font-semibold uppercase tracking-wider text-[#3b82f6]">
                              Student ID
                            </span>
                            <span className="block truncate text-xs font-bold text-[#00458f] tabular-nums">
                              {selectedStudent.student_id || "—"}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 rounded-xl border border-slate-200/90 bg-slate-50/90 px-3 py-1.5">
                          <BookOpen className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                          <div className="min-w-0">
                            <span className="block text-[9.5px] font-semibold uppercase tracking-wider text-slate-400">
                              Registration No
                            </span>
                            <span className="block truncate text-xs font-bold text-slate-800 tabular-nums">
                              {selectedStudent.registration_no || "—"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <div className="flex items-center justify-between px-1 pt-0.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Student Information
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const allOpen =
                      openDetailSections.contact &&
                      openDetailSections.academic &&
                      openDetailSections.status;
                    const nextState = !allOpen;
                    setOpenDetailSections({
                      contact: nextState,
                      academic: nextState,
                      status: nextState,
                    });
                  }}
                  className="cursor-pointer border-0 bg-transparent p-0 text-[11px] font-semibold text-[#00458f] hover:underline"
                >
                  {openDetailSections.contact &&
                  openDetailSections.academic &&
                  openDetailSections.status
                    ? "Collapse All"
                    : "Expand All"}
                </button>
              </div>

              <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-shadow hover:shadow-sm">
                <button
                  type="button"
                  aria-expanded={openDetailSections.contact}
                  onClick={() =>
                    setOpenDetailSections((prev) => ({
                      ...prev,
                      contact: !prev.contact,
                    }))
                  }
                  className="flex w-full cursor-pointer items-center justify-between gap-3 bg-white px-4 py-3.5 text-left transition-colors hover:bg-slate-50/80"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#eff6ff] text-[#00458f] border border-[#bfdbfe]/60">
                      <Mail className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <h4 className="m-0 text-xs font-bold tracking-tight text-[#0a192e]">
                        Contact Information
                      </h4>
                      <p className="m-0 text-[10.5px] text-slate-400">
                        Email addresses &amp; phone numbers
                      </p>
                    </div>
                  </div>
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        openDetailSections.contact ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </button>
                {openDetailSections.contact && (
                  <div className="border-t border-slate-100 bg-slate-50/40 p-4">
                    <dl className="m-0 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <div className="rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 shadow-2xs">
                        <dt className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
                          <Mail className="h-3 w-3 text-[#00458f]" />
                          Official Email
                        </dt>
                        <dd className="m-0 mt-1 break-all text-xs font-semibold text-slate-800">
                          {selectedStudent.official_email || "—"}
                        </dd>
                      </div>
                      <div className="rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 shadow-2xs">
                        <dt className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
                          <Mail className="h-3 w-3 text-slate-400" />
                          Personal Email
                        </dt>
                        <dd className="m-0 mt-1 break-all text-xs font-semibold text-slate-800">
                          {selectedStudent.personal_email || "—"}
                        </dd>
                      </div>
                      <div className="rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 shadow-2xs">
                        <dt className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
                          <Phone className="h-3 w-3 text-[#00458f]" />
                          Mobile Number
                        </dt>
                        <dd className="m-0 mt-1 text-xs font-semibold text-slate-800 tabular-nums">
                          {selectedStudent.mobile_number || "—"}
                        </dd>
                      </div>
                      <div className="rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 shadow-2xs">
                        <dt className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
                          <MessageSquare className="h-3 w-3 text-emerald-600" />
                          WhatsApp Number
                        </dt>
                        <dd className="m-0 mt-1 text-xs font-semibold text-slate-800 tabular-nums">
                          {selectedStudent.whatsapp_number || "—"}
                        </dd>
                      </div>
                    </dl>
                  </div>
                )}
              </section>

              <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-shadow hover:shadow-sm">
                <button
                  type="button"
                  aria-expanded={openDetailSections.academic}
                  onClick={() =>
                    setOpenDetailSections((prev) => ({
                      ...prev,
                      academic: !prev.academic,
                    }))
                  }
                  className="flex w-full cursor-pointer items-center justify-between gap-3 bg-white px-4 py-3.5 text-left transition-colors hover:bg-slate-50/80"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#eff6ff] text-[#00458f] border border-[#bfdbfe]/60">
                      <GraduationCap className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <h4 className="m-0 text-xs font-bold tracking-tight text-[#0a192e]">
                        Academic Details
                      </h4>
                      <p className="m-0 text-[10.5px] text-slate-400">
                        Degree, programme &amp; study mode
                      </p>
                    </div>
                  </div>
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        openDetailSections.academic ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </button>
                {openDetailSections.academic && (
                  <div className="border-t border-slate-100 bg-slate-50/40 p-4">
                    <dl className="m-0 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <div className="rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 shadow-2xs">
                        <dt className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
                          Degree
                        </dt>
                        <dd className="m-0 mt-1 text-xs font-bold text-slate-900">
                          {selectedStudent.degree || "—"}
                        </dd>
                      </div>
                      <div className="rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 shadow-2xs">
                        <dt className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
                          Study Mode
                        </dt>
                        <dd className="m-0 mt-1 text-xs font-semibold text-slate-800">
                          {selectedStudent.study_mode || "—"}
                        </dd>
                      </div>
                      {selectedStudent.programme_name && (
                        <div className="rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 shadow-2xs sm:col-span-2">
                          <dt className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
                            Programme
                          </dt>
                          <dd className="m-0 mt-1 text-xs font-semibold text-slate-800">
                            {selectedStudent.programme_name}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>
                )}
              </section>

              <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-shadow hover:shadow-sm">
                <button
                  type="button"
                  aria-expanded={openDetailSections.status}
                  onClick={() =>
                    setOpenDetailSections((prev) => ({
                      ...prev,
                      status: !prev.status,
                    }))
                  }
                  className="flex w-full cursor-pointer items-center justify-between gap-3 bg-white px-4 py-3.5 text-left transition-colors hover:bg-slate-50/80"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#eff6ff] text-[#00458f] border border-[#bfdbfe]/60">
                      <ShieldCheck className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <h4 className="m-0 text-xs font-bold tracking-tight text-[#0a192e]">
                        Registration &amp; Verification Status
                      </h4>
                      <p className="m-0 text-[10.5px] text-slate-400">
                        Verification, payment, guest &amp; support summary
                      </p>
                    </div>
                  </div>
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        openDetailSections.status ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </button>
                {openDetailSections.status && (
                  <div className="border-t border-slate-100 bg-slate-50/40 p-4">
                    <dl className="m-0 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      <div className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 shadow-2xs">
                        <dt className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
                          Login Status
                        </dt>
                        <dd className="m-0">
                          {renderStatusBadge(selectedStudent.login_status)}
                        </dd>
                      </div>
                      <div className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 shadow-2xs">
                        <dt className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
                          Photo Available
                        </dt>
                        <dd className="m-0">
                          {renderStatusBadge(selectedStudent.photo_status)}
                        </dd>
                      </div>
                      <div className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 shadow-2xs">
                        <dt className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
                          Face Verified
                        </dt>
                        <dd className="m-0">
                          {renderStatusBadge(
                            selectedStudent.photo_verification_status,
                          )}
                        </dd>
                      </div>
                      <div className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 shadow-2xs">
                        <dt className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
                          Payment Status
                        </dt>
                        <dd className="m-0">
                          {renderStatusBadge(selectedStudent.payment_status)}
                        </dd>
                      </div>
                      <div className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 shadow-2xs">
                        <dt className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
                          Guest Status
                        </dt>
                        <dd className="m-0">
                          {renderStatusBadge(selectedStudent.guest_status)}
                        </dd>
                      </div>
                      <div className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 shadow-2xs">
                        <dt className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
                          Queries Raised
                        </dt>
                        <dd className="m-0">
                          <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-2.5 text-xs font-bold text-[#00458f] tabular-nums">
                            {selectedStudent.queries_raised_count ?? 0}
                          </span>
                        </dd>
                      </div>
                    </dl>
                  </div>
                )}
              </section>
            </div>
          </div>
        )}
      </CustomPanel>
    </div>
  );
}

export default RegistrationDashboardPage;
