/**
 * Interface for login request
 */
import { API_BASE_URL } from './api';

interface LoginRequest {
  email: string;
  password: string;
}

/**
 * Interface for login response
 */
interface LoginResponse {
  token: string;
  expiresAt: string;
  userName: string;
  roles: string[];
}

/**
 * Login user with email and password
 * @param credentials - Login credentials
 * @returns Promise with login response
 */
export const login = async (credentials: LoginRequest): Promise<LoginResponse> => {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    throw new Error(`Login failed: ${response.status}`);
  }

  const data = await response.json();
  
  // Store token in localStorage
  localStorage.setItem('authToken', data.token);
  localStorage.setItem('tokenExpiry', data.expiresAt);
  localStorage.setItem('userName', data.userName);
  
  return data;
};

/**
 * Logout user
 */
export const logout = (): void => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('tokenExpiry');
  localStorage.removeItem('userName');
};

/**
 * Check if user is authenticated
 * @returns Boolean indicating if user is authenticated
 */
export const isAuthenticated = (): boolean => {
  const token = localStorage.getItem('authToken');
  const expiry = localStorage.getItem('tokenExpiry');
  
  if (!token || !expiry) {
    return false;
  }
  
  // Check if token is expired
  const expiryDate = new Date(expiry);
  if (expiryDate < new Date()) {
    logout();
    return false;
  }
  
  return true;
};

/**
 * Mock implementation for development
 */
export const mockLogin = async (credentials: LoginRequest): Promise<LoginResponse> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Mock authentication logic
  if (credentials.email === 'mehdi@HerrBiggie.com' && credentials.password === 'changeme') {
    const response: LoginResponse = {
      token: 'mock-jwt-token',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours from now
      userName: 'Hallo Mehdi',
      roles: ['Kitchen']
    };
    
    // Store in localStorage
    localStorage.setItem('authToken', response.token);
    localStorage.setItem('tokenExpiry', response.expiresAt);
    localStorage.setItem('userName', response.userName);
    
    return response;
  }
  
  throw new Error('Invalid email or password');
};

