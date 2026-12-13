import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Boxes, Package, PackagePlus, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EmptyState, PageHeader, StatCard } from '@/components/shared/page';
import { SearchInput } from '@/components/shared/misc';
import { SafeImage } from '@/components/shared/media';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { ProductFormDialog } from '@/features/merchant/ProductFormDialog';
import { useAppStore } from '@/store';
import { merchantForUser } from '@/store/selectors';
import { availableStock } from '@/lib/stock';
import { formatCurrency } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks';
import type { Product } from '@/types';

export function MerchantProductsPage() {
  useDocumentTitle('Produk');
  const session = useAppStore((state) => state.session);
  const merchants = useAppStore((state) => state.merchants);
  const products = useAppStore((state) => state.products);
  const categories = useAppStore((state) => state.categories);
  const orders = useAppStore((state) => state.orders);
  const orderItems = useAppStore((state) => state.orderItems);
  const toggleProductActive = useAppStore((state) => state.toggleProductActive);
  const deleteProduct = useAppStore((state) => state.deleteProduct);
  const merchant = merchantForUser(merchants, session?.userId);

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState<'semua' | 'aktif' | 'nonaktif'>('semua');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);

  const myProducts = useMemo(
    () => products.filter((product) => product.merchantId === merchant?.id),
    [products, merchant?.id],
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return myProducts.filter((product) => {
      if (categoryId && product.categoryId !== categoryId) return false;
      if (status === 'aktif' && !product.isActive) return false;
      if (status === 'nonaktif' && product.isActive) return false;
      if (term && !product.name.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [myProducts, search, categoryId, status]);

  const lowStockCount = myProducts.filter(
    (product) => product.isActive && availableStock(product, orders, orderItems) <= product.minStock,
  ).length;

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setFormOpen(true);
  };

  const handleDelete = () => {
    if (!deleting) return;
    const result = deleteProduct(deleting.id);
    if (result.ok) toast.success(result.message ?? 'Produk dihapus.');
    else toast.error(result.message ?? 'Gagal menghapus produk.');
    setDeleting(null);
  };

  if (!merchant) return null;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Produk"
        description="Kelola katalog produk, harga, dan visibilitas di etalase publik."
        actions={<Button onClick={openCreate}><Plus /> Tambah Produk</Button>}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total produk" value={myProducts.length} icon={Package} tone="primary" />
        <StatCard label="Produk aktif" value={myProducts.filter((product) => product.isActive).length} icon={PackagePlus} tone="success" />
        <StatCard label="Stok menipis" value={lowStockCount} icon={Boxes} tone={lowStockCount ? 'danger' : 'navy'} />
        <StatCard label="Kategori dipakai" value={new Set(myProducts.map((product) => product.categoryId)).size} icon={Package} tone="accent" />
      </div>

      <div className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-3 lg:flex-row lg:items-center">
        <SearchInput value={search} onChange={setSearch} placeholder="Cari nama produk…" className="flex-1" />
        <div className="flex flex-wrap gap-2">
          <Select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className="h-10 w-auto text-xs" aria-label="Filter kategori">
            <option value="">Semua kategori</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </Select>
          <Select value={status} onChange={(event) => setStatus(event.target.value as typeof status)} className="h-10 w-auto text-xs" aria-label="Filter status">
            <option value="semua">Semua status</option>
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Nonaktif</option>
          </Select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        {filtered.length === 0 ? (
          <EmptyState
            icon={Package}
            title={myProducts.length === 0 ? 'Belum ada produk' : 'Produk tidak ditemukan'}
            description={myProducts.length === 0 ? 'Tambahkan produk pertama Anda agar tampil di katalog.' : 'Coba ubah kata kunci atau filter.'}
            action={myProducts.length === 0 ? <Button onClick={openCreate}><Plus /> Tambah Produk</Button> : <Button variant="outline" onClick={() => { setSearch(''); setCategoryId(''); setStatus('semua'); }}><Search /> Reset filter</Button>}
          />
        ) : (
          <>
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produk</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead className="text-right">Harga</TableHead>
                    <TableHead className="text-right">Stok</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((product) => {
                    const available = availableStock(product, orders, orderItems);
                    const low = available <= product.minStock;
                    return (
                      <TableRow key={product.id}>
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <SafeImage src={product.image} alt={product.name} className="size-10 shrink-0 rounded-lg" />
                            <div className="min-w-0">
                              <p className="max-w-56 truncate text-sm font-semibold text-navy">{product.name}</p>
                              <p className="text-[11px] text-muted-foreground">{product.minStock} min. stok</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell><Badge tone="muted">{categories.find((category) => category.id === product.categoryId)?.name ?? '-'}</Badge></TableCell>
                        <TableCell className="text-right font-semibold">{formatCurrency(product.price)}</TableCell>
                        <TableCell className="text-right">
                          <span className={low ? 'font-bold text-danger' : 'font-semibold text-navy'}>{available}</span>
                          <span className="text-[11px] text-muted-foreground"> / {product.stock}</span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Switch checked={product.isActive} onCheckedChange={() => {
                              const result = toggleProductActive(product.id);
                              if (result.ok) toast.success(result.message ?? 'Status diperbarui.');
                            }} label={`Aktifkan ${product.name}`} />
                            <span className="text-[11px] text-muted-foreground">{product.isActive ? 'Aktif' : 'Nonaktif'}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button size="icon-sm" variant="ghost" onClick={() => openEdit(product)} aria-label={`Ubah ${product.name}`}><Pencil /></Button>
                            <Button size="icon-sm" variant="ghost" className="text-danger hover:bg-red-50" onClick={() => setDeleting(product)} aria-label={`Hapus ${product.name}`}><Trash2 /></Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            <ul className="divide-y divide-border md:hidden">
              {filtered.map((product) => {
                const available = availableStock(product, orders, orderItems);
                return (
                  <li key={product.id} className="p-3">
                    <div className="flex gap-3">
                      <SafeImage src={product.image} alt={product.name} className="size-16 shrink-0 rounded-lg" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="line-clamp-1 text-sm font-semibold text-navy">{product.name}</p>
                            <p className="text-[11px] text-muted-foreground">{categories.find((category) => category.id === product.categoryId)?.name}</p>
                          </div>
                          <Switch checked={product.isActive} onCheckedChange={() => toggleProductActive(product.id)} label={`Aktifkan ${product.name}`} />
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <div>
                            <p className="text-sm font-bold text-navy">{formatCurrency(product.price)}</p>
                            <p className="text-[11px] text-muted-foreground">Stok {available} / {product.stock}</p>
                          </div>
                          <div className="flex gap-1">
                            <Button size="icon-sm" variant="outline" onClick={() => openEdit(product)} aria-label={`Ubah ${product.name}`}><Pencil /></Button>
                            <Button size="icon-sm" variant="outline" className="text-danger" onClick={() => setDeleting(product)} aria-label={`Hapus ${product.name}`}><Trash2 /></Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>

      <div className="rounded-xl border border-border bg-muted/30 p-4 text-xs text-muted-foreground">
        <p className="font-semibold text-navy">Catatan stok</p>
        <p className="mt-1 leading-relaxed">
          Angka pertama adalah stok tersedia setelah dikurangi pesanan yang masih menahan stok. Angka kedua
          adalah stok fisik. Ingin menyesuaikan stok? Gunakan halaman <Link to="/merchant/stok" className="font-semibold text-primary hover:underline">Stok</Link>.
        </p>
      </div>

      <ProductFormDialog open={formOpen} onOpenChange={setFormOpen} merchantId={merchant.id} product={editing} />

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => { if (!open) setDeleting(null); }}
        title="Hapus produk?"
        description={deleting ? `Produk "${deleting.name}" akan dihapus. Jika memiliki riwayat pesanan, produk hanya dinonaktifkan agar laporan tetap utuh.` : undefined}
        confirmLabel="Hapus produk"
        destructive
        onConfirm={handleDelete}
      />
    </div>
  );
}
