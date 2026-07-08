import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import { API_BASE_URL, AUTH_TOKEN_KEY } from "@/constants/config";

let inMemoryToken: string | null = null;

async function readPersistedToken(): Promise<string | null> {
  if (Platform.OS === "web") {
    if (typeof localStorage === "undefined") {
      return null;
    }
    return localStorage.getItem(AUTH_TOKEN_KEY);
  }

  return SecureStore.getItemAsync(AUTH_TOKEN_KEY);
}

async function writePersistedToken(token: string): Promise<void> {
  if (Platform.OS === "web") {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    return;
  }

  await SecureStore.setItemAsync(AUTH_TOKEN_KEY, token);
}

async function removePersistedToken(): Promise<void> {
  if (Platform.OS === "web") {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    return;
  }

  await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
}

export async function getStoredToken(): Promise<string | null> {
  if (inMemoryToken) {
    return inMemoryToken;
  }

  try {
    inMemoryToken = await readPersistedToken();
    return inMemoryToken;
  } catch {
    return null;
  }
}

export async function setStoredToken(token: string): Promise<void> {
  inMemoryToken = token;
  await writePersistedToken(token);
}

export async function clearStoredToken(): Promise<void> {
  inMemoryToken = null;
  await removePersistedToken();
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
