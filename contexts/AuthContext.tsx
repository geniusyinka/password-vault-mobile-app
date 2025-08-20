import React, { createContext, useState, useContext, useEffect } from 'react';
import { SupabaseAuthService } from '../services/supabaseAuthService';
import { VaultService } from '../services/vaultService';
import { router } from 'expo-router';

interface AuthContextType {
  isAuthenticated: boolean;
  user: any;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const authService = SupabaseAuthService.getInstance();

  useEffect(() => {
    // Check if the user is authenticated when the app loads
    const checkAuth = async () => {
      setIsLoading(true);
      try {
        const isAuth = await authService.checkAuthentication();
        setIsAuthenticated(isAuth);
        
        if (isAuth) {
          setUser(authService.getUserData());
        }
      } catch (error) {
        console.error('Auth check failed:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const success = await authService.login(email, password);
      
      if (success) {
        setIsAuthenticated(true);
        setUser(authService.getUserData());
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const success = await authService.signup(email, password);
      
      if (success) {
        setIsAuthenticated(true);
        setUser(authService.getUserData());
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Signup failed:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    setIsLoading(true);
    try {
      await authService.logout();
      
      // Clear user keypair from VaultService
      const vaultService = VaultService.getInstance();
      await vaultService.clearUserKeypair();
      
      setIsAuthenticated(false);
      setUser(null);
      
      // Wrap navigation in setTimeout to ensure the state updates have propagated
      setTimeout(() => {
        router.replace('/login');
      }, 100);
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        login,
        signup,
        logout,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}; 