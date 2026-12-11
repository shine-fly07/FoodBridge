import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  loginUser as apiLoginUser,
  registerUser as apiRegisterUser,
  logoutUser as apiLogoutUser,
  fetchCurrentUser,
  refreshAccessToken,
  checkBackendHealth,
  subscribeApiStatus,
} from "../services/api";
import {
  getMemoryToken,
  setMemoryToken,
  clearMemoryToken,
  clearLegacyAuthStorage,
  broadcastAuthEvent,
  subscribeAuthSync,
} from "../services/authSession";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [apiStatus, setApiStatus] = useState({ reachable: null, mode: null });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalOptions, setAuthModalOptions] = useState({});

  const openAuthModal = useCallback((options = {}) => {
    setAuthModalOptions(options);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setAuthModalOptions((prev) => {
      if (prev?.onCancel) {
        try {
          prev.onCancel();
        } catch {}
      }
      return {};
    });
  }, []);

  const clearClientSession = useCallback(() => {
    clearMemoryToken();
    clearLegacyAuthStorage(typeof window !== "undefined" ? window.localStorage : null);
    setCurrentUser(null);
  }, []);

  const restoreSessionFromBackend = useCallback(async () => {
    try {
      const refreshed = await refreshAccessToken();
      if (!refreshed?.token) {
        clearClientSession();
        return null;
      }

      const meRes = await fetchCurrentUser();
      const verifiedUser = meRes?.user || (meRes?.id ? meRes : null);
      if (!verifiedUser) {
        clearClientSession();
        return null;
      }
      setCurrentUser(verifiedUser);
      return verifiedUser;
    } catch {
      clearClientSession();
      return null;
    }
  }, [clearClientSession]);

  // On mount: wipe legacy localStorage tokens, check backend health, restore session via cookie + /me
  useEffect(() => {
    let active = true;
    clearLegacyAuthStorage(typeof window !== "undefined" ? window.localStorage : null);

    const unsubscribeStatus = subscribeApiStatus((nextStatus) => {
      if (active) setApiStatus(nextStatus);
    });

    async function init() {
      await Promise.allSettled([checkBackendHealth(), restoreSessionFromBackend()]);
      if (active) setAuthLoading(false);
    }
    init();

    const unsubscribeSync = subscribeAuthSync((event) => {
      if (!active) return;
      if (event.type === "LOGOUT") {
        clearClientSession();
        setAuthModalOpen(false);
        setAuthModalOptions({});
      } else if (event.type === "LOGIN") {
        restoreSessionFromBackend();
      }
    });

    return () => {
      active = false;
      unsubscribeStatus();
      unsubscribeSync();
    };
  }, [clearClientSession, restoreSessionFromBackend]);

  // Mid-session expiration / revocation listener
  useEffect(() => {
    function handleSessionExpired(event) {
      clearClientSession();
      broadcastAuthEvent("LOGOUT");
      openAuthModal({
        message: event.detail?.message || "Your session has expired. Please sign in again.",
      });
    }
    window.addEventListener("foodbridge:session-expired", handleSessionExpired);
    return () => window.removeEventListener("foodbridge:session-expired", handleSessionExpired);
  }, [clearClientSession, openAuthModal]);

  async function login(credentials) {
    const res = await apiLoginUser(credentials);
    const user = res?.user;
    const nextToken = res?.token;
    if (!nextToken || !user) {
      throw new Error("Sign-in succeeded without valid session credentials. Try again.");
    }

    setMemoryToken(nextToken);
    clearLegacyAuthStorage(typeof window !== "undefined" ? window.localStorage : null);
    setCurrentUser(user);
    broadcastAuthEvent("LOGIN");
    setAuthModalOpen(false);
    setAuthModalOptions({});
    return user;
  }

  async function signup(userData) {
    const res = await apiRegisterUser(userData);
    const user = res?.user;
    const nextToken = res?.token;
    if (!nextToken || !user) {
      throw new Error("Account created, but session initialization failed. Please sign in.");
    }

    setMemoryToken(nextToken);
    clearLegacyAuthStorage(typeof window !== "undefined" ? window.localStorage : null);
    setCurrentUser(user);
    broadcastAuthEvent("LOGIN");
    setAuthModalOpen(false);
    setAuthModalOptions({});
    return user;
  }

  async function logout() {
    try {
      await apiLogoutUser();
    } catch {
      // Clear local session even if backend is unreachable
    } finally {
      clearClientSession();
      broadcastAuthEvent("LOGOUT");
    }
  }

  const isDemoBackend =
    apiStatus.reachable === true && apiStatus.mode === "demo" && !import.meta.env.PROD;

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        authLoading,
        isAuthenticated: Boolean(currentUser && getMemoryToken()),
        userRole: currentUser?.role || null,
        apiReachable: apiStatus.reachable,
        isDemoBackend,
        authModalOpen,
        authModalOptions,
        openAuthModal,
        closeAuthModal,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
