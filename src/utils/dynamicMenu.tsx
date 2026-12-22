import type { ComponentType } from "react";
import {
  Armchair,
  Award,
  Bell,
  CalendarCheck2,
  ClipboardCheck,
  Coffee,
  CreditCard,
  GraduationCap,
  Headphones,
  Image,
  LayoutDashboard,
  LayoutGrid,
  PackageCheck,
  QrCode,
  Shirt,
  User,
  UserPlus,
  Users,
} from "lucide-react";
import type { T_SIDENAV } from "../constants/commonTypes";
import {
  ADMIN_SCREEN_ROUTE_MAP,
  KNOWN_SCREEN_ROUTE_OVERRIDES,
  USER_ROLES,
} from "../constants/loginConstants";
import type {
  ConvocationScreen,
  ConvocationUserAccess,
} from "../services/servicesApi";
import { COLOR } from "./colors";

type IconComponent = ComponentType<{
  size?: number;
  color?: string;
  opacity?: number;
}>;

const ICON_BY_KEY: Record<string, IconComponent> = {
  dashboard: LayoutDashboard,
  layoutdashboard: LayoutDashboard,
  instructions: ClipboardCheck,
  clipboardcheck: ClipboardCheck,
  notifications: Bell,
  bell: Bell,
  user: User,
  users: Users,
  student: Users,
  students: Users,
  roster: Users,
  package: PackageCheck,
  packagecheck: PackageCheck,
  kit: PackageCheck,
  counter: PackageCheck,
  payment: CreditCard,
  creditcard: CreditCard,
  guest: UserPlus,
  userplus: UserPlus,
  pass: QrCode,
  qrcode: QrCode,
  gallery: Image,
  image: Image,
  seating: Armchair,
  armchair: Armchair,
  seat: Armchair,
  queries: Headphones,
  support: Headphones,
  headphones: Headphones,
  certificate: Award,
  award: Award,
  bundle: PackageCheck,
  attendance: CalendarCheck2,
  calendar: CalendarCheck2,
  refreshments: Coffee,
  coffee: Coffee,
  gown: Shirt,
  shirt: Shirt,
};

const ICON_BY_SCREEN_CODE: Record<string, IconComponent> = {
  STU001: ClipboardCheck,
  STU002: Bell,
  STU003: User,
  STU004: PackageCheck,
  STU005: CreditCard,
  STU006: UserPlus,
  STU007: QrCode,
  STU008: Image,
  STU009: Armchair,
  STU010: Headphones,
  SF001: ClipboardCheck,
  SF002: Users,
  SF003: PackageCheck,
  SF004: Armchair,
  AD001: LayoutDashboard,
  AD002: Users,
  AD003: Armchair,
  AD004: Award,
  AD005: ClipboardCheck,
  AD006: Coffee,
  AD007: Users,
  AD008: Headphones,
};

function resolveIconComponent(screen: ConvocationScreen): IconComponent {
  if (screen.screenIcon) {
    const normalized = screen.screenIcon.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (ICON_BY_KEY[normalized]) return ICON_BY_KEY[normalized];
  }

  if (ICON_BY_SCREEN_CODE[screen.screenCode]) {
    return ICON_BY_SCREEN_CODE[screen.screenCode];
  }

  return LayoutGrid;
}

export function normalizeScreenPath(screen: ConvocationScreen): string {
  const raw = (screen.screenPath || "").trim().replace(/^\/+|\/+$/g, "");

  if (raw) {
    if (KNOWN_SCREEN_ROUTE_OVERRIDES[raw]) {
      return KNOWN_SCREEN_ROUTE_OVERRIDES[raw];
    }
    return `/${raw}`;
  }

  return ADMIN_SCREEN_ROUTE_MAP[screen.screenCode] ?? "";
}

export function getAuthorizedScreens(
  userAccess?: ConvocationUserAccess[],
): ConvocationScreen[] {
  if (!Array.isArray(userAccess) || userAccess.length === 0) return [];

  const seen = new Set<string>();
  const screens: ConvocationScreen[] = [];

  for (const access of userAccess) {
    if (!Array.isArray(access.screens)) continue;
    for (const screen of access.screens) {
      const key = `${screen.screenId}:${screen.screenCode}`;
      if (seen.has(key)) continue;
      seen.add(key);
      screens.push(screen);
    }
  }

  return screens.sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
}

