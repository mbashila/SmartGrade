import { API_BASE_URL, API_ENDPOINTS } from "../config/api";

class AuthService {
  constructor() {
    this.user = null;
    this.token = null;
    this.listeners = [];
    this.isInitialized = false;
    this._loggedBaseOnce = false;
  }

  // Initialize auth service - check for stored token
  async initialize() {
    if (this.isInitialized) return;

    try {
      // Check AsyncStorage for existing token
      const AsyncStorage =
        require("@react-native-async-storage/async-storage").default;
      const token = await AsyncStorage.getItem("authToken");
      const userData = await AsyncStorage.getItem("userData");

      if (token && userData) {
        this.token = token;
        this.user = JSON.parse(userData);
        this.notifyListeners(this.user);
      }
    } catch (error) {
      console.error("Error initializing auth:", error);
    }

    this.isInitialized = true;
  }

  // Set up auth state listener
  setupAuthStateListener() {
    if (this.isInitialized) return;
    this.initialize();
  }

  // Add auth state listener
  onAuthStateChange(callback) {
    this.listeners.push(callback);
    // Call immediately with current user
    if (this.user) {
      callback(this.user);
    }
    // Return unsubscribe function
    return () => {
      const index = this.listeners.indexOf(callback);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  // Notify all listeners of auth state change
  notifyListeners(user) {
    this.listeners.forEach((listener) => listener(user));
  }

  // Make API request helper
  async apiRequest(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        ...options.headers,
      },
    };

    // Add body if provided
    if (options.body && typeof options.body === "object") {
      config.body = JSON.stringify(options.body);
    }

    try {
      if (__DEV__) {
        if (!this._loggedBaseOnce) {
          console.log("[API] Base:", API_BASE_URL);
          this._loggedBaseOnce = true;
        }
        console.log("[API] Request:", {
          method: config.method || "GET",
          url,
          endpoint,
          hasToken: !!this.token,
        });
      }
      const response = await fetch(url, config);
      let data;

      // Try to parse JSON, but handle non-JSON responses
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        data = await response.json();
      } else {
        const text = await response.text();
        if (__DEV__) {
          console.warn("[API] Non-JSON response:", {
            status: response.status,
            url,
            text: text?.slice(0, 200),
          });
        }
        throw new Error(text || "Request failed");
      }

      if (!response.ok) {
        // Handle validation errors
        if (data.errors && Array.isArray(data.errors)) {
          const errorMessages = data.errors
            .map((err) => err.msg || err.message)
            .join(", ");
          if (__DEV__) {
            console.warn("[API] Error response (validation):", {
              status: response.status,
              url,
              message: errorMessages || data.message,
            });
          }
          throw new Error(errorMessages || data.message || "Request failed");
        }
        if (__DEV__) {
          console.warn("[API] Error response:", {
            status: response.status,
            url,
            message: data.message,
          });
        }
        throw new Error(data.message || "Request failed");
      }

      if (__DEV__) {
        console.log("[API] Success:", {
          status: response.status,
          url,
          endpoint,
        });
      }
      return data;
    } catch (error) {
      // Handle network errors
      if (
        error.message === "Network request failed" ||
        error.message.includes("Failed to connect")
      ) {
        if (__DEV__) {
          console.error("[API] Network error:", { url, endpoint, error: error.message });
        }
        throw new Error(
          "Unable to connect to server. Please check your connection and ensure the backend is running."
        );
      }
      if (__DEV__) {
        console.error("[API] Request error:", { url, endpoint, error: error.message });
      }
      throw error;
    }
  }

  // Sign in with email and password
  async signIn(email, password) {
    try {
      const data = await this.apiRequest(API_ENDPOINTS.AUTH.LOGIN, {
        method: "POST",
        body: { email, password },
      });

      // Store token and user data
      const AsyncStorage =
        require("@react-native-async-storage/async-storage").default;
      await AsyncStorage.setItem("authToken", data.token);
      await AsyncStorage.setItem("userData", JSON.stringify(data.user));

      this.token = data.token;
      this.user = data.user;
      this.notifyListeners(this.user);

      return { success: true, user: data.user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Create new user account
  async signUp(email, password, displayName, firstName, lastName, school) {
    try {
      const data = await this.apiRequest(API_ENDPOINTS.AUTH.REGISTER, {
        method: "POST",
        body: { email, password, displayName, firstName, lastName, school },
      });

      // Store token and user data
      const AsyncStorage =
        require("@react-native-async-storage/async-storage").default;
      await AsyncStorage.setItem("authToken", data.token);
      await AsyncStorage.setItem("userData", JSON.stringify(data.user));

      this.token = data.token;
      this.user = data.user;
      this.notifyListeners(this.user);

      return { success: true, user: data.user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Sign out
  async signOut() {
    try {
      const AsyncStorage =
        require("@react-native-async-storage/async-storage").default;
      await AsyncStorage.removeItem("authToken");
      await AsyncStorage.removeItem("userData");

      this.token = null;
      this.user = null;
      this.notifyListeners(null);

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Reset password
  async resetPassword(email) {
    try {
      await this.apiRequest(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, {
        method: "POST",
        body: { email },
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Get current user from server (refresh user data)
  async getCurrentUserFromServer() {
    try {
      const data = await this.apiRequest(API_ENDPOINTS.AUTH.ME, {
        method: "GET",
      });

      if (data.user) {
        const AsyncStorage =
          require("@react-native-async-storage/async-storage").default;
        await AsyncStorage.setItem("userData", JSON.stringify(data.user));
        this.user = data.user;
        this.notifyListeners(this.user);
      }

      return { success: true, user: data.user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Get current user
  getCurrentUser() {
    return this.user;
  }

  // Check if user is authenticated
  isAuthenticated() {
    return !!this.user && !!this.token;
  }

  // Get auth token
  getToken() {
    return this.token;
  }
}

// Create and export singleton instance
const authService = new AuthService();
export default authService;
