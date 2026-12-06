import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api, saveLogin } from "../api.js";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  // a message from the page before, like "Email confirmed, you can login now"
  const successMessage = location.state?.message;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api("/auth/login", { method: "POST", body: { email, password } });
      saveLogin(res.data);
      navigate("/messages");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const needsConfirm = error.includes("confirm your email");

  return (
    <div className="card">
      <h1>Login</h1>
      {successMessage && !error && <p className="success">{successMessage}</p>}
      {error && (
        <p className="error">
          {error}
          {needsConfirm && (
            <> — <Link to={`/confirm-email?email=${encodeURIComponent(email)}`}>confirm it now</Link></>
          )}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />

        <button disabled={loading}>{loading ? "Logging in..." : "Login"}</button>
      </form>

      <p className="links">
        <Link to="/forgot-password">Forgot password?</Link>
        <span>New here? <Link to="/signup">Create an account</Link></span>
      </p>
    </div>
  );
}
