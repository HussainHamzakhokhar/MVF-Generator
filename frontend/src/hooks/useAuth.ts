"use client";

import { useState, useCallback, useEffect } from "react";
import {
  getCurrentUser,
  loginUser,
  registerUser,
  logoutUser,
  isLoggedIn,
  User,
  LoginData,
  RegisterData,
} from "@/lib/auth";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkAuth = useCallback(async () => {
    if (!isLoggedIn()) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const userData = await getCurrentUser();
      setUser(userData);
    } catch {
      setUser(null);
      logoutUser();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (data: LoginData) => {
    setError(null);
    try {
      await loginUser(data);
      await checkAuth();
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const register = async (data: RegisterData) => {
    setError(null);
    try {
      await registerUser(data);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const logout = () => {
    logoutUser();
    setUser(null);
  };

  return { user, loading, error, login, register, logout, isLoggedIn: !!user };
}
