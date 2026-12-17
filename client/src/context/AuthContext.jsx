import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchMe, loginUser, registerUser } from '../api/auth';
import { setUnauthorizedHandler, tokenStore } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(Boolean(tokenStore.get())); // checking a saved token

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    if (!tokenStore.get()) return;
    fetchMe()
      .then((d) => setUser(d.user))
      .catch(() => tokenStore.clear())
      .finally(() => setBooting(false));
  }, [logout]);

  const authenticate = async (fn, payload) => {
    const { user: u, token } = await fn(payload);
    tokenStore.set(token);
    setUser(u);
  };

  const value = useMemo(
    () => ({
      user, booting, logout,
      login: (p) => authenticate(loginUser, p),
      register: (p) => authenticate(registerUser, p),
    }),
    [user, booting, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