export const FACULTY_DASHBOARD_PATH = "/staff/dashboard";

export function getDefaultLandingPath(
  userAccess?: ConvocationUserAccess[],
  roleId?: number | null,
): string | null {
  const screens = getAuthorizedScreens(userAccess);
  const resolvedRoleId = roleId ?? userAccess?.[0]?.roleId ?? null;

  if (resolvedRoleId === USER_ROLES.FACULTY) {
    const hasAssignedScreen = screens.some((screen) =>
      Boolean(normalizeScreenPath(screen)),
    );
    if (hasAssignedScreen) {
      return FACULTY_DASHBOARD_PATH;
    }
  }

  for (const screen of screens) {
    const path = normalizeScreenPath(screen);
    if (path) return path;
  }
  return null;
}

export function isPathAuthorized(
  pathname: string,
  userAccess?: ConvocationUserAccess[],
  roleId?: number | null,
): boolean {
  const cleanTarget = pathname.replace(/\/+$/, "") || "/";
  const screens = getAuthorizedScreens(userAccess);
  const resolvedRoleId = roleId ?? userAccess?.[0]?.roleId ?? null;

  if (
    resolvedRoleId === USER_ROLES.FACULTY &&
    (cleanTarget === FACULTY_DASHBOARD_PATH ||
      cleanTarget.startsWith(`${FACULTY_DASHBOARD_PATH}/`))
  ) {
    return screens.some((screen) => Boolean(normalizeScreenPath(screen)));
  }

  return screens.some((screen) => {
    const resolved = normalizeScreenPath(screen).replace(/\/+$/, "");
    if (!resolved) return false;
    return cleanTarget === resolved || cleanTarget.startsWith(`${resolved}/`);
  });
}

function toSideNavItem(
  screen: ConvocationScreen,
  children?: T_SIDENAV[],
): T_SIDENAV {
  const Icon = resolveIconComponent(screen);
  const path = normalizeScreenPath(screen) || "/";

  return {
    title: screen.screenName || screen.screenShortName || screen.screenCode,
    path,
    onClick: () => {},
    icon: (isActive: boolean) => (
      <Icon
        size={18}
        color={COLOR.white}
        opacity={isActive ? 1 : 0.45}
      />
    ),
    ...(children && children.length > 0 ? { children } : {}),
  };
}

export function buildDynamicSidebarMenu(
  userAccess?: ConvocationUserAccess[],
  roleId?: number | null,
): T_SIDENAV[] {
  const screens = getAuthorizedScreens(userAccess).filter((screen) =>
    Boolean(normalizeScreenPath(screen)),
  );

  if (screens.length === 0) return [];

  const resolvedRoleId = roleId ?? userAccess?.[0]?.roleId ?? null;
  if (resolvedRoleId === USER_ROLES.FACULTY) {
    return [
      {
        title: "Faculty Dashboard",
        path: FACULTY_DASHBOARD_PATH,
        onClick: () => {},
        icon: (isActive: boolean) => (
          <LayoutDashboard
            size={18}
            color={COLOR.white}
            opacity={isActive ? 1 : 0.45}
          />
        ),
      },
      {
        title: "Convocation",
        path: "/staff",
        onClick: () => {},
        icon: (isActive: boolean) => (
          <GraduationCap
            size={18}
            color={COLOR.white}
            opacity={isActive ? 1 : 0.45}
          />
        ),
        children: screens.map((screen) => toSideNavItem(screen)),
      },
    ];
  }

  const childrenByParentId = new Map<number, ConvocationScreen[]>();
  const topLevel: ConvocationScreen[] = [];

  for (const screen of screens) {
    if (screen.parentScreenId != null) {
      const list = childrenByParentId.get(screen.parentScreenId) ?? [];
      list.push(screen);
      childrenByParentId.set(screen.parentScreenId, list);
    } else {
      topLevel.push(screen);
    }
  }

  return topLevel.map((parent) => {
    const children = (childrenByParentId.get(parent.screenId) ?? [])
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
      .map((child) => toSideNavItem(child));
    return toSideNavItem(parent, children);
  });
}
