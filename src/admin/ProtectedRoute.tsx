import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { getSupabaseClient, isAllowedStaffEmail, isSupabaseConfigured } from './utils/auth';

type AuthState = 'loading' | 'authenticated' | 'unauthenticated';

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const [authState, setAuthState] = useState<AuthState>('loading');

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setAuthState('unauthenticated');
      return;
    }

    let active = true;
    const supabase = getSupabaseClient();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) {
        setAuthState(session && isAllowedStaffEmail(session.user.email) ? 'authenticated' : 'unauthenticated');
      }
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (active) {
        setAuthState(!error && data.session && isAllowedStaffEmail(data.session.user.email)
          ? 'authenticated'
          : 'unauthenticated');
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  if (authState === 'loading') {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center text-gray-300">
        Checking staff session…
      </div>
    );
  }

  if (authState === 'unauthenticated') return <Navigate to="/admin/login" replace />;
  return <>{children}</>;
};
