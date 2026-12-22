export type DashboardBadgeTone = "neutral" | "success" | "warning" | "danger" | "info";

export type PopulationIconKey =
  | "graduation-cap"
  | "users"
  | "user-check"
  | "briefcase";

export type FoodIconKey = "coffee" | "utensils";

export type AlertIconKey = "alert-triangle" | "credit-card" | "shield-alert";

export type ActivityFilterValue = "all" | "Success" | "Review" | "Blocked";

export interface DashboardHeaderData {
  logoLetter: string;
  title: string;
  subtitle: string;
  eventBadge: string;
  eventDate: string;
  statusBadge: string;
}

export interface SectionMetadata {
  title: string;
  subtitle: string;
  badgeText?: string;
}

export interface EventPopulationCardData {
  id: string;
  title: string;
  value: number;
  description: string;
  icon: PopulationIconKey;
}

export interface MetricTileData {
  id: string;
  label: string;
  value: number;
  tone?: "default" | "success" | "danger";
}

export interface RegistrationStatusData {
  title: string;
  tag: string;
  metrics: MetricTileData[];
  completionLabel: string;
  progressColor: string;
  registeredCount: number;
  targetCount: number;
  note: string;
}

export interface PaymentStatusData {
  title: string;
  tag: string;
  metrics: MetricTileData[];
  completionLabel: string;
  completionSuffix: string;
  progressColor: string;
  successfulCount: number;
  registeredCount: number;
  note: string;
}

export interface GraduationKitOperationData {
  id: string;
  title: string;
  tag: string;
  metrics: MetricTileData[];
  completionLabel: string;
  progressColor: string;
  issuedCount: number;
  eligibleCount: number;
  note: string;
}

export interface EntryOperationCardData {
  id: string;
  title: string;
  tag: string;
  metrics: MetricTileData[];
  note: string;
}

export interface FoodCouponCategoryRow {
  category: string;
  eligible: number;
  redeemed: number;
  pending: number;
  isTotal?: boolean;
}

export interface FoodCouponMealData {
  id: "breakfast" | "lunch";
  title: string;
  badge: string;
  icon: FoodIconKey;
  progressColor: string;
  redeemed: number;
  eligible: number;
  pending: number;
  rows: FoodCouponCategoryRow[];
}

export interface RecentActivityItem {
  id: string;
  time: string;
  title: string;
  description: string;
  status: "Success" | "Review" | "Blocked";
}

export interface AttentionAlertItem {
  id: string;
  title: string;
  description: string;
  icon: AlertIconKey;
}

export interface DashboardFooterData {
  leftText: string;
  rightText: string;
}

export interface FacultyDashboardData {
  header: DashboardHeaderData;
  eventPopulation: {
    section: SectionMetadata;
    cards: EventPopulationCardData[];
  };
  registrationAndPayment: {
    section: SectionMetadata;
    registration: RegistrationStatusData;
    payment: PaymentStatusData;
  };
  onGroundOperations: {
    section: SectionMetadata;
    graduationKit: GraduationKitOperationData;
    securityGate: EntryOperationCardData;
    auditoriumEntry: EntryOperationCardData;
  };
  foodCouponMonitoring: {
    section: SectionMetadata;
    meals: FoodCouponMealData[];
  };
  liveActivityAndExceptions: {
    section: SectionMetadata;
    filterOptions: Array<{ label: string; value: ActivityFilterValue }>;
    recentActivity: {
      title: string;
      subtitle: string;
      items: RecentActivityItem[];
    };
    attentionRequired: {
      title: string;
      badge: string;
      alerts: AttentionAlertItem[];
    };
  };
  footer: DashboardFooterData;
}

export function calculatePercentage(part: number, total: number): number {
  if (!total || total <= 0) return 0;
  return Number(((part / total) * 100).toFixed(1));
}

export function formatCount(value: number): string {
  return value.toLocaleString("en-US");
}

