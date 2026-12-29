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
  // ClipboardCheck,
  CreditCard,
  Loader2,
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
import { createStyles } from "antd-style";
import type { RootState } from "../../../redux/store";
import {
  getConvocationAdminRegDashboard,
  getConvocationDegreeProgram,
} from "../../../services/servicesApi";
import {
  StandardModuleTable,
  type ModuleFilterField,
} from "../../../common/StandardModuleTable";
import type { ColumnDef } from "../../../common/Datatable";
import { ActionMenu } from "../../../common/ActionMenu";
import CustomPanel from "../../../common/CustomPanel";
// import { COLOR } from "../../../utils/colors";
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

const EXPORT_BATCH_SIZE = 5000;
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
  "Login Status",
  "Photo Available",
  "Photo Verification",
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

const extractTotalRecordCount = (raw: unknown): number | null => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const source = raw as Record<string, unknown>;
  const countKeys = [
    "total_count",
    "totalCount",
    "TotalCount",
    "total_records",
    "totalRecords",
    "total",
    "recordsTotal",
  ];
  for (const key of countKeys) {
    const rawVal = source[key];
    if (rawVal === undefined || rawVal === null || rawVal === "") continue;
    const val = Number(rawVal);
    if (Number.isFinite(val) && val >= 0) return val;
  }
  if (source.dashboard && typeof source.dashboard === "object" && !Array.isArray(source.dashboard)) {
    const dash = source.dashboard as Record<string, unknown>;
    for (const key of countKeys) {
      const rawVal = dash[key];
      if (rawVal === undefined || rawVal === null || rawVal === "") continue;
      const val = Number(rawVal);
      if (Number.isFinite(val) && val >= 0) return val;
    }
  }
  const grid = Array.isArray(source.student_grid) ? source.student_grid : [];
  if (grid.length > 0 && grid[0] && typeof grid[0] === "object") {
    const first = grid[0] as Record<string, unknown>;
    for (const key of countKeys) {
      const rawVal = first[key];
      if (rawVal === undefined || rawVal === null || rawVal === "") continue;
      const val = Number(rawVal);
      if (Number.isFinite(val) && val >= 0) return val;
    }
  }
  return null;
};

