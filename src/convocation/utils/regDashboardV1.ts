import type { ColumnDef, TableSortState } from "../../common/Datatable";
import type { ModuleFilterField } from "../../common/StandardModuleTable";
import {
  compareValuesWithOrder,
  getNestedValue,
  resolveColumnId,
} from "../../common/tableSortUtils";
import type { StudentGuestRecord } from "../../common/StudentRegistrationDetailPanel";
import type { ConvocationLookupItem } from "../../services/servicesApi";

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
  guests?: StudentGuestRecord[];
  guest_details?: Record<string, unknown>[];
  query_details?: Record<string, unknown>[];
}

export interface RegistrationDashboardApiResponse {
  dashboard?: Partial<RegistrationDashboardKpi> & Record<string, unknown>;
  student_grid?: Record<string, unknown>[];
  total_count?: number;
  query_details?: Record<string, unknown>[];
  guest_details?: Record<string, unknown>[];
  [key: string]: unknown;
}

export interface SelectOptionItem {
  label: string;
  value: string;
}

export const EMPTY_REGISTRATION_KPI: RegistrationDashboardKpi = {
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

export const STATUS_YES_NO_MAP: Record<string, "Yes" | "No"> = {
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
  "payment failed": "No",
  "payment initiated": "No",
  "not initiated": "No",
  "guest added": "Yes",
  "guest not added": "No",
};

/**
 * Maps frontend column keys to backend column identifiers expected by
 * `/api/convocationadminregdashboard_v1`.
 */
export const REG_DASHBOARD_SORT_COLUMN_MAP: Record<string, string> = {
  student_id: "student_id",
  registration_no: "registration_no",
  student_name: "student_name",
  official_email: "officialmail_id",
  mobile_number: "stud_mobile_no",
  whatsapp_number: "whatsapp_no",
  personal_email: "personal_email",
  degree: "degree",
  programme_name: "prog_name",
  study_mode: "study_mode",
  photo_status: "PhotoStatus",
  login_status: "LoginStatus",
  photo_verification_status: "PhotoVerificationStatus",
  payment_status: "PaymentStatus",
  guest_status: "GuestStatus",
  queries_raised_count: "no_of_queries",
};

export const REG_DASHBOARD_EXPORT_HEADERS = [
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

export const readNumber = (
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

export const readText = (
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

const parseGuestDetails = (
  rawGuests: unknown,
): StudentGuestRecord[] | undefined => {
  if (!Array.isArray(rawGuests) || rawGuests.length === 0) return undefined;
  const parsed: StudentGuestRecord[] = [];
  for (let i = 0; i < rawGuests.length; i += 1) {
    const entry = rawGuests[i];
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
    const rec = entry as Record<string, unknown>;
    const guestName = readText(rec, [
      "guest_name",
      "name",
      "visitor_name",
      "full_name",
    ]);
    if (!guestName) continue;
    parsed.push({
      id: readText(rec, ["guest_id", "id"]) || String(i + 1),
      guest_name: guestName,
      relationship: readText(rec, ["relationship", "relation", "rel_name"]),
      phone_number: readText(rec, ["phone_number", "mobile_no", "mobile", "ph_no"]),
      aadhaar_number: readText(rec, ["aadhaar_number", "aadhar_no", "aadhaar"]),
      guest_photo: readText(rec, ["guest_photo", "photo_url", "photo"]) || undefined,
    });
  }
  return parsed.length > 0 ? parsed : undefined;
};

export const parseDashboardKpi = (raw: unknown): RegistrationDashboardKpi => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return EMPTY_REGISTRATION_KPI;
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

export const parseStudentGrid = (raw: unknown): RegistrationStudentRow[] => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return [];
  }
  const source = raw as Record<string, unknown>;
  const rows = Array.isArray(source.student_grid) ? source.student_grid : [];

  const rootGuests = Array.isArray(source.guest_details)
    ? (source.guest_details as Record<string, unknown>[])
    : [];
  const rootQueries = Array.isArray(source.query_details)
    ? (source.query_details as Record<string, unknown>[])
    : [];

  return rows
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item && typeof item === "object" && !Array.isArray(item)),
    )
    .map((item, idx) => {
      const studentId =
        readText(item, ["student_id", "stud_id", "reg_no", "register_no"]) ||
        String(idx + 1);

      const rowGuestDetails = Array.isArray(item.guest_details)
        ? (item.guest_details as Record<string, unknown>[])
        : rootGuests.filter(
            (g) =>
              g &&
              typeof g === "object" &&
              readText(g, ["student_id", "stud_id"]) === studentId,
          );

      const rowQueryDetails = Array.isArray(item.query_details)
        ? (item.query_details as Record<string, unknown>[])
        : rootQueries.filter(
            (q) =>
              q &&
              typeof q === "object" &&
              readText(q, ["student_id", "stud_id"]) === studentId,
          );

      return {
        student_id: studentId,
        registration_no: readText(item, [
          "registration_no",
          "reg_no",
          "register_no",
          "stud_reg_no",
        ]),
        student_name: readText(item, ["student_name", "name"]),
        official_email: readText(item, [
          "officialmail_id",
          "official_email",
          "email",
        ]),
        mobile_number: readText(item, [
          "stud_mobile_no",
          "mobile_number",
          "mobile_no",
          "mobile",
        ]),
        whatsapp_number: readText(item, [
          "whatsapp_no",
          "whatsapp_number",
          "whatsapp",
        ]),
        personal_email: readText(item, ["personal_email", "personalmail_id"]),
        degree: readText(item, ["degree", "stud_degree", "deg_name"]),
        programme_name: readText(item, [
          "prog_name",
          "programme_name",
          "program_name",
          "stud_program",
          "program",
        ]),
        study_mode: readText(item, ["study_mode", "degree_mode", "mode"]),
        receive_type: readText(item, [
          "receive_type",
          "grad_type",
          "graduation_type",
        ]),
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
        guests: parseGuestDetails(rowGuestDetails),
        guest_details: rowGuestDetails.length > 0 ? rowGuestDetails : undefined,
        query_details: rowQueryDetails.length > 0 ? rowQueryDetails : undefined,
      };
    });
};

