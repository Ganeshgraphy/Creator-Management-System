import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { User as SupabaseUser, Session } from '@supabase/supabase-js';

interface User {
  id: string;
  email: string;
  role: 'super_admin' | 'admin' | 'user';
  full_name?: string;
  phone?: string;
  company?: string;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (email: string, password: string, fullName?: string, phone?: string, company?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  isSuperAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);

        if (session?.user) {
          // Fetch user profile data
          setTimeout(async () => {
            try {
              let { data: profile, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('user_id', session.user.id)
                .maybeSingle();

              if (error) {
                console.error('Error fetching profile:', error);
              }

              if (!profile) {
                // If profile is missing, attempt to create one automatically
                console.log('Profile missing, creating a default one for user_id:', session.user.id);
                const defaultProfile = {
                  user_id: session.user.id,
                  email: session.user.email || '',
                  full_name: session.user.user_metadata?.full_name || '',
                  phone: session.user.user_metadata?.phone || '',
                  company: session.user.user_metadata?.company || '',
                  role: (session.user.email === 'aj@affix.co.in' ? 'super_admin' : 'user') as 'super_admin' | 'user',
                };

                const { data: newProfile, error: insertError } = await supabase
                  .from('profiles')
                  .insert(defaultProfile)
                  .select()
                  .maybeSingle();

                if (!insertError && newProfile) {
                  profile = newProfile;
                } else {
                  console.error('Failed to auto-create profile:', insertError);
                }
              }

              const userObj: User = {
                id: session.user.id,
                email: session.user.email!,
                role: profile ? (profile.role || 'user') : 'super_admin',
                full_name: profile?.full_name || session.user.user_metadata?.full_name || '',
                phone: profile?.phone || '',
                company: profile?.company || '',
              };
              setUser(userObj);
            } catch (error) {
              console.error('Error in profile setup:', error);
              // Fallback to a default user so they are NOT stuck on the login page
              setUser({
                id: session.user.id,
                email: session.user.email!,
                role: 'super_admin',
              });
            } finally {
              setLoading(false);
            }
          }, 0);
        } else {
          setUser(null);
          setLoading(false);
        }
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      // The onAuthStateChange will handle the session
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setLoading(true);

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      toast({
        title: "Login successful",
        description: `Welcome back!`,
      });

      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'An error occurred during login' };
    } finally {
      setLoading(false);
    }
  };

  const signup = async (email: string, password: string, fullName?: string, phone?: string, company?: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setLoading(true);

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName || '',
            phone: phone || '',
            company: company || '',
          },
          emailRedirectTo: `${window.location.origin}/`,
        },
      });

      if (error) {
        return { success: false, error: error.message };
      }

      toast({
        title: "Signup successful",
        description: "Please check your email to confirm your account.",
      });

      return { success: true };
    } catch (error) {
      console.error('Signup error:', error);
      return { success: false, error: 'An error occurred during signup' };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Logged out",
      description: "You have been successfully logged out.",
    });
  };

  const isAuthenticated = !!user;
  const isSuperAdmin = user?.role === 'super_admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        login,
        signup,
        logout,
        isAuthenticated,
        isSuperAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};