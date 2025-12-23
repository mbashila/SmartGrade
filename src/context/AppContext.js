import React, { createContext, useContext, useState, useEffect } from "react";
import authService from "../services/authService";

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let unsubscribe;

    const init = async () => {
      // Load token and user from storage
      await authService.initialize();

      // Set listener for auth state changes
      unsubscribe = authService.onAuthStateChange((user) => {
        setUser(user);
        setIsAuthenticated(!!user);
      });

      // Immediately set state if already logged in
      const currentUser = authService.getCurrentUser();
      if (currentUser) {
        setUser(currentUser);
        setIsAuthenticated(true);
      }

      setIsLoading(false);
    };

    init();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const signIn = async (email, password) => await authService.signIn(email, password);
  const signUp = async (email, password, displayName, firstName, lastName, school) =>
    await authService.signUp(email, password, displayName, firstName, lastName, school);
  const signOut = async () => await authService.signOut();
  const resetPassword = async (email) => await authService.resetPassword(email);

  return (
    <AppContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        signIn,
        signUp,
        signOut,
        resetPassword,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
