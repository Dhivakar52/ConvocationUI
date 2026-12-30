export const USER_ROLES = {
  STUDENT: 1,
  FACULTY: 2,
  ADMIN: 3,
  Test_ADMIN: 9,
} as const;

export const USER_TYPES = {
  STUDENT: 1,
  FACULTY: 2,
  ADMIN: 3,
  Test_ADMIN: 9,
} as const;

export const CONVOCATION_LOGIN_TYPE = 1 as const;

export type UserRoleId = (typeof USER_ROLES)[keyof typeof USER_ROLES];
export type UserTypeId = (typeof USER_TYPES)[keyof typeof USER_TYPES];
export type LoginRoleKey = "student" | "faculty" | "admin" | "test_admin";

export const ROLE_KEY_BY_ID: Record<number, LoginRoleKey> = {
  [USER_ROLES.STUDENT]: "student",
  [USER_ROLES.FACULTY]: "faculty",
  [USER_ROLES.ADMIN]: "admin",
  [USER_ROLES.Test_ADMIN]: "test_admin",
};

export const ADMIN_SCREEN_ROUTE_MAP: Record<string, string> = {
  AD001: "/admin/dashboard/convocation",
  AD002: "/admin/dashboard/convocation/students",
  AD003: "/admin/dashboard/convocation/seats",
  AD004: "/admin/dashboard/convocation/certificates",
  AD005: "/admin/dashboard/convocation/registration-desk",
  AD006: "/admin/dashboard/convocation/refreshments",
  AD008: "/admin/dashboard/convocation/queries",
  AD009: "/admin/dashboard/registration-dashboard",
};

export const KNOWN_SCREEN_ROUTE_OVERRIDES: Record<string, string> = {
  "convocation/staff/instructions": "/staff/instructions",
  "convocation/staff/roster": "/staff/roster",
  "convocation/staff/counter": "/staff/counter",
  "convocation/staff/seating": "/staff/seating",
};

export const LOOKUP_IDS = {
  QUERY_CATEGORY: 9,
  QUERY_STATUS: 10,
} as const;

export const QUERY_CATEGORY_LOOKUP_ID = LOOKUP_IDS.QUERY_CATEGORY;
export const QUERY_STATUS_LOOKUP_ID = LOOKUP_IDS.QUERY_STATUS;
