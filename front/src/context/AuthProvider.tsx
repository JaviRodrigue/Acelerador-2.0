import {
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import type { User, LoginDto, RegisterDto } from '../types/auth';
import * as authService from '../api/auth.service';
import { AuthContext } from './AuthContextDef';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');

    const init = async () => {
      if (token) {
        try {
          const userData = await authService.getMe();
          setUser(userData);
        } catch {
          localStorage.removeItem('accessToken');
        }
      }
      setIsLoading(false);
    };

    init();
  }, []);

  const login = useCallback(async (dto: LoginDto) => {
    const res = await authService.login(dto);
    localStorage.setItem('accessToken', res.accessToken);
    setUser(res.user);
  }, []);

  const register = useCallback(async (dto: RegisterDto) => {
    const res = await authService.register(dto);
    if (res.pendingApproval) {
      return { pendingApproval: true };
    }
    localStorage.setItem('accessToken', res.accessToken);
    setUser(res.user);
    return {};
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('accessToken');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user, isLoading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
