import { auth } from "../config/firebase";

class AuthService {
  constructor() {
    this.auth = auth;
    this.user = null;
    this.listeners = [];
    this.isInitialized = false;
  }

  // Set up auth state listener
  setupAuthStateListener() {
    if (this.isInitialized) return;

    this.auth.onAuthStateChanged((user) => {
      this.user = user;
      this.listeners.forEach((listener) => listener(user));
    });
    this.isInitialized = true;
  }

  // Add auth state listener
  onAuthStateChange(callback) {
    this.listeners.push(callback);
    // Return unsubscribe function
    return () => {
      const index = this.listeners.indexOf(callback);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  // Sign in with email and password
  async signIn(email, password) {
    try {
      const userCredential = await this.auth.signInWithEmailAndPassword(
        email,
        password
      );
      return { success: true, user: userCredential.user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Create new user account
  async signUp(email, password, displayName) {
    try {
      const userCredential = await this.auth.createUserWithEmailAndPassword(
        email,
        password
      );

      // Update the user's display name
      if (displayName) {
        await userCredential.user.updateProfile({
          displayName: displayName,
        });
      }

      return { success: true, user: userCredential.user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Sign out
  async signOut() {
    try {
      await this.auth.signOut();
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Reset password
  async resetPassword(email) {
    try {
      await this.auth.sendPasswordResetEmail(email);
      return { success: true };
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
    return !!this.user;
  }
}

// Create and export singleton instance
const authService = new AuthService();
export default authService;
