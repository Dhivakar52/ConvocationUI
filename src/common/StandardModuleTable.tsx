import { useMemo, useState, type ComponentType, type ReactNode } from "react";
import { DatePicker, Input, Select, Tag, type TableProps } from "antd";
import dayjs from "dayjs";
import {
  DataTable,
  type ColumnDef,
  type TableSortState,
  type VisibilityState,
} from "./Datatable";
import {
  compareValuesWithOrder,
  getNestedValue,
  resolveColumnId,
} from "./tableSortUtils";
import Pagination from "./Pagination";
import CustomPanel from "./CustomPanel";
import { FilterGrid } from "./FilterGrid";
import TableToolbarActions from "./TableToolbarActions";
import { COLOR } from "../utils/colors";

export interface ModuleFilterField {
  label: string;
  key: string;
  type?: "text" | "select" | "date";
  options?: { label: string; value: string }[] | string[];
  placeholder?: string;
  loading?: boolean;
  match?: (value: unknown, filterValue: string) => boolean;
}

export interface StandardModuleTableProps<TData extends object> {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  icon?: ComponentType<{ className?: string }>;
  searchPlaceholder?: string;
  columns: ColumnDef<TData, unknown>[];
  data: TData[];
  rowKey?: string | ((record: TData) => React.Key);
  searchField?: (item: TData) => string;
  searchKeys?: (keyof TData)[];
  isLoading?: boolean;
  filterFields?: ModuleFilterField[];
  onFiltersChange?: (filters: Record<string, string>) => void;
  onSortChange?: (sort: TableSortState | null) => void;
  onAdd?: () => void;
  addLabel?: string;
  onExport?: () => void;
  headerExtra?: ReactNode;
  emptyMessage?: ReactNode;
  onRowClick?: (row: TData) => void;
  serverPagination?: {
    totalRecords: number;
    page: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    onPageSizeChange?: (pageSize: number) => void;
  };
  serverSearch?: {
    value: string;
    onChange: (value: string) => void;
  };
  serverSort?: {
    sortState: TableSortState | null;
    onChange: (sort: TableSortState | null) => void;
  };
  pageSizeOptions?: number[];
  itemLabel?: string;
  className?: string;
}

