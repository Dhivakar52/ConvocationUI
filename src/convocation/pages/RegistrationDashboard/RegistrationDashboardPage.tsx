import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
} from "react";
import { message } from "antd";
import {
  CreditCard,
  Download,
  Loader2,
  SquareChartGantt,
  LogIn,
  Menu,
  ScanFace,
  TicketCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { createStyles } from "antd-style";
import { fetchStudentBase64Photo } from "../../../services/servicesApi";
import {
  StandardModuleTable,
  type ModuleFilterField,
} from "../../../common/StandardModuleTable";
import type { ColumnDef, TableSortState } from "../../../common/Datatable";
import { ActionMenu } from "../../../common/ActionMenu";
import { StudentRegistrationDetailPanel } from "../../../common/StudentRegistrationDetailPanel";
import { COLOR } from "../../../utils/colors";
import { exportLargeToXlsx } from "../../utils/excel";
import { useRegistrationDashboardV1 } from "../../hooks/useRegistrationDashboardV1";
import {
  EMPTY_REGISTRATION_KPI,
  filterAndSortStudents,
  mapStudentToExportRow,
  parseDashboardKpi,
  parseStudentGrid,
  REG_DASHBOARD_EXPORT_HEADERS,
  STATUS_YES_NO_MAP,
  type RegistrationDashboardApiResponse,
  type RegistrationDashboardKpi,
  type RegistrationStudentRow,
} from "../../utils/regDashboardV1";

export type {
  RegistrationDashboardApiResponse,
  RegistrationDashboardKpi,
  RegistrationStudentRow,
};

const USE_REGISTRATION_MOCK_DATA = false;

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
    title: "Successfully Login",
    icon: LogIn,
    accentColor: "#2563eb",
    cardBorderLeft: "#0ea5e9",
    softBg: "#eff6ff",
  },
  // {
  //   key: "total_registered_students",
  //   title: "Registered Students",
  //   icon: ClipboardCheck,
  //   accentColor: "#0284c7",
  //   cardBorderLeft: "#0ea5e9",
  //   softBg: "#f0f9ff",
  // },

  {
    key: "total_face_verified",
    title: "Face Verified",
    icon: ScanFace,
    accentColor: "#059669",
    cardBorderLeft: "#10b981",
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

  // {
  //   key: "total_payment_failed",
  //   title: "Failed Payment",
  //   icon: AlertCircle,
  //   accentColor: "#dc2626",
  //   cardBorderLeft: "#ef4444",
  //   softBg: "#fef2f2",
  // },
  // {
  //   key: "total_payment_initiated",
  //   title: "Payment Initiated",
  //   icon: Clock,
  //   accentColor: "#7c3aed",
  //   cardBorderLeft: "#8b5cf6",
  //   softBg: "#f5f3ff",
  // },
];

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

