import { createContext, useEffect, useState } from "react";
import { api } from "../../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    const fetchUser = async () => {
      try {
        if (localStorage.getItem("access_token")) {
          const data = await api.get("/api/auth/me");
          if (isActive) {
            setUser(data);
          }
        }
      } catch (error) {
        console.error("Failed to fetch user session", error);
        if (isActive) {
          setUser(null);
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
        }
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
    const data = await api.post("/api/auth/login", { email, password, remember_me: rememberMe });
    localStorage.setItem("access_token", data.access_token);
    localStorage.setItem("refresh_token", data.refresh_token);
    setUser(data.user);
    return data.user;
  };

  const register = async (name, email, password) => {
    const data = await api.post("/api/auth/register", { name, email, password });
    localStorage.setItem("access_token", data.access_token);
    localStorage.setItem("refresh_token", data.refresh_token);
    setUser(data.user);
    return data.user;
  };

  const resetPassword = async (email, reset_code, new_password) => {
    return await api.post("/api/auth/reset-password", { email, reset_code, new_password });
  };

  const forgotPassword = async (email) => {
    return await api.post("/api/auth/forgot-password", { email });
  };

  const logout = async () => {
    try {
      await api.post("/api/auth/logout");
    } catch (err) {
      console.error("Failed to call logout endpoint", err);
    } finally {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      setUser(null);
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

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export { AuthContext };
