import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ProtectedRoute from '../components/common/ProtectedRoute';

// Public
import LandingPage     from '../pages/public/LandingPage';
import LoginPage       from '../pages/public/LoginPage';
import RegisterPage    from '../pages/public/RegisterPage';

// Customer
import MenuDashboard   from '../pages/customer/MenuDashboard';
import AIRecommended   from '../pages/customer/AIRecommended';
import CartCheckout    from '../pages/customer/CartCheckout';
import PaymentPage     from '../pages/customer/PaymentPage';
import OrderHistory    from '../pages/customer/OrderHistory';
import LiveTracking    from '../pages/customer/LiveTracking';

// Delivery
import DeliveryDashboard from '../pages/delivery/DeliveryDashboard';

// Admin
import AdminDashboard     from '../pages/admin/AdminDashboard';
import MenuManagement     from '../pages/admin/MenuManagement';
import OrderManagement    from '../pages/admin/OrderManagement';
import CouponManagement   from '../pages/admin/CouponManagement';
import AnalyticsDashboard from '../pages/admin/AnalyticsDashboard';

const Unauthorized = () => (
  <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'100vh', gap:16 }}>
    <h2>🚫 Access Denied</h2>
    <p style={{ color:'var(--text-secondary)' }}>You don't have permission to view this page.</p>
    <a href="/" className="btn btn-primary btn-sm">Go Home</a>
  </div>
);

const AppRouter = () => {
  const { role } = useSelector(s => s.auth);

  return (
    <Routes>
      {/* Public */}
      <Route path="/"         element={<LandingPage />} />
      <Route path="/login"    element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/menu"     element={<MenuDashboard />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Customer protected */}
      <Route path="/menu/recommended" element={
        <ProtectedRoute roles={['CUSTOMER']}><AIRecommended /></ProtectedRoute>
      } />
      <Route path="/cart" element={
        <ProtectedRoute roles={['CUSTOMER']}><CartCheckout /></ProtectedRoute>
      } />
      <Route path="/payment/:orderId" element={
        <ProtectedRoute roles={['CUSTOMER']}><PaymentPage /></ProtectedRoute>
      } />
      <Route path="/orders" element={
        <ProtectedRoute roles={['CUSTOMER']}><OrderHistory /></ProtectedRoute>
      } />
      <Route path="/orders/:orderId/track" element={
        <ProtectedRoute roles={['CUSTOMER','ADMIN']}><LiveTracking /></ProtectedRoute>
      } />

      {/* Delivery protected */}
      <Route path="/delivery" element={
        <ProtectedRoute roles={['DELIVERY']}><DeliveryDashboard /></ProtectedRoute>
      } />

      {/* Admin protected */}
      <Route path="/admin" element={
        <ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>
      } />
      <Route path="/admin/menu" element={
        <ProtectedRoute roles={['ADMIN']}><MenuManagement /></ProtectedRoute>
      } />
      <Route path="/admin/orders" element={
        <ProtectedRoute roles={['ADMIN']}><OrderManagement /></ProtectedRoute>
      } />
      <Route path="/admin/coupons" element={
        <ProtectedRoute roles={['ADMIN']}><CouponManagement /></ProtectedRoute>
      } />
      <Route path="/admin/analytics" element={
        <ProtectedRoute roles={['ADMIN']}><AnalyticsDashboard /></ProtectedRoute>
      } />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRouter;
