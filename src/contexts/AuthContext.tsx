import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase, User, UserRole, AuthContextType, ROLE_PERMISSIONS } from '../utils/supabase/client';
import { toast } from 'sonner';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check active session
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        // Fetch user profile from our backend
        await fetchUserProfile(session.user.id);
      }
      setLoading(false);
    };

    getSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        await fetchUserProfile(session.user.id);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserProfile = async (userId: string) => {
    try {
      const response = await fetch(`https://canhuixyxsqgsqykzwys.supabase.co/functions/v1/make-server-2739cc50/auth/profile`, {
        headers: {
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
        },
      });
      
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { user: null, error: error.message };
      }

      if (data.user) {
        await fetchUserProfile(data.user.id);
        toast.success('Signed in successfully');
        return { user, error: null };
      }

      return { user: null, error: 'Authentication failed' };
    } catch (error) {
      return { user: null, error: 'Network error during sign in' };
    }
  };

  const signUp = async (email: string, password: string, name: string, role: UserRole) => {
    try {
      // Create user via our backend
      const response = await fetch(`https://canhuixyxsqgsqykzwys.supabase.co/functions/v1/make-server-2739cc50/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNhbmh1aXh5eHNxZ3NxeWt6d3lzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY1NjUxNzAsImV4cCI6MjA3MjE0MTE3MH0.4VmZVjPBKirg6GvwKRGTxZDbbNgzVEZf6HbLGp9UEUs`,
        },
        body: JSON.stringify({ email, password, name, role }),
      });

      if (!response.ok) {
        const errorData = await response.text();
        return { user: null, error: errorData || 'Failed to create account' };
      }

      const userData = await response.json();
      toast.success('Account created successfully');
      return { user: userData, error: null };
    } catch (error) {
      return { user: null, error: 'Network error during sign up' };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    toast.success('Signed out successfully');
  };

  const hasPermission = (permission: string): boolean => {
    if (!user) return false;
    return ROLE_PERMISSIONS[user.role]?.includes(permission) || false;
  };

  const value = {
    user,
    loading,
    signIn,
    signUp,
    signOut,
    hasPermission,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};