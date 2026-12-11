import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
<<<<<<< HEAD
import { SEED_USERS, loginUser as apiLoginUser, registerUser as apiRegisterUser } from "../services/api";
=======
import {
  loginUser as apiLoginUser,
  registerUser as apiRegisterUser,
  fetchCurrentUser,
} from "../services/api";
import {
  DEMO_OFFLINE_TOKEN,
  AUTH_STORAGE_KEYS,
  isTokenExpired,
  readStoredSession,
  persistSessionStorage,
  clearSessionStorage,
} from "../services/authSession";
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const initialSession = readStoredSession(typeof window !== "undefined" ? window.localStorage : null);

  const [currentUser, setCurrentUser] = useState(initialSession.user);
  const [token, setToken] = useState(initialSession.token);
  const [activeRole, setActiveRole] = useState(initialSession.role);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalOptions, setAuthModalOptions] = useState({});

  const openAuthModal = useCallback((options = {}) => {
    setAuthModalOptions(options);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
<<<<<<< HEAD
    setAuthModalOptions({});
=======
    setAuthModalOptions((prev) => {
      if (prev?.onCancel) {
        try {
          prev.onCancel();
        } catch (_e) {}
      }
      return {};
    });
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff
  }, []);

  // Sync user/token/role to localStorage
  useEffect(() => {
    if (currentUser && token) {
      persistSessionStorage(localStorage, currentUser, token);
    } else if (!currentUser && !token) {
      localStorage.removeItem(AUTH_STORAGE_KEYS.user);
      localStorage.removeItem(AUTH_STORAGE_KEYS.userId);
      localStorage.removeItem(AUTH_STORAGE_KEYS.token);
    }
  }, [currentUser, token]);

  // Verify existing JWT against /api/users/me on mount
  useEffect(() => {
    let active = true;
    async function verifySession() {
      if (!token || token === DEMO_OFFLINE_TOKEN) return;
      if (isTokenExpired(token)) {
        clearSessionStorage(localStorage);
        if (active) {
          setToken(null);
          setCurrentUser(null);
        }
        return;
      }
      try {
        const res = await fetchCurrentUser();
        const verifiedUser = res?.user || (res?.id ? res : null);
        if (active && verifiedUser) {
          setCurrentUser(verifiedUser);
          if (verifiedUser.role) {
            setActiveRole(verifiedUser.role);
          }
        }
      } catch (_err) {
        // 401 is handled via foodbridge:session-expired listener; network errors fall back gracefully
      }
    }
    verifySession();
    return () => {
      active = false;
    };
  }, [token]);

  // Session expiration listener
  useEffect(() => {
    function handleSessionExpired(event) {
      clearSessionStorage(localStorage);
      setToken(null);
      setCurrentUser(null);
      openAuthModal({
        message: event.detail?.message || "Your session has expired. Please sign in again.",
      });
    }
    window.addEventListener("foodbridge:session-expired", handleSessionExpired);
    return () => window.removeEventListener("foodbridge:session-expired", handleSessionExpired);
  }, [openAuthModal]);

  const switchRole = useCallback((roleKey) => {
    if (currentUser?.role !== roleKey) {
      const roleNames = { donor: "donor", volunteer: "volunteer", ngo: "NGO" };
      setAuthModalOptions({
        message: `Sign in with an account registered as ${roleNames[roleKey] || roleKey} to use this role.`,
        role: roleKey,
        tab: "account",
      });
      setAuthModalOpen(true);
      return;
    }

    setActiveRole(roleKey);
<<<<<<< HEAD
    localStorage.setItem("fb_user_role", roleKey);
  }, [currentUser?.role]);
=======
    localStorage.setItem(AUTH_STORAGE_KEYS.role, roleKey);
  }
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff

  async function login(credentials) {
    const res = await apiLoginUser(credentials);
    const user = res?.user || res;
    const nextToken = res?.token || DEMO_OFFLINE_TOKEN;

    persistSessionStorage(localStorage, user, nextToken);
    setToken(nextToken);
    setCurrentUser(user);
    if (user?.role) {
      setActiveRole(user.role);
    }
    setAuthModalOpen(false);
    setAuthModalOptions({});
    return user;
  }

  async function signup(userData) {
    const res = await apiRegisterUser(userData);
    const user = res?.user || res;
    const nextToken = res?.token || DEMO_OFFLINE_TOKEN;

    persistSessionStorage(localStorage, user, nextToken);
    setToken(nextToken);
    setCurrentUser(user);
    if (user?.role) {
      setActiveRole(user.role);
    }
    setAuthModalOpen(false);
    setAuthModalOptions({});
    return user;
  }

  function logout() {
    clearSessionStorage(localStorage);
    setToken(null);
    setCurrentUser(null);
    setActiveRole("donor");
  }

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        token,
        isAuthenticated: Boolean(currentUser && token),
        activeRole,
        setActiveRole: switchRole,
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
