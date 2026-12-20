import { useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useMemo, useState } from "react";
import { loadSession, saveSession } from "./api";

const SessionContext = createContext(null);

const isExpired = ({ token }) => {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload)).exp * 1000 < Date.now();
  } catch {
    return true;
  }
};

const start = () => {
  const session = loadSession();
  if (!session || isExpired(session)) {
    saveSession(null);
    return null;
  }
  return session;
};

/* Gives every component { user, logIn, logOut }. user is null if logged out */
export const SessionProvider = ({ children }) => {
  const queryClient = useQueryClient();
  const [session, setSession] = useState(start);

  const value = useMemo(() => {
    const change = (next) => {
      saveSession(next);
      setSession(next);
      // What was loaded shows the likes of whoever was logged in before.
      queryClient.resetQueries();
    };
    return {
      user: session?.user ?? null,
      logIn: change,
      logOut: () => change(null),
    };
  }, [session, queryClient]);

  return <SessionContext value={value}>{children}</SessionContext>;
};

export const useSession = () => useContext(SessionContext);
