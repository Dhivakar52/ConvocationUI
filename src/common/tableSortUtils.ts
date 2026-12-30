import type { ColumnDef } from "./Datatable";

export interface TableSortState {
  columnKey: string;
  order: "ascend" | "descend";
}

export function getNestedValue<TData extends object>(
  record: TData,
  path?: keyof TData | string | string[],
): unknown {
  if (path == null) return undefined;
  const parts = Array.isArray(path) ? path : String(path).split(".");
  let current: unknown = record;
  for (const part of parts) {
    if (current == null || typeof current !== "object") return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

export function resolveColumnId<TData, TValue>(
  col: ColumnDef<TData, TValue>,
  index: number,
): string {
  if (col.id) return col.id;
  if (col.key != null) return String(col.key);
  if (typeof col.accessorKey === "string") {
    return col.accessorKey.replace(/\./g, "_");
  }
  if (col.dataIndex != null) {
    return Array.isArray(col.dataIndex)
      ? col.dataIndex.join("_")
      : String(col.dataIndex).replace(/\./g, "_");
  }
  return `column_${index}`;
}

const isEmptySortValue = (value: unknown): boolean =>
  value == null || String(value).trim() === "" || String(value).trim() === "—";

export function compareValues(a: unknown, b: unknown): number {
  const emptyA = isEmptySortValue(a);
  const emptyB = isEmptySortValue(b);
  if (emptyA && emptyB) return 0;
  if (emptyA) return 1;
  if (emptyB) return -1;

  if (typeof a === "number" && typeof b === "number") {
    return a - b;
  }

  const numA = Number(a);
  const numB = Number(b);
  if (!Number.isNaN(numA) && !Number.isNaN(numB)) {
    return numA - numB;
  }

  return String(a).localeCompare(String(b), undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

export function compareValuesWithOrder(
  a: unknown,
  b: unknown,
  order: "ascend" | "descend",
): number {
  const emptyA = isEmptySortValue(a);
  const emptyB = isEmptySortValue(b);
  if (emptyA && emptyB) return 0;
  if (emptyA) return 1;
  if (emptyB) return -1;
  const cmp = compareValues(a, b);
  return order === "descend" ? -cmp : cmp;
}
