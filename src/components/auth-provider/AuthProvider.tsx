import { useCallback, useMemo, type PropsWithChildren } from 'react';
import { AuthContext, type AuthContextValue } from '../../contexts/AuthContext';
import { useFetchMe } from '../../hooks/auth/useFetchMe';
import { useLogout } from '../../hooks/auth/useLogout';
import { Role } from '../../types';

export function AuthProvider({ children }: PropsWithChildren) {
  const { data: session, isLoading, refetch } = useFetchMe();
  const logoutMutation = useLogout();

  const logout = useCallback(async () => {
    await logoutMutation.mutateAsync();
  }, [logoutMutation]);

  const refreshSession = useCallback(async () => {
    await refetch();
  }, [refetch]);

  const value = useMemo<AuthContextValue>(() => {
    const user = session?.user ?? null;
    return {
      user,
      canRequestPlayerClaim: session?.canRequestPlayerClaim ?? false,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === Role.ADMIN,
      isLoading,
      logout,
      refreshSession,
    };
  }, [session, isLoading, logout, refreshSession]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
