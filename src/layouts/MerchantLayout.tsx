import { Outlet } from 'react-router-dom';
import {
  BarChart3,
  Boxes,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Store,
  TicketPercent,
} from 'lucide-react';
import { DashboardShell, type NavItem } from '@/layouts/DashboardShell';
import { useAppStore } from '@/store';
import { merchantForUser } from '@/store/selectors';

export function MerchantLayout() {
  const session = useAppStore((state) => state.session);
  const merchants = useAppStore((state) => state.merchants);
  const orders = useAppStore((state) => state.orders);

  const merchant = merchantForUser(merchants, session?.userId);
  const incoming = merchant
    ? orders.filter(
        (order) => order.merchantId === merchant.id && order.status === 'MENUNGGU_PEMBAYARAN',
      ).length
    : 0;

  const navItems: NavItem[] = [
    { label: 'Dashboard', to: '/merchant', icon: LayoutDashboard, end: true },
    { label: 'Pesanan', to: '/merchant/pesanan', icon: ShoppingCart, badge: incoming },
    { label: 'Produk', to: '/merchant/produk', icon: Package },
    { label: 'Stok', to: '/merchant/stok', icon: Boxes },
    { label: 'Kode Promo', to: '/merchant/promo', icon: TicketPercent },
    { label: 'Laporan', to: '/merchant/laporan', icon: BarChart3 },
    { label: 'Profil Toko', to: '/merchant/profil', icon: Store },
  ];

  return (
    <DashboardShell navItems={navItems} roleLabel="Pemilik UMKM" subtitle="Merchant Dashboard">
      <Outlet />
    </DashboardShell>
  );
}