const EVENT_POPULATION_CARDS: EventPopulationCardData[] = [
  {
    id: "passed-out-students",
    title: "Passed-out students",
    value: 2551,
    description: "Each student may bring 1 guest.",
    icon: "graduation-cap",
  },
  {
    id: "accompanying-guests",
    title: "Accompanying guests",
    value: 2551,
    description: "Campus and food access only.",
    icon: "users",
  },
  {
    id: "student-volunteers",
    title: "Student volunteers",
    value: 100,
    description: "Food entitlement included.",
    icon: "user-check",
  },
  {
    id: "faculty-team",
    title: "Faculty  team",
    value: 150,
    description: "150 faculty ",
    icon: "briefcase",
  },
  {
    id: "event-team",
    title: "Event team",
    value: 100,
    description: "100 event/technical.",
    icon: "briefcase",
  },
];

const PLANNED_POPULATION = EVENT_POPULATION_CARDS.reduce(
  (sum, card) => sum + card.value,
  0,
);

export const FACULTY_DASHBOARD_DATA: FacultyDashboardData = {
  header: {
    logoLetter: "C",
    title: "Convocation Command Centre",
    subtitle: "Event operations dashboard · Student-focused monitoring",
    eventBadge: "Convocation Day",
    eventDate: "22 Dec 2026",
    statusBadge: "LIVE DEMO",
  },
  eventPopulation: {
    section: {
      title: "Event population",
      subtitle: "Expected attendees by category",
      badgeText: `Planned population · ${formatCount(PLANNED_POPULATION)}`,
    },
    cards: EVENT_POPULATION_CARDS,
  },
  registrationAndPayment: {
    section: {
      title: "Student registration & payment",
      subtitle: "Registration progress against eligible graduating students",
      badgeText: `Target: ${formatCount(2551)} students`,
    },
    registration: {
      title: "Registration status",
      tag: "Sample figures",
      metrics: [
        { id: "registered", label: "Registered", value: 2400 },
        { id: "pending", label: "Pending", value: 151 },
        { id: "with-guest", label: "With guest", value: 2310 },
      ],
      completionLabel: "Registration completion",
      progressColor: "#00458F",
      registeredCount: 2400,
      targetCount: 2551,
      note: "Guest count is based on registered accompanying guests, not the full eligible student count.",
    },
    payment: {
      title: "Payment status",
      tag: "Convocation dress / applicable fee",
      metrics: [
        { id: "successful", label: "Successful", value: 2315 },
        { id: "pending", label: "Pending", value: 62 },
        { id: "failed", label: "Failed", value: 23 },
      ],
      completionLabel: "Payment completion",
      completionSuffix: "of registered",
      progressColor: "#0D9488",
      successfulCount: 2315,
      registeredCount: 2400,
      note: "Payment figures are illustrative and should reconcile with the payment gateway.",
    },
  },
  onGroundOperations: {
    section: {
      title: "On-ground operations",
      subtitle: "Live activity across distribution and entry points",
      badgeText: "Operational view",
    },
    graduationKit: {
      id: "graduation-kit",
      title: "Graduation kit distribution",
      tag: "Face recognition",
      metrics: [
        { id: "issued", label: "Issued", value: 1850, tone: "success" },
        { id: "pending", label: "Pending", value: 701 },
        { id: "failed-match", label: "Failed match", value: 8, tone: "danger" },
      ],
      completionLabel: "Kit issue completion",
      progressColor: "#0D9488",
      issuedCount: 1850,
      eligibleCount: 2551,
      note: "Track face match attempts separately from confirmed kit handover.",
    },
    securityGate: {
      id: "security-gate",
      title: "Security gate entry",
      tag: "Common student QR",
      metrics: [
        { id: "student-unique", label: "Student unique", value: 1850 },
        { id: "guest-unique", label: "Guest unique", value: 1700 },
        { id: "total-scans", label: "Total scans", value: 3720 },
      ],
      note: "Show unique people separately from total scans because repeat entry is permitted.",
    },
    auditoriumEntry: {
      id: "auditorium-entry",
      title: "Auditorium entry",
      tag: "Students only",
      metrics: [
        { id: "students-present", label: "Students present", value: 1800 },
        { id: "student-volunteers", label: "Student volunteers", value: 80 },
        { id: "other-authorised", label: "Other authorised", value: 175 },
      ],
      note: "Guests are not permitted in the auditorium. Staff/volunteer access is shown separately and only if authorised.",
    },
  },
  foodCouponMonitoring: {
    section: {
      title: "Food coupon monitoring",
      subtitle: "Separate one-time redemption tracking for breakfast and lunch",
      badgeText: `Food entitlement plan: ${formatCount(PLANNED_POPULATION)} people`,
    },
    meals: [
      {
        id: "breakfast",
        title: "Breakfast",
        badge: "One-time use",
        icon: "coffee",
        progressColor: "#D97706",
        redeemed: 3650,
        eligible: 5452,
        pending: 1802,
        rows: [
          { category: "Students", eligible: 2551, redeemed: 1800, pending: 751 },
          { category: "Guests", eligible: 2551, redeemed: 1650, pending: 901 },
          { category: "Volunteers", eligible: 100, redeemed: 80, pending: 20 },
          { category: "Faculty", eligible: 150, redeemed: 90, pending: 60 },
          { category: "Event team", eligible: 100, redeemed: 30, pending: 70 },
          { category: "Total", eligible: 5452, redeemed: 3650, pending: 1802, isTotal: true },
        ],
      },
      {
        id: "lunch",
        title: "Lunch",
        badge: "One-time use",
        icon: "utensils",
        progressColor: "#0D9488",
        redeemed: 3200,
        eligible: 5452,
        pending: 2252,
        rows: [
          { category: "Students", eligible: 2551, redeemed: 1600, pending: 951 },
          { category: "Guests", eligible: 2551, redeemed: 1450, pending: 1101 },
          { category: "Volunteers", eligible: 100, redeemed: 70, pending: 30 },
          { category: "Faculty", eligible: 150, redeemed: 55, pending: 95 },
          { category: "Event team", eligible: 100, redeemed: 25, pending: 75 },
          { category: "Total", eligible: 5452, redeemed: 3200, pending: 2252, isTotal: true },
        ],
      },
    ],
  },
  liveActivityAndExceptions: {
    section: {
      title: "Live activity & exceptions",
      subtitle: "Recent transactions and items requiring attention",
    },
    filterOptions: [
      { label: "All activities", value: "all" },
      { label: "Success", value: "Success" },
      { label: "Review", value: "Review" },
      { label: "Blocked", value: "Blocked" },
    ],
    recentActivity: {
      title: "Recent activity",
      subtitle: "Latest transactions",
      items: [
        {
          id: "act-1",
          time: "10:42 AM",
          title: "Graduation kit issued",
          description: "Facial recognition · Counter 2",
          status: "Success",
        },
        {
          id: "act-2",
          time: "10:41 AM",
          title: "Guest campus entry",
          description: "Security Gate 1 · Guest QR",
          status: "Success",
        },
        {
          id: "act-3",
          time: "10:40 AM",
          title: "Breakfast coupon redeemed",
          description: "Food Counter 1 · Guest category",
          status: "Success",
        },
        {
          id: "act-4",
          time: "10:39 AM",
          title: "Facial recognition unsuccessful",
          description: "Registration Counter 3 · Manual review",
          status: "Review",
        },
        {
          id: "act-5",
          time: "10:36 AM",
          title: "Lunch coupon already redeemed",
          description: "Food Counter 2 · Duplicate redemption blocked",
          status: "Blocked",
        },
      ],
    },
    attentionRequired: {
      title: "Attention required",
      badge: "Exceptions",
      alerts: [
        {
          id: "alert-1",
          title: "Facial recognition failures - 8",
          description:
            "Review student identity and complete kit handover through the authorised exception process.",
          icon: "alert-triangle",
        },
        {
          id: "alert-2",
          title: "Payment pending / failed - 85",
          description:
            "Reconcile payment status before confirming registration or kit eligibility.",
          icon: "credit-card",
        },
        {
          id: "alert-3",
          title: "Duplicate food redemption attempts",
          description:
            "Review blocked scans. A coupon should be redeemed only once for each meal.",
          icon: "shield-alert",
        },
      ],
    },
  },
  footer: {
    leftText: "Convocation Command Centre · UI concept with illustrative data.",
    rightText: "Production dashboard should receive live counts from the application APIs.",
  },
};
