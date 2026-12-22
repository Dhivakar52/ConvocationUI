export type DashboardTone = "primary" | "success" | "warning" | "neutral";

export type DashboardIconKey =
  | "users"
  | "userCheck"
  | "graduationCap"
  | "userPlus"
  | "clipboardCheck"
  | "creditCard"
  | "package"
  | "armchair"
  | "calendarCheck";

export interface DashboardStatisticItem {
  id: string;
  title: string;
  value: number;
  description: string;
  iconKey: DashboardIconKey;
  tone: DashboardTone;
}

export interface OverviewMetricBreakdown {
  id: string;
  title: string;
  subtitle: string;
  badgeText: string;
  iconKey: DashboardIconKey;
  tone: DashboardTone;
  totalLabel: string;
  total: number;
  completedLabel: string;
  completed: number;
  pendingLabel: string;
  pending: number;
  progressLabel: string;
  footerNote?: string;
}

export interface MonitoringCategoryRow {
  id: string;
  category: string;
  total: number;
  completed: number;
  pending: number;
  isTotal?: boolean;
}

export interface FacultyDashboardData {
  defaultEventName: string;
  defaultEventDate: string;
  statistics: DashboardStatisticItem[];
  registration: OverviewMetricBreakdown;
  payment: OverviewMetricBreakdown;
  graduationKit: OverviewMetricBreakdown;
  seating: OverviewMetricBreakdown;
  attendance: OverviewMetricBreakdown;
  registrationMonitoring: MonitoringCategoryRow[];
  kitMonitoring: MonitoringCategoryRow[];
}

export const facultyDashboardData: FacultyDashboardData = {
  defaultEventName: "Annual Convocation 2026",
  defaultEventDate: "Convocation Schedule TBA",
  statistics: [
    {
      id: "total-students",
      title: "Total Students",
      value: 2551,
      description: "Total student records",
      iconKey: "users",
      tone: "primary",
    },
    {
      id: "registered-students",
      title: "Registered Students",
      value: 2551,
      description: "Students registered for convocation",
      iconKey: "userCheck",
      tone: "success",
    },
    {
      id: "total-faculty",
      title: "Total Faculty",
      value: 100,
      description: "Faculty members",
      iconKey: "graduationCap",
      tone: "neutral",
    },
    {
      id: "total-guest-entries",
      title: "Total Guest Entries",
      value: 250,
      description: "Guest registrations",
      iconKey: "userPlus",
      tone: "warning",
    },
  ],
  registration: {
    id: "registration-overview",
    title: "Registration Overview",
    subtitle: "Graduating cohort registration completion",
    badgeText: "Cohort Target",
    iconKey: "clipboardCheck",
    tone: "primary",
    totalLabel: "Total Students",
    total: 2400,
    completedLabel: "Completed Registrations",
    completed: 2249,
    pendingLabel: "Pending Registrations",
    pending: 151,
    progressLabel: "Registration Completion",
    footerNote: "Calculated dynamically from completed versus total student registrations.",
  },
  payment: {
    id: "payment-overview",
    title: "Payment Overview",
    subtitle: "Convocation fee & applicable dues settlement",
    badgeText: "Fee Status",
    iconKey: "creditCard",
    tone: "success",
    totalLabel: "Total Students",
    total: 2910,
    completedLabel: "Completed Payments",
    completed: 2848,
    pendingLabel: "Pending Payments",
    pending: 62,
    progressLabel: "Payment Completion",
    footerNote: "Calculated dynamically from settled versus total fee records.",
  },
  graduationKit: {
    id: "graduation-kit",
    title: "Graduation Kit Distribution",
    subtitle: "Kit handover across faculty counters",
    badgeText: "Distribution",
    iconKey: "package",
    tone: "primary",
    totalLabel: "Total Kits",
    total: 1850,
    completedLabel: "Distributed Kits",
    completed: 701,
    pendingLabel: "Pending Kits",
    pending: 1149,
    progressLabel: "Distribution Rate",
  },
  seating: {
    id: "seating-overview",
    title: "Seating Overview",
    subtitle: "Auditorium seat assignment progress",
    badgeText: "Hall Capacity",
    iconKey: "armchair",
    tone: "success",
    totalLabel: "Total Seats",
    total: 1850,
    completedLabel: "Allocated Seats",
    completed: 1700,
    pendingLabel: "Available Seats",
    pending: 150,
    progressLabel: "Seat Allocation",
  },
  attendance: {
    id: "student-attendance",
    title: "Student Attendance",
    subtitle: "Convocation venue check-in tracking",
    badgeText: "Venue Check-in",
    iconKey: "calendarCheck",
    tone: "warning",
    totalLabel: "Expected Students",
    total: 1000,
    completedLabel: "Checked-in Students",
    completed: 825,
    pendingLabel: "Pending Check-ins",
    pending: 175,
    progressLabel: "Attendance Rate",
  },
  registrationMonitoring: [
    { id: "reg-ug", category: "UG", total: 1200, completed: 1150, pending: 50 },
    { id: "reg-pg", category: "PG", total: 800, completed: 750, pending: 50 },
    { id: "reg-phd", category: "PhD", total: 250, completed: 220, pending: 30 },
    { id: "reg-diploma", category: "Diploma", total: 150, completed: 129, pending: 21 },
  ],
  kitMonitoring: [
    { id: "kit-ug", category: "UG Kit", total: 1000, completed: 750, pending: 250 },
    { id: "kit-pg", category: "PG Kit", total: 500, completed: 400, pending: 100 },
    { id: "kit-phd", category: "PhD Kit", total: 200, completed: 150, pending: 50 },
    { id: "kit-diploma", category: "Diploma Kit", total: 150, completed: 100, pending: 50 },
  ],
};

export function calculatePercentage(completed: number, total: number): number {
  if (!Number.isFinite(total) || total <= 0) return 0;
  const pct = (completed / total) * 100;
  return Number(Math.min(100, Math.max(0, pct)).toFixed(1));
}

export function formatCount(value: number): string {
  return value.toLocaleString("en-US");
}

export function buildMonitoringTotals(
  rows: MonitoringCategoryRow[],
  id = "total",
): MonitoringCategoryRow {
  const totals = rows.reduce(
    (acc, row) => ({
      total: acc.total + row.total,
      completed: acc.completed + row.completed,
      pending: acc.pending + row.pending,
    }),
    { total: 0, completed: 0, pending: 0 },
  );

  return {
    id,
    category: "Total",
    ...totals,
    isTotal: true,
  };
}
