import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api.js";

export default function ConfirmEmail() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // the email comes from the link: /confirm-email?email=...
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      await api("/auth/confirm-email", { method: "POST", body: { email, otp } });
      navigate("/login", { state: { message: "Email confirmed, you can login now." } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setInfo("");
    try {
      const res = await api("/auth/resend-otp", { method: "POST", body: { email } });
      setInfo(res.message);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="card">
      <h1>Confirm your email</h1>
      <p className="hint">We sent a 6-digit code to your email. It works for 10 minutes. Check your spam folder too.</p>
      {error && <p className="error">{error}</p>}
      {info && <p className="success">{info}</p>}

      <form onSubmit={handleSubmit}>
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

        <label>Code</label>
        <input
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          maxLength={6}
          inputMode="numeric"
          placeholder="123456"
          required
        />

        <button disabled={loading}>{loading ? "Checking..." : "Confirm"}</button>
      </form>

      <p className="links">
        <button className="link-button" onClick={handleResend} disabled={!email}>
          Didn't get the code? Send a new one
        </button>
      </p>
    </div>
  );
}
