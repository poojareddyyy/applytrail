import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute() {
  const { user, booting } = useAuth();
  if (booting) return <p className="boot">Loading your pipeline</p>;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
