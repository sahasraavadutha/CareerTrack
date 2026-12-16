import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { setSessionExpiredHandler, tokenStore } from '../services/api.js';
import { authService } from '../services/authService.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(() => Boolean(tokenStore.get()));
  const [error, setError] = useState('');

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  useEffect(() => setSessionExpiredHandler(logout), [logout]);

  // After a page refresh, use the saved token to load the user again.
  useEffect(() => {
    if (!tokenStore.get()) return undefined;
    const controller = new AbortController();
    authService
      .me(controller.signal)
      .then((data) => setUser(data.user))
      .catch((failure) => {
        // Keep the token if the server is only unreachable (401 is handled above).
        if (!controller.signal.aborted && failure.status !== 401) setError(failure.message);
      })
      .finally(() => !controller.signal.aborted && setChecking(false));
    return () => controller.abort();
  }, []);

  const signIn = ({ token, user: signedIn }) => {
    tokenStore.set(token);
    setError('');
    setUser(signedIn);
  };

  const value = {
    user,
    checking,
    error,
    logout,
    login: async (values) => signIn(await authService.login(values)),
    register: async (values) => signIn(await authService.register(values)),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
