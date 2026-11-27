const API_BASE = "api";

function getToken() {
  return localStorage.getItem("authToken");
}

function saveAuth(data) {
  localStorage.setItem("authToken", data.token);
  localStorage.setItem("currentUser", JSON.stringify(data.user));
}

function clearAuth() {
  localStorage.removeItem("authToken");
  localStorage.removeItem("currentUser");
}

function requireAuth() {
  if (!getToken()) {
    window.location.href = "login.html";
    return false;
  }
  return true;
}

async function apiRequest(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (response.status === 401) {
    clearAuth();
    window.location.href = "login.html";
    throw new Error(data.message || "Authentication required.");
  }

  if (!response.ok) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
}
