import { useMemo, useState } from "react";
import { Checkbox, ConfigProvider, Input, Popover } from "antd";
import { Columns3, Lock, RotateCcw, Search, X } from "lucide-react";
import type { ColumnDef, VisibilityState } from "./Datatable";
import { COLOR } from "../utils/colors";

export interface ColumnVisibilityItem {
  id: string;
  label: string;
  mandatory?: boolean;
}

export interface ShowHideColumnsProps<TData = unknown, TValue = unknown> {
  columns?: ColumnDef<TData, TValue>[];
  columnOptions?: ColumnVisibilityItem[];
  columnVisibility: VisibilityState;
  onColumnVisibilityChange: (
    updater: VisibilityState | ((prev: VisibilityState) => VisibilityState),
  ) => void;
  defaultColumnVisibility?: VisibilityState;
  mandatoryColumns?: string[];
  label?: string;
  className?: string;
}

const formatFallbackLabel = (id: string): string =>
  id
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

function extractColumnVisibilityItems<TData, TValue>(
  columns: ColumnDef<TData, TValue>[],
  mandatoryColumns: string[] = [],
): ColumnVisibilityItem[] {
  const mandatorySet = new Set(mandatoryColumns);

  return columns
    .filter((col) => !col.hidden)
    .map((col, index): ColumnVisibilityItem => {
      const id =
        col.id ??
        (col.key != null ? String(col.key) : undefined) ??
        (typeof col.accessorKey === "string"
          ? col.accessorKey.replace(/\./g, "_")
          : undefined) ??
        (col.dataIndex != null
          ? Array.isArray(col.dataIndex)
            ? col.dataIndex.join("_")
            : String(col.dataIndex).replace(/\./g, "_")
          : undefined) ??
        `column_${index}`;

      const headerLabel =
        col.meta?.label ||
        (typeof col.header === "string" && col.header.trim()
          ? col.header.trim()
          : typeof col.title === "string" && col.title.trim()
            ? col.title.trim()
            : formatFallbackLabel(id));

      const isMandatory =
        col.enableHiding === false ||
        col.meta?.mandatory === true ||
        col.meta?.required === true ||
        mandatorySet.has(id);

      return {
        id,
        label: headerLabel,
        mandatory: isMandatory,
      };
    });
}

const isVisibilityEqual = (
  a: VisibilityState,
  b: VisibilityState,
  items: ColumnVisibilityItem[],
) =>
  items.every(
    (item) => (a[item.id] !== false) === (b[item.id] !== false),
  );

