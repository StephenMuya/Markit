const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

/**
 * Helper to get the auth headers
 */
function getHeaders(extraHeaders = {}) {
  const token = localStorage.getItem("access_token");
  const headers = {
    "Content-Type": "application/json",
    ...extraHeaders,
  };
  
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  
  return headers;
}

/**
 * Native fetch wrapper that handles:
 * 1. Attaching Authorization headers
 * 2. Automatic refresh token flow on 401s
 * 3. Consistent error throwing
 */
export async function apiFetch(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  
  let response = await fetch(url, {
    ...options,
    headers: getHeaders(options.headers),
  });

  // If we get a 401, try to refresh the token automatically
  if (response.status === 401) {
    const refreshToken = localStorage.getItem("refresh_token");
    
    // Only try to refresh if we actually have a refresh token and we aren't ALREADY trying to refresh
    if (refreshToken && endpoint !== "/api/auth/refresh") {
      try {
        const refreshResponse = await fetch(`${BASE_URL}/api/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh_token: refreshToken })
        });
        
        if (refreshResponse.ok) {
          const data = await refreshResponse.json();
          // Save the new tokens
          localStorage.setItem("access_token", data.access_token);
          localStorage.setItem("refresh_token", data.refresh_token);
          
          // Retry the original request with the NEW token
          response = await fetch(url, {
            ...options,
            headers: getHeaders(options.headers),
          });
        } else {
          // If refresh fails, we are truly logged out. Clear tokens.
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
        }
      } catch (err) {
        // Network error during refresh
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
      }
    }
  }

  // Parse the JSON (if it exists)
  let data;
  try {
    data = await response.json();
  } catch (err) {
    data = null;
  }

  // If the response is not OK (2xx), throw an error with the detail
  if (!response.ok) {
    const errorMessage = data?.detail || response.statusText || "An unexpected error occurred.";
    throw new Error(typeof errorMessage === 'string' ? errorMessage : JSON.stringify(errorMessage));
  }

  return data;
}

export const api = {
  get: (endpoint, options = {}) => apiFetch(endpoint, { ...options, method: "GET" }),
  post: (endpoint, body, options = {}) => apiFetch(endpoint, { ...options, method: "POST", body: JSON.stringify(body) }),
  patch: (endpoint, body, options = {}) => apiFetch(endpoint, { ...options, method: "PATCH", body: JSON.stringify(body) }),
  delete: (endpoint, options = {}) => apiFetch(endpoint, { ...options, method: "DELETE" }),
};
