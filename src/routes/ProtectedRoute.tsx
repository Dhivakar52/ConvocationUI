import React from "react";
import { Outlet, Navigate } from "react-router-dom";
// import type { RootState } from "../redux/store";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type IntrinsicAttributes = any;

const ProtectedRoute: React.FC<
  IntrinsicAttributes & {
    token: string | undefined;
    userType: "admin" | "student" | "faculty" | "";
  }
> = ({ token, userType }) => {
  // const location = useLocation();
  // const { enrol_status_id } = useSelector(
  //   (state: RootState) => state.authSlice,
  // );

  // If no token or invalid userType, redirect to login
  if (
    !token ||
    (userType !== "admin" && userType !== "student" && userType !== "faculty")
  ) {
    // Store the intended location to redirect back after login
    return <Navigate to="/" replace />;
  }

  // Allow access to protected routes
  return <Outlet />;
};

export default ProtectedRoute;
