import type { ComponentType } from "react";
import {
  Armchair,
  CalendarCheck2,
  ClipboardCheck,
  CreditCard,
  GraduationCap,
  PackageCheck,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import type {
  DashboardIconKey,
  DashboardTone,
} from "../../../constants/facultyDashboardData";
import { COLOR } from "../../../utils/colors";

type LucideIconType = ComponentType<{
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}>;

export const DASHBOARD_ICONS: Record<DashboardIconKey, LucideIconType> = {
  users: Users,
  userCheck: UserCheck,
  graduationCap: GraduationCap,
  userPlus: UserPlus,
  clipboardCheck: ClipboardCheck,
  creditCard: CreditCard,
  package: PackageCheck,
  armchair: Armchair,
  calendarCheck: CalendarCheck2,
};

export interface ToneStyle {
  iconBg: string;
  iconColor: string;
  badgeBg: string;
  badgeText: string;
  progressColor: string;
  accentText: string;
}

export const TONE_STYLES: Record<DashboardTone, ToneStyle> = {
  primary: {
    iconBg: COLOR.tHeader ?? "#E1EFFF",
    iconColor: COLOR.darkBlue,
    badgeBg: "#F4F9FF",
    badgeText: COLOR.darkBlue,
    progressColor: COLOR.darkBlue,
    accentText: COLOR.darkBlue,
  },
  success: {
    iconBg: "#DCFCE7",
    iconColor: "#15803D",
    badgeBg: "#F0FDF4",
    badgeText: "#15803D",
    progressColor: COLOR.green ?? "#37C02D",
    accentText: "#15803D",
  },
  warning: {
    iconBg: "#FFF2D2",
    iconColor: COLOR.orange ?? "#C68B3F",
    badgeBg: "#FFFBEB",
    badgeText: "#B45309",
    progressColor: COLOR.orange ?? "#C68B3F",
    accentText: "#B45309",
  },
  neutral: {
    iconBg: "#EEF2F7",
    iconColor: COLOR.bg,
    badgeBg: "#F8FAFC",
    badgeText: "#535353",
    progressColor: COLOR.bg,
    accentText: COLOR.bg,
  },
};
