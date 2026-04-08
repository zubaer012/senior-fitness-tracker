import { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '@/app/context/AuthContext';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { account, profile, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-2xl text-gray-600">Loading…</p>
        </div>
      </div>
    );
  }

  if (!account) return <Navigate to="/login" replace />;

  if (!profile || !account.profileComplete) return <Navigate to="/onboarding" replace />;

  return <>{children}</>;
}
