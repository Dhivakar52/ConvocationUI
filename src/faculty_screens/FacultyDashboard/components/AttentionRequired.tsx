import React from "react";
import { AlertTriangle, CreditCard, ShieldAlert } from "lucide-react";
import type {
  AlertIconKey,
  AttentionAlertItem,
} from "../../../constants/facultyDashboardData";

interface AttentionRequiredProps {
  title: string;
  badge: string;
  alerts: AttentionAlertItem[];
}

const ALERT_ICON_MAP: Record<
  AlertIconKey,
  React.ComponentType<{ size?: number; className?: string }>
> = {
  "alert-triangle": AlertTriangle,
  "credit-card": CreditCard,
  "shield-alert": ShieldAlert,
};

const AttentionRequired: React.FC<AttentionRequiredProps> = ({
  title,
  badge,
  alerts,
}) => {
  return (
    <article className="flex flex-col rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_6px_rgba(10,25,46,0.04)]">
      <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF2D2] text-[#B45309]">
            <AlertTriangle size={16} />
          </span>
          <h3 className="font-dm-sans text-[14.5px] font-bold text-[#0A192E]">
            {title}
          </h3>
        </div>
        <span className="rounded-md border border-amber-200 bg-[#FFFBEB] px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309]">
          {badge}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3">
        {alerts.map((alert) => {
          const IconComponent = ALERT_ICON_MAP[alert.icon];
          return (
            <div
              key={alert.id}
              className="flex items-start gap-3.5 rounded-xl border border-amber-200/80 border-l-4 border-l-[#C68B3F] bg-[#FFFBEB]/85 p-3.5"
            >
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FFF2D2] text-[#B45309]">
                <IconComponent size={16} />
              </span>
              <div className="min-w-0">
                <p className="font-dm-sans text-[13px] font-bold text-[#0A192E]">
                  {alert.title}
                </p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-slate-600">
                  {alert.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
};

export default AttentionRequired;
