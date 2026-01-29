import { Navigate, Outlet } from "react-router-dom";
import { isGuardAuthenticated } from "../utils/auth";

export default function GuardProtectedRoute() {
  return isGuardAuthenticated() ? (
    <Outlet />
  ) : (
    <Navigate to="/guard-login" replace />
  );
}
