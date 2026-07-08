import * as SecureStore from "expo-secure-store";
import { API_BASE_URL, AUTH_TOKEN_KEY } from "@/constants/config";

let inMemoryToken: string | null = null;

export async function getStoredToken(): Promise<string | null> {
  if (inMemoryToken) {
    return inMemoryToken;
  }

  try {
    inMemoryToken = await SecureStore.getItemAsync(AUTH_TOKEN_KEY);
    return inMemoryToken;
  } catch {
    return null;
  }
}

export async function setStoredToken(token: string): Promise<void> {
  inMemoryToken = token;
  await SecureStore.setItemAsync(AUTH_TOKEN_KEY, token);
}

export async function clearStoredToken(): Promise<void> {
  inMemoryToken = null;
  await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = await getStoredToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data =
    response.status === 204 ? {} : await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      (data as { error?: string }).error ?? "Request failed",
      response.status,
    );
  }

  return data as T;
}
