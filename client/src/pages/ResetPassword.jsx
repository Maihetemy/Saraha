import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api.js";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api("/auth/reset-password", {
        method: "PATCH",
        body: { email, otp, password, confirmPassword },
      });
      navigate("/login", { state: { message: "Password changed, you can login now." } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h1>Reset password</h1>
      <p className="hint">If this email has an account, we sent a code to it. Check your spam folder too.</p>
      {error && <p className="error">{error}</p>}

      <form onSubmit={handleSubmit}>
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

        <label>Code</label>
        <input value={otp} onChange={(e) => setOtp(e.target.value)} maxLength={6} inputMode="numeric" required />

        <label>New password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />

        <label>Confirm new password</label>
        <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />

        <button disabled={loading}>{loading ? "Saving..." : "Change password"}</button>
      </form>

      <p className="links">
        <Link to="/forgot-password">Send a new code</Link>
      </p>
    </div>
  );
}
