import { Outlet } from 'react-router-dom';
import {
  Activity,
  ClipboardCheck,
  LayoutDashboard,
  MessageSquareWarning,
  Store,
  Tags,
} from 'lucide-react';
import { DashboardShell, type NavItem } from '@/layouts/DashboardShell';
import { useAppStore } from '@/store';

export function AdminLayout() {
  const verifications = useAppStore((state) => state.verifications);
  const merchants = useAppStore((state) => state.merchants);
  const complaints = useAppStore((state) => state.complaints);

  const pendingMerchantIds = new Set(
    verifications.filter((item) => item.status === 'pending').map((item) => item.merchantId),
  );
  const pending = merchants.filter(
    (merchant) => merchant.status === 'pending' && pendingMerchantIds.has(merchant.id),
  ).length;
  const openComplaints = complaints.filter(
    (complaint) => complaint.status === 'open' || complaint.status === 'waiting',
  ).length;

  const navItems: NavItem[] = [
    { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
    { label: 'Verifikasi UMKM', to: '/admin/verifikasi', icon: ClipboardCheck, badge: pending },
    { label: 'Kategori Produk', to: '/admin/kategori', icon: Tags },
    { label: 'Keluhan', to: '/admin/keluhan', icon: MessageSquareWarning, badge: openComplaints },
    { label: 'Akun Toko', to: '/admin/toko', icon: Store },
    { label: 'Riwayat Aktivitas', to: '/admin/aktivitas', icon: Activity },
  ];

  return (
    <DashboardShell navItems={navItems} roleLabel="Admin Platform" subtitle="Administrator">
      <Outlet />
    </DashboardShell>
  );
}
