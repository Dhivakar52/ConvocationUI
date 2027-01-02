import type { TableSortState } from "../../common/Datatable";
import {
  parseTotalCount,
  readNumber,
  readText,
  type SelectOptionItem,
} from "./regDashboardV1";

export type DeskYesNoStatus = "Yes" | "No";

export interface RegistrationDeskKpi {
  total_breakfast_entries: number;
  total_lunch_entries: number;
  total_hall_entries: number;
  total_kit_issues: number;
}

export interface RegistrationDeskApiStudentRow {
  student_id?: number | string | null;
  registration_no?: string | null;
  student_name?: string | null;
  officialmail_id?: string | null;
  stud_mobile_no?: string | null;
  study_mode?: string | null;
  degree?: string | null;
  HallEntryStatus?: string | null;
  KitIssueStatus?: string | null;
  BreakfastStatus?: string | null;
  LunchStatus?: string | null;
  [key: string]: unknown;
}

export interface RegistrationDeskStudentRow {
  student_id: string;
  registration_no: string;
  student_name: string;
  officialmail_id: string;
  stud_mobile_no: string;
  study_mode: string;
  degree: string;
  HallEntryStatus: string;
  KitIssueStatus: string;
  BreakfastStatus: string;
  LunchStatus: string;
  hall_entry_time: string | null;
  kit_issue_time: string | null;
  breakfast_time: string | null;
  lunch_time: string | null;
}

export interface RegistrationDeskApiResponse {
  dashboard?: Record<string, unknown>;
  total_breakfast_entries?: number | null;
  total_lunch_entries?: number | null;
  total_hall_entries?: number | null;
  total_kit_issues?: number | null;
  total_count?: number | null;
  student_grid?: RegistrationDeskApiStudentRow[];
  [key: string]: unknown;
}

export const EMPTY_REGISTRATION_DESK_KPI: RegistrationDeskKpi = {
  total_breakfast_entries: 0,
  total_lunch_entries: 0,
  total_hall_entries: 0,
  total_kit_issues: 0,
};

export const REG_DESK_SORT_COLUMN_MAP: Record<string, string> = {
  registration_no: "registration_no",
  student_name: "student_name",
  officialmail_id: "officialmail_id",
  stud_mobile_no: "stud_mobile_no",
  study_mode: "study_mode",
  degree: "degree",
  HallEntryStatus: "HallEntryStatus",
  KitIssueStatus: "KitIssueStatus",
  BreakfastStatus: "BreakfastStatus",
  LunchStatus: "LunchStatus",
};

const DESK_YES_VALUES = new Set([
  "yes",
  "completed",
  "issued",
  "entered",
  "availed",
  "checked in",
  "y",
  "1",
  "true",
]);

const DESK_NO_VALUES = new Set([
  "no",
  "pending",
  "not initiated",
  "not issued",
  "not entered",
  "not availed",
  "n",
  "0",
  "false",
]);

export const normalizeDeskYesNoStatus = (
  value: unknown,
): DeskYesNoStatus | null => {
  const normalized = String(value ?? "").trim().toLowerCase();
  if (!normalized) return null;
  if (DESK_YES_VALUES.has(normalized)) return "Yes";
  if (DESK_NO_VALUES.has(normalized)) return "No";
  return null;
};

/**
 * Parses the four top-level Registration Desk KPI metrics directly from the root
 * API response (never from `dashboard`).
 */
export const parseRegistrationDeskKpi = (
  raw: unknown,
): RegistrationDeskKpi => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return EMPTY_REGISTRATION_DESK_KPI;
  }
  const source = raw as Record<string, unknown>;
  return {
    total_breakfast_entries: readNumber(source, "total_breakfast_entries"),
    total_lunch_entries: readNumber(source, "total_lunch_entries"),
    total_hall_entries: readNumber(source, "total_hall_entries"),
    total_kit_issues: readNumber(source, "total_kit_issues"),
  };
};

export const parseRegistrationDeskGrid = (
  raw: unknown,
): RegistrationDeskStudentRow[] => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return [];
  }
  const source = raw as Record<string, unknown>;
  const rows = Array.isArray(source.student_grid) ? source.student_grid : [];

  return rows
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item && typeof item === "object" && !Array.isArray(item)),
    )
    .map((item, idx) => ({
      student_id:
        readText(item, ["student_id", "stud_id", "registration_no", "reg_no"]) ||
        String(idx + 1),
      registration_no: readText(item, [
        "registration_no",
        "reg_no",
        "register_no",
      ]),
      student_name: readText(item, ["student_name", "name"]),
      officialmail_id: readText(item, [
        "officialmail_id",
        "official_email",
        "email",
      ]),
      stud_mobile_no: readText(item, [
        "stud_mobile_no",
        "mobile_number",
        "mobile_no",
        "mobile",
      ]),
      study_mode: readText(item, ["study_mode", "degree_mode", "mode"]),
      degree: readText(item, ["degree", "stud_degree", "deg_name"]),
      HallEntryStatus: readText(item, [
        "HallEntryStatus",
        "hall_entry_status",
        "auditorium_entry",
      ]),
      KitIssueStatus: readText(item, [
        "KitIssueStatus",
        "kit_issue_status",
        "academic_gown",
      ]),
      BreakfastStatus: readText(item, ["BreakfastStatus", "breakfast_status"]),
      LunchStatus: readText(item, ["LunchStatus", "lunch_status"]),
      hall_entry_time:
        readText(item, ["hall_entry_time", "auditorium_entry_time"]) || null,
      kit_issue_time:
        readText(item, ["kit_issue_time", "academic_gown_time"]) || null,
      breakfast_time: readText(item, ["breakfast_time"]) || null,
      lunch_time: readText(item, ["lunch_time"]) || null,
    }));
};

export const parseRegistrationDeskTotalCount = (
  raw: unknown,
  fallbackCount: number,
): number => parseTotalCount(raw, fallbackCount);

export const resolveRegistrationDeskSortParams = (
  sortState: TableSortState | null,
): { p_sort_column?: string; p_sort_order?: 1 | 2 } => {
  if (!sortState || !sortState.columnKey || !sortState.order) {
    return {};
  }
  const backendColumn = REG_DESK_SORT_COLUMN_MAP[sortState.columnKey];
  if (!backendColumn) {
    return {};
  }
  return {
    p_sort_column: backendColumn,
    p_sort_order: sortState.order === "descend" ? 2 : 1,
  };
};

export const buildDeskDropdownOptions = (
  options: SelectOptionItem[],
): SelectOptionItem[] => [{ label: "All", value: "" }, ...options];
