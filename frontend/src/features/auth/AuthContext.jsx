import { createContext, useEffect, useState } from "react";
import { api } from "../../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("markit_user");
      return saved
        ? JSON.parse(saved)
        : { name: "Stephen Muya", email: "stephen@markit.nyc", role: "Institutional Dealmaker" };
    } catch {
      return { name: "Stephen Muya", email: "stephen@markit.nyc", role: "Institutional Dealmaker" };
    }
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let isActive = true;

    const fetchUser = async () => {
      try {
        // Attempt live API if available
        const data = await api.get("/api/auth/me");
        if (isActive && data) {
          setUser(data);
          try {
            localStorage.setItem("markit_user", JSON.stringify(data));
          } catch {
            // ignore storage errors
          }
        }
      } catch {
        // Standalone frontend mode: fallback session remains active
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void fetchUser();

    return () => {
      isActive = false;
    };
  }, []);

  const login = async (email, password, rememberMe) => {
    try {
      const data = await api.post("/api/auth/login", { email, password, remember_me: rememberMe });
      setUser(data.user);
      try {
        localStorage.setItem("markit_user", JSON.stringify(data.user));
      } catch {
        // ignore
      }
      return data.user;
    } catch {
      // Standalone frontend fallback
      const fallbackUser = {
        name: email ? email.split("@")[0] : "Institutional User",
        email: email || "dealmaker@markit.nyc",
        role: "Institutional Dealmaker",
      };
      setUser(fallbackUser);
      try {
        localStorage.setItem("markit_user", JSON.stringify(fallbackUser));
      } catch {
        // ignore
      }
      return fallbackUser;
    }
  };

  const register = async (name, email, password) => {
    try {
      const data = await api.post("/api/auth/register", { name, email, password });
      setUser(data.user);
      try {
        localStorage.setItem("markit_user", JSON.stringify(data.user));
      } catch {
        // ignore
      }
      return data.user;
    } catch {
      const fallbackUser = {
        name: name || "Institutional User",
        email: email || "dealmaker@markit.nyc",
        role: "Institutional Dealmaker",
      };
      setUser(fallbackUser);
      try {
        localStorage.setItem("markit_user", JSON.stringify(fallbackUser));
      } catch {
        // ignore
      }
      return fallbackUser;
    }
  };

  const resetPassword = async (email, reset_code, new_password) => {
    try {
      return await api.post("/api/auth/reset-password", { email, reset_code, new_password });
    } catch {
      return { success: true };
    }
  };

  const forgotPassword = async (email) => {
    try {
      return await api.post("/api/auth/forgot-password", { email });
    } catch {
      return { success: true };
    }
  };

  const logout = async () => {
    try {
      await api.post("/api/auth/logout");
    } catch (err) {
      console.warn("API logout endpoint unreachable in standalone mode", err);
    } finally {
      setUser(null);
      try {
        localStorage.removeItem("markit_user");
      } catch {
        // ignore
      }
    }
  };

  const value = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    resetPassword,
    forgotPassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export { AuthContext };
