import { useMemo, useState } from 'react';
import { Boxes, Minus, PackageCheck, Plus, RefreshCw, TriangleAlert, Warehouse } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogBody, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Field, Input, Textarea } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EmptyState, PageHeader, StatCard } from '@/components/shared/page';
import { SearchInput } from '@/components/shared/misc';
import { SafeImage } from '@/components/shared/media';
import { useAppStore } from '@/store';
import { merchantForUser } from '@/store/selectors';
import { availableStock, reservedQty } from '@/lib/stock';
import { formatNumber } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks';
import type { Product } from '@/types';

export function MerchantStockPage() {
  useDocumentTitle('Stok');
  const session = useAppStore((state) => state.session);
  const merchants = useAppStore((state) => state.merchants);
  const products = useAppStore((state) => state.products);
  const orders = useAppStore((state) => state.orders);
  const orderItems = useAppStore((state) => state.orderItems);
  const adjustStock = useAppStore((state) => state.adjustStock);
  const merchant = merchantForUser(merchants, session?.userId);

  const [search, setSearch] = useState('');
  const [onlyLow, setOnlyLow] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [mode, setMode] = useState<'in' | 'out'>('in');
  const [amount, setAmount] = useState('10');
  const [note, setNote] = useState('');

  const myProducts = useMemo(
    () => products.filter((product) => product.merchantId === merchant?.id),
    [products, merchant?.id],
  );

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return myProducts
      .map((product) => ({
        product,
        reserved: reservedQty(product.id, orders, orderItems),
        available: availableStock(product, orders, orderItems),
      }))
      .filter((row) => {
        if (term && !row.product.name.toLowerCase().includes(term)) return false;
        if (onlyLow && row.available > row.product.minStock) return false;
        return true;
      })
      .sort((a, b) => a.available - b.available);
  }, [myProducts, orders, orderItems, search, onlyLow]);

  const totalUnits = myProducts.reduce((sum, product) => sum + product.stock, 0);
  const totalReserved = myProducts.reduce((sum, product) => sum + reservedQty(product.id, orders, orderItems), 0);
  const lowCount = myProducts.filter((product) => availableStock(product, orders, orderItems) <= product.minStock).length;
  const outCount = myProducts.filter((product) => availableStock(product, orders, orderItems) === 0).length;

  const openAdjust = (product: Product, nextMode: 'in' | 'out') => {
    setSelected(product);
    setMode(nextMode);
    setAmount(nextMode === 'in' ? '10' : '1');
    setNote('');
  };

  const submitAdjust = () => {
    if (!selected) return;
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      toast.error('Jumlah harus lebih dari 0.');
      return;
    }
    const result = adjustStock(selected.id, mode === 'in' ? value : -value, note.trim() || undefined);
    if (!result.ok) {
      toast.error(result.message ?? 'Gagal menyesuaikan stok.');
      return;
    }
    toast.success(result.message ?? 'Stok diperbarui.');
    setSelected(null);
    setNote('');
  };

  const submitQuick = (product: Product, delta: number) => {
    const result = adjustStock(product.id, delta, `Penyesuaian cepat ${delta > 0 ? '+' : ''}${delta} unit.`);
    if (result.ok) toast.success(result.message ?? 'Stok diperbarui.');
    else toast.error(result.message ?? 'Gagal menyesuaikan stok.');
  };

  if (!merchant) return null;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Manajemen Stok"
        description="Pantau stok fisik, stok yang ditahan pesanan, dan ketersediaan produk."
        actions={
          <Button variant="outline" onClick={() => { setSearch(''); setOnlyLow(false); }}>
            <RefreshCw /> Segarkan Tampilan
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total unit fisik" value={formatNumber(totalUnits)} icon={Warehouse} tone="primary" />
        <StatCard label="Ditahan pesanan" value={formatNumber(totalReserved)} icon={Boxes} tone="accent" hint="Aktif maks. 24 jam" />
        <StatCard label="Stok menipis" value={lowCount} icon={TriangleAlert} tone={lowCount ? 'danger' : 'navy'} />
        <StatCard label="Stok habis" value={outCount} icon={PackageCheck} tone={outCount ? 'danger' : 'success'} />
      </div>

      <div className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-3 sm:flex-row sm:items-center">
        <SearchInput value={search} onChange={setSearch} placeholder="Cari produk…" className="flex-1" />
        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium text-navy">
          <input
            type="checkbox"
            checked={onlyLow}
            onChange={(event) => setOnlyLow(event.target.checked)}
            className="size-4 accent-[#3157d5]"
          />
          Hanya stok menipis
        </label>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        {rows.length === 0 ? (
          <EmptyState icon={Boxes} title="Tidak ada data stok" description="Tambahkan produk terlebih dahulu untuk mulai mengelola stok." />
        ) : (
          <>
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produk</TableHead>
                    <TableHead className="text-right">Fisik</TableHead>
                    <TableHead className="text-right">Ditahan</TableHead>
                    <TableHead className="text-right">Tersedia</TableHead>
                    <TableHead className="text-right">Minimum</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Penyesuaian</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map(({ product, reserved, available }) => {
                    const low = available <= product.minStock;
                    const empty = available === 0;
                    return (
                      <TableRow key={product.id}>
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <SafeImage src={product.image} alt={product.name} className="size-9 shrink-0 rounded-lg" />
                            <div className="min-w-0">
                              <p className="max-w-52 truncate text-sm font-semibold text-navy">{product.name}</p>
                              <p className="text-[10px] text-muted-foreground">{product.isActive ? 'Aktif' : 'Nonaktif'}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-semibold">{product.stock}</TableCell>
                        <TableCell className="text-right text-muted-foreground">{reserved}</TableCell>
                        <TableCell className={`text-right font-bold ${empty ? 'text-danger' : low ? 'text-amber-600' : 'text-emerald-600'}`}>{available}</TableCell>
                        <TableCell className="text-right text-muted-foreground">{product.minStock}</TableCell>
                        <TableCell>
                          {empty ? <Badge tone="danger">Habis</Badge> : low ? <Badge tone="warning">Menipis</Badge> : <Badge tone="success">Aman</Badge>}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button size="icon-sm" variant="outline" onClick={() => openAdjust(product, 'out')} aria-label={`Kurangi stok ${product.name}`}><Minus /></Button>
                            <Button size="icon-sm" variant="outline" onClick={() => openAdjust(product, 'in')} aria-label={`Tambah stok ${product.name}`}><Plus /></Button>
                            <Button size="sm" variant="soft" onClick={() => submitQuick(product, 10)}>+10</Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            <ul className="divide-y divide-border md:hidden">
              {rows.map(({ product, reserved, available }) => {
                const low = available <= product.minStock;
                return (
                  <li key={product.id} className="p-3">
                    <div className="flex gap-3">
                      <SafeImage src={product.image} alt={product.name} className="size-14 shrink-0 rounded-lg" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="line-clamp-1 text-sm font-semibold text-navy">{product.name}</p>
                          {available === 0 ? <Badge tone="danger">Habis</Badge> : low ? <Badge tone="warning">Menipis</Badge> : <Badge tone="success">Aman</Badge>}
                        </div>
                        <div className="mt-1.5 grid grid-cols-3 gap-2 text-center text-[11px]">
                          <div><p className="text-muted-foreground">Fisik</p><p className="font-bold text-navy">{product.stock}</p></div>
                          <div><p className="text-muted-foreground">Ditahan</p><p className="font-bold text-navy">{reserved}</p></div>
                          <div><p className="text-muted-foreground">Tersedia</p><p className={`font-bold ${low ? 'text-danger' : 'text-emerald-600'}`}>{available}</p></div>
                        </div>
                        <div className="mt-2 flex gap-1.5">
                          <Button size="sm" variant="outline" className="flex-1" onClick={() => openAdjust(product, 'out')}><Minus /> Kurangi</Button>
                          <Button size="sm" variant="outline" className="flex-1" onClick={() => openAdjust(product, 'in')}><Plus /> Tambah</Button>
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

      <div className="rounded-xl border border-border bg-muted/30 p-4 text-xs leading-relaxed text-muted-foreground">
        <p className="font-semibold text-navy">Cara kerja stok</p>
        <p className="mt-1">
          Saat pesanan dibuat, stok <strong className="text-navy">ditahan</strong> (tidak dapat dipesan orang lain) selama 24 jam.
          Saat pembayaran diverifikasi, stok fisik dipotong permanen. Jika pesanan kedaluwarsa atau dibatalkan,
          stok yang ditahan otomatis dilepas.
        </p>
      </div>

      <Dialog open={selected !== null} onOpenChange={(open) => { if (!open) setSelected(null); }} size="sm">
        <DialogHeader>
          <DialogTitle>{mode === 'in' ? 'Tambah Stok' : 'Kurangi Stok'}</DialogTitle>
          <DialogDescription>{selected?.name}</DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-3">
          <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
            Stok fisik saat ini: <strong className="text-navy">{selected?.stock}</strong> unit ·
            tersedia <strong className="text-navy">{selected ? availableStock(selected, orders, orderItems) : 0}</strong> unit
          </div>
          <Field label="Jumlah" htmlFor="stock-amount" required>
            <Input id="stock-amount" type="number" min={1} value={amount} onChange={(event) => setAmount(event.target.value)} />
          </Field>
          <Field label="Catatan (opsional)" htmlFor="stock-note" hint="Contoh: barang datang dari supplier.">
            <Textarea id="stock-note" value={note} onChange={(event) => setNote(event.target.value)} className="min-h-20" />
          </Field>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => setSelected(null)}>Batal</Button>
          <Button variant={mode === 'in' ? 'default' : 'destructive'} onClick={submitAdjust}>
            {mode === 'in' ? <Plus /> : <Minus />}
            {mode === 'in' ? 'Tambah' : 'Kurangi'}
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
