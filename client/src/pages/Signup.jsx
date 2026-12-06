import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    age: "",
    gender: "female",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // one function for all the inputs, it uses the input "name" to know which field to change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const body = { ...form };
    // age is optional, don't send it if it's empty
    if (body.age === "") delete body.age;
    else body.age = Number(body.age);

    try {
      await api("/auth/signup", { method: "POST", body });
      navigate(`/confirm-email?email=${encodeURIComponent(form.email)}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h1>Create an account</h1>
      {error && <p className="error">{error}</p>}

      <form onSubmit={handleSubmit}>
        <label>Name</label>
        <input name="name" value={form.name} onChange={handleChange} required />

        <label>Email</label>
        <input name="email" type="email" value={form.email} onChange={handleChange} required />

        <label>Phone</label>
        <input name="phone" value={form.phone} onChange={handleChange} placeholder="01012345678" required />

        <div className="row">
          <div>
            <label>Age (optional)</label>
            <input name="age" type="number" value={form.age} onChange={handleChange} />
          </div>
          <div>
            <label>Gender</label>
            <select name="gender" value={form.gender} onChange={handleChange}>
              <option value="female">Female</option>
              <option value="male">Male</option>
            </select>
          </div>
        </div>

        <label>Password</label>
        <input name="password" type="password" value={form.password} onChange={handleChange} required />

        <label>Confirm password</label>
        <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} required />

        <button disabled={loading}>{loading ? "Creating..." : "Sign up"}</button>
      </form>

      <p className="links">
        <span>Already have an account? <Link to="/login">Login</Link></span>
      </p>
    </div>
  );
}