export function ShowHideColumns<TData = unknown, TValue = unknown>({
  columns,
  columnOptions,
  columnVisibility,
  onColumnVisibilityChange,
  defaultColumnVisibility = {},
  mandatoryColumns = [],
  label = "Show/Hide Columns",
  className = "",
}: ShowHideColumnsProps<TData, TValue>) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const allColumns = useMemo<ColumnVisibilityItem[]>(() => {
    if (columnOptions && columnOptions.length > 0) {
      const mandatorySet = new Set(mandatoryColumns);
      return columnOptions.map((item) => ({
        ...item,
        mandatory: Boolean(item.mandatory || mandatorySet.has(item.id)),
      }));
    }
    if (columns && columns.length > 0) {
      return extractColumnVisibilityItems(columns, mandatoryColumns);
    }
    return [];
  }, [columnOptions, columns, mandatoryColumns]);

  const filteredColumns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allColumns;
    return allColumns.filter(
      (col) =>
        col.label.toLowerCase().includes(q) || col.id.toLowerCase().includes(q),
    );
  }, [allColumns, searchQuery]);

  const visibleCount = useMemo(
    () => allColumns.filter((col) => columnVisibility[col.id] !== false).length,
    [allColumns, columnVisibility],
  );
  const totalCount = allColumns.length;
  const hiddenCount = totalCount - visibleCount;

  const isDefaultState = useMemo(
    () => isVisibilityEqual(columnVisibility, defaultColumnVisibility, allColumns),
    [columnVisibility, defaultColumnVisibility, allColumns],
  );

  const handleToggleColumn = (col: ColumnVisibilityItem) => {
    const currentlyVisible = columnVisibility[col.id] !== false;
    if (currentlyVisible && (col.mandatory || visibleCount <= 1)) return;

    onColumnVisibilityChange((prev) => ({
      ...prev,
      [col.id]: !currentlyVisible,
    }));
  };

  const handleResetToDefault = () => {
    onColumnVisibilityChange({ ...defaultColumnVisibility });
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setSearchQuery("");
    }
  };

  if (totalCount === 0) return null;

  const popoverContent = (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: COLOR.darkBlue,
          fontFamily: '"DM Sans", sans-serif',
        },
      }}
    >
      <div className="w-[272px] max-w-[calc(100vw-2rem)]">
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
          <div>
            <h3 className="m-0 text-xs font-semibold text-slate-900">
              Show / Hide Columns
            </h3>
            <p className="m-0 text-[11px] text-slate-500 mt-0.5">
              {visibleCount} of {totalCount} columns visible
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleOpenChange(false)}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close columns panel"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {totalCount > 6 && (
          <div className="pt-2.5 pb-1.5">
            <Input
              size="small"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search columns..."
              aria-label="Search columns"
              allowClear
              prefix={<Search className="h-3.5 w-3.5 text-slate-400" />}
            />
          </div>
        )}

        <div
          className="max-h-60 overflow-y-auto py-1.5 space-y-0.5"
          role="group"
          aria-label="Toggle table columns"
        >
          {filteredColumns.length === 0 ? (
            <div className="py-4 text-center text-xs text-slate-400">
              No matching columns
            </div>
          ) : (
            filteredColumns.map((col) => {
              const isVisible = columnVisibility[col.id] !== false;
              const isLastVisible = isVisible && visibleCount <= 1;
              const isDisabled = Boolean(col.mandatory || isLastVisible);

              return (
                <div
                  key={col.id}
                  onClick={() => {
                    if (!isDisabled) handleToggleColumn(col);
                  }}
                  title={
                    col.mandatory
                      ? "Required column cannot be hidden"
                      : isLastVisible
                        ? "At least one column must remain visible"
                        : undefined
                  }
                  className={`flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-xs transition-colors select-none ${
                    isDisabled
                      ? "opacity-70 cursor-not-allowed"
                      : "cursor-pointer hover:bg-slate-100/80"
                  }`}
                >
                  <Checkbox
                    checked={isVisible}
                    disabled={isDisabled}
                    onClick={(e) => e.stopPropagation()}
                    onChange={() => handleToggleColumn(col)}
                  />
                  <span
                    className={`flex-1 truncate ${
                      isVisible ? "font-medium text-slate-800" : "text-slate-400"
                    }`}
                  >
                    {col.label}
                  </span>
                  {col.mandatory ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-400 shrink-0">
                      <Lock className="h-2.5 w-2.5" />
                      Required
                    </span>
                  ) : !isVisible ? (
                    <span className="text-[10px] font-medium text-slate-400 shrink-0">
                      Hidden
                    </span>
                  ) : null}
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
          <button
            type="button"
            onClick={handleResetToDefault}
            disabled={isDefaultState}
            className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenChange(false)}
            className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </ConfigProvider>
  );

  return (
    <Popover
      open={open}
      onOpenChange={handleOpenChange}
      trigger="click"
      placement="bottomLeft"
      content={popoverContent}
      arrow={false}
    >
      <button
        type="button"
        className={`h-9 px-3 flex items-center gap-1.5 border rounded-lg transition-all cursor-pointer shadow-xs text-xs font-medium shrink-0 whitespace-nowrap ${
          hiddenCount > 0
            ? "border-[#00458f] bg-[#eff6ff] text-[#00458f] font-semibold"
            : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900"
        } ${className}`.trim()}
        title={label}
        aria-label={label}
        aria-expanded={open}
      >
        <Columns3
          className={`h-3.5 w-3.5 shrink-0 ${
            hiddenCount > 0 ? "text-[#00458f]" : "text-slate-500"
          }`}
        />
        <span>{label}</span>
        <span
          className={`ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-semibold leading-none ${
            hiddenCount > 0
              ? "bg-[#00458f] text-white"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {visibleCount}/{totalCount}
        </span>
      </button>
    </Popover>
  );
}

export default ShowHideColumns;
