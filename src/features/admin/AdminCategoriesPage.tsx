import { useMemo, useState } from 'react';
import { Boxes, Pencil, Plus, Tags } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EmptyState, PageHeader, StatCard } from '@/components/shared/page';
import { SearchInput } from '@/components/shared/misc';
import { CategoryFormDialog } from '@/features/admin/CategoryFormDialog';
import { useAppStore } from '@/store';
import { formatDate } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks';
import type { Category } from '@/types';

export function AdminCategoriesPage() {
  useDocumentTitle('Kategori Produk');
  const categories = useAppStore((state) => state.categories);
  const products = useAppStore((state) => state.products);
  const toggleCategory = useAppStore((state) => state.toggleCategory);

  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return categories
      .map((category) => {
        const categoryProducts = products.filter((product) => product.categoryId === category.id);
        return {
          category,
          total: categoryProducts.length,
          active: categoryProducts.filter((product) => product.isActive).length,
        };
      })
      .filter((row) => row.category.name.toLowerCase().includes(term))
      .sort((a, b) => a.category.name.localeCompare(b.category.name));
  }, [categories, products, search]);

  const totalUsed = new Set(products.map((product) => product.categoryId)).size;

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const handleToggle = (category: Category) => {
    const result = toggleCategory(category.id);
    if (!result.ok) {
      toast.error(result.message ?? 'Gagal memperbarui kategori.');
      return;
    }
    toast.success(result.message ?? 'Status kategori diperbarui.');
    if (result.data?.warning) toast.warning(result.data.warning);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Kategori Produk"
        description="Kelola taksonomi katalog yang dipakai seluruh UMKM. Menonaktifkan kategori tidak menghapus produk lama."
        actions={<Button onClick={openCreate}><Plus /> Tambah Kategori</Button>}
      />

      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Total kategori" value={categories.length} icon={Tags} tone="primary" />
        <StatCard label="Kategori aktif" value={categories.filter((category) => category.isActive).length} icon={Tags} tone="success" />
        <StatCard label="Dipakai produk" value={totalUsed} icon={Boxes} tone="accent" />
      </div>

      <div className="rounded-xl border border-border bg-surface p-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Cari nama kategori…" className="max-w-sm" />
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        {rows.length === 0 ? (
          <EmptyState
            icon={Tags}
            title="Kategori tidak ditemukan"
            description="Ubah kata kunci atau tambahkan kategori baru."
            action={<Button onClick={openCreate}><Plus /> Tambah Kategori</Button>}
          />
        ) : (
          <>
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Kategori</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead className="text-right">Produk</TableHead>
                    <TableHead className="text-right">Aktif</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Diperbarui</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map(({ category, total, active }) => (
                    <TableRow key={category.id}>
                      <TableCell>
                        <p className="text-sm font-semibold text-navy">{category.name}</p>
                        <p className="max-w-64 truncate text-[11px] text-muted-foreground">{category.description || '-'}</p>
                      </TableCell>
                      <TableCell className="font-mono text-[11px] text-muted-foreground">{category.slug}</TableCell>
                      <TableCell className="text-right text-sm font-semibold">{total}</TableCell>
                      <TableCell className="text-right text-xs text-muted-foreground">{active}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Switch checked={category.isActive} onCheckedChange={() => handleToggle(category)} label={`Aktifkan ${category.name}`} />
                          <span className="text-[11px] text-muted-foreground">{category.isActive ? 'Aktif' : 'Nonaktif'}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-[11px] text-muted-foreground">{formatDate(category.updatedAt)}</TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="outline" onClick={() => { setEditing(category); setFormOpen(true); }}>
                          <Pencil /> Ubah
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <ul className="divide-y divide-border md:hidden">
              {rows.map(({ category, total }) => (
                <li key={category.id} className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-navy">{category.name}</p>
                      <p className="text-[11px] text-muted-foreground">{total} produk · {category.slug}</p>
                    </div>
                    <Badge tone={category.isActive ? 'success' : 'muted'}>{category.isActive ? 'Aktif' : 'Nonaktif'}</Badge>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Switch checked={category.isActive} onCheckedChange={() => handleToggle(category)} label={`Aktifkan ${category.name}`} />
                      <span className="text-[11px] text-muted-foreground">{category.isActive ? 'Aktif' : 'Nonaktif'}</span>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => { setEditing(category); setFormOpen(true); }}>
                      <Pencil /> Ubah
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <div className="rounded-xl border border-border bg-muted/30 p-4 text-xs leading-relaxed text-muted-foreground">
        <p className="font-semibold text-navy">Catatan</p>
        <p className="mt-1">
          Kategori yang dinonaktifkan tetap menyimpan produk lama agar katalog dan laporan historis tidak rusak.
          Produk pada kategori nonaktif tidak dapat dipilih untuk produk baru sampai kategori diaktifkan kembali.
        </p>
      </div>

      <CategoryFormDialog open={formOpen} onOpenChange={setFormOpen} category={editing} />
    </div>
  );
}
