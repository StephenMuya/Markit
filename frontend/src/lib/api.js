const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

/**
 * Native fetch wrapper that handles:
 * 1. Sending httpOnly auth cookies automatically via credentials: "include"
 * 2. Automatic refresh token flow on 401s
 * 3. Consistent error throwing
 */
export async function apiFetch(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;

  const fetchOptions = {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  };

  let response = await fetch(url, fetchOptions);

  // If we get a 401, try to refresh the token automatically
  if (response.status === 401 && endpoint !== "/api/auth/refresh") {
    try {
      const refreshResponse = await fetch(`${BASE_URL}/api/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });

      if (refreshResponse.ok) {
        // Retry the original request — new cookies are set automatically
        response = await fetch(url, fetchOptions);
      }
    } catch {
      // Network error during refresh — user is logged out
    }
  }

  // Parse the JSON (if it exists)
  let data;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  // If the response is not OK (2xx), throw an error with the detail
  if (!response.ok) {
    const errorMessage = data?.detail || response.statusText || "An unexpected error occurred.";
    throw new Error(typeof errorMessage === "string" ? errorMessage : JSON.stringify(errorMessage));
  }

  return data;
}

export const api = {
  get: (endpoint, options = {}) => apiFetch(endpoint, { ...options, method: "GET" }),
  post: (endpoint, body, options = {}) =>
    apiFetch(endpoint, { ...options, method: "POST", body: JSON.stringify(body) }),
  patch: (endpoint, body, options = {}) =>
    apiFetch(endpoint, { ...options, method: "PATCH", body: JSON.stringify(body) }),
  delete: (endpoint, options = {}) => apiFetch(endpoint, { ...options, method: "DELETE" }),
};
