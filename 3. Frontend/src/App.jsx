import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import RequireAuth from './components/RequireAuth';
import AdminLayout from './layouts/AdminLayout';
import CustomerLayout from './layouts/CustomerLayout';
import AdminBookingsPage from './pages/admin/AdminBookingsPage';
import AdminToursPage from './pages/admin/AdminToursPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import BookingPage from './pages/BookingPage';
import ErrorPage from './pages/ErrorPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SearchPage from './pages/SearchPage';
import { fetchLocations, logout } from './redux/actions';

export default function App() {
  const dispatch = useDispatch();
  const { pathname } = useLocation();

  useEffect(() => {
    dispatch(fetchLocations());
    // Token hết hạn (BE trả 401) → đồng bộ lại trạng thái đăng nhập
    const onExpired = () => dispatch(logout());
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, [dispatch]);

  return (
    <ErrorBoundary resetKey={pathname}>
    <Routes>
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/booking/:id" element={<RequireAuth><BookingPage /></RequireAuth>} />
        <Route path="*" element={<ErrorPage />} />
      </Route>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/admin" element={<RequireAuth role="ADMIN"><AdminLayout /></RequireAuth>}>
        <Route index element={<Navigate to="tours" replace />} />
        <Route path="tours" element={<AdminToursPage />} />
        <Route path="bookings" element={<AdminBookingsPage />} />
        <Route path="users" element={<AdminUsersPage />} />
      </Route>
      {/* Đường dẫn cũ */}
      <Route path="/search-page" element={<Navigate to="/search" replace />} />
      <Route path="/admin-dashbroad" element={<Navigate to="/admin" replace />} />
    </Routes>
    </ErrorBoundary>
  );
}
