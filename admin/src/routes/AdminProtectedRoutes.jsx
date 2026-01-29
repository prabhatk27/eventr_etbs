import { Navigate, Outlet } from "react-router-dom";
import { isAdminAuthenticated } from "../utils/auth";

export default function AdminProtectedRoute() {
  return isAdminAuthenticated() ? (
    <Outlet />
  ) : (
    <Navigate to="/admin-login" replace />
  );
}
