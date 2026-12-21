import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';

// Chặn trang cần đăng nhập (và cần quyền ADMIN nếu có role)
export default function RequireAuth({ role, children }) {
  const auth = useSelector((s) => s.auth);
  const location = useLocation();
  if (!auth.token) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (role && auth.role !== role) return <Navigate to="/" replace />;
  return children;
}
