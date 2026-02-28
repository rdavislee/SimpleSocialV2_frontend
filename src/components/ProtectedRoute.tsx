import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function ProtectedRoute({ requireProfile, children }: { requireProfile: boolean, children?: React.ReactNode }) {
  const { isAuthenticated, hasProfile, isLoading } = useAuth();

  if (isLoading) return <div className="p-4">Loading application...</div>;

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  
  if (requireProfile && !hasProfile) return <Navigate to="/setup-profile" replace />;
  if (!requireProfile && hasProfile) return <Navigate to="/feed" replace />;

  return children ? <>{children}</> : <Outlet />;
}