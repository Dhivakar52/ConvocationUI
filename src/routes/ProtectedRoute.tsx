import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import { resetUser } from "../redux/userSlice";
import { USER_ROLES } from "../constants/loginConstants";
import {
  FACULTY_DASHBOARD_PATH,
  getDefaultLandingPath,
  isPathAuthorized,
} from "../utils/dynamicMenu";

interface ProtectedRouteProps {
  token: string | undefined;
  userType?: "admin" | "student" | "faculty" | "";
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ token, userType }) => {
  const location = useLocation();
  const dispatch = useDispatch();
  const { userAccess, activeRoleId, role } = useSelector(
    (state: RootState) => state.authSlice,
  );

  if (
    !token ||
    (userType !== "admin" && userType !== "student" && userType !== "faculty")
  ) {
    return <Navigate to="/" replace />;
  }

  const effectiveRoleId =
    userType === "faculty"
      ? (activeRoleId ?? userAccess?.[0]?.roleId ?? role)
      : (activeRoleId ?? userAccess?.[0]?.roleId ?? null);

  if (
    (location.pathname === FACULTY_DASHBOARD_PATH ||
      location.pathname.startsWith(`${FACULTY_DASHBOARD_PATH}/`)) &&
    (userType !== "faculty" || effectiveRoleId !== USER_ROLES.FACULTY)
  ) {
    const fallbackLanding = getDefaultLandingPath(userAccess, effectiveRoleId);
    return <Navigate to={fallbackLanding ?? "/"} replace />;
  }

  const hasDynamicAccess = Array.isArray(userAccess) && userAccess.length > 0;

  if (hasDynamicAccess) {
    const landingPath = getDefaultLandingPath(userAccess, effectiveRoleId);

    if (!landingPath) {
      return (
        <div className="flex min-h-dvh w-full flex-col items-center justify-center bg-[#f4f4fa] px-6 text-center">
          <h1 className="text-xl font-bold text-[#0a192e]">Access Denied</h1>
          <p className="mt-2 max-w-md text-sm text-slate-600">
            No screens are currently assigned to your role. Please contact the
            administrator.
          </p>
          <button
            type="button"
            onClick={() => dispatch(resetUser())}
            className="mt-5 rounded-lg bg-[#00458f] px-5 py-2 text-sm font-semibold text-white cursor-pointer hover:opacity-90"
          >
            Back to Login
          </button>
        </div>
      );
    }

    if (!isPathAuthorized(location.pathname, userAccess, effectiveRoleId)) {
      return <Navigate to={landingPath} replace />;
    }
  }

  return <Outlet />;
};

export default ProtectedRoute;
