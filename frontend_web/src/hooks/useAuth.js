import React from "react";
import { authStore } from "../state/authStore";
import { AuthAPI } from "../api/endpoints";

const AuthContext = React.createContext(null);

// PUBLIC_INTERFACE
export function AuthProvider({ children }) {
  /** Provides auth state and actions to the app. */
  const [user, setUser] = React.useState(authStore.getUser());
  const [token, setToken] = React.useState(authStore.getToken());

  const isAuthenticated = Boolean(token);

  const login = async (email, password) => {
    const res = await AuthAPI.login({ email, password });
    const nextToken = res?.token || res?.access_token || res?.jwt;
    const nextUser = res?.user || res?.profile || null;
    if (!nextToken) {
      throw new Error(
        "Login succeeded but no token was returned by backend_api."
      );
    }
    authStore.setToken(nextToken);
    authStore.setUser(nextUser);
    setToken(nextToken);
    setUser(nextUser);
    return res;
  };

  const register = async (name, email, password) => {
    const res = await AuthAPI.register({ name, email, password });
    // Some backends return token on register; if so, store it.
    const nextToken = res?.token || res?.access_token || res?.jwt || null;
    const nextUser = res?.user || res?.profile || null;
    if (nextToken) {
      authStore.setToken(nextToken);
      setToken(nextToken);
    }
    if (nextUser) {
      authStore.setUser(nextUser);
      setUser(nextUser);
    }
    return res;
  };

  const logout = () => {
    authStore.clear();
    setToken(null);
    setUser(null);
  };

  const refreshMe = async () => {
    try {
      const me = await AuthAPI.me();
      authStore.setUser(me);
      setUser(me);
      return me;
    } catch {
      return null;
    }
  };

  const value = {
    user,
    token,
    isAuthenticated,
    login,
    register,
    logout,
    refreshMe,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// PUBLIC_INTERFACE
export function useAuth() {
  /** Access auth state/actions. */
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    // Allows using hook even if provider omitted; app shell will still work but without auth actions.
    return {
      user: authStore.getUser(),
      token: authStore.getToken(),
      isAuthenticated: Boolean(authStore.getToken()),
      login: async () => {
        throw new Error("AuthProvider not mounted.");
      },
      register: async () => {
        throw new Error("AuthProvider not mounted.");
      },
      logout: () => {
        authStore.clear();
      },
      refreshMe: async () => null,
    };
  }
  return ctx;
}
