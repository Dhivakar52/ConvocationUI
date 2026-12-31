import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import { resetUser } from "../redux/userSlice";
import {
  getDefaultLandingPath,
  isPathAuthorized,
} from "../utils/dynamicMenu";

interface ProtectedRouteProps {
  token: string | undefined;
  userType?: "admin" | "student" | "faculty" | "test_admin" | "";
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ token, userType }) => {
  const location = useLocation();
  const dispatch = useDispatch();
  const { userAccess } = useSelector((state: RootState) => state.authSlice);

  if (
    !token ||
    (userType !== "admin" &&
      userType !== "test_admin" &&
      userType !== "student" &&
      userType !== "faculty")
  ) {
    return <Navigate to="/" replace />;
  }

  const hasDynamicAccess = Array.isArray(userAccess) && userAccess.length > 0;

  if (hasDynamicAccess) {
    const landingPath = getDefaultLandingPath(userAccess);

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

    const isHardcodedAdminMenu =
      (userType === "admin" || userType === "test_admin") &&
      location.pathname.replace(/\/+$/, "") === "/admin/dashboard/user-list";

    if (
      !isHardcodedAdminMenu &&
      !isPathAuthorized(location.pathname, userAccess)
    ) {
      return <Navigate to={landingPath} replace />;
    }
  }

  return <Outlet />;
};

export default ProtectedRoute;
