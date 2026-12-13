import { HashRouter, Route, Routes } from 'react-router-dom';
import { AppToaster } from '@/components/ui/toaster';
import { ScrollToTop } from '@/app/ScrollToTop';
import { RequireAdmin, RequireMerchantRole, RequireVerifiedMerchant } from '@/app/guards';
import { useCrossTabSync, useExpiryWatcher } from '@/hooks';
import { PublicLayout } from '@/layouts/PublicLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { MerchantLayout } from '@/layouts/MerchantLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import { LandingPage } from '@/features/public/LandingPage';
import { CatalogPage } from '@/features/public/CatalogPage';
import { ProductDetailPage } from '@/features/public/ProductDetailPage';
import { StorePage } from '@/features/public/StorePage';
import { CartPage } from '@/features/public/CartPage';
import { CheckoutPage } from '@/features/public/CheckoutPage';
import { OrderPage } from '@/features/public/OrderPage';
import { ReceiptPage } from '@/features/public/ReceiptPage';
import { TrackingPage } from '@/features/public/TrackingPage';
import { ComplaintPage } from '@/features/public/ComplaintPage';
import { HowItWorksPage } from '@/features/public/HowItWorksPage';
import { PurchaseHistoryPage } from '@/features/public/PurchaseHistoryPage';
import { NotFoundPage } from '@/features/public/NotFoundPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { MerchantStatusPage } from '@/features/merchant/MerchantStatusPage';
import { MerchantDashboardPage } from '@/features/merchant/MerchantDashboardPage';
import { MerchantOrdersPage } from '@/features/merchant/MerchantOrdersPage';
import { MerchantProductsPage } from '@/features/merchant/MerchantProductsPage';
import { MerchantStockPage } from '@/features/merchant/MerchantStockPage';
import { MerchantPromosPage } from '@/features/merchant/MerchantPromosPage';
import { MerchantReportsPage } from '@/features/merchant/MerchantReportsPage';
import { MerchantProfilePage } from '@/features/merchant/MerchantProfilePage';
import { AdminDashboardPage } from '@/features/admin/AdminDashboardPage';
import { AdminVerificationsPage } from '@/features/admin/AdminVerificationsPage';
import { AdminCategoriesPage } from '@/features/admin/AdminCategoriesPage';
import { AdminComplaintsPage } from '@/features/admin/AdminComplaintsPage';
import { AdminStoresPage } from '@/features/admin/AdminStoresPage';
import { AdminActivityPage } from '@/features/admin/AdminActivityPage';

export default function App() {
  useExpiryWatcher();
  useCrossTabSync();

  return (
    <HashRouter>
      <ScrollToTop />
      <AppToaster />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="/katalog" element={<CatalogPage />} />
          <Route path="/produk/:id" element={<ProductDetailPage />} />
          <Route path="/toko/:slug" element={<StorePage />} />
          <Route path="/keranjang" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/pesanan/:invoice" element={<OrderPage />} />
          <Route path="/struk/:invoice" element={<ReceiptPage />} />
          <Route path="/lacak" element={<TrackingPage />} />
          <Route path="/keluhan" element={<ComplaintPage />} />
          <Route path="/cara-kerja" element={<HowItWorksPage />} />
          <Route path="/riwayat" element={<PurchaseHistoryPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route element={<AuthLayout />}>
          <Route path="/auth/login" element={<LoginPage />} />
          <Route path="/daftar" element={<RegisterPage />} />
        </Route>

        <Route element={<RequireMerchantRole />}>
          <Route path="/merchant/status" element={<MerchantStatusPage />} />
          <Route element={<RequireVerifiedMerchant />}>
            <Route path="/merchant" element={<MerchantLayout />}>
              <Route index element={<MerchantDashboardPage />} />
              <Route path="pesanan" element={<MerchantOrdersPage />} />
              <Route path="produk" element={<MerchantProductsPage />} />
              <Route path="stok" element={<MerchantStockPage />} />
              <Route path="promo" element={<MerchantPromosPage />} />
              <Route path="laporan" element={<MerchantReportsPage />} />
              <Route path="profil" element={<MerchantProfilePage />} />
            </Route>
          </Route>
        </Route>

        <Route element={<RequireAdmin />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="verifikasi" element={<AdminVerificationsPage />} />
            <Route path="kategori" element={<AdminCategoriesPage />} />
            <Route path="keluhan" element={<AdminComplaintsPage />} />
            <Route path="toko" element={<AdminStoresPage />} />
            <Route path="aktivitas" element={<AdminActivityPage />} />
          </Route>
        </Route>
      </Routes>
    </HashRouter>
  );
}
