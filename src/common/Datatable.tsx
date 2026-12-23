import React, { useMemo, useState } from "react";
import { ConfigProvider, Skeleton, Table } from "antd";
import type { TableColumnsType, TableProps } from "antd";
import { createStyles } from "antd-style";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { COLOR } from "../utils/colors";

export type VisibilityState = Record<string, boolean>;

export type SortingState = Array<{ id: string; desc: boolean }>;

export interface ColumnMeta {
  label?: string;
  mandatory?: boolean;
  required?: boolean;
  sticky?: "left" | "right";
  type?: "id" | "title" | "status" | "actions" | "date" | "text" | string;
  width?: number;
  align?: "left" | "center" | "right";
}

export interface ColumnDef<TData = unknown, TValue = unknown> {
  id?: string;
  key?: React.Key;
  accessorKey?: Extract<keyof TData, string> | string;
  dataIndex?: keyof TData | string | string[];
  accessorFn?: (row: TData, index: number) => TValue;
  header?: React.ReactNode | ((ctx: { column: { id: string } }) => React.ReactNode);
  title?: React.ReactNode;
  cell?: (ctx: {
    row: { original: TData; index: number };
    getValue: () => TValue;
  }) => React.ReactNode;
  render?: (value: TValue, record: TData, index: number) => React.ReactNode;
  enableSorting?: boolean;
  enableHiding?: boolean;
  sorter?: boolean | ((a: TData, b: TData) => number);
  align?: "left" | "center" | "right";
  fixed?: "left" | "right" | boolean;
  size?: number;
  width?: number | string;
  minSize?: number;
  maxSize?: number;
  ellipsis?: boolean;
  className?: string;
  hidden?: boolean;
  meta?: ColumnMeta;
}

export interface StickyColumnsConfig {
  enabled?: boolean;
  idWidth?: number;
  titleWidth?: number;
  actionWidth?: number;
}

export interface DataTableProps<TData extends object, TValue = unknown> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  rowKey?: string | ((record: TData) => React.Key);
  isLoading?: boolean;
  skeletonRows?: number;
  onRowClick?: (row: TData, index: number) => void;
  containerClassName?: string;
  tableClassName?: string;
  headerClassName?: string;
  headCellClassName?: string;
  rowClassName?: string | ((row: TData, index: number) => string);
  cellClassName?: string;
  emptyMessage?: React.ReactNode;
  stickyColumns?: boolean | StickyColumnsConfig;
  columnVisibility?: VisibilityState;
  onColumnVisibilityChange?: (
    updater: VisibilityState | ((prev: VisibilityState) => VisibilityState),
  ) => void;
  scroll?: TableProps<TData>["scroll"];
  size?: TableProps<TData>["size"];
  showSorterTooltip?: boolean;
  onChange?: TableProps<TData>["onChange"];
  rowIndexOffset?: number;
}

