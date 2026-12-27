import { createContext, useContext, type ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';

export type UserRole = 'ADMIN' | 'COOK' | 'SHOPPER' | 'GUEST';

export type SessionUser = {
  id: number;
  username: string;
  email: string;
  displayName?: string | null;
  role: UserRole;
  platformAdmin?: boolean;
};

type SessionResponse = {
  authenticated: boolean;
  user: SessionUser | null;
};

type AuthContextValue = {
  authenticated: boolean;
  user: SessionUser | null;
  canWrite: boolean;
  canCheckShopping: boolean;
  isAdmin: boolean;
  isPlatformAdmin: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  loginError: string | null;
  isLoggingIn: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function roleLabel(role: UserRole) {
  switch (role) {
    case 'ADMIN':
      return 'Админ';
    case 'COOK':
      return 'Повар';
    case 'SHOPPER':
      return 'Закупщик';
    case 'GUEST':
      return 'Гость';
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const session = useQuery({
    queryKey: ['auth'],
    queryFn: () => api.get('/auth/session').then((response) => response.data as SessionResponse),
  });

  const loginMutation = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      api.post('/auth/login', { email, password }).then((response) => response.data),
    onSuccess: (data) => {
      queryClient.setQueryData(['auth'], data);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => api.post('/auth/logout').then((response) => response.data),
    onSuccess: async () => {
      queryClient.clear();
      queryClient.setQueryData(['auth'], { authenticated: false, user: null });
    },
  });

  const user = session.data?.user ?? null;
  const value: AuthContextValue = {
    authenticated: Boolean(session.data?.authenticated && user),
    user,
    canWrite: user?.role === 'ADMIN' || user?.role === 'COOK',
    canCheckShopping: user?.role === 'ADMIN' || user?.role === 'COOK' || user?.role === 'SHOPPER',
    isAdmin: user?.role === 'ADMIN',
    isPlatformAdmin: Boolean(user?.platformAdmin),
    isLoading: session.isLoading,
    login: async (email: string, password: string) => {
      await loginMutation.mutateAsync({ email, password });
    },
    logout: async () => {
      await logoutMutation.mutateAsync();
    },
    loginError: loginMutation.isError
      ? (loginMutation.error as Error)?.message || 'Неверная почта или пароль'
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
