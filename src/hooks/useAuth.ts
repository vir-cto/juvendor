"use client";

import { useCallback, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import { auth } from "@/lib/firebase/config";

type UseAuthReturn = {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  signOut: () => Promise<void>;
  error: string | null;
};

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        setUser(firebaseUser);
        setLoading(false);
        setError(null);
      },
      (authError) => {
        setUser(null);
        setLoading(false);
        setError(authError.message || "Unable to verify your session.");
      },
    );

    return unsubscribe;
  }, []);

  const signOut = useCallback(async () => {
    setError(null);

    try {
      await firebaseSignOut(auth);
      setUser(null);
    } catch (signOutError) {
      const message =
        signOutError instanceof Error
          ? signOutError.message
          : "Unable to sign out.";

      setError(message);
      throw signOutError;
    }
  }, []);

  return {
    user,
    loading,
    isAuthenticated: !!user,
    signOut,
    error,
  };
}

export default useAuth;