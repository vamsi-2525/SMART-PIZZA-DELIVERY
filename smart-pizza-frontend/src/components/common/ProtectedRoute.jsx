import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const ProtectedRoute = ({ children, roles = [] }) => {
  const { isAuthenticated, role } = useSelector(s => s.auth);

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles.length && !roles.includes(role)) return <Navigate to="/unauthorized" replace />;
  return children;
};

export default ProtectedRoute;
