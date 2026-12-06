import { Navigate } from "react-router-dom";
import { isLoggedIn } from "../api.js";

// if the user is not logged in, send them to the login page
export default function ProtectedRoute({ children }) {
  if (!isLoggedIn()) {
    return <Navigate to="/login" />;
  }
  return children;
}
