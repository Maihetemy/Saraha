import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, clearLogin } from "../api.js";

export default function Profile() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [profile, setProfile] = useState({ name: "", phone: "", age: "", gender: "female" });
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });

  const [passwords, setPasswords] = useState({ oldPassword: "", password: "", confirmPassword: "" });
  const [passwordError, setPasswordError] = useState("");

  // load the current data into the form
  useEffect(() => {
    api("/users", { auth: true })
      .then((res) => {
        const user = res.data;
        setEmail(user.email);
        setProfile({
          name: user.name || "",
          phone: user.phone || "",
          age: user.age ?? "",
          gender: user.gender || "female",
        });
      })
      .catch((err) => setProfileMsg({ type: "error", text: err.message }));
  }, []);

  const handleProfileChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg({ type: "", text: "" });

    const body = { ...profile };
    if (body.age === "") delete body.age;
    else body.age = Number(body.age);

    try {
      await api("/users", { method: "PATCH", body, auth: true });
      setProfileMsg({ type: "success", text: "Profile saved." });
    } catch (err) {
      setProfileMsg({ type: "error", text: err.message });
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPasswordError("");
    try {
      await api("/users/password", { method: "PATCH", body: passwords, auth: true });
      // the backend logs out all devices after changing the password
      clearLogin();
      navigate("/login", { state: { message: "Password changed, please login again." } });
    } catch (err) {
      setPasswordError(err.message);
    }
  };

  return (
    <div className="page">
      <div className="card">
        <h1>Profile</h1>
        {profileMsg.text && <p className={profileMsg.type}>{profileMsg.text}</p>}

        <form onSubmit={saveProfile}>
          <label>Email (can't be changed)</label>
          <input value={email} disabled />

          <label>Name</label>
          <input name="name" value={profile.name} onChange={handleProfileChange} required />

          <label>Phone</label>
          <input name="phone" value={profile.phone} onChange={handleProfileChange} required />

          <div className="row">
            <div>
              <label>Age</label>
              <input name="age" type="number" value={profile.age} onChange={handleProfileChange} />
            </div>
            <div>
              <label>Gender</label>
              <select name="gender" value={profile.gender} onChange={handleProfileChange}>
                <option value="female">Female</option>
                <option value="male">Male</option>
              </select>
            </div>
          </div>

          <button>Save</button>
        </form>
      </div>

      <div className="card">
        <h2>Change password</h2>
        <p className="hint">You will be logged out from all devices.</p>
        {passwordError && <p className="error">{passwordError}</p>}

        <form onSubmit={changePassword}>
          <label>Old password</label>
          <input name="oldPassword" type="password" value={passwords.oldPassword} onChange={handlePasswordChange} required />

          <label>New password</label>
          <input name="password" type="password" value={passwords.password} onChange={handlePasswordChange} required />

          <label>Confirm new password</label>
          <input name="confirmPassword" type="password" value={passwords.confirmPassword} onChange={handlePasswordChange} required />

          <button>Change password</button>
        </form>
      </div>
    </div>
  );
}