const useStyles = createStyles(({ css }) => ({
  wrapper: css`
    width: 100%;
    overflow: hidden;
    background: #ffffff;

    .ant-table-container {
      border-radius: 0;
      border-inline-start: none;
    }

    .ant-table {
      background: #ffffff;
      font-family: "Geist", sans-serif !important;
    }

    .ant-table-content,
    .ant-table-body {
      scrollbar-width: thin;
      scrollbar-color: #cbd5e1 #f8fafc;
    }

    .ant-table-content::-webkit-scrollbar,
    .ant-table-body::-webkit-scrollbar {
      height: 7px;
      width: 7px;
    }

    .ant-table-content::-webkit-scrollbar-track,
    .ant-table-body::-webkit-scrollbar-track {
      background: #f8fafc;
    }

    .ant-table-content::-webkit-scrollbar-thumb,
    .ant-table-body::-webkit-scrollbar-thumb {
      background: #cbd5e1;
      border-radius: 999px;
    }

    .ant-table-wrapper .ant-table-thead > tr > th,
    .ant-table-wrapper .ant-table-thead > tr > td,
    .ant-table-thead > tr > th,
    .ant-table-thead > tr > td {
      background-color: ${COLOR.darkBlue} !important;
      color: #ffffff !important;
      font-family: "Geist", sans-serif !important;
      font-size: 11.5px !important;
      font-weight: 700 !important;
      letter-spacing: 0.03em;
      text-transform: uppercase;
      white-space: nowrap;
      padding: 11px 14px !important;
      border-bottom: 1px solid #00366f !important;
      border-inline-end: none !important;
      transition: background-color 0.15s ease;
    }

    .ant-table-thead > tr > th::before {
      display: none !important;
    }

    .ant-table-thead > tr > th.ant-table-column-sort,
    .ant-table-thead > tr > th.ant-table-column-has-sorters:hover {
      background-color: #003a78 !important;
    }

    .ant-table-thead > tr > th .ant-table-column-sorters {
      display: inline-flex;
      align-items: center;
      justify-content: flex-start;
      gap: 6px;
      width: auto;
      padding: 0;
    }

    .ant-table-thead > tr > th .ant-table-column-title {
      flex: 0 1 auto;
      color: #ffffff !important;
      font-size: 11.5px !important;
      font-weight: 700 !important;
    }

    .ant-table-thead > tr > th .ant-table-column-sorter {
      margin-inline-start: 0 !important;
      color: rgba(255, 255, 255, 0.7) !important;
    }

    .ant-table-thead > tr > th.ant-table-cell-fix-left,
    .ant-table-thead > tr > th.ant-table-cell-fix-right {
      background-color: ${COLOR.darkBlue} !important;
    }

    .ant-table-tbody > tr.ant-table-measure-row > td {
      padding: 0 !important;
      border: 0 !important;
      height: 0 !important;
      line-height: 0 !important;
      font-size: 0 !important;
      background: transparent !important;
    }

    .ant-table-tbody > tr.ant-table-row > td {
      background-color: #ffffff;
      color: #1e293b !important;
      font-family: "Geist", sans-serif !important;
      font-size: 12.5px !important;
      font-weight: 500;
      padding: 5px 14px !important;
      border-bottom: 1px solid #eef2f7 !important;
      border-inline-end: none !important;
      vertical-align: middle;
      white-space: nowrap;
      transition: background-color 0.15s ease;
    }

    .ant-table-tbody > tr.ant-table-row:hover > td,
    .ant-table-tbody > tr.ant-table-row:hover > td.ant-table-cell-fix-left,
    .ant-table-tbody > tr.ant-table-row:hover > td.ant-table-cell-fix-right {
      background-color: #eff6ff !important;
    }

    .ant-table-tbody > tr.ant-table-row:last-child > td {
      border-bottom: none !important;
    }

    .ant-table-tbody > tr.ant-table-placeholder > td {
      padding: 36px 16px !important;
      background: #ffffff !important;
      color: #64748b !important;
    }

    .ant-table-cell-fix-left-last::after {
      box-shadow: inset 8px 0 8px -8px rgba(15, 23, 42, 0.14);
    }

    .ant-table-cell-fix-right-first::after {
      box-shadow: inset -8px 0 8px -8px rgba(15, 23, 42, 0.14);
    }

    .common-table-actions-col {
      text-align: center !important;
    }
  `,
}));

