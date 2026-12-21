import { createContext, useContext, type ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';

type AuthContextValue = {
  authenticated: boolean;
  isLoading: boolean;
  login: (password: string) => Promise<void>;
  logout: () => Promise<void>;
  loginError: string | null;
  isLoggingIn: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const session = useQuery({
    queryKey: ['auth'],
    queryFn: () => api.get('/auth/session').then((response) => response.data as { authenticated: boolean }),
  });

  const loginMutation = useMutation({
    mutationFn: (password: string) => api.post('/auth/login', { password }).then((response) => response.data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['auth'] });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => api.post('/auth/logout').then((response) => response.data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['auth'] });
    },
  });

  const value: AuthContextValue = {
    authenticated: Boolean(session.data?.authenticated),
    isLoading: session.isLoading,
    login: async (password: string) => {
      await loginMutation.mutateAsync(password);
    },
    logout: async () => {
      await logoutMutation.mutateAsync();
    },
    loginError: loginMutation.isError
      ? (loginMutation.error as Error)?.message || 'Неверный пароль'
      : null,
    isLoggingIn: loginMutation.isPending,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return value;
}
