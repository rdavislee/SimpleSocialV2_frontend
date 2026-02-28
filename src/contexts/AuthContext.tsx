import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, getAuthToken, clearAuthToken, ApiError } from '../lib/api';
import { Profile } from '../lib/types';

interface AuthContextType {
  isAuthenticated: boolean;
  hasProfile: boolean;
  profile: Profile | null;
  isLoading: boolean;
  updateProfile: (profile: Profile) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = getAuthToken();
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const res = await api.get('/me/profile') as any;
        setIsAuthenticated(true);
        setHasProfile(true);
        setProfile(res.profile);
      } catch (e: any) {
        if (e instanceof ApiError || e.status) {
          if (e.status === 401 || e.status === 403) {
            clearAuthToken();
            setIsAuthenticated(false);
          } else if (e.status === 404) {
            setIsAuthenticated(true);
            setHasProfile(false);
          } else {
            setIsAuthenticated(true);
          }
        }
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const updateProfile = (p: Profile) => {
    setProfile(p);
    setHasProfile(true);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, hasProfile, profile, isLoading, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};