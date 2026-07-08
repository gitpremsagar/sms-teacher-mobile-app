import { Platform } from "react-native";
import { API_BASE_URL } from "@/constants/config";
import { ApiError, apiFetch, clearStoredToken, setStoredToken } from "@/lib/api";
import type { AuthUser, Role } from "@/lib/types/roles";

const AUTH_COOKIE_NAME = "auth_token";

type LoginPayload = {
  user?: AuthUser;
  token?: string;
  error?: string;
};

type LoginResult = {
  ok: boolean;
  status: number;
  data: LoginPayload;
  setCookie: string | null;
};

function extractAuthTokenFromSetCookie(setCookie: string | null): string | null {
  if (!setCookie) {
    return null;
  }

  const match = setCookie.match(
    new RegExp(`(?:^|[,;]\\s*)${AUTH_COOKIE_NAME}=([^;,\\s]+)`),
  );
  if (!match?.[1]) {
    return null;
  }

  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

function getSetCookieHeader(response: Response): string | null {
  const direct =
    response.headers.get("set-cookie") ?? response.headers.get("Set-Cookie");
  if (direct) {
    return direct;
  }

  const headers = response.headers as Headers & {
    getSetCookie?: () => string[];
  };
  if (typeof headers.getSetCookie === "function") {
    const values = headers.getSetCookie();
    if (values.length > 0) {
      return values.join("; ");
    }
  }

  return null;
}

function resolveLoginToken(result: LoginResult): string | null {
  if (typeof result.data.token === "string" && result.data.token.length > 0) {
    return result.data.token;
  }

  return extractAuthTokenFromSetCookie(result.setCookie);
}

async function loginWithFetch(
  email: string,
  password: string,
  expectedRole: Role,
): Promise<LoginResult> {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, expectedRole }),
  });

  const data = (await response.json().catch(() => ({}))) as LoginPayload;

  return {
    ok: response.ok,
    status: response.status,
    data,
    setCookie: getSetCookieHeader(response),
  };
}

function loginWithXhr(
  email: string,
  password: string,
  expectedRole: Role,
): Promise<LoginResult> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_BASE_URL}/api/auth/login`);
    xhr.setRequestHeader("Content-Type", "application/json");

    xhr.onload = () => {
      let data: LoginPayload = {};
      try {
        data = JSON.parse(xhr.responseText) as LoginPayload;
      } catch {
        data = {};
      }

      resolve({
        ok: xhr.status >= 200 && xhr.status < 300,
        status: xhr.status,
        data,
        setCookie: xhr.getResponseHeader("Set-Cookie"),
      });
    };

    xhr.onerror = () => reject(new Error("Network request failed"));
    xhr.send(JSON.stringify({ email, password, expectedRole }));
  });
}

async function performLogin(
  email: string,
  password: string,
  expectedRole: Role,
): Promise<LoginResult> {
  const fetchResult = await loginWithFetch(email, password, expectedRole);

  if (resolveLoginToken(fetchResult)) {
    return fetchResult;
  }

  if (Platform.OS === "web") {
    return fetchResult;
  }

  try {
    const xhrResult = await loginWithXhr(email, password, expectedRole);
    if (resolveLoginToken(xhrResult)) {
      return xhrResult;
    }
  } catch {
    // Fall through to the original fetch result.
  }

  return fetchResult;
}

export async function login(
  email: string,
  password: string,
  expectedRole: Role = "TEACHER",
): Promise<AuthUser> {
  const result = await performLogin(email, password, expectedRole);

  if (!result.ok) {
    throw new ApiError(result.data.error ?? "Request failed", result.status);
  }

  if (!result.data.user) {
    throw new ApiError("Login succeeded but no user was returned", 500);
  }

  const token = resolveLoginToken(result);
  if (!token) {
    throw new ApiError(
      "The server did not return a session token. Deploy the latest API or contact your administrator.",
      500,
    );
  }

  await setStoredToken(token);
  return result.data.user;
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
