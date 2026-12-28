import React, { useState } from "react";
import { Popover } from "antd";
import {
  FileSpreadsheet,
  Filter,
  Plus,
  Printer,
  SlidersHorizontal,
} from "lucide-react";
import type { ColumnDef, VisibilityState } from "./Datatable";
import { CustomPanel } from "./CustomPanel";
import { ShowHideColumns, type ColumnVisibilityItem } from "./Column";
import { TableSearch } from "./TableSearch";
import { COLOR } from "../utils/colors";

export interface ExtraAddButton {
  onClick: () => void;
  title: string;
  icon?: React.ReactNode;
  className?: string;
}

export interface TableToolbarActionsProps<TData = unknown, TValue = unknown> {
  beforeColumnVisibilityActions?: React.ReactNode;
  columns?: ColumnDef<TData, TValue>[];
  columnOptions?: ColumnVisibilityItem[];
  columnVisibility?: VisibilityState;
  onColumnVisibilityChange?: (
    updater: VisibilityState | ((prev: VisibilityState) => VisibilityState),
  ) => void;
  defaultColumnVisibility?: VisibilityState;
  mandatoryColumns?: string[];
  showColumnVisibilityAction?: boolean;

  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  searchDelay?: number;
  searchAllowClear?: boolean;
  searchClassName?: string;
  showSearchAction?: boolean;

  onOpenFilter?: () => void;
  onCloseFilter?: () => void;
  isFilterOpen?: boolean;
  hasActiveFilters?: boolean;
  onClearFilters?: () => void;
  onApplyFilters?: () => void;
  activeFilterCount?: number;

  filterPopoverContent?: React.ReactNode;
  filterPanelContent?: React.ReactNode;
  filterPanelTitle?: string;
  filterPanelWidth?: string | number;

  onExport?: () => void;
  exportTitle?: string;
  onPrint?: () => void;
  onAdd?: () => void;
  addTitle?: string;
  extraAddButtons?: ExtraAddButton[];
  extraActions?: React.ReactNode;

  showFilterAction?: boolean;
  showExportAction?: boolean;
  showPrintAction?: boolean;
  className?: string;
}

