import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { message } from "antd";
import { createStyles } from "antd-style";
import {
  Loader2,
  Menu,
  SquareChartGantt,
  Users,
} from "lucide-react";
import type { RegistrationStudentRow } from "../../convocation/pages/RegistrationDashboard/RegistrationDashboardPage";
import {
  StandardModuleTable,
  type ModuleFilterField,
} from "../../common/StandardModuleTable";
import type { ColumnDef, TableSortState } from "../../common/Datatable";
import {
  compareValuesWithOrder,
  getNestedValue,
  resolveColumnId,
} from "../../common/tableSortUtils";
import { ActionMenu } from "../../common/ActionMenu";
import { StudentRegistrationDetailPanel } from "../../common/StudentRegistrationDetailPanel";
import { exportLargeToXlsx } from "../../convocation/utils/excel";
import {
  COE_GRADUATE_ROSTER_MOCK,
  type GraduateRosterMockRow,
} from "../config/graduateRosterMock";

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

const matchYesNoStatus = (value: unknown, filterValue: string): boolean => {
  const normalized = String(value ?? "").trim().toLowerCase();
  const mapped = STATUS_YES_NO_MAP[normalized] ?? String(value ?? "").trim();
  return mapped.toLowerCase() === filterValue.toLowerCase();
};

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
    useState<GraduateRosterMockRow | null>(null);
  const [searchText, setSearchText] = useState("");
  const [appliedFilters, setAppliedFilters] = useState<Record<string, string>>(
    {},
  );
  const [sortState, setSortState] = useState<TableSortState | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState("");
  const isExportingRef = useRef(false);

  const filterFields = useMemo<ModuleFilterField[]>(
    () => [
      {
        label: "Degree",
        key: "degree",
        type: "select",
        options: getUniqueOptions(COE_GRADUATE_ROSTER_MOCK, "degree"),
      },
      {
        label: "Study Mode",
        key: "study_mode",
        type: "select",
        options: getUniqueOptions(COE_GRADUATE_ROSTER_MOCK, "study_mode"),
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
    [],
  );

  const matchesSearchAndFilters = useCallback(
    (
      row: RegistrationStudentRow,
      query: string,
      filters: Record<string, string>,
    ) => {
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

  const columns = useMemo<ColumnDef<GraduateRosterMockRow>[]>(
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
      },
      {
        id: "mobile_number",
        accessorKey: "mobile_number",
        header: "Mobile Number",
      },
      {
        id: "study_mode",
        accessorKey: "study_mode",
        header: "Study Mode",
      },
      {
        id: "degree",
        accessorKey: "degree",
        header: "Degree",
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
          <ActionMenu<GraduateRosterMockRow>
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
    setExportProgress("Preparing export...");
    message.loading({
      content: "Preparing Excel export...",
      key: EXPORT_MESSAGE_KEY,
      duration: 0,
    });

    try {
      const trimmedSearch = searchText.trim();
      const matchingRows = COE_GRADUATE_ROSTER_MOCK.filter((row) =>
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
        EXPORT_HEADERS,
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
  }, [searchText, appliedFilters, sortState, columns, matchesSearchAndFilters]);

  return (
    <div className="w-full space-y-5 font-sans">
      <StandardModuleTable<GraduateRosterMockRow>
        className={styles.registrationTable}
        eyebrow="Event Operations"
        title="COE-Approved Graduate List"
        icon={Users}
        columns={columns}
        data={COE_GRADUATE_ROSTER_MOCK}
        rowKey="student_id"
        isLoading={false}
        searchPlaceholder="Search by Student ID, name, email, mobile..."
        serverSearch={{
          value: searchText,
          onChange: setSearchText,
        }}
        searchKeys={SEARCH_KEYS}
        filterFields={filterFields}
        onFiltersChange={setAppliedFilters}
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

      <StudentRegistrationDetailPanel
        student={selectedStudent}
        onClose={() => setSelectedStudent(null)}
      />
    </div>
  );
}
