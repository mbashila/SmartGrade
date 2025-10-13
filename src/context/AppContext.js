import React, { createContext, useContext, useState, useEffect } from "react";
import authService from "../services/authService";

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Add a delay to ensure Firebase is fully initialized
    const initAuth = async () => {
      // Wait for Firebase to be ready
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Set up auth state listener
      const unsubscribe = authService.onAuthStateChange((user) => {
        setUser(user);
        setIsAuthenticated(!!user);
        setIsLoading(false);
      });

      // Initialize auth service
      authService.setupAuthStateListener();

      return unsubscribe;
    };

    let unsubscribe;
    initAuth().then((unsub) => {
      unsubscribe = unsub;
    });

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  const signIn = async (email, password) => {
    setIsLoading(true);
    const result = await authService.signIn(email, password);
    setIsLoading(false);
    return result;
  };

  const signUp = async (email, password, displayName) => {
    setIsLoading(true);
    const result = await authService.signUp(email, password, displayName);
    setIsLoading(false);
    return result;
  };

  const signOut = async () => {
    setIsLoading(true);
    const result = await authService.signOut();
    setIsLoading(false);
    return result;
  };

  const resetPassword = async (email) => {
    setIsLoading(true);
    const result = await authService.resetPassword(email);
    setIsLoading(false);
    return result;
  };

  const value = {
    user,
    isLoading,
    isAuthenticated,
    signIn,
    signUp,
    signOut,
    resetPassword,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