export function TableToolbarActions<TData = unknown, TValue = unknown>({
  beforeColumnVisibilityActions,
  columns,
  columnOptions,
  columnVisibility,
  onColumnVisibilityChange,
  defaultColumnVisibility,
  mandatoryColumns,
  showColumnVisibilityAction = true,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  searchDelay = 300,
  searchAllowClear = true,
  searchClassName = "",
  showSearchAction = true,
  onOpenFilter,
  onCloseFilter,
  isFilterOpen: controlledIsFilterOpen,
  hasActiveFilters = false,
  onClearFilters,
  onApplyFilters,
  activeFilterCount,
  filterPopoverContent,
  filterPanelContent,
  filterPanelTitle = "Filter Records",
  filterPanelWidth = 640,
  onExport,
  exportTitle = "Export to Excel",
  onPrint,
  onAdd,
  addTitle = "Add New",
  extraAddButtons,
  extraActions,
  showFilterAction = true,
  showExportAction = true,
  showPrintAction = true,
  className = "",
}: TableToolbarActionsProps<TData, TValue>) {
  const [internalFilterOpen, setInternalFilterOpen] = useState(false);
  const [showActions, setShowActions] = useState(false);

  const isFilterOpen =
    controlledIsFilterOpen !== undefined
      ? controlledIsFilterOpen
      : internalFilterOpen;

  const handleOpenFilter = () => {
    if (controlledIsFilterOpen === undefined) {
      setInternalFilterOpen(true);
    }
    onOpenFilter?.();
  };

  const handleCloseFilter = () => {
    if (controlledIsFilterOpen === undefined) {
      setInternalFilterOpen(false);
    }
    onCloseFilter?.();
  };

  const handleDefaultPrint = () => {
    window.print();
  };

  const hasColumnConfig =
    showColumnVisibilityAction &&
    Boolean(columnVisibility && onColumnVisibilityChange) &&
    Boolean(
      (columns && columns.length > 0) ||
        (columnOptions && columnOptions.length > 0),
    );

  const hasSearch = showSearchAction && Boolean(onSearchChange);
  const hasFilterTrigger =
    showFilterAction &&
    Boolean(onOpenFilter || filterPanelContent || filterPopoverContent);
  const hasExport = showExportAction && Boolean(onExport);
  const hasPrint = showPrintAction;
  const hasActionsMenu = hasFilterTrigger || hasExport || hasPrint;

  const actionsPopupContent = (
    <div className="flex items-center gap-1.5" role="menu">
      {hasFilterTrigger && (
        filterPopoverContent ? (
          <Popover
            trigger="click"
            placement="bottomRight"
            content={filterPopoverContent}
            arrow={false}
          >
            <button
              type="button"
              className={`p-2 rounded-lg transition-colors cursor-pointer flex items-center gap-1 text-xs font-medium ${
                hasActiveFilters
                  ? "text-[#00458f] bg-[#eff6ff] font-semibold"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
              title="Filter Records"
              aria-label="Filter Records"
            >
              <Filter className="w-4 h-4" />
              {activeFilterCount && activeFilterCount > 0 ? (
                <span className="px-1.5 py-0.5 rounded-[4px] bg-[#00458f] text-white text-[10px] font-bold leading-none">
                  {activeFilterCount}
                </span>
              ) : null}
            </button>
          </Popover>
        ) : (
          <button
            type="button"
            onClick={() => {
              setShowActions(false);
              handleOpenFilter();
            }}
            className={`p-2 rounded-lg transition-colors cursor-pointer flex items-center gap-1 text-xs font-medium ${
              hasActiveFilters
                ? "text-[#00458f] bg-[#eff6ff] font-semibold"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
            title="Filter Records"
            aria-label="Filter Records"
          >
            <Filter className="w-4 h-4" />
            {activeFilterCount && activeFilterCount > 0 ? (
              <span className="px-1.5 py-0.5 rounded-[4px] bg-[#00458f] text-white text-[10px] font-bold leading-none">
                {activeFilterCount}
              </span>
            ) : null}
          </button>
        )
      )}

      {hasExport && (
        <button
          type="button"
          onClick={() => {
            setShowActions(false);
            onExport?.();
          }}
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer flex items-center text-xs font-medium"
          title={exportTitle}
          aria-label={exportTitle}
        >
          <FileSpreadsheet className="w-4 h-4" />
        </button>
      )}

      {hasPrint && (
        <button
          type="button"
          onClick={() => {
            setShowActions(false);
            if (onPrint) {
              onPrint();
            } else {
              handleDefaultPrint();
            }
          }}
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer flex items-center text-xs font-medium"
          title="Print"
          aria-label="Print"
        >
          <Printer className="w-4 h-4" />
        </button>
      )}
    </div>
  );

  return (
    <>
      <div
        className={`flex flex-wrap items-center gap-2.5 w-full min-w-0 xl:w-auto xl:justify-end ${className}`.trim()}
      >
        {beforeColumnVisibilityActions}

        {hasColumnConfig && columnVisibility && onColumnVisibilityChange && (
          <ShowHideColumns
            columns={columns}
            columnOptions={columnOptions}
            columnVisibility={columnVisibility}
            onColumnVisibilityChange={onColumnVisibilityChange}
            defaultColumnVisibility={defaultColumnVisibility}
            mandatoryColumns={mandatoryColumns}
          />
        )}

        {hasSearch && onSearchChange && (
          <div
            className={`w-full sm:w-60 md:w-64 min-w-0 flex-1 sm:flex-initial ${searchClassName}`.trim()}
          >
            <TableSearch
              value={searchValue ?? ""}
              onChange={onSearchChange}
              placeholder={searchPlaceholder}
              delay={searchDelay}
              allowClear={searchAllowClear}
            />
          </div>
        )}

        <div className="flex items-center gap-2 shrink-0">
          {hasFilterTrigger && !hasExport && !hasPrint ? (
            filterPopoverContent ? (
              <Popover
                open={showActions}
                onOpenChange={setShowActions}
                trigger="click"
                placement="bottomRight"
                content={filterPopoverContent}
                arrow={false}
                styles={{
                  container: {
                    borderRadius: 12,
                    padding: "10px 12px",
                    boxShadow: "0 12px 28px rgba(15, 23, 42, 0.14)",
                    border: "1px solid #e2e8f0",
                  },
                }}
              >
                <button
                  type="button"
                  className={`h-9 w-9 relative flex items-center justify-center border rounded-lg transition-all cursor-pointer shadow-xs ${
                    hasActiveFilters
                      ? "border-[#00458f] bg-[#eff6ff] text-[#00458f]"
                      : "border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
                  }`}
                  title="Filter Records"
                  aria-label="Filter Records"
                  aria-expanded={showActions}
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  {activeFilterCount && activeFilterCount > 0 ? (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[16px] px-1 py-0.5 rounded-[4px] bg-[#00458f] text-white text-[10px] font-bold leading-none text-center">
                      {activeFilterCount}
                    </span>
                  ) : hasActiveFilters ? (
                    <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#00458f]" />
                  ) : null}
                </button>
              </Popover>
            ) : (
              <button
                type="button"
                onClick={handleOpenFilter}
                className={`h-9 w-9 relative flex items-center justify-center border rounded-lg transition-all cursor-pointer shadow-xs ${
                  hasActiveFilters
                    ? "border-[#00458f] bg-[#eff6ff] text-[#00458f]"
                    : "border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
                }`}
                title="Filter Records"
                aria-label="Filter Records"
              >
                <SlidersHorizontal className="h-4 w-4" />
                {activeFilterCount && activeFilterCount > 0 ? (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[16px] px-1 py-0.5 rounded-[4px] bg-[#00458f] text-white text-[10px] font-bold leading-none text-center">
                    {activeFilterCount}
                  </span>
                ) : hasActiveFilters ? (
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#00458f]" />
                ) : null}
              </button>
            )
          ) : (
            hasActionsMenu && (
              <Popover
                open={showActions}
                onOpenChange={setShowActions}
                trigger="click"
                placement="bottomRight"
                content={actionsPopupContent}
                arrow={false}
                styles={{
                  container: {
                    borderRadius: 12,
                    padding: "6px 8px",
                    boxShadow: "0 12px 28px rgba(15, 23, 42, 0.14)",
                    border: "1px solid #e2e8f0",
                  },
                }}
              >
                <button
                  type="button"
                  className={`h-9 px-2.5 flex items-center gap-1.5 border rounded-lg transition-all cursor-pointer shadow-xs text-xs font-medium ${
                    hasActiveFilters
                      ? "border-[#00458f] bg-[#eff6ff] text-[#00458f] font-semibold"
                      : "border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
                  }`}
                  title="Table Actions & Filters"
                  aria-label="Table Actions"
                  aria-expanded={showActions}
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  {activeFilterCount && activeFilterCount > 0 ? (
                    <span className="px-1.5 py-0.5 rounded-[4px] bg-[#00458f] text-white text-[10px] font-bold leading-none">
                      {activeFilterCount}
                    </span>
                  ) : hasActiveFilters ? (
                    <span className="w-2 h-2 rounded-full bg-[#00458f]" />
                  ) : null}
                </button>
              </Popover>
            )
          )}

          {onAdd && (
            <button
              type="button"
              onClick={onAdd}
              style={{ backgroundColor: COLOR.darkBlue }}
              className="h-9 w-9 p-0 shrink-0 text-white cursor-pointer hover:opacity-90 rounded-lg flex items-center justify-center shadow-xs transition-opacity"
              title={addTitle}
              aria-label={addTitle}
            >
              <Plus className="h-4 w-4" strokeWidth={2.2} />
            </button>
          )}

          {extraAddButtons?.map((btn, idx) => (
            <button
              key={idx}
              type="button"
              onClick={btn.onClick}
              style={btn.className ? undefined : { backgroundColor: COLOR.darkBlue }}
              className={
                btn.className ||
                "h-9 w-9 p-0 shrink-0 text-white cursor-pointer hover:opacity-90 rounded-lg flex items-center justify-center shadow-xs transition-opacity"
              }
              title={btn.title}
              aria-label={btn.title}
            >
              {btn.icon || <Plus className="h-4 w-4" />}
            </button>
          ))}

          {extraActions}
        </div>
      </div>

      {filterPanelContent && (
        <CustomPanel
          isOpen={isFilterOpen}
          title={filterPanelTitle}
          width={filterPanelWidth}
          onClose={handleCloseFilter}
          onCancel={onClearFilters ?? handleCloseFilter}
          onSave={onApplyFilters}
          saveLabel="Apply Filters"
          cancelLabel="Reset Filters"
          footerExtra={
            onClearFilters && hasActiveFilters ? (
              <button
                type="button"
                onClick={onClearFilters}
                className="text-xs text-slate-500 hover:text-rose-600 font-medium transition cursor-pointer"
              >
                Clear all
              </button>
            ) : undefined
          }
        >
          {filterPanelContent}
        </CustomPanel>
      )}
    </>
  );
}

export default TableToolbarActions;
