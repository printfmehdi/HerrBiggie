import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { isAuthenticated, logout, mockLogin } from '../services/authService';

// Define context types
interface AuthContextType {
  isLoggedIn: boolean;
  userName: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  error: string | null;
}

// Create context with default values
const AuthContext = createContext<AuthContextType>({
  isLoggedIn: false,
  userName: null,
  login: async () => {},
  logout: () => {},
  isLoading: false,
  error: null,
});

// Provider component
interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [userName, setUserName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  // Check authentication status on mount
  useEffect(() => {
    const checkAuth = () => {
      const authenticated = isAuthenticated();
      setIsLoggedIn(authenticated);
      setUserName(authenticated ? localStorage.getItem('userName') : null);
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  // Login function
  const handleLogin = async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);

    try {
      // Use mock login for development
      const response = await mockLogin({ email, password });
      setIsLoggedIn(true);
      setUserName(response.userName);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
      setIsLoggedIn(false);
    } finally {
      setIsLoading(false);
    }
  };

  // Logout function
  const handleLogout = () => {
    logout();
    setIsLoggedIn(false);
    setUserName(null);
    navigate('/admin/login');
  };

  // Context value
  const value = {
    isLoggedIn,
    userName,
    login: handleLogin,
    logout: handleLogout,
    isLoading,
    error,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook for using auth context
export const useAuth = () => useContext(AuthContext);

