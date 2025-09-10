'use client';

import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { User, Role, AddUser, LoginUser } from '@/lib/types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: AddUser) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper function to set cookie
function setCookie(name: string, value: string, days: number = 7) {
  const expires = new Date();
  expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
  document.cookie = `${name}=${value}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
}

// Helper function to delete cookie
function deleteCookie(name: string) {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Lax`;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in from localStorage
    const storedUser = localStorage.getItem('user');
    const loginStatus = localStorage.getItem('isLoggedIn');
    
    
    if (storedUser && loginStatus === 'true') {
      try {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        
        // Ensure cookies are set for middleware
        setCookie('isLoggedIn', 'true');
        setCookie('userEmail', userData.email);
      } catch (error) {
        console.error('Error parsing stored user data:', error);
        // Clear corrupted data
        localStorage.removeItem('user');
        localStorage.removeItem('isLoggedIn');
        deleteCookie('isLoggedIn');
        deleteCookie('userEmail');
      }
    } else {
      // Clear any stale cookies
      deleteCookie('isLoggedIn');
      deleteCookie('userEmail');
    }
    
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const loginData: LoginUser = { email, password };
    
    try {
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/User/login`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'text/plain'
        },
        body: JSON.stringify(loginData),
      });


      if (!response.ok) {
        const errorText = await response.text();
        console.error('Login failed:', errorText);
        throw new Error(errorText || 'Login failed');
      }

      const responseText = await response.text();
      
      // Check if login was successful
      if (responseText.includes('User Logged In') || responseText.includes('success') || response.status === 200) {
        // Create user object
        const userData: User = {
          id: Date.now(),
          email: email,
          name: email.split('@')[0],
          phone: '',
          role: Role.Salesperson,
        };

        // Store in localStorage
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('isLoggedIn', 'true');
        
        // Set cookies for middleware
        setCookie('isLoggedIn', 'true');
        setCookie('userEmail', email);
        
        // Update state
        setUser(userData);
        
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const register = async (userData: AddUser) => {
    try {
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/User/register`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'text/plain'
        },
        body: JSON.stringify(userData),
      });


      if (!response.ok) {
        const errorText = await response.text();
        console.error('Registration failed:', errorText);
        throw new Error(errorText || 'Registration failed');
      }

      const responseText = await response.text();
      
      // Check if registration was successful
      if (response.status === 200) {
        // After successful registration, automatically log in
        await login(userData.email, userData.password);
      } else {
        throw new Error('Registration failed: ' + responseText);
      }
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  };

  const logout = () => {
    
    // Clear localStorage
    localStorage.removeItem('user');
    localStorage.removeItem('isLoggedIn');
    
    // Clear cookies
    deleteCookie('isLoggedIn');
    deleteCookie('userEmail');
    
    // Update state
    setUser(null);
    
    // Redirect to login
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isAuthenticated: !!user, 
      login, 
      register, 
      logout, 
      loading 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};