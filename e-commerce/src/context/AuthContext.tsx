"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  getUserProfile,
  loginUser,
  type AuthUser,
} from "@/lib/api/auth";
import { getApiRequestError } from "@/lib/api/client";

const TOKEN_STORAGE_KEY = "shopcart_access_token";

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isRestoringSession: boolean;
  sessionError: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isRestoringSession, setIsRestoringSession] = useState(true);
  const [sessionError, setSessionError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const token = window.sessionStorage.getItem(TOKEN_STORAGE_KEY);

    if (!token) {
      void Promise.resolve().then(() => {
        if (active) setIsRestoringSession(false);
      });
      return () => {
        active = false;
      };
    }

    getUserProfile(token)
      .then((profile) => {
        if (active) {
          setToken(token);
          setUser(profile);
        }
      })
      .catch((error: unknown) => {
        window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
        if (active) {
          setToken(null);
          setUser(null);
          setSessionError(
            getApiRequestError(error, "Unable to restore your session."),
          );
        }
      })
      .finally(() => {
        if (active) setIsRestoringSession(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const token = await loginUser({ email, password });
    const profile = await getUserProfile(token);

    window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    setToken(token);
    setUser(profile);
    setSessionError(null);
  }, []);

  const signOut = useCallback(() => {
    window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
    setSessionError(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isRestoringSession,
      sessionError,
      signIn,
      signOut,
    }),
    [user, token, isRestoringSession, sessionError, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
