// src/lib/auth.ts
import { LoginPayload, RegisterPayload, User } from "@/lib/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

const handleResponse = async <T>(res: Response): Promise<T> => {
  let data: any;
  try {
    data = await res.json();
  } catch {
    return Promise.reject("Invalid server response");
  }

  if (!res.ok) {
    return Promise.reject(data?.message || "Something went wrong");
  }

  return data.data;
};

export const loginApi = async (payload: LoginPayload): Promise<User> => {
  try {
    const res = await fetch(`${API_BASE_URL}/auth-service/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "include",
    });
    return await handleResponse<User>(res);
  } catch (err: any) {
    // always catch and rethrow as a string to avoid console spam
    return Promise.reject(err?.toString() || "Login failed");
  }
};

export const registerApi = async (payload: RegisterPayload): Promise<User> => {
  try {
    const res = await fetch(`${API_BASE_URL}/auth-service/api/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "include",
    });
    return await handleResponse<User>(res);
  } catch (err: any) {
    return Promise.reject(err?.toString() || "Registration failed");
  }
};

export const logoutApi = async (): Promise<void> => {
  try {
    const res = await fetch(`${API_BASE_URL}/auth-service/api/logout`, {
      method: "POST",
      credentials: "include",
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      return Promise.reject(data?.message || "Logout failed");
    }
  } catch (err: any) {
    return Promise.reject(err?.toString() || "Logout failed");
  }
};

export const getUserApi = async (): Promise<User> => {
  try {
    const res = await fetch(`${API_BASE_URL}/user-service/api/me`, {
      method: "GET",
      credentials: "include",
    });
    return await handleResponse<User>(res);
  } catch (err: any) {
    return Promise.reject(err?.toString() || "Failed to fetch user");
  }
};
