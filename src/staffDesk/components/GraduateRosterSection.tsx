import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { message } from "antd";
import { createStyles } from "antd-style";
import {
  Loader2,
  Menu,
  SquareChartGantt,
  Users,
} from "lucide-react";
import { StandardModuleTable } from "../../common/StandardModuleTable";
import type { ColumnDef } from "../../common/Datatable";
import { ActionMenu } from "../../common/ActionMenu";
import { StudentRegistrationDetailPanel } from "../../common/StudentRegistrationDetailPanel";
import { exportLargeToXlsx } from "../../convocation/utils/excel";
import { useRegistrationDashboardV1 } from "../../convocation/hooks/useRegistrationDashboardV1";
import {
  mapStudentToExportRow,
  REG_DASHBOARD_EXPORT_HEADERS,
  STATUS_YES_NO_MAP,
  type RegistrationStudentRow,
} from "../../convocation/utils/regDashboardV1";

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

const EXPORT_MESSAGE_KEY = "coe-graduate-list-excel-export";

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

export function GraduateRosterSection() {
  const { styles } = useTableStickyStyles();
  const v1 = useRegistrationDashboardV1({ enabled: true });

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
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState("");
  const isExportingRef = useRef(false);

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
      {
        id: "registration_no",
        accessorKey: "registration_no",
        header: "Registration",
        width: 145,
        fixed: isDesktop ? "left" : undefined,
        render: (_val, row) => (
          <span className="font-medium text-slate-800">
            {row.registration_no || "—"}
          </span>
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
        render: (_val, row) =>
          renderStatusBadge(row.photo_verification_status),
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
            ]}
          />
        ),
      },
    ],
    [isDesktop],
  );

  const handleExportExcel = useCallback(async () => {
    if (isExportingRef.current) {
      message.info("Excel export is already in progress.");
      return;
    }

    isExportingRef.current = true;
    setIsExporting(true);
    setExportProgress("Fetching matching records...");
    message.loading({
      content: "Preparing Excel export...",
      key: EXPORT_MESSAGE_KEY,
      duration: 0,
    });

    try {
      const matchingRows = await v1.fetchAllMatchingForExport();

      if (matchingRows.length === 0) {
        message.warning({
          content: "No matching graduate records found to export.",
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
        "COE_Approved_Graduate_List",
        "Graduates",
        REG_DASHBOARD_EXPORT_HEADERS,
        exportRows,
        (percent) => {
          setExportProgress(`Generating Excel (${percent}%)...`);
        },
      );

      message.success({
        content: `Exported ${exportRows.length.toLocaleString()} graduate records to Excel.`,
        key: EXPORT_MESSAGE_KEY,
        duration: 4,
      });
    } catch (err) {
      message.error({
        content:
          err instanceof Error
            ? err.message
            : "Failed to export graduate records.",
        key: EXPORT_MESSAGE_KEY,
        duration: 5,
      });
    } finally {
      isExportingRef.current = false;
      setIsExporting(false);
      setExportProgress("");
    }
  }, [v1]);

  return (
    <div className="w-full space-y-5 font-sans">
      {v1.error && (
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

      <StandardModuleTable<RegistrationStudentRow>
        className={styles.registrationTable}
        eyebrow="Event Operations"
        title="COE-Approved Graduate List"
        icon={Users}
        columns={columns}
        data={v1.students}
        rowKey="student_id"
        isLoading={v1.isLoading}
        searchPlaceholder="Search by Student ID, name, email, mobile..."
        serverSearch={{
          value: v1.searchText,
          onChange: v1.handleSearchChange,
        }}
        serverPagination={{
          totalRecords: v1.totalRecords,
          page: v1.pageNo,
          pageSize: v1.pageSize,
          onPageChange: v1.handlePageChange,
          onPageSizeChange: v1.handlePageSizeChange,
        }}
        serverSort={{
          sortState: v1.sortState,
          onChange: v1.handleSortChange,
        }}
        searchKeys={SEARCH_KEYS}
        filterFields={v1.filterFields}
        onFiltersChange={v1.handleFiltersChange}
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
      />
    </div>
  );
}
