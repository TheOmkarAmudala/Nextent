import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { request } from "./api";

const KEY = "nextent.session";
const AuthContext = createContext(null);

const saved = () => {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
};

const keep = (token) => {
  try {
    if (token) localStorage.setItem(KEY, token);
    else localStorage.removeItem(KEY);
  } catch {
    // Private browsing can block storage; the visitor then stays logged in for this tab only.
  }
};

/* Who is logged in. The token is kept in the browser so a refresh keeps them logged in. */
export function AuthProvider({ children }) {
  const [token, setToken] = useState(saved);
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(saved()));

  useEffect(() => {
    if (!token) return undefined;
    const ctl = new AbortController();
    request("/api/auth/me", { token, signal: ctl.signal })
      .then((data) => setUser(data.user))
      .catch((err) => {
        if (ctl.signal.aborted) return;
        if (err.code === "unauthorized") {
          keep("");
          setToken("");
        }
      })
      .finally(() => !ctl.signal.aborted && setChecking(false));
    return () => ctl.abort();
  }, [token]);

  const start = useCallback((data) => {
    keep(data.token);
    setToken(data.token);
    setUser(data.user);
    setChecking(false);
    return data.user;
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      checking,
      isAdmin: user?.role === "admin",
      login: async (email, password) => start(await request("/api/auth/login", { method: "POST", body: { email, password } })),
      register: async (fields) => start(await request("/api/auth/register", { method: "POST", body: fields })),
      logout: () => {
        keep("");
        setToken("");
        setUser(null);
      },
      /* Calls an admin route with the log in attached. A lapsed session logs out. */
      call: async (path, options = {}) => {
        try {
          return await request(path, { ...options, token });
        } catch (err) {
          if (err.code === "unauthorized") {
            keep("");
            setToken("");
            setUser(null);
          }
          throw err;
        }
      },
    }),
    [user, token, checking, start],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth needs AuthProvider");
  return auth;
}
