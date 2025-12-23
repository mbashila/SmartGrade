import { Platform, NativeModules } from "react-native";
// API Configuration
// For React Native/Expo, use your computer's IP address instead of localhost when testing on physical devices
// Find your IP: Windows (ipconfig), Mac/Linux (ifconfig)
// Example: http://192.168.1.100:5000/api

// Try to infer the Metro dev server host so we can build the API base from it
const getDevServerHost = () => {
  try {
    const scriptURL = NativeModules?.SourceCode?.scriptURL || "";
    // e.g. exp://172.20.10.4:8081 or http://172.20.10.4:8081/index.bundle?platform=ios
    const match = scriptURL.match(/^(?:https?|exp):\/\/([^/:]+)(?::\d+)?/);
    return match && match[1] ? match[1] : null;
  } catch {
    return null;
  }
};

// If you want to force a specific LAN IP in development, set it here
// This helps when the dev server URL cannot be derived (rare) and env var is not set
const DEV_LAN_IP = "172.20.10.4"; // TODO: change if your PC IP changes

const getApiBaseUrl = () => {
  // Prefer environment-based configuration for both dev and prod
  if (process.env.EXPO_PUBLIC_API_URL) {
    const val = process.env.EXPO_PUBLIC_API_URL;
    const isLocalLike = /localhost|127\.0\.0\.1|0\.0\.0\.0/.test(val);
    // In development, avoid forcing localhost when running on device; fall through to dev logic
    if (!(__DEV__ && isLocalLike)) {
      return val;
    }
  }

  // Sensible defaults
  if (__DEV__) {
    // Prefer deriving host from Metro dev server URL (works for devices & simulators)
    const host = getDevServerHost();
    if (host && host !== "localhost") {
      return `http://${host}:5000/api`;
    }
    // If derivation failed or returned localhost, fall back to forced LAN IP
    if (DEV_LAN_IP) {
      return `http://${DEV_LAN_IP}:5000/api`;
    }
    // Fallbacks
    if (Platform.OS === "android") {
      // Android emulator maps host loopback to 10.0.2.2
      return "http://10.0.2.2:5000/api";
    }
    // iOS simulator and web can use localhost
    return "http://localhost:5000/api";
  }

  // Fallback for production if env is not set
  return "https://your-production-api.com/api";
};

export const API_BASE_URL = getApiBaseUrl();

// API endpoints
export const API_ENDPOINTS = {
  // Auth
  AUTH: {
    REGISTER: "/auth/register",
    LOGIN: "/auth/login",
    ME: "/auth/me",
    FORGOT_PASSWORD: "/auth/forgot-password",
  },
  // Tests
  TESTS: {
    LIST: "/tests",
    GET: (id) => `/tests/${id}`,
    CREATE: "/tests",
    UPDATE: (id) => `/tests/${id}`,
    DELETE: (id) => `/tests/${id}`,
  },
  // Results
  RESULTS: {
    CREATE: "/results",
    GET_BY_TEST: (testId) => `/results/test/${testId}`,
    GET: (id) => `/results/${id}`,
    DELETE: (id) => `/results/${id}`,
  },
  // Users
  USERS: {
    PROFILE: "/users/profile",
    UPDATE_PROFILE: "/users/profile",
    UPDATE_PASSWORD: "/users/password",
  },
};
