import React from "react";
import { Navigate, Outlet } from "react-router-dom";

const PublicRoute: React.FC<{ token: string | undefined }> = ({ token }) => {
  return token ? <Outlet /> : <Navigate to="/" />;
};

export default PublicRoute;
