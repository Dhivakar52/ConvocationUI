import React from "react";
import {
  formatCount,
  type DashboardStatisticItem,
} from "../../../constants/facultyDashboardData";
import { DASHBOARD_ICONS, TONE_STYLES } from "./DashboardTheme";

interface DashboardStatCardProps {
  item: DashboardStatisticItem;
}

const DashboardStatCard: React.FC<DashboardStatCardProps> = ({ item }) => {
  const Icon = DASHBOARD_ICONS[item.iconKey];
  const tone = TONE_STYLES[item.tone];

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_2px_10px_rgba(10,25,46,0.04)] transition-shadow duration-200 hover:shadow-[0_6px_18px_rgba(10,25,46,0.07)] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <span className="text-[13px] font-semibold text-[#535353]">
          {item.title}
        </span>
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
          style={{
            backgroundColor: tone.iconBg,
            color: tone.iconColor,
          }}
        >
          <Icon size={18} />
        </span>
      </div>

      <div className="mt-3">
        <p className="font-dm-sans text-[28px] font-bold leading-none tracking-tight tabular-nums text-[#0A192E]">
          {formatCount(item.value)}
        </p>
        <p className="mt-2 text-xs font-medium text-[#888888]">
          {item.description}
        </p>
      </div>
    </article>
  );
};

export default DashboardStatCard;
