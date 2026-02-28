import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Root() {
  const { isAuthenticated, hasProfile, isLoading } = useAuth();

  if (isLoading) return <div className="p-4">Loading application...</div>;

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!hasProfile) return <Navigate to="/setup-profile" replace />;
  
  return <Navigate to="/feed" replace />;
}