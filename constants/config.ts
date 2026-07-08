import { Platform } from "react-native";
import * as Device from "expo-device";

export const PRODUCTION_API_URL =
  process.env.EXPO_PUBLIC_API_URL_PRODUCTION ??
  "https://smsapi.tataitsolutions.com";

function getDevApiBaseUrl(): string {
  if (Platform.OS === "web") {
    return "http://localhost:3200";
  }

  if (Device.isDevice) {
    return PRODUCTION_API_URL;
  }

  return Platform.OS === "android"
    ? "http://10.0.2.2:3200"
    : "http://localhost:3200";
}

function resolveApiBaseUrl(): string {
  if (!__DEV__) {
    return PRODUCTION_API_URL;
  }

  const configured = process.env.EXPO_PUBLIC_API_URL;
  if (configured) {
    if (Platform.OS === "web" && configured.includes("10.0.2.2")) {
      return configured.replace("10.0.2.2", "localhost");
    }
    return configured;
  }

  return getDevApiBaseUrl();
}

export const API_BASE_URL = resolveApiBaseUrl();

export const AUTH_TOKEN_KEY = "auth_token";
