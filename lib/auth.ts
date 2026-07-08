import { apiFetch, clearStoredToken, setStoredToken } from "@/lib/api";
import type { AuthUser, Role } from "@/lib/types/roles";

export async function login(
  email: string,
  password: string,
  expectedRole: Role = "TEACHER",
): Promise<AuthUser> {
  const data = await apiFetch<{ user: AuthUser; token: string }>(
    "/api/auth/login",
    {
      method: "POST",
      body: JSON.stringify({ email, password, expectedRole }),
    },
  );

  await setStoredToken(data.token);
  return data.user;
}

export async function fetchSession(): Promise<AuthUser | null> {
  try {
    const data = await apiFetch<{ user: AuthUser }>("/api/auth/me");
    return data.user;
  } catch {
    await clearStoredToken();
    return null;
  }
}

export async function logout(): Promise<void> {
  try {
    await apiFetch("/api/auth/logout", { method: "POST" });
  } finally {
    await clearStoredToken();
  }
}
