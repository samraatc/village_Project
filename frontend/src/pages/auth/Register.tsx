/**
 * Public registration is disabled.
 * Users are created by Admins / Super Admins via the admin "Users" module.
 * This stub stays in the codebase to satisfy lazy imports if anything still
 * references it, and simply redirects to /login.
 */
import { Navigate } from "react-router-dom";

export default function Register() {
  return <Navigate to="/login" replace />;
}
