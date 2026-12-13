import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CreditCard, History, PackageSearch, ReceiptText, Search, Truck, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { EmptyState, PageHeader } from '@/components/shared/page';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/shared/status-badge';
import { useAppStore } from '@/store';
import { normalizePhone } from '@/lib/utils';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks';

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] as const } },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

export function PurchaseHistoryPage() {
  useDocumentTitle('Riwayat Pembelian');
  const [query, setQuery] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const orders = useAppStore((state) => state.orders);
  const merchants = useAppStore((state) => state.merchants);
  const orderItems = useAppStore((state) => state.orderItems);

  const trimmed = query.trim();
  const phoneResults = trimmed.length >= 9
    ? orders
        .filter((order) => normalizePhone(order.customerWhatsapp) === normalizePhone(trimmed))
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    : [];

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    if (!trimmed) return;
    setHasSearched(true);
  };

  const features = [
    { title: 'Cari Riwayat', text: 'Masukkan nomor WhatsApp yang sama dengan saat checkout untuk melihat semua pesanan.', icon: History },
    { title: 'Detail Pesanan', text: 'Setiap pesanan menampilkan status, total, dan tautan ke struk digital jika sudah selesai.', icon: CreditCard },
    { title: 'Lacak Pengiriman', text: 'Klik Detail untuk melihat timeline pengiriman dan kontak toko via WhatsApp.', icon: Truck },
  ];

  return (
    <div className="container-app py-10 sm:py-14">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-3xl"
      >
        <PageHeader
          title="Riwayat Pembelian"
          description="Masukkan nomor WhatsApp yang digunakan saat memesan untuk melihat seluruh riwayat transaksi Anda."
          icon={History}
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="mt-8 rounded-2xl border border-border/50 bg-white/60 backdrop-blur-sm p-5 sm:p-6"
          whileHover={{ y: -2, boxShadow: '0 12px 32px -12px rgb(20 33 61 / 0.15)' }}
        >
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <User className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="081234567890"
                className="h-12 pl-12 text-base"
                inputMode="tel"
                aria-label="Nomor WhatsApp"
              />
            </div>
            <motion.button
              type="submit"
              disabled={!trimmed || trimmed.length < 9}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="shrink-0 h-12 px-7 text-base font-semibold rounded-xl bg-primary text-white transition-all hover:shadow-[0_8px_24px_-8px_rgb(49_87_213/0.5)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Search className="mr-2 size-5" />
              Cari Riwayat
            </motion.button>
          </form>

          <p className="mt-4 text-sm text-muted-foreground">Data riwayat hanya membaca pesanan yang tersimpan di peramban ini (mode demo).</p>
        </motion.div>

        {hasSearched ? (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="mt-8"
          >
            {phoneResults.length === 0 ? (
              <motion.div
                variants={cardVariants}
                className="rounded-2xl border border-border/50 bg-white/60 backdrop-blur-sm"
              >
                <EmptyState
                  icon={PackageSearch}
                  title="Riwayat tidak ditemukan"
                  description="Tidak ada pesanan dengan nomor WhatsApp tersebut pada data peramban ini."
                  action={<Link to="/katalog"><Button variant="outline">Belanja di Katalog</Button></Link>}
                />
              </motion.div>
            ) : (
              <>
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-sm text-muted-foreground mb-4"
                >
                  {phoneResults.length} pesanan ditemukan.
                </motion.p>
                <div variants={containerVariants} className="space-y-3">
                  {phoneResults.map((order, index) => {
                    const merchant = merchants.find((item) => item.id === order.merchantId);
                    const items = orderItems.filter((item) => item.orderId === order.id);
                    const totalQty = items.reduce((sum, item) => sum + item.qty, 0);
                    const firstItem = items[0];
                    return (
                      <motion.div
                        key={order.id}
                        variants={cardVariants}
                        className="group relative rounded-2xl border border-border/50 bg-white/60 backdrop-blur-sm p-4 sm:p-5 transition-all hover:border-primary/30 hover:shadow-[0_12px_32px_-12px_rgb(49_87_213/0.2)]"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="font-mono text-sm font-bold text-navy">{order.invoice}</p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {merchant?.storeName} · {formatDateTime(order.createdAt)}
                            </p>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <OrderStatusBadge status={order.status} />
                            <PaymentStatusBadge status={order.paymentStatus} />
                          </div>
                        </div>
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/50 pt-4">
                          <div className="min-w-0 text-sm text-muted-foreground">
                            <p className="truncate">{firstItem ? `${firstItem.name}${totalQty > 1 ? ` +${totalQty - firstItem.qty} item lainnya` : ''}` : 'Rincian produk'}</p>
                            <p className="mt-1 flex items-center gap-1.5"><Truck className="size-3.5" /> {order.customerName} · {order.customerWhatsapp}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <p className="text-base font-extrabold text-navy">{formatCurrency(order.total)}</p>
                            <Link to={`/pesanan/${order.invoice}`}>
                              <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold rounded-lg border border-border bg-surface hover:border-primary/50 hover:text-primary hover:bg-primary-50 transition-all"
                              >
                                Detail
                                <ArrowRight className="size-4" />
                              </motion.button>
                            </Link>
                          </div>
                        </div>
                        {order.status === 'PESANAN_SELESAI' ? (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="mt-3"
                          >
                            <Link to={`/struk/${order.invoice}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
                              <ReceiptText className="size-4" /> Lihat struk digital
                            </Link>
                          </motion.div>
                        ) : null}
                      </motion.div>
                    );
                  })}
                </div>
              </>
            )}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mt-8 grid gap-4 sm:grid-cols-3"
          >
            {features.map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 + i * 0.1 }}
                whileHover={{ y: -6, boxShadow: '0 20px 40px -20px rgb(20 33 61 / 0.2)' }}
                className="group relative rounded-2xl border border-border/50 bg-white/60 backdrop-blur-sm p-6 transition-all"
              >
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 4 }}
                  className="inline-flex size-12 items-center justify-center rounded-xl bg-primary-50 text-primary mb-4 group-hover:bg-primary group-hover:text-white transition-all"
                >
                  {React.createElement(item.icon, { className: 'size-6' })}
                </motion.div>
                <h3 className="text-base font-bold text-navy">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                <motion.div
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary scale-x-0 origin-left group-hover:scale-x-100 transition-transform duration-300"
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}