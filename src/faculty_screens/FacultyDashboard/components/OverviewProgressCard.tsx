import React from "react";
import {
  calculatePercentage,
  formatCount,
  type OverviewMetricBreakdown,
} from "../../../constants/facultyDashboardData";
import { DASHBOARD_ICONS, TONE_STYLES } from "./DashboardTheme";

interface OverviewProgressCardProps {
  data: OverviewMetricBreakdown;
}

const OverviewProgressCard: React.FC<OverviewProgressCardProps> = ({
  data,
}) => {
  const Icon = DASHBOARD_ICONS[data.iconKey];
  const tone = TONE_STYLES[data.tone];
  const percentage = calculatePercentage(data.completed, data.total);

  return (
    <article className="flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_2px_10px_rgba(10,25,46,0.04)] sm:p-5">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
              style={{
                backgroundColor: tone.iconBg,
                color: tone.iconColor,
              }}
            >
              <Icon size={18} />
            </span>
            <div className="min-w-0">
              <h3 className="font-dm-sans text-[15px] font-bold text-[#0A192E]">
                {data.title}
              </h3>
              <p className="mt-0.5 text-xs text-[#888888]">{data.subtitle}</p>
            </div>
          </div>
          <span
            className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
            style={{
              backgroundColor: tone.badgeBg,
              color: tone.badgeText,
            }}
          >
            {data.badgeText}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200/70 bg-[#F8FAFC] px-3 py-2.5">
            <p className="text-[11px] font-medium text-[#535353]">
              {data.totalLabel}
            </p>
            <p className="mt-1 font-dm-sans text-lg font-bold tabular-nums text-[#0A192E]">
              {formatCount(data.total)}
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200/70 bg-[#F0FDF4] px-3 py-2.5">
            <p className="text-[11px] font-medium text-[#15803D]">
              {data.completedLabel}
            </p>
            <p className="mt-1 font-dm-sans text-lg font-bold tabular-nums text-[#15803D]">
              {formatCount(data.completed)}
            </p>
          </div>

          <div className="rounded-xl border border-amber-200/70 bg-[#FFFBEB] px-3 py-2.5">
            <p className="text-[11px] font-medium text-[#B45309]">
              {data.pendingLabel}
            </p>
            <p className="mt-1 font-dm-sans text-lg font-bold tabular-nums text-[#B45309]">
              {formatCount(data.pending)}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-[#535353]">
            {data.progressLabel}
          </span>
          <span
            className="font-bold tabular-nums"
            style={{ color: tone.accentText }}
          >
            {percentage.toFixed(1)}%
          </span>
        </div>

        <div
          className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-label={data.progressLabel}
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${percentage}%`,
              backgroundColor: tone.progressColor,
            }}
          />
        </div>

        {data.footerNote && (
          <p className="mt-2.5 text-[11px] text-[#888888]">{data.footerNote}</p>
        )}
      </div>
    </article>
  );
};

export default OverviewProgressCard;