export const parseTotalCount = (
  raw: unknown,
  fallbackCount: number,
): number => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return fallbackCount;
  }
  const source = raw as Record<string, unknown>;
  const candidates: unknown[] = [
    source.total_count,
    source.totalCount,
    source.total_records,
    source.totalRecords,
  ];
  if (
    source.dashboard &&
    typeof source.dashboard === "object" &&
    !Array.isArray(source.dashboard)
  ) {
    const dash = source.dashboard as Record<string, unknown>;
    candidates.push(dash.total_count, dash.totalCount, dash.total_records);
  }
  if (Array.isArray(source.student_grid) && source.student_grid.length > 0) {
    const firstRow = source.student_grid[0];
    if (firstRow && typeof firstRow === "object" && !Array.isArray(firstRow)) {
      const rowRec = firstRow as Record<string, unknown>;
      candidates.push(
        rowRec.total_count,
        rowRec.totalCount,
        rowRec.total_records,
        rowRec.totalRecords,
      );
    }
  }
  for (const val of candidates) {
    if (val === undefined || val === null || val === "") continue;
    const num = Number(val);
    if (Number.isFinite(num) && num >= 0) {
      return num;
    }
  }
  return Array.isArray(source.student_grid) && source.student_grid.length === 0
    ? 0
    : fallbackCount;
};

export const parseDegreeDropdownOptions = (
  response: unknown,
): SelectOptionItem[] => {
  const rawList = Array.isArray(response)
    ? response
    : response && typeof response === "object"
      ? (response as Record<string, unknown>).data
      : null;

  if (!Array.isArray(rawList)) return [];

  const seen = new Set<string>();
  const options: SelectOptionItem[] = [];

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

export const parseLookupDropdownOptions = (
  response: unknown,
): SelectOptionItem[] => {
  const rawList = Array.isArray(response)
    ? response
    : response && typeof response === "object"
      ? ((response as Record<string, unknown>).data ??
        (response as Record<string, unknown>).result ??
        (response as Record<string, unknown>).items)
      : null;

  if (!Array.isArray(rawList)) return [];

  const seen = new Set<string>();
  const options: SelectOptionItem[] = [];

  for (const entry of rawList) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
    const item = entry as ConvocationLookupItem;
    const rawId = item.lookup_id ?? item.id;
    const idNum = Number(rawId);
    const label = String(
      item.lookup_value ??
        item.lookup_text ??
        item.lookup_name ??
        item.name ??
        item.label ??
        "",
    ).trim();

    if (!Number.isFinite(idNum) || idNum <= 0 || !label) continue;
    const value = String(idNum);
    if (seen.has(value)) continue;
    seen.add(value);
    options.push({ label, value });
  }

  return options;
};

export const withAllOption = (
  options: SelectOptionItem[],
): SelectOptionItem[] => [{ label: "All", value: "" }, ...options];

export const resolveApiSortParams = (
  sortState: TableSortState | null,
): { p_sort_column?: string; p_sort_order?: 1 | 2 } => {
  if (!sortState || !sortState.columnKey || !sortState.order) {
    return {};
  }
  const backendColumn = REG_DASHBOARD_SORT_COLUMN_MAP[sortState.columnKey];
  if (!backendColumn) {
    return {};
  }
  return {
    p_sort_column: backendColumn,
    p_sort_order: sortState.order === "descend" ? 2 : 1,
  };
};

export const mapStudentToExportRow = (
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
  STATUS_YES_NO_MAP[row.payment_status.trim().toLowerCase()] ??
    row.payment_status,
  STATUS_YES_NO_MAP[row.guest_status.trim().toLowerCase()] ?? row.guest_status,
  row.queries_raised_count ?? 0,
];

export const filterAndSortStudents = (
  rows: RegistrationStudentRow[],
  searchQuery: string,
  appliedFilters: Record<string, string>,
  filterFields: ModuleFilterField[],
  sortState: TableSortState | null,
  columns: ColumnDef<RegistrationStudentRow>[],
  searchKeys: (keyof RegistrationStudentRow)[],
): RegistrationStudentRow[] => {
  const trimmedSearch = searchQuery.trim().toLowerCase();

  const matchingRows = rows.filter((row) => {
    if (trimmedSearch) {
      const matchesSearch = searchKeys.some((key) => {
        const val = row[key];
        return val != null && String(val).toLowerCase().includes(trimmedSearch);
      });
      if (!matchesSearch) return false;
    }

    for (const [key, filterValue] of Object.entries(appliedFilters)) {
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
  });

  if (sortState && sortState.columnKey && sortState.order) {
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

  return matchingRows;
};
