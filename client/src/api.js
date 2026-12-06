// all the calls to the backend go through this file

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

// ---------- saving the login ----------

export function saveLogin({ activeToken, refreshToken, role }) {
  localStorage.setItem("accessToken", activeToken);
  localStorage.setItem("refreshToken", refreshToken);
  localStorage.setItem("role", role);
}

export function clearLogin() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("role");
}

export function isLoggedIn() {
  return Boolean(localStorage.getItem("accessToken"));
}

// the backend wants: "user <token>" or "admin <token>"
function authHeader(token) {
  const role = localStorage.getItem("role") || "user";
  return `${role} ${token}`;
}

// ---------- refresh token ----------

// the access token lasts 1 hour. when it ends, we use the refresh token to get a new one
async function getNewAccessToken() {
  const refreshToken = localStorage.getItem("refreshToken");
  if (!refreshToken) return false;

  const res = await fetch(`${API_URL}/auth/refresh-token`, {
    method: "POST",
    headers: { Authorization: authHeader(refreshToken) },
  });
  if (!res.ok) return false;

  const data = await res.json();
  localStorage.setItem("accessToken", data.data.newActiveToken);
  return true;
}

// ---------- the main function ----------

// example: await api("/users", { auth: true })
// example: await api("/auth/login", { method: "POST", body: { email, password } })
export async function api(path, { method = "GET", body, auth = false } = {}) {
  const sendRequest = () => {
    const headers = {};
    if (body) headers["Content-Type"] = "application/json";
    if (auth) headers.Authorization = authHeader(localStorage.getItem("accessToken"));

    return fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  };

  let res;
  try {
    res = await sendRequest();

    // token ended or the user logged out from another device
    if (res.status === 401 && auth) {
      const gotNewToken = await getNewAccessToken();
      if (gotNewToken) {
        res = await sendRequest(); // try again with the new token
      } else {
        clearLogin();
        window.location.href = "/login";
        throw new Error("Please login again");
      }
    }
  } catch (error) {
    // fetch fails when the server is off (on Render free plan it sleeps after 15 minutes)
    if (error instanceof TypeError) {
      throw new Error("Can't reach the server. If it was sleeping, wait a minute and try again.");
    }
    throw error;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.errMsg || "Something went wrong");
  }
  return data;
}
