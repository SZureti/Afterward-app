import axios from "axios";

// Every request starts with /api, which Vite forwards to Django
const api = axios.create({ baseURL: "/api" });

export function saveTokens({ access, refresh }) {
  localStorage.setItem("access", access);
  localStorage.setItem("refresh", refresh);
}

export function clearTokens() {
  localStorage.removeItem("access");
  localStorage.removeItem("refresh");
}

export function isLoggedIn() {
  return Boolean(localStorage.getItem("refresh"));
}

// Send the access token with every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Share one refresh, because each refresh token only works once
let refreshing = null;

function refreshTokens() {
  if (!refreshing) {
    refreshing = axios
      .post("/api/auth/refresh/", { refresh: localStorage.getItem("refresh") })
      .then((res) => saveTokens(res.data))
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}

// When the access token expires (401), get a new one and try again
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error;
    const canRetry =
      response?.status === 401 &&
      !config.retried &&
      config.url !== "/auth/login/" &&
      isLoggedIn();
    if (!canRetry) return Promise.reject(error);

    config.retried = true;
    try {
      await refreshTokens();
    } catch (refreshError) {
      // The refresh token no longer works, so log in again
      if (refreshError.response?.status === 401) {
        clearTokens();
        window.location.assign("/login");
      }
      return Promise.reject(error);
    }
    return api(config);
  },
);

export async function logout() {
  try {
    // Renews an expired token first, so the newest refresh token is sent
    await api.get("/users/me/");
    await api.post("/auth/logout/", {
      refresh: localStorage.getItem("refresh"),
    });
  } catch {
    // Sign out of the browser if the server can't be reached
  }
  clearTokens();
}

// Turn an error response into one readable line for users
export function errorMessage(error) {
  const status = error.response?.status;
  if (status === 429) return "Too many tries. Wait a minute and try again.";
  if (status === 400 || status === 401) {
    return Object.values(error.response.data).flat().join(" ");
  }
  return "Something went wrong. Please try again.";
}

// The API loads 20 at a time. Keep asking until next is empty
export async function fetchAll(url) {
  const all = [];
  let page = 1;
  let more = true;
  while (more) {
    const res = await api.get(url, { params: { page } });
    all.push(...res.data.results);
    more = Boolean(res.data.next);
    page += 1;
  }
  return all;
}

export default api;
