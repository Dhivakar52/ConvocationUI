import React from "react";
import { Tag } from "antd";

export type StatusSize = "sm" | "md" | "lg";

export interface StatusProps {
  status: string;
  size?: StatusSize;
  className?: string;
  showLabel?: boolean;
}

const STATUS_CONFIG: Record<
  string,
  { color: string; bg: string; border: string; label?: string }
> = {
  pending: { color: "#b45309", bg: "#fffbeb", border: "#fde68a", label: "Pending" },
  approved: { color: "#15803d", bg: "#f0fdf4", border: "#bbf7d0", label: "Approved" },
  rejected: { color: "#b91c1c", bg: "#fef2f2", border: "#fecaca", label: "Rejected" },
  "under review": { color: "#b45309", bg: "#fffbeb", border: "#fde68a", label: "Under Review" },
  winner: { color: "#00458f", bg: "#eff6ff", border: "#bfdbfe", label: "Winner" },
  "runner-up": { color: "#475569", bg: "#f8fafc", border: "#cbd5e1", label: "Runner-up" },
  active: { color: "#15803d", bg: "#f0fdf4", border: "#bbf7d0", label: "Active" },
  inactive: { color: "#475569", bg: "#f8fafc", border: "#cbd5e1", label: "Inactive" },
  upcoming: { color: "#00458f", bg: "#eff6ff", border: "#bfdbfe", label: "Upcoming" },
  completed: { color: "#475569", bg: "#f8fafc", border: "#cbd5e1", label: "Completed" },
  present: { color: "#15803d", bg: "#f0fdf4", border: "#bbf7d0", label: "Present" },
  late: { color: "#b45309", bg: "#fffbeb", border: "#fde68a", label: "Late" },
  absent: { color: "#b91c1c", bg: "#fef2f2", border: "#fecaca", label: "Absent" },
  yes: { color: "#15803d", bg: "#f0fdf4", border: "#bbf7d0", label: "Yes" },
  no: { color: "#b91c1c", bg: "#fef2f2", border: "#fecaca", label: "No" },
  delivered: { color: "#00458f", bg: "#eff6ff", border: "#bfdbfe", label: "Delivered" },
  "not sent": { color: "#b91c1c", bg: "#fef2f2", border: "#fecaca", label: "Not Sent" },
  "stage 1": { color: "#b45309", bg: "#fffbeb", border: "#fde68a", label: "Stage 1" },
  "stage 2": { color: "#b45309", bg: "#fffbeb", border: "#fde68a", label: "Stage 2" },
  "stage 3": { color: "#15803d", bg: "#f0fdf4", border: "#bbf7d0", label: "Stage 3" },
  "referral request": { color: "#00458f", bg: "#eff6ff", border: "#bfdbfe", label: "Referral Request" },
  "new referral request": { color: "#6d28d9", bg: "#f5f3ff", border: "#ddd6fe", label: "New Referral Request" },
  "nomination approval required": {
    color: "#b45309",
    bg: "#fffbeb",
    border: "#fde68a",
    label: "Nomination Approval Required",
  },
  "nomination approved": {
    color: "#15803d",
    bg: "#f0fdf4",
    border: "#bbf7d0",
    label: "Nomination Approved",
  },
};

const SIZE_CLASSES: Record<StatusSize, string> = {
  sm: "!text-[11px] !px-2 !py-0.5 !leading-4",
  md: "!text-xs !px-2.5 !py-0.5 !leading-5",
  lg: "!text-sm !px-3 !py-1 !leading-5",
};

export const Status: React.FC<StatusProps> = ({
  status,
  size = "sm",
  className = "",
  showLabel = true,
}) => {
  const normalizedKey = (status || "").toLowerCase().trim();
  const config = STATUS_CONFIG[normalizedKey] ?? {
    color: "#475569",
    bg: "#f8fafc",
    border: "#cbd5e1",
    label: status,
  };

  return (
    <Tag
      className={`!m-0 inline-flex items-center rounded-[4px] font-semibold ${SIZE_CLASSES[size]} ${className}`.trim()}
      style={{
        color: config.color,
        backgroundColor: config.bg,
        borderColor: config.border,
      }}
    >
      {showLabel ? config.label || status : null}
    </Tag>
  );
};

export default Status;
