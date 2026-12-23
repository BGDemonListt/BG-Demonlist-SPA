import { useCallback, useMemo, type PropsWithChildren } from 'react';
import { AuthContext, type AuthContextValue } from '../../contexts/AuthContext';
import { useFetchMe } from '../../hooks/auth/useFetchMe';
import { useLogout } from '../../hooks/auth/useLogout';
import { Role } from '../../types';
import QueryError from '../query-error/QueryError';

export function AuthProvider({ children }: PropsWithChildren) {
  const { data: session, isLoading, isError, refetch } = useFetchMe();
  const { mutateAsync: logoutAsync } = useLogout();

  const logout = useCallback(async () => {
    await logoutAsync();
  }, [logoutAsync]);

  const refreshSession = useCallback(async () => {
    await refetch();
  }, [refetch]);

  const value = useMemo<AuthContextValue>(() => {
    const user = session?.user ?? null;
    return {
      user,
      canRequestPlayerClaim: session?.canRequestPlayerClaim ?? false,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === Role.ADMIN || user?.role === Role.SUPER_ADMIN,
      isLoading,
      logout,
      refreshSession,
    };
  }, [session, isLoading, logout, refreshSession]);

  if (isError) return <QueryError onRetry={() => void refetch()} />;
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