const yieldToBrowser = () =>
  new Promise<void>((resolve) => {
    window.setTimeout(resolve, 0);
  });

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
    STATUS_YES_NO_MAP[row.login_status.trim().toLowerCase()] ?? row.login_status,
    STATUS_YES_NO_MAP[row.photo_status.trim().toLowerCase()] ?? row.photo_status,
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
  const [totalCount, setTotalCount] = useState<number>(() =>
    propData
      ? extractTotalRecordCount(propData) ?? parseStudentGrid(propData).length
      : 0,
  );
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [isLoading, setIsLoading] = useState<boolean>(
    !propData && !USE_REGISTRATION_MOCK_DATA,
  );
  const [hasLoadedOnce, setHasLoadedOnce] = useState<boolean>(
    Boolean(propData || USE_REGISTRATION_MOCK_DATA),
  );
  const [selectedStudent, setSelectedStudent] =
    useState<RegistrationStudentRow | null>(null);
  const [degreeDropdownOptions, setDegreeDropdownOptions] = useState<
    Array<{ label: string; value: string }>
  >([]);
  const [isLoadingDegrees, setIsLoadingDegrees] = useState<boolean>(false);
  const loadedDegreesTokenRef = useRef<string | null>(null);
  const [searchText, setSearchText] = useState("");
  const [appliedFilters, setAppliedFilters] = useState<Record<string, string>>({});
  const [apiFilterParams, setApiFilterParams] = useState<{
    degid?: number;
    programid?: number;
  }>({});
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState("");
  const isExportingRef = useRef(false);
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
      setTotalCount(0);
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
            searchText: searchText.trim(),
            pageNo: currentPage,
            recordCount: pageSize,
            userid: effectiveUserId,
            degid: apiFilterParams.degid,
            programid: apiFilterParams.programid,
          },
          token || undefined,
        );
        if (cancelled || dashboardRequestIdRef.current !== requestId) return;

        const gridRows = parseStudentGrid(response);
        const parsedTotal = extractTotalRecordCount(response);

        setHasLoadedOnce(true);
        setKpi(parseDashboardKpi(response));
        setStudents(gridRows);
        setTotalCount(
          parsedTotal !== null
            ? parsedTotal
            : gridRows.length === 0
              ? 0
              : (currentPage - 1) * pageSize + gridRows.length,
        );
      } catch (err) {
        if (cancelled || dashboardRequestIdRef.current !== requestId) return;
        setKpi(EMPTY_KPI);
        setStudents([]);
        setTotalCount(0);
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
  }, [
    propData,
    effectiveUserId,
    searchText,
    currentPage,
    pageSize,
    apiFilterParams.degid,
    apiFilterParams.programid,
    token,
  ]);

  const handleSearchChange = useCallback((value: string) => {
    setSearchText(value);
    setCurrentPage(1);
  }, []);

  const handleFiltersChange = useCallback((filters: Record<string, string>) => {
    setAppliedFilters(filters);
    setCurrentPage(1);

    const selectedDegree = (filters.degree || "").trim();
    const parsedDegId = selectedDegree ? Number(selectedDegree) : NaN;
    const nextDegId =
      Number.isInteger(parsedDegId) && parsedDegId > 0 ? parsedDegId : undefined;

    const selectedProgram = (
      filters.programid ||
      filters.programme_id ||
      ""
    ).trim();
    const parsedProgramId = selectedProgram ? Number(selectedProgram) : NaN;
    const nextProgramId =
      Number.isInteger(parsedProgramId) && parsedProgramId > 0
        ? parsedProgramId
        : undefined;

    setApiFilterParams((prev) => {
      if (prev.degid === nextDegId && prev.programid === nextProgramId) {
        return prev;
      }
      return { degid: nextDegId, programid: nextProgramId };
    });
  }, []);

  const handlePageChange = useCallback((nextPage: number) => {
    setCurrentPage(nextPage);
  }, []);

  const handlePageSizeChange = useCallback((nextSize: number) => {
    setPageSize(nextSize);
    setCurrentPage(1);
  }, []);

  const activeKpi = propData ? parseDashboardKpi(propData) : kpi;
  const activeStudents = propData ? parseStudentGrid(propData) : students;

  const degreeOptions = useMemo(() => {
    if (propData || USE_REGISTRATION_MOCK_DATA) {
      return getUniqueOptions(activeStudents, "degree");
    }
    return degreeDropdownOptions;
  }, [propData, activeStudents, degreeDropdownOptions]);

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
          const parsedId = Number(filterValue);
          if (Number.isInteger(parsedId) && parsedId > 0) return true;
          return (
            String(value ?? "").trim().toLowerCase() ===
            filterValue.trim().toLowerCase()
          );
        },
      },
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
    [activeStudents, degreeOptions, isLoadingDegrees],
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

  const displayedStudents = useMemo(() => {
    if (propData) return activeStudents;
    const clientFilterEntries = Object.entries(appliedFilters).filter(
      ([key, val]) =>
        Boolean(val && val.trim() !== "") &&
        key !== "degree" &&
        key !== "programid" &&
        key !== "programme_id",
    );
    if (clientFilterEntries.length === 0) {
      return activeStudents;
    }
    return activeStudents.filter((row) =>
      matchesSearchAndFilters(
        row,
        "",
        Object.fromEntries(clientFilterEntries),
      ),
    );
  }, [propData, activeStudents, appliedFilters, matchesSearchAndFilters]);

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
      const exportRows: (string | number)[][] = [];

      if (propData || USE_REGISTRATION_MOCK_DATA) {
        for (const row of activeStudents) {
          if (matchesSearchAndFilters(row, trimmedSearch, appliedFilters)) {
            exportRows.push(mapStudentToExportRow(row, exportRows.length + 1));
          }
        }
      } else {
        if (!effectiveUserId) {
          throw new Error("User session is unavailable for export.");
        }

        const getBatchBounds = (rows: RegistrationStudentRow[]) => {
          if (rows.length === 0) return "";
          return `${rows[0].student_id}::${rows[rows.length - 1].student_id}::${rows.length}`;
        };

        const appendMatchingBatch = (rows: RegistrationStudentRow[]) => {
          const clientOnlyFilters = Object.fromEntries(
            Object.entries(appliedFilters).filter(
              ([key, val]) =>
                Boolean(val && val.trim() !== "") &&
                key !== "degree" &&
                key !== "programid" &&
                key !== "programme_id",
            ),
          );
          for (const row of rows) {
            if (matchesSearchAndFilters(row, "", clientOnlyFilters)) {
              exportRows.push(mapStudentToExportRow(row, exportRows.length + 1));
            }
          }
        };

        let totalFetchedRaw = 0;
        let expectedTotal: number | null = null;
        let prevBounds = "";
        let pageNo = 1;

        while (true) {
          const pageResponse = await getConvocationAdminRegDashboard(
            {
              searchText: trimmedSearch,
              pageNo,
              recordCount: EXPORT_BATCH_SIZE,
              userid: effectiveUserId,
              degid: apiFilterParams.degid,
              programid: apiFilterParams.programid,
            },
            token || undefined,
          );

          const pageBatch = parseStudentGrid(pageResponse);
          if (expectedTotal === null) {
            expectedTotal = extractTotalRecordCount(pageResponse);
          }
          if (pageBatch.length === 0) break;

          const currentBounds = getBatchBounds(pageBatch);
          if (prevBounds && currentBounds === prevBounds) {
            break;
          }
          prevBounds = currentBounds;

          totalFetchedRaw += pageBatch.length;
          appendMatchingBatch(pageBatch);

          const progressText =
            expectedTotal && expectedTotal > 0
              ? `Fetched ${Math.min(totalFetchedRaw, expectedTotal).toLocaleString()} of ${expectedTotal.toLocaleString()} records...`
              : `Fetched ${totalFetchedRaw.toLocaleString()} records...`;
          setExportProgress(progressText);
          message.loading({
            content: progressText,
            key: EXPORT_MESSAGE_KEY,
            duration: 0,
          });
          await yieldToBrowser();

          if (pageBatch.length < EXPORT_BATCH_SIZE) break;
          if (expectedTotal !== null && totalFetchedRaw >= expectedTotal) break;

          pageNo += 1;
        }
      }

      if (exportRows.length === 0) {
        message.warning({
          content: "No matching student records found to export.",
          key: EXPORT_MESSAGE_KEY,
          duration: 3,
        });
        return;
      }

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
    propData,
    activeStudents,
    searchText,
    appliedFilters,
    effectiveUserId,
    apiFilterParams.degid,
    apiFilterParams.programid,
    token,
    matchesSearchAndFilters,
  ]);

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
    [isDesktop],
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
                  {!hasLoadedOnce && isLoading ? "—" : count.toLocaleString()}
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
        data={displayedStudents}
        rowKey="student_id"
        isLoading={isLoading}
        searchPlaceholder="Search by Student ID, name, email, mobile..."
        serverSearch={{
          value: searchText,
          onChange: handleSearchChange,
        }}
        serverPagination={
          propData || USE_REGISTRATION_MOCK_DATA
            ? undefined
            : {
              totalRecords: totalCount,
              page: currentPage,
              pageSize,
              onPageChange: handlePageChange,
              onPageSizeChange: handlePageSizeChange,
            }
        }
        searchKeys={SEARCH_KEYS}
        filterFields={filterFields}
        onFiltersChange={handleFiltersChange}
        itemLabel="students"
        emptyMessage="No student registration records found."
        pageSizeOptions={[10, 25, 50, 100]}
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
                  <dt className="text-[11px] text-slate-500">Registration</dt>
                  <dd className="m-0 mt-0.5 font-semibold text-slate-900">
                    {selectedStudent.registration_no || "—"}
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
