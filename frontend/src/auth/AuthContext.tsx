import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../utils/apiError';
import type { LoginRequest, RegisterRequest, UserDto, UserRole } from '../types/auth';
import { subscribeUnauthorized } from './authEvents';
import { getCurrentUser, loginUser, registerUser } from './authService';
import { clearAccessToken, getAccessToken, setAccessToken } from './tokenStorage';

type AuthContextValue = {
  token: string | null;
  currentUser: UserDto | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  login: (request: LoginRequest) => Promise<void>;
  register: (request: RegisterRequest) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const location = useLocation();
  const navigate = useNavigate();
  const [token, setToken] = useState<string | null>(() => getAccessToken());
  const [currentUser, setCurrentUser] = useState<UserDto | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const initializedRef = useRef(false);

  const logout = useCallback(() => {
    clearAccessToken();
    setToken(null);
    setCurrentUser(null);
  }, []);

  const applyAuthResponse = useCallback((newToken: string, user: UserDto) => {
    setAccessToken(newToken);
    setToken(newToken);
    setCurrentUser(user);
  }, []);

  const login = useCallback(
    async (request: LoginRequest) => {
      const response = await loginUser(request);
      applyAuthResponse(response.token, response.user);
    },
    [applyAuthResponse],
  );

  const register = useCallback(
    async (request: RegisterRequest) => {
      const response = await registerUser(request);
      applyAuthResponse(response.token, response.user);
    },
    [applyAuthResponse],
  );

  useEffect(() => {
    if (initializedRef.current) {
      return;
    }

    initializedRef.current = true;

    let isActive = true;

    async function initializeAuth(): Promise<void> {
      const storedToken = getAccessToken();

      if (!storedToken) {
        if (isActive) {
          setIsInitializing(false);
        }
        return;
      }

      setToken(storedToken);

      try {
        const user = await getCurrentUser();
        if (isActive) {
          setCurrentUser(user);
        }
      } catch {
        if (isActive) {
          logout();
        }
      } finally {
        if (isActive) {
          setIsInitializing(false);
        }
      }
    }

    void initializeAuth();

    return () => {
      isActive = false;
    };
  }, [logout]);

  useEffect(() => {
    return subscribeUnauthorized(() => {
      logout();

      if (location.pathname !== '/login') {
        navigate('/login', { replace: true });
      }
    });
  }, [logout, navigate, location.pathname]);

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      token,
      currentUser,
      role: currentUser?.role ?? null,
      isAuthenticated: Boolean(token && currentUser),
      isInitializing,
      login,
      register,
      logout,
    }),
    [token, currentUser, isInitializing, login, register, logout],
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider.');
  }

  return context;
}

export function getFriendlyAuthError(error: unknown, fallbackMessage: string): string {
  return getApiErrorMessage(error, fallbackMessage);
}
