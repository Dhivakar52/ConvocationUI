import React from "react";
import { Activity } from "lucide-react";
import type { RecentActivityItem } from "../../../constants/facultyDashboardData";

interface ActivityTimelineProps {
  title: string;
  subtitle: string;
  items: RecentActivityItem[];
}

const STATUS_META: Record<
  RecentActivityItem["status"],
  { dot: string; badge: string }
> = {
  Success: {
    dot: "bg-emerald-500 ring-emerald-100",
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  Review: {
    dot: "bg-amber-500 ring-amber-100",
    badge: "border-amber-200 bg-amber-50 text-amber-700",
  },
  Blocked: {
    dot: "bg-custom-red ring-red-100",
    badge: "border-red-200 bg-red-50 text-custom-red",
  },
};

const ActivityTimeline: React.FC<ActivityTimelineProps> = ({
  title,
  subtitle,
  items,
}) => {
  return (
    <article className="flex flex-col rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_6px_rgba(10,25,46,0.04)]">
      <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E1EFFF] text-dark-blue">
            <Activity size={16} />
          </span>
          <h3 className="font-dm-sans text-[14.5px] font-bold text-[#0A192E]">
            {title}
          </h3>
        </div>
        <span className="text-[11px] font-medium text-slate-400">
          {subtitle}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-1 items-center justify-center py-10 text-[12px] text-slate-400">
          No matching activity records found.
        </div>
      ) : (
        <ol className="relative ml-2.5 space-y-3 border-l-2 border-slate-200 pl-5">
          {items.map((item) => {
            const meta = STATUS_META[item.status];
            return (
              <li key={item.id} className="relative">
                <span
                  className={`absolute -left-[27px] top-3.5 h-3 w-3 rounded-full ring-4 ${meta.dot}`}
                  aria-hidden="true"
                />

                <div className="flex flex-col gap-2 rounded-xl border border-slate-100 bg-[#F8FAFC] px-3.5 py-2.5 transition-colors hover:border-slate-200 hover:bg-white sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                  <div className="flex min-w-0 items-start gap-3 sm:items-center">
                    <span className="shrink-0 rounded-md border border-slate-200/80 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
                      {item.time}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-dm-sans text-[12.5px] font-bold text-[#0A192E]">
                        {item.title}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex w-fit shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badge}`}
                  >
                    {item.status}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </article>
  );
};

export default ActivityTimeline;