export function RegistrationDashboardPage({
  data: propData,
}: RegistrationDashboardPageProps = {}) {
  const { styles } = useTableStickyStyles();
  const isLiveMode = !propData && !USE_REGISTRATION_MOCK_DATA;
  const v1 = useRegistrationDashboardV1({ enabled: isLiveMode });
  const token = v1.token;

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

  const [selectedStudent, setSelectedStudent] =
    useState<RegistrationStudentRow | null>(null);
  const [propSearchText, setPropSearchText] = useState("");
  const [propAppliedFilters, setPropAppliedFilters] = useState<
    Record<string, string>
  >({});
  const [propSortState, setPropSortState] = useState<TableSortState | null>(
    null,
  );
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

  const propKpi = useMemo(
    () => (propData ? parseDashboardKpi(propData) : EMPTY_REGISTRATION_KPI),
    [propData],
  );
  const propStudents = useMemo(
    () => (propData ? parseStudentGrid(propData) : []),
    [propData],
  );

  const activeKpi = isLiveMode ? v1.kpi : propKpi;
  const activeStudents = isLiveMode ? v1.students : propStudents;
  const isLoading = isLiveMode ? v1.isLoading : false;
  const isInitialKpiLoading = isLiveMode ? v1.isLoading && !v1.hasLoadedOnce : false;

  const propFilterFields = useMemo<ModuleFilterField[]>(
    () => [
      {
        label: "Degree",
        key: "degree",
        type: "select",
        options: getUniqueOptions(propStudents, "degree"),
      },
      {
        label: "Study Mode",
        key: "study_mode",
        type: "select",
        options: getUniqueOptions(propStudents, "study_mode"),
      },
      {
        label: "Photo Available",
        key: "photo_status",
        type: "select",
        options: YES_NO_FILTER_OPTIONS,
        match: matchYesNoStatus,
      },
      {
        label: "Login Status",
        key: "login_status",
        type: "select",
        options: YES_NO_FILTER_OPTIONS,
        match: matchYesNoStatus,
      },
      {
        label: "Face Verified Status",
        key: "photo_verification_status",
        type: "select",
        options: YES_NO_FILTER_OPTIONS,
        match: matchYesNoStatus,
      },
      {
        label: "Payment Status",
        key: "payment_status",
        type: "select",
        options: YES_NO_FILTER_OPTIONS,
        match: matchYesNoStatus,
      },
      {
        label: "Guest Status",
        key: "guest_status",
        type: "select",
        options: YES_NO_FILTER_OPTIONS,
        match: matchYesNoStatus,
      },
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
          if (filterValue === "More than 0") {
            return Number.isFinite(count) && count > 0;
          }
          return true;
        },
      },
    ],
    [propStudents],
  );

  const filterFields = isLiveMode ? v1.filterFields : propFilterFields;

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
        render: (_val, row) => row.official_email || "—",
      },
      {
        id: "mobile_number",
        accessorKey: "mobile_number",
        header: "Mobile Number",
        render: (_val, row) => row.mobile_number || "—",
      },
      {
        id: "study_mode",
        accessorKey: "study_mode",
        header: "Study Mode",
        render: (_val, row) => row.study_mode || "—",
      },
      {
        id: "degree",
        accessorKey: "degree",
        header: "Degree",
        render: (_val, row) => row.degree || "—",
      },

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
      let matchingRows: RegistrationStudentRow[];

      if (isLiveMode) {
        setExportProgress("Fetching matching records...");
        matchingRows = await v1.fetchAllMatchingForExport();
      } else {
        matchingRows = filterAndSortStudents(
          propStudents,
          propSearchText,
          propAppliedFilters,
          filterFields,
          propSortState,
          columns,
          SEARCH_KEYS,
        );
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
        REG_DASHBOARD_EXPORT_HEADERS,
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
    isLiveMode,
    v1,
    propStudents,
    propSearchText,
    propAppliedFilters,
    filterFields,
    propSortState,
    columns,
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

      {isLiveMode && v1.error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          <span>{v1.error}</span>
          <button
            type="button"
            onClick={() => void v1.refetch()}
            className="rounded-md border border-rose-300 bg-white px-2.5 py-1 font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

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
                  {isInitialKpiLoading ? "—" : count.toLocaleString()}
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
        serverSearch={
          isLiveMode
            ? {
                value: v1.searchText,
                onChange: v1.handleSearchChange,
              }
            : {
                value: propSearchText,
                onChange: setPropSearchText,
              }
        }
        serverPagination={
          isLiveMode
            ? {
                totalRecords: v1.totalRecords,
                page: v1.pageNo,
                pageSize: v1.pageSize,
                onPageChange: v1.handlePageChange,
                onPageSizeChange: v1.handlePageSizeChange,
              }
            : undefined
        }
        serverSort={
          isLiveMode
            ? {
                sortState: v1.sortState,
                onChange: v1.handleSortChange,
              }
            : undefined
        }
        searchKeys={SEARCH_KEYS}
        filterFields={filterFields}
        onFiltersChange={
          isLiveMode ? v1.handleFiltersChange : setPropAppliedFilters
        }
        onSortChange={isLiveMode ? undefined : setPropSortState}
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

      <StudentRegistrationDetailPanel
        student={selectedStudent}
        onClose={() => setSelectedStudent(null)}
        photoUrl={selectedPhotoUrl}
        isLoadingPhoto={isLoadingPhoto}
        photoLoadFailed={photoLoadFailed}
        onPhotoError={() => {
          if (photoObjectUrlRef.current) {
            URL.revokeObjectURL(photoObjectUrlRef.current);
            photoObjectUrlRef.current = null;
          }
          setSelectedPhotoUrl(null);
          setPhotoLoadFailed(true);
        }}
        footerExtra={
          selectedStudent ? (
            <button
              type="button"
              disabled={downloadingPhotoStudentId !== null}
              onClick={() => void handleDownloadStudentPhoto(selectedStudent)}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-3.5 text-xs font-semibold text-[#1d4ed8] transition hover:bg-[#dbeafe] disabled:cursor-not-allowed disabled:opacity-55"
            >
              {downloadingPhotoStudentId === selectedStudent.student_id ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              <span>
                {downloadingPhotoStudentId === selectedStudent.student_id
                  ? "Downloading..."
                  : "Download photo"}
              </span>
            </button>
          ) : undefined
        }
      />
    </div>
  );
}

export default RegistrationDashboardPage;
