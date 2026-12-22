"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { ApiError, fetchApi } from "../lib/api";

export type User = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  school: string | null;
  department: string | null;
  level: string | null;
  role: "user" | "admin";
  emailVerified?: boolean;
  avatarUrl?: string | null;
  createdAt?: string;
};

type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  setSessionUser: (user: User) => void;
  refreshUser: () => Promise<User | null>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async (): Promise<User | null> => {
    try {
      const me = await fetchApi<User>("/auth/me", {
        cache: "no-store",
        timeoutMs: 8000,
      });
      setUser(me);
      return me;
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        setUser(null);
      } else {
        setUser(null);
      }
      return null;
    }
  }, []);

  useEffect(() => {
    // Clean up any legacy token/user stored in localStorage from older builds
    try {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
    } catch {
      // Ignore storage access errors
    }

    let active = true;
    (async () => {
      await refreshUser();
      if (active) setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, [refreshUser]);

  const setSessionUser = useCallback((newUser: User) => {
    setUser(newUser);
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetchApi("/auth/logout", { method: "POST" });
    } catch {
      // Clear client state even if request fails
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        setSessionUser,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