export function StandardModuleTable<TData extends object>({
  eyebrow,
  title,
  subtitle,
  icon: Icon,
  searchPlaceholder = "Search...",
  columns,
  data,
  rowKey,
  searchField,
  searchKeys,
  isLoading = false,
  filterFields = [],
  onFiltersChange,
  onSortChange,
  onAdd,
  addLabel = "Add New",
  onExport,
  headerExtra,
  emptyMessage = "No records found.",
  onRowClick,
  serverPagination,
  serverSearch,
  serverSort,
  pageSizeOptions = [5, 10, 25, 50, 100],
  itemLabel = "records",
  className = "",
}: StandardModuleTableProps<TData>) {
  const [localSearch, setLocalSearch] = useState("");
  const searchValue = serverSearch ? serverSearch.value : localSearch;
  const onSearchChange = serverSearch ? serverSearch.onChange : setLocalSearch;

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});
  const [appliedFilters, setAppliedFilters] = useState<Record<string, string>>({});

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortState, setSortState] = useState<TableSortState | null>(null);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});

  const activeFilterCount = useMemo(
    () =>
      Object.values(appliedFilters).filter((v) => v && v.trim() !== "").length,
    [appliedFilters],
  );

  const filteredData = useMemo(() => {
    if (serverPagination) return data;

    return data.filter((item) => {
      const record = item as Record<string, unknown>;
      if (searchValue.trim()) {
        const query = searchValue.toLowerCase();
        let matchesSearch = false;

        if (searchField) {
          matchesSearch = searchField(item).toLowerCase().includes(query);
        } else if (searchKeys && searchKeys.length > 0) {
          matchesSearch = searchKeys.some((k) => {
            const val = record[String(k)];
            return val != null && String(val).toLowerCase().includes(query);
          });
        } else {
          matchesSearch = Object.values(record).some(
            (val) => val != null && String(val).toLowerCase().includes(query),
          );
        }

        if (!matchesSearch) return false;
      }

      for (const [key, value] of Object.entries(appliedFilters)) {
        if (!value || value.trim() === "") continue;
        const itemVal = record[key];
        const field = filterFields.find((f) => f.key === key);
        if (field?.match) {
          if (!field.match(itemVal, value)) return false;
          continue;
        }
        if (itemVal == null) return false;
        if (String(itemVal).toLowerCase() !== value.toLowerCase()) {
          return false;
        }
      }

      return true;
    });
  }, [
    data,
    searchValue,
    searchField,
    searchKeys,
    appliedFilters,
    filterFields,
    serverPagination,
  ]);

  const activeSortState = serverSort ? serverSort.sortState : sortState;

  const sortedData = useMemo(() => {
    if (serverPagination || serverSort || !sortState) return filteredData;

    const targetCol = columns.find(
      (col, idx) => resolveColumnId(col, idx) === sortState.columnKey,
    );
    if (!targetCol) return filteredData;

    const rawPath = targetCol.dataIndex ?? targetCol.accessorKey;
    const customSorter =
      typeof targetCol.sorter === "function" ? targetCol.sorter : null;
    const dir = sortState.order === "descend" ? -1 : 1;

    return [...filteredData].sort((a, b) => {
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
  }, [filteredData, sortState, columns, serverPagination, serverSort]);

  const paginatedData = useMemo(() => {
    if (serverPagination) return sortedData;
    const start = (currentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, currentPage, pageSize, serverPagination]);

  const totalRecords = serverPagination
    ? serverPagination.totalRecords
    : sortedData.length;

  const handleTableChange: TableProps<TData>["onChange"] = (
    _pagination,
    _filters,
    sorter,
  ) => {
    if (serverPagination && !serverSort) return;
    const activeSorter = Array.isArray(sorter) ? sorter[0] : sorter;
    const nextSort: TableSortState | null =
      activeSorter && activeSorter.order
        ? {
            columnKey: String(
              activeSorter.columnKey ?? activeSorter.field ?? "",
            ),
            order: activeSorter.order,
          }
        : null;
    if (serverSort) {
      serverSort.onChange(nextSort);
      onSortChange?.(nextSort);
      return;
    }
    setSortState(nextSort);
    onSortChange?.(nextSort);
    setCurrentPage(1);
  };

  const activePage = serverPagination ? serverPagination.page : currentPage;
  const activePageSize = serverPagination ? serverPagination.pageSize : pageSize;
  const handlePageChange = serverPagination
    ? serverPagination.onPageChange
    : setCurrentPage;
  const handlePageSizeChange = serverPagination
    ? serverPagination.onPageSizeChange || (() => {})
    : (newSize: number) => {
        setPageSize(newSize);
        setCurrentPage(1);
      };

  const handleApplyFilters = () => {
    const next = { ...filterValues };
    setAppliedFilters(next);
    onFiltersChange?.(next);
    if (!serverPagination) setCurrentPage(1);
    setIsFilterOpen(false);
  };

  const handleResetFilters = () => {
    setFilterValues({});
    setAppliedFilters({});
    onFiltersChange?.({});
    if (!serverPagination) setCurrentPage(1);
  };

  const handleClearSingleFilter = (key: string) => {
    const next = { ...appliedFilters };
    delete next[key];
    setAppliedFilters(next);
    onFiltersChange?.(next);
    setFilterValues((prev) => {
      const nextDraft = { ...prev };
      delete nextDraft[key];
      return nextDraft;
    });
    if (!serverPagination) setCurrentPage(1);
  };

  return (
    <div className={`w-full space-y-4 ${className}`.trim()}>
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {Icon && (
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 border border-[#bfdbfe]"
                style={{ backgroundColor: "#eff6ff", color: COLOR.darkBlue }}
              >
                <Icon className="w-5 h-5" />
              </div>
            )}
            <div className="min-w-0">
              {eyebrow && (
                <p
                  className="m-0 text-[10.5px] font-semibold uppercase tracking-[0.08em] leading-tight truncate"
                  style={{ color: COLOR.darkBlue }}
                >
                  {eyebrow}
                </p>
              )}
              <h2 className="m-0 text-base sm:text-lg font-bold text-slate-900 leading-tight truncate">
                {title || "Records"}
              </h2>
              {subtitle && (
                <p className="m-0 text-xs text-slate-500 mt-0.5 truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <TableToolbarActions
            columns={columns}
            columnVisibility={columnVisibility}
            onColumnVisibilityChange={setColumnVisibility}
            searchValue={searchValue}
            searchDelay={serverSearch ? 450 : 300}
            onSearchChange={(val) => {
              onSearchChange(val);
              if (!serverPagination) setCurrentPage(1);
            }}
            searchPlaceholder={searchPlaceholder}
            onOpenFilter={
              filterFields.length > 0
                ? () => {
                    setFilterValues({ ...appliedFilters });
                    setIsFilterOpen(true);
                  }
                : undefined
            }
            hasActiveFilters={activeFilterCount > 0}
            activeFilterCount={activeFilterCount}
            onClearFilters={handleResetFilters}
            onExport={onExport}
            showExportAction={Boolean(onExport)}
            onAdd={onAdd}
            addTitle={addLabel}
            extraActions={headerExtra}
            showFilterAction={filterFields.length > 0}
          />
        </div>

        {activeFilterCount > 0 && (
          <div className="px-4 py-2.5 bg-slate-50/70 border-b border-slate-100 flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-500 mr-1 font-medium">
              Applied:
            </span>
            {Object.entries(appliedFilters).map(([k, val]) => {
              if (!val) return null;
              const field = filterFields.find((f) => f.key === k);
              const matchedOption = (field?.options || []).find((opt) =>
                typeof opt === "string" ? opt === val : opt.value === val,
              );
              const displayVal =
                typeof matchedOption === "string"
                  ? matchedOption
                  : matchedOption?.label || val;
              return (
                <Tag
                  key={k}
                  closable
                  onClose={(e) => {
                    e.preventDefault();
                    handleClearSingleFilter(k);
                  }}
                  className="!m-0 rounded-[4px] border-[#bfdbfe] bg-[#eff6ff] text-[#00458f] text-xs font-medium"
                >
                  <span>{field?.label || k}: </span>
                  <strong className="font-semibold">{displayVal}</strong>
                </Tag>
              );
            })}
          </div>
        )}

        <DataTable
          columns={columns}
          data={paginatedData}
          rowKey={rowKey}
          columnVisibility={columnVisibility}
          isLoading={isLoading}
          skeletonRows={activePageSize || 10}
          emptyMessage={emptyMessage}
          onRowClick={onRowClick}
          onChange={!serverPagination || serverSort ? handleTableChange : undefined}
          externalSort={!serverPagination || Boolean(serverSort)}
          sortState={!serverPagination || serverSort ? activeSortState : undefined}
          rowIndexOffset={(activePage - 1) * activePageSize}
        />

        {totalRecords > 0 && (
          <div className="px-4 py-3.5 border-t border-slate-100 bg-white">
            <Pagination
              currentPage={activePage}
              pageSize={activePageSize}
              totalRecords={totalRecords}
              disabled={isLoading && Boolean(serverPagination)}
              onPageChange={handlePageChange}
              onPageSizeChange={handlePageSizeChange}
              pageSizeOptions={pageSizeOptions}
              itemLabel={itemLabel}
            />
          </div>
        )}
      </section>

      {filterFields.length > 0 && (
        <CustomPanel
          isOpen={isFilterOpen}
          onClose={() => setIsFilterOpen(false)}
          title="Filter Records"
          width={640}
          onCancel={handleResetFilters}
          onSave={handleApplyFilters}
          saveLabel="Apply Filters"
          cancelLabel="Reset"
        >
          <FilterGrid>
            {filterFields.map((field) => {
              const val = filterValues[field.key] ?? "";
              const normalizedOptions = (field.options || []).map((opt) =>
                typeof opt === "string" ? { label: opt, value: opt } : opt,
              );

              return (
                <div key={field.key} className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    {field.label}
                  </label>
                  {field.type === "select" ? (
                    <Select
                      allowClear
                      loading={field.loading}
                      notFoundContent={field.loading ? "Loading..." : undefined}
                      placeholder={
                        field.placeholder || `Select ${field.label}...`
                      }
                      value={
                        val === "" &&
                        normalizedOptions.some((opt) => opt.value === "")
                          ? ""
                          : val || undefined
                      }
                      onChange={(newVal) =>
                        setFilterValues((prev) => ({
                          ...prev,
                          [field.key]: newVal ?? "",
                        }))
                      }
                      options={normalizedOptions}
                      className="w-full"
                    />
                  ) : field.type === "date" ? (
                    <DatePicker
                      value={val ? dayjs(val) : null}
                      onChange={(d) =>
                        setFilterValues((prev) => ({
                          ...prev,
                          [field.key]: d ? d.format("YYYY-MM-DD") : "",
                        }))
                      }
                      className="w-full"
                    />
                  ) : (
                    <Input
                      placeholder={
                        field.placeholder || `Filter by ${field.label}...`
                      }
                      value={val}
                      onChange={(e) =>
                        setFilterValues((prev) => ({
                          ...prev,
                          [field.key]: e.target.value,
                        }))
                      }
                    />
                  )}
                </div>
              );
            })}
          </FilterGrid>
        </CustomPanel>
      )}
    </div>
  );
}

export default StandardModuleTable;
