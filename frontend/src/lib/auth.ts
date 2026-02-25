import { apiFetch } from "./api";

export interface User {
  id: number;
  email: string;
  full_name: string;
  full_name_urdu?: string;
  cnic?: string;
  phone?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  full_name: string;
  full_name_urdu?: string;
  cnic?: string;
  phone?: string;
}

export async function loginUser(
  data: LoginData
): Promise<{ access_token: string }> {
  const result = await apiFetch<{ access_token: string; token_type: string }>(
    "/auth/login",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
  localStorage.setItem("token", result.access_token);
  return result;
}

export async function registerUser(data: RegisterData): Promise<User> {
  return apiFetch<User>("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getCurrentUser(): Promise<User> {
  return apiFetch<User>("/auth/me");
}

export function logoutUser(): void {
  localStorage.removeItem("token");
}

export function isLoggedIn(): boolean {
  if (typeof window === "undefined") return false;
  return !!localStorage.getItem("token");
}
