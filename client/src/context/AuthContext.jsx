import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { TOKEN_KEY } from '../api/client';
import { authApi } from '../api/endpoints';

const AuthContext = createContext(null);

export const HOME_BY_ROLE = {
  ADMIN: '/admin',
  USER: '/stores',
  OWNER: '/owner',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // true until we've checked whether a saved token is still valid
  const [initializing, setInitializing] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  // Restore the session on page load.
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    authApi
      .me()
      .then((res) => setUser(res.data))
      .catch(() => logout())
      .finally(() => setInitializing(false));
  }, [logout]);

  // The axios interceptor fires this on any 401.
  useEffect(() => {
    window.addEventListener('auth:logout', logout);
    return () => window.removeEventListener('auth:logout', logout);
  }, [logout]);

  const startSession = useCallback(({ token, user: nextUser }) => {
    localStorage.setItem(TOKEN_KEY, token);
    setUser(nextUser);
    return nextUser;
  }, []);

  const login = useCallback(async (email, password) => startSession((await authApi.login({ email, password })).data), [startSession]);
  const signup = useCallback(async (data) => startSession((await authApi.signup(data)).data), [startSession]);

  const value = useMemo(
    () => ({ user, initializing, login, signup, logout, homePath: user ? HOME_BY_ROLE[user.role] : '/login' }),
    [user, initializing, login, signup, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