function getNestedValue<TData extends object>(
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

function resolveColumnId<TData, TValue>(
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

function compareValues(a: unknown, b: unknown): number {
  if (a == null && b == null) return 0;
  if (a == null || a === "" || a === "—") return 1;
  if (b == null || b === "" || b === "—") return -1;

  if (typeof a === "number" && typeof b === "number") {
    return a - b;
  }

  const numA = Number(a);
  const numB = Number(b);
  if (
    !Number.isNaN(numA) &&
    !Number.isNaN(numB) &&
    String(a).trim() !== "" &&
    String(b).trim() !== ""
  ) {
    return numA - numB;
  }

  return String(a).localeCompare(String(b), undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

function resolveHeaderLabel<TData, TValue>(
  col: ColumnDef<TData, TValue>,
  colId: string,
): React.ReactNode {
  if (typeof col.header === "function") {
    return col.header({ column: { id: colId } });
  }
  if (col.header !== undefined) return col.header;
  if (col.title !== undefined) return col.title;
  return colId;
}

function isActionColumn<TData, TValue>(
  col: ColumnDef<TData, TValue>,
  colId: string,
): boolean {
  const lowerId = colId.toLowerCase();
  const headerStr =
    typeof col.header === "string"
      ? col.header.toLowerCase()
      : typeof col.title === "string"
        ? col.title.toLowerCase()
        : "";
  return (
    col.meta?.type === "actions" ||
    lowerId === "action" ||
    lowerId === "actions" ||
    headerStr === "action" ||
    headerStr === "actions"
  );
}

export function DataTable<TData extends object, TValue = unknown>({
  columns,
  data,
  rowKey,
  isLoading = false,
  skeletonRows = 8,
  onRowClick,
  containerClassName = "",
  tableClassName = "",
  headCellClassName = "",
  rowClassName,
  cellClassName = "",
  emptyMessage = "No records found.",
  stickyColumns = true,
  columnVisibility,
  scroll,
  size = "small",
  showSorterTooltip = false,
  onChange,
  rowIndexOffset = 0,
}: DataTableProps<TData, TValue>) {
  const { styles, cx } = useStyles();
  const [internalVisibility] = useState<VisibilityState>({});
  const effectiveVisibility = columnVisibility ?? internalVisibility;

  const stickyConfig: StickyColumnsConfig =
    typeof stickyColumns === "boolean"
      ? { enabled: stickyColumns }
      : { enabled: true, ...stickyColumns };

  const antColumns = useMemo<TableColumnsType<TData>>(() => {
    return columns
      .map((col, index) => ({ col, colId: resolveColumnId(col, index), index }))
      .filter(({ col, colId }) => {
        if (col.hidden) return false;
        return effectiveVisibility[colId] !== false;
      })
      .map(({ col, colId }) => {
        const isAction = isActionColumn(col, colId);
        const rawPath = col.dataIndex ?? col.accessorKey;
        const lowerId = colId.toLowerCase();

        let resolvedFixed: "left" | "right" | undefined;
        if (col.fixed === "left" || col.fixed === "right") {
          resolvedFixed = col.fixed;
        } else if (col.fixed === true || col.meta?.sticky === "left") {
          resolvedFixed = "left";
        } else if (col.meta?.sticky === "right") {
          resolvedFixed = "right";
        } else if (stickyConfig.enabled !== false && isAction) {
          resolvedFixed = "right";
        }

        const resolvedWidth =
          col.width ??
          col.meta?.width ??
          col.size ??
          (isAction
            ? stickyConfig.actionWidth ?? 76
            : lowerId === "sno" || lowerId === "s_no"
              ? 68
              : undefined);

        const resolvedAlign =
          col.align ?? col.meta?.align ?? (isAction ? "center" : "left");

        const canSort =
          !isAction &&
          col.enableSorting !== false &&
          col.sorter !== false &&
          (typeof col.sorter === "function" ||
            col.sorter === true ||
            col.accessorFn !== undefined ||
            rawPath !== undefined);

        const sorterFn =
          typeof col.sorter === "function"
            ? col.sorter
            : canSort
              ? (a: TData, b: TData) => {
                const valA = col.accessorFn
                  ? col.accessorFn(a, 0)
                  : getNestedValue(a, rawPath);
                const valB = col.accessorFn
                  ? col.accessorFn(b, 0)
                  : getNestedValue(b, rawPath);
                return compareValues(valA, valB);
              }
              : false;

        return {
          key: colId,
          title: resolveHeaderLabel(col, colId),
          dataIndex: rawPath as string | string[] | undefined,
          align: resolvedAlign,
          fixed: resolvedFixed,
          width: resolvedWidth,
          ellipsis: col.ellipsis,
          sorter: sorterFn,
          sortIcon: canSort
            ? ({ sortOrder }) => (
              <span className="inline-flex items-center shrink-0">
                {sortOrder === "ascend" ? (
                  <ArrowUp className="h-3.5 w-3.5 text-white" strokeWidth={2.2} />
                ) : sortOrder === "descend" ? (
                  <ArrowDown className="h-3.5 w-3.5 text-white" strokeWidth={2.2} />
                ) : (
                  <ArrowUpDown
                    className="h-3 w-3 text-white/70"
                    strokeWidth={2}
                  />
                )}
              </span>
            )
            : undefined,
          onHeaderCell: () => ({
            className: cx(
              isAction && "common-table-actions-col",
              headCellClassName,
            ),
          }),
          onCell: () => ({
            className: cx(
              isAction && "common-table-actions-col",
              col.className,
              cellClassName,
            ),
          }),
          render: (value: unknown, record: TData, rowIndex: number) => {
            if (isLoading) {
              return (
                <Skeleton.Input
                  active
                  size="small"
                  style={{
                    width: isAction ? 28 : "75%",
                    minWidth: isAction ? 28 : 48,
                    height: 16,
                  }}
                />
              );
            }

            const globalIndex = rowIndexOffset + rowIndex;
            const computedValue = (
              col.accessorFn ? col.accessorFn(record, globalIndex) : value
            ) as TValue;

            if (col.cell) {
              return col.cell({
                row: { original: record, index: globalIndex },
                getValue: () => computedValue,
              });
            }

            if (col.render) {
              return col.render(computedValue, record, globalIndex);
            }

            if (computedValue == null || computedValue === "") {
              return <span className="text-slate-400">—</span>;
            }

            return computedValue as React.ReactNode;
          },
        };
      });
  }, [
    columns,
    effectiveVisibility,
    stickyConfig.enabled,
    stickyConfig.actionWidth,
    headCellClassName,
    cellClassName,
    isLoading,
    rowIndexOffset,
    cx,
  ]);

  const tableData = useMemo<TData[]>(() => {
    if (!isLoading) {
      return Array.isArray(data)
        ? data.filter((item): item is TData => item != null && typeof item === "object")
        : [];
    }
    return Array.from({ length: Math.max(1, skeletonRows) }, (_, idx) => {
      return { __skeletonKey: `skeleton-${idx}` } as unknown as TData;
    });
  }, [data, isLoading, skeletonRows]);

  const resolveRowKey = (record: TData): React.Key => {
    const rec = record as Record<string, unknown>;
    if (rec.__skeletonKey) return String(rec.__skeletonKey);
    if (typeof rowKey === "function") return rowKey(record);
    if (typeof rowKey === "string" && rec[rowKey] != null) {
      return String(rec[rowKey]);
    }
    if (rec.id != null) return String(rec.id);
    if (rec.key != null) return String(rec.key);
    return JSON.stringify(rec);
  };

  return (
    <div className={cx(styles.wrapper, containerClassName)}>
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: COLOR.darkBlue,
            fontFamily: '"Geist", sans-serif',
            borderRadius: 8,
          },
          components: {
            Table: {
              headerBg: COLOR.darkBlue,
              headerColor: "#ffffff",
              headerSortActiveBg: "#003a78",
              headerSortHoverBg: "#003a78",
              headerSplitColor: "transparent",
              rowHoverBg: "#eff6ff",
              borderColor: "#eef2f7",
              cellPaddingBlockSM: 9,
              cellPaddingInlineSM: 14,
            },
          },
        }}
      >
        <Table<TData>
          columns={antColumns}
          dataSource={tableData}
          rowKey={resolveRowKey}
          pagination={false}
          size={size}
          scroll={scroll ?? { x: "max-content" }}
          showSorterTooltip={showSorterTooltip}
          onChange={onChange}
          className={tableClassName}
          locale={{
            emptyText: (
              <div className="py-8 text-center text-xs text-slate-500">
                {emptyMessage}
              </div>
            ),
          }}
          rowClassName={(record, index) => {
            const custom =
              typeof rowClassName === "function"
                ? rowClassName(record, index)
                : rowClassName ?? "";
            return cx(
              onRowClick && !isLoading && "cursor-pointer",
              custom,
            );
          }}
          onRow={(record, index) => ({
            onClick: () => {
              if (!isLoading && onRowClick && index !== undefined) {
                onRowClick(record, index);
              }
            },
          })}
        />
      </ConfigProvider>
    </div>
  );
}

export default DataTable;
