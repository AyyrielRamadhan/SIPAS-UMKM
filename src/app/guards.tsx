import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppStore } from '@/store';
import { merchantForUser } from '@/store/selectors';

export function RequireMerchantRole() {
  const session = useAppStore((state) => state.session);
  const location = useLocation();

  if (!session) {
    return <Navigate to={`/auth/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  }
  if (session.role !== 'merchant') {
    return <Navigate to="/admin" replace />;
  }
  return <Outlet />;
}

export function RequireVerifiedMerchant() {
  const session = useAppStore((state) => state.session);
  const merchants = useAppStore((state) => state.merchants);
  const merchant = merchantForUser(merchants, session?.userId);

  if (!merchant) {
    return <Navigate to="/daftar" replace />;
  }
  if (merchant.status !== 'verified') {
    return <Navigate to="/merchant/status" replace />;
  }
  return <Outlet />;
}

export function RequireAdmin() {
  const session = useAppStore((state) => state.session);
  const location = useLocation();

  if (!session) {
    return <Navigate to={`/auth/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  }
  if (session.role !== 'admin') {
    return <Navigate to="/merchant" replace />;
  }
  return <Outlet />;
}
