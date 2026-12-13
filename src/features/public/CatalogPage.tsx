import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PackageSearch, SlidersHorizontal, Store, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/input';
import { EmptyState } from '@/components/shared/page';
import { Reveal, Stagger, StaggerItem } from '@/components/shared/motion';
import { Pagination, ProductCard, SearchInput } from '@/components/shared/misc';
import { useAppStore } from '@/store';
import { availableStockMap } from '@/lib/stock';
import { useAddToCart } from '@/features/cart/use-add-to-cart';
import { useDebouncedValue, useDocumentTitle } from '@/hooks';
import { cn } from '@/lib/utils';

const PAGE_SIZE = 12;

type SortKey = 'terbaru' | 'termurah' | 'termahal' | 'nama';

export function CatalogPage() {
  useDocumentTitle('Katalog Produk');
  const [searchParams, setSearchParams] = useSearchParams();
  const categories = useAppStore((state) => state.categories);
  const products = useAppStore((state) => state.products);
  const merchants = useAppStore((state) => state.merchants);
  const orders = useAppStore((state) => state.orders);
  const orderItems = useAppStore((state) => state.orderItems);
  const { add, dialog } = useAddToCart();

  const [search, setSearch] = useState(searchParams.get('q') ?? '');
  const [categoryId, setCategoryId] = useState(searchParams.get('kategori') ?? '');
  const [sort, setSort] = useState<SortKey>('terbaru');
  const [maxPrice, setMaxPrice] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search, 250);

  const activeCategories = categories.filter((category) => category.isActive);
  const available = useMemo(
    () => availableStockMap(products, orders, orderItems),
    [products, orders, orderItems],
  );

  const verifiedMerchantIds = useMemo(
    () => new Set(merchants.filter((merchant) => merchant.status === 'verified').map((merchant) => merchant.id)),
    [merchants],
  );

  const filtered = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase();
    const priceLimit = Number(maxPrice);
    const result = products.filter((product) => {
      if (!product.isActive) return false;
      if (!verifiedMerchantIds.has(product.merchantId)) return false;
      if (categoryId && product.categoryId !== categoryId) return false;
      if (priceLimit > 0 && product.price > priceLimit) return false;
      if (term) {
        const merchant = merchants.find((item) => item.id === product.merchantId);
        const haystack = `${product.name} ${product.description} ${merchant?.storeName ?? ''}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
    return result.sort((a, b) => {
      if (sort === 'termurah') return a.price - b.price;
      if (sort === 'termahal') return b.price - a.price;
      if (sort === 'nama') return a.name.localeCompare(b.name);
      return a.createdAt < b.createdAt ? 1 : -1;
    });
  }, [products, merchants, verifiedMerchantIds, categoryId, debouncedSearch, sort, maxPrice]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const selectCategory = (id: string) => {
    setCategoryId(id);
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (id) next.set('kategori', id);
    else next.delete('kategori');
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => {
    setSearch('');
    setCategoryId('');
    setSort('terbaru');
    setMaxPrice('');
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const hasFilters = Boolean(search || categoryId || maxPrice || sort !== 'terbaru');

  return (
    <div className="container-app py-8">
      <Reveal>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Etalase publik</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy sm:text-3xl">Katalog Produk UMKM</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {filtered.length} produk dari {verifiedMerchantIds.size} toko terverifikasi.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <SearchInput value={search} onChange={(value) => { setSearch(value); setPage(1); }} className="w-full sm:w-64" placeholder="Cari produk atau toko…" />
        </div>
      </div>
      </Reveal>

      <div className="mt-6 grid gap-6 lg:grid-cols-[220px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-5 rounded-xl border border-border bg-surface p-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-navy">Kategori</p>
              <div className="mt-2 space-y-1">
                <button
                  type="button"
                  onClick={() => selectCategory('')}
                  className={cn(
                    'flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors',
                    !categoryId ? 'bg-primary-50 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-navy',
                  )}
                >
                  Semua kategori
                  <Badge tone={!categoryId ? 'default' : 'muted'}>{filtered.length}</Badge>
                </button>
                {activeCategories.map((category) => {
                  const count = products.filter(
                    (product) => product.categoryId === category.id && product.isActive && verifiedMerchantIds.has(product.merchantId),
                  ).length;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => selectCategory(category.id)}
                      className={cn(
                        'flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors',
                        categoryId === category.id ? 'bg-primary-50 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-navy',
                      )}
                    >
                      {category.name}
                      <span className="text-[10px] text-muted-foreground">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-navy">Harga maksimum</p>
              <Select value={maxPrice} onChange={(event) => { setMaxPrice(event.target.value); setPage(1); }} className="mt-2" aria-label="Harga maksimum">
                <option value="">Semua harga</option>
                <option value="25000">≤ Rp 25.000</option>
                <option value="50000">≤ Rp 50.000</option>
                <option value="100000">≤ Rp 100.000</option>
                <option value="200000">≤ Rp 200.000</option>
              </Select>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-navy">Urutkan</p>
              <Select value={sort} onChange={(event) => setSort(event.target.value as SortKey)} className="mt-2" aria-label="Urutkan produk">
                <option value="terbaru">Terbaru</option>
                <option value="termurah">Harga terendah</option>
                <option value="termahal">Harga tertinggi</option>
                <option value="nama">Nama A–Z</option>
              </Select>
            </div>

            {hasFilters ? (
              <Button variant="outline" className="w-full" onClick={clearFilters}>
                <X /> Hapus filter
              </Button>
            ) : null}
          </div>
        </aside>

        <div className="min-w-0">
          <div className="mb-4 flex items-center gap-2 overflow-x-auto pb-1 lg:hidden">
            <Button
              size="sm"
              variant={!categoryId ? 'default' : 'outline'}
              onClick={() => selectCategory('')}
              className="shrink-0"
            >
              Semua
            </Button>
            {activeCategories.map((category) => (
              <Button
                key={category.id}
                size="sm"
                variant={categoryId === category.id ? 'default' : 'outline'}
                onClick={() => selectCategory(category.id)}
                className="shrink-0"
              >
                {category.name}
              </Button>
            ))}
          </div>

          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Select
              value={sort}
              onChange={(event) => setSort(event.target.value as SortKey)}
              className="h-9 w-auto text-xs lg:hidden"
              aria-label="Urutkan produk"
            >
              <option value="terbaru">Terbaru</option>
              <option value="termurah">Harga terendah</option>
              <option value="termahal">Harga tertinggi</option>
              <option value="nama">Nama A–Z</option>
            </Select>
            {categoryId ? (
              <Badge tone="default" className="gap-1">
                {categories.find((item) => item.id === categoryId)?.name}
                <button type="button" onClick={() => selectCategory('')} aria-label="Hapus kategori"><X className="size-3" /></button>
              </Badge>
            ) : null}
            {hasFilters ? (
              <button type="button" onClick={clearFilters} className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline lg:hidden">
                <SlidersHorizontal className="size-3" /> Reset
              </button>
            ) : null}
          </div>

          {pageItems.length === 0 ? (
            <div className="rounded-xl border border-border bg-surface">
              {verifiedMerchantIds.size === 0 ? (
                <EmptyState
                  icon={Store}
                  title="Katalog masih kosong"
                  description="Belum ada toko terverifikasi. Daftarkan toko Anda, lalu produk akan tampil di etalase ini setelah diverifikasi admin."
                  action={<Link to="/daftar"><Button>Daftarkan Toko</Button></Link>}
                />
              ) : (
                <EmptyState
                  icon={PackageSearch}
                  title="Produk tidak ditemukan"
                  description="Coba kata kunci lain, ubah kategori, atau longgarkan filter harga."
                  action={<Button variant="outline" onClick={clearFilters}><X /> Hapus filter</Button>}
                />
              )}
            </div>
          ) : (
            <Stagger key={`${safePage}-${categoryId}-${debouncedSearch}-${sort}-${maxPrice}`} className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
              {pageItems.map((product) => (
                <StaggerItem key={product.id} className="h-full">
                  <ProductCard
                    className="h-full"
                    product={product}
                    merchant={merchants.find((item) => item.id === product.merchantId)}
                    category={categories.find((item) => item.id === product.categoryId)}
                    available={available.get(product.id) ?? 0}
                    onAdd={() => add(product.id)}
                  />
                </StaggerItem>
              ))}
            </Stagger>
          )}

          {filtered.length > 0 ? (
            <div className="mt-4 rounded-xl border border-border bg-surface">
              <Pagination page={safePage} totalPages={totalPages} onChange={setPage} />
            </div>
          ) : null}

          <p className="mt-5 text-center text-[11px] text-muted-foreground">
            Butuh bantuan? <Link to="/keluhan" className="font-semibold text-primary hover:underline">Laporkan kendala</Link>{' '}
            atau <Link to="/lacak" className="font-semibold text-primary hover:underline">lacak pesanan</Link>.
          </p>
        </div>
      </div>
      {dialog}
    </div>
  );
}
