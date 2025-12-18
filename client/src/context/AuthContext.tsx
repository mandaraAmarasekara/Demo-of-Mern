// src/context/AuthContext.tsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { saveRecentAccount } from "../utils/recentAccounts";

type Role = "admin" | "user";
type UserShape = {
  id: string;
  email: string;
  name?: string;
  role: Role;
  provider?: string;
  avatar?: string;
};
type User = UserShape | null;

type AuthCtx = {
  user: User;
  loading: boolean;
  login: (email: string, password: string) => Promise<User | null>;
  signup: (email: string, password: string, name?: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthCtx | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User>(null);
  const [loading, setLoading] = useState(true);

  const API = import.meta.env.VITE_API_BASE ?? "http://localhost:4000";

  /* ------------------ REFRESH SESSION FROM COOKIE ------------------ */
  async function refresh() {
    setLoading(true);
    try {
      const res = await fetch(API + "/api/me", { credentials: "include" });
      if (!res.ok) {
        setUser(null);
      } else {
        const data: UserShape = await res.json();
        setUser(data);

        const avatar =
          data.avatar && data.avatar.trim() !== "" ? data.avatar : undefined;

        // save to recent accounts
        saveRecentAccount({
          email: data.email,
          name: data.name ?? "",
          avatar,
          provider: data.provider ?? "local",
          lastUsed: new Date().toISOString(),
        });
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ----------------------- LOGIN (LOCAL ACCOUNT) ----------------------- */
  async function login(email: string, password: string) {
    const res = await fetch(API + "/api/login", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      try {
        const err = await res.json();
        console.warn("Login failed:", res.status, err);
      } catch {
        console.warn("Login failed with status", res.status);
      }
      return null;
    }

    const data: UserShape = await res.json();
    setUser(data);

    const avatar =
      data.avatar && data.avatar.trim() !== "" ? data.avatar : undefined;

    // save recent account
    saveRecentAccount({
      email: data.email,
      name: data.name ?? "",
      avatar,
      provider: data.provider ?? "local",
      lastUsed: new Date().toISOString(),
    });

    return data;
  }

  /* ---------------------- SIGNUP (CREATE ACCOUNT) ---------------------- */
  async function signup(email: string, password: string, name?: string) {
    const res = await fetch(API + "/api/signup", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, name }),
    });

    if (!res.ok) {
      try {
        const err = await res.json();
        console.warn("Signup failed:", res.status, err);
      } catch {
        console.warn("Signup failed with status", res.status);
      }
      return false;
    }

    return true;
  }

  /* ---------------------------- LOGOUT ---------------------------- */
  async function logout() {
    try {
      await fetch(API + "/api/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // ignore network errors on logout
    }
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
        refresh,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
