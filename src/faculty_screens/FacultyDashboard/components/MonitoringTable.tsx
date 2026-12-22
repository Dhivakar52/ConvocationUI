import React, { useMemo } from "react";
import DataTable, { type ColumnDef } from "../../../common/Datatable";
import {
  buildMonitoringTotals,
  calculatePercentage,
  formatCount,
  type DashboardIconKey,
  type DashboardTone,
  type MonitoringCategoryRow,
} from "../../../constants/facultyDashboardData";
import { DASHBOARD_ICONS, TONE_STYLES } from "./DashboardTheme";

interface MonitoringTableProps {
  title: string;
  subtitle: string;
  badgeText: string;
  iconKey: DashboardIconKey;
  tone: DashboardTone;
  categoryHeader: string;
  completedHeader: string;
  percentageHeader: string;
  rows: MonitoringCategoryRow[];
}

const MonitoringTable: React.FC<MonitoringTableProps> = ({
  title,
  subtitle,
  badgeText,
  iconKey,
  tone,
  categoryHeader,
  completedHeader,
  percentageHeader,
  rows,
}) => {
  const Icon = DASHBOARD_ICONS[iconKey];
  const themeTone = TONE_STYLES[tone];

  const tableRows = useMemo(
    () => [...rows, buildMonitoringTotals(rows, `${title}-total`)],
    [rows, title],
  );

  const columns = useMemo<ColumnDef<MonitoringCategoryRow>[]>(
    () => [
      {
        id: "category",
        accessorKey: "category",
        header: categoryHeader,
        enableSorting: false,
        render: (_value, row) => (
          <span
            className={`text-[13px] ${
              row.isTotal
                ? "font-bold text-[#00458F]"
                : "font-semibold text-[#0A192E]"
            }`}
          >
            {row.category}
          </span>
        ),
      },
      {
        id: "total",
        accessorKey: "total",
        header: "Total",
        align: "right",
        enableSorting: false,
        render: (_value, row) => (
          <span
            className={`tabular-nums ${
              row.isTotal
                ? "font-bold text-[#0A192E]"
                : "font-medium text-[#202124]"
            }`}
          >
            {formatCount(row.total)}
          </span>
        ),
      },
      {
        id: "completed",
        accessorKey: "completed",
        header: completedHeader,
        align: "right",
        enableSorting: false,
        render: (_value, row) => (
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs tabular-nums ${
              row.isTotal
                ? "bg-[#DCFCE7] font-bold text-[#15803D]"
                : "bg-[#F0FDF4] font-semibold text-[#15803D]"
            }`}
          >
            {formatCount(row.completed)}
          </span>
        ),
      },
      {
        id: "pending",
        accessorKey: "pending",
        header: "Pending",
        align: "right",
        enableSorting: false,
        render: (_value, row) => (
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs tabular-nums ${
              row.isTotal
                ? "bg-[#FFF2D2] font-bold text-[#B45309]"
                : "bg-[#FFFBEB] font-semibold text-[#B45309]"
            }`}
          >
            {formatCount(row.pending)}
          </span>
        ),
      },
      {
        id: "percentage",
        header: percentageHeader,
        align: "right",
        enableSorting: false,
        width: 155,
        render: (_value, row) => {
          const pct = calculatePercentage(row.completed, row.total);
          return (
            <div className="flex items-center justify-end gap-2">
              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: themeTone.progressColor,
                  }}
                />
              </div>
              <span
                className="min-w-[44px] text-right text-xs font-bold tabular-nums"
                style={{ color: themeTone.accentText }}
              >
                {pct.toFixed(1)}%
              </span>
            </div>
          );
        },
      },
    ],
    [
      categoryHeader,
      completedHeader,
      percentageHeader,
      themeTone.accentText,
      themeTone.progressColor,
    ],
  );

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_2px_10px_rgba(10,25,46,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            style={{
              backgroundColor: themeTone.iconBg,
              color: themeTone.iconColor,
            }}
          >
            <Icon size={18} />
          </span>
          <div className="min-w-0">
            <h3 className="font-dm-sans text-[15px] font-bold text-[#0A192E]">
              {title}
            </h3>
            <p className="mt-0.5 text-xs text-[#888888]">{subtitle}</p>
          </div>
        </div>

        <span
          className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
          style={{
            backgroundColor: themeTone.badgeBg,
            color: themeTone.badgeText,
          }}
        >
          {badgeText}
        </span>
      </div>

      <DataTable<MonitoringCategoryRow>
        columns={columns}
        data={tableRows}
        rowKey="id"
        size="small"
        rowClassName={(row) =>
          row.isTotal ? "bg-[#F4F9FF] font-semibold" : ""
        }
      />
    </article>
  );
};

export default MonitoringTable;
