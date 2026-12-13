import { useState } from 'react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { useAppStore } from '@/store';

/**
 * Menambahkan produk ke keranjang. Jika keranjang berisi produk dari toko lain,
 * tampilkan konfirmasi untuk mengganti isi keranjang (aturan satu toko per pesanan).
 */
export function useAddToCart() {
  const addToCart = useAppStore((state) => state.addToCart);
  const replaceCart = useAppStore((state) => state.replaceCart);
  const products = useAppStore((state) => state.products);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [pendingQty, setPendingQty] = useState(1);

  const add = (productId: string, qty = 1) => {
    const result = addToCart(productId, qty);
    if (!result.ok && result.data?.needsReplace) {
      setPendingId(productId);
      setPendingQty(qty);
      return;
    }
    if (!result.ok) {
      toast.error(result.message ?? 'Gagal menambahkan produk.');
      return;
    }
    toast.success(result.message ?? 'Ditambahkan ke keranjang.');
  };

  const dialog = (
    <ConfirmDialog
      open={pendingId !== null}
      onOpenChange={(open) => {
        if (!open) setPendingId(null);
      }}
      title="Ganti isi keranjang?"
      description="Satu pesanan hanya dapat berisi produk dari satu toko. Keranjang saat ini akan diganti dengan produk dari toko ini."
      confirmLabel="Ganti keranjang"
      onConfirm={() => {
        if (!pendingId) return;
        const result = replaceCart(pendingId, pendingQty);
        if (result.ok) toast.success(result.message ?? 'Keranjang diganti.');
        else toast.error(result.message ?? 'Gagal mengganti keranjang.');
        setPendingId(null);
        setPendingQty(1);
      }}
    >
      {pendingId ? (
        <p className="text-sm text-muted-foreground">
          Produk yang dipilih: <strong className="text-navy">{products.find((item) => item.id === pendingId)?.name}</strong>
        </p>
      ) : null}
    </ConfirmDialog>
  );

  return { add, dialog };
}
