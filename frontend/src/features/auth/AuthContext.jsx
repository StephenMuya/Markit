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
        // The httpOnly cookie is sent automatically — just call /me.
        const data = await api.get("/api/auth/me");
        if (isActive) {
          setUser(data);
        }
      } catch {
        if (isActive) {
          setUser(null);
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
    // Tokens are now in httpOnly cookies — we only read the user from the body.
    setUser(data.user);
    return data.user;
  };

  const register = async (name, email, password) => {
    const data = await api.post("/api/auth/register", { name, email, password });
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
