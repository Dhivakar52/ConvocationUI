import { ConfigProvider, Pagination as AntPagination, Select } from "antd";
import { createStyles } from "antd-style";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { COLOR } from "../utils/colors";

export interface PaginationTable {
  getState: () => { pagination: { pageIndex: number; pageSize: number } };
  setPageIndex: (index: number) => void;
  setPageSize: (size: number) => void;
  previousPage: () => void;
  nextPage: () => void;
  getCanPreviousPage: () => boolean;
  getCanNextPage: () => boolean;
}

export interface PaginationProps {
  table?: PaginationTable;
  totalCount?: number;
  totalRecords?: number;
  currentPage?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
  itemLabel?: string;
  showWhenEmpty?: boolean;
  disabled?: boolean;
  className?: string;
}

const useStyles = createStyles(({ css }) => ({
  root: css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    width: 100%;
    font-family: "Geist", sans-serif;

    .ant-pagination {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 4px;
      margin: 0 !important;
      font-family: "Geist", sans-serif !important;
    }

    .ant-pagination-item,
    .ant-pagination-prev,
    .ant-pagination-next,
    .ant-pagination-jump-prev,
    .ant-pagination-jump-next {
      min-width: 30px !important;
      height: 30px !important;
      line-height: 28px !important;
      margin-inline-end: 0 !important;
      border-radius: 6px !important;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .ant-pagination-item {
      border: 1px solid transparent !important;
      background: transparent !important;
    }

    .ant-pagination-item a {
      color: #475569 !important;
      font-size: 12.5px !important;
      font-weight: 500;
      padding: 0 6px !important;
    }

    .ant-pagination-item:hover:not(.ant-pagination-item-active) {
      background: #f1f5f9 !important;
    }

    .ant-pagination-item-active {
      border: 1px solid #bfdbfe !important;
      background: #eff6ff !important;
    }

    .ant-pagination-item-active a {
      color: ${COLOR.darkBlue} !important;
      font-weight: 700 !important;
    }

    .ant-pagination-prev .ant-pagination-item-link,
    .ant-pagination-next .ant-pagination-item-link {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      width: 30px;
      height: 30px;
      border: 1px solid #e2e8f0 !important;
      border-radius: 6px !important;
      background: #ffffff !important;
      color: #475569 !important;
      transition: all 0.15s ease;
    }

    .ant-pagination-prev:hover:not(.ant-pagination-disabled) .ant-pagination-item-link,
    .ant-pagination-next:hover:not(.ant-pagination-disabled) .ant-pagination-item-link {
      border-color: ${COLOR.darkBlue} !important;
      color: ${COLOR.darkBlue} !important;
      background: #f8fafc !important;
    }

    .ant-pagination-disabled .ant-pagination-item-link {
      opacity: 0.4 !important;
      cursor: not-allowed !important;
    }
  `,
}));

export const Pagination = ({
  table,
  totalCount,
  totalRecords,
  currentPage: propCurrentPage,
  pageSize: propPageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [5, 10, 25, 50, 100],
  itemLabel = "records",
  showWhenEmpty = false,
  disabled = false,
  className = "",
}: PaginationProps) => {
  const { styles, cx } = useStyles();
  const effectiveTotal = totalRecords ?? totalCount ?? 0;

  const pageIndex = table
    ? table.getState().pagination.pageIndex
    : (propCurrentPage ?? 1) - 1;

  const rawPageSize = table
    ? table.getState().pagination.pageSize
    : propPageSize ?? 10;
  const pageSize =
    Number.isFinite(rawPageSize) && rawPageSize > 0 ? rawPageSize : 10;

  const totalPages = Math.max(1, Math.ceil(effectiveTotal / pageSize));
  const currentPage = Math.min(Math.max(1, pageIndex + 1), totalPages);

  if (effectiveTotal === 0 && !showWhenEmpty) return null;

  const start =
    effectiveTotal === 0 ? 0 : Math.min((currentPage - 1) * pageSize + 1, effectiveTotal);
  const end =
    effectiveTotal === 0 ? 0 : Math.min(currentPage * pageSize, effectiveTotal);

  const handlePageChange = (nextPage: number, nextSize?: number) => {
    if (disabled) return;
    if (nextSize && nextSize !== pageSize) {
      if (table) {
        table.setPageSize(nextSize);
        table.setPageIndex(0);
      } else {
        onPageSizeChange?.(nextSize);
        if (!onPageSizeChange) {
          onPageChange?.(1);
        }
      }
      return;
    }

    const bounded = Math.min(Math.max(1, nextPage), totalPages);
    if (bounded === currentPage) return;

    if (table) {
      table.setPageIndex(bounded - 1);
    } else {
      onPageChange?.(bounded);
    }
  };

  const handlePageSizeSelect = (nextSize: number) => {
    if (disabled) return;
    if (table) {
      table.setPageSize(nextSize);
      table.setPageIndex(0);
    } else {
      onPageSizeChange?.(nextSize);
      if (!onPageSizeChange) {
        onPageChange?.(1);
      }
    }
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: COLOR.darkBlue,
          fontFamily: '"Geist", sans-serif',
          borderRadius: 6,
        },
      }}
    >
      <div className={cx(styles.root, className)}>
        <div className="flex items-center gap-3 flex-wrap text-xs text-slate-600">
          <span>
            Showing{" "}
            <strong className="font-semibold text-slate-900">{start}</strong> to{" "}
            <strong className="font-semibold text-slate-900">{end}</strong> of{" "}
            <strong className="font-semibold text-slate-900">
              {effectiveTotal.toLocaleString()}
            </strong>{" "}
            {itemLabel}
          </span>

          <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
            •
          </span>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Per page:</span>
            <Select<number>
              size="small"
              aria-label="Records per page"
              disabled={disabled}
              value={pageSize}
              onChange={handlePageSizeSelect}
              options={pageSizeOptions.map((size) => ({
                value: size,
                label: String(size),
              }))}
              style={{ width: 68 }}
            />
          </div>
        </div>

        <AntPagination
          current={currentPage}
          pageSize={pageSize}
          total={effectiveTotal}
          disabled={disabled}
          onChange={handlePageChange}
          showSizeChanger={false}
          showLessItems
          itemRender={(_page, type, originalElement) => {
            if (type === "prev") {
              return (
                <button
                  type="button"
                  className="ant-pagination-item-link"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
              );
            }
            if (type === "next") {
              return (
                <button
                  type="button"
                  className="ant-pagination-item-link"
                  aria-label="Next page"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              );
            }
            return originalElement;
          }}
        />
      </div>
    </ConfigProvider>
  );
};

export default Pagination;
