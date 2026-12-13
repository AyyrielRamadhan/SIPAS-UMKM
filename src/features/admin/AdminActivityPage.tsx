import { useMemo, useState } from 'react';
import { Activity, Download, FileClock, History, Search, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/input';
import { EmptyState, PageHeader, StatCard } from '@/components/shared/page';
import { SearchInput } from '@/components/shared/misc';
import { useAppStore } from '@/store';
import { downloadCsv } from '@/lib/csv';
import { formatDateTime, relativeTime } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks';

const entityLabels: Record<string, string> = {
  merchant: 'Toko',
  category: 'Kategori',
  product: 'Produk',
  promo: 'Promo',
  order: 'Pesanan',
  complaint: 'Keluhan',
};

const actionTone = (action: string): 'success' | 'danger' | 'warning' | 'info' | 'muted' => {
  if (action.startsWith('APPROVE') || action.startsWith('ACTIVATE') || action.includes('VERIFY')) return 'success';
  if (action.startsWith('SUSPEND') || action.startsWith('REJECT') || action.startsWith('DEACTIVATE')) return 'danger';
  if (action.includes('DELETE')) return 'danger';
  if (action.startsWith('UPDATE') || action.includes('RESOLVE')) return 'warning';
  if (action.startsWith('CREATE') || action.includes('UPLOAD')) return 'info';
  return 'muted';
};

export function AdminActivityPage() {
  useDocumentTitle('Riwayat Aktivitas');
  const auditLogs = useAppStore((state) => state.auditLogs);
  const [search, setSearch] = useState('');
  const [entity, setEntity] = useState('semua');

  const entities = useMemo(
    () => [...new Set(auditLogs.map((log) => log.entity))].sort(),
    [auditLogs],
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return [...auditLogs]
      .filter((log) => (entity === 'semua' ? true : log.entity === entity))
      .filter((log) => {
        if (!term) return true;
        return (
          log.description.toLowerCase().includes(term) ||
          log.action.toLowerCase().includes(term) ||
          log.actorName.toLowerCase().includes(term)
        );
      })
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }, [auditLogs, entity, search]);

  const today = new Date().toDateString();
  const todayCount = auditLogs.filter((log) => new Date(log.createdAt).toDateString() === today).length;
  const actorCount = new Set(auditLogs.map((log) => log.actorId)).size;

  const exportLogs = () => {
    const rows: Array<Array<string | number>> = [
      ['Waktu', 'Aktor', 'Aksi', 'Entitas', 'ID Entitas', 'Deskripsi'],
      ...filtered.map((log) => [
        formatDateTime(log.createdAt),
        log.actorName,
        log.action,
        entityLabels[log.entity] ?? log.entity,
        log.entityId,
        log.description,
      ]),
    ];
    downloadCsv(`aktivitas-platform-${new Date().toISOString().slice(0, 10)}.csv`, rows);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Riwayat Aktivitas"
        description="Jejak audit tindakan admin terhadap toko, kategori, dan keluhan. Catatan ini tidak dapat diubah dari antarmuka."
        eyebrow={<Badge tone="muted"><ShieldCheck className="size-3" /> Audit trail</Badge>}
        actions={<Button variant="outline" onClick={exportLogs}><Download /> Ekspor CSV</Button>}
      />

      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Total aktivitas" value={auditLogs.length} icon={History} tone="primary" />
        <StatCard label="Hari ini" value={todayCount} icon={Activity} tone="accent" />
        <StatCard label="Aktor" value={actorCount} icon={FileClock} tone="navy" />
      </div>

      <div className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-3 sm:flex-row sm:items-center">
        <SearchInput value={search} onChange={setSearch} placeholder="Cari aksi, aktor, atau deskripsi…" className="flex-1" />
        <Select value={entity} onChange={(event) => setEntity(event.target.value)} className="h-10 w-auto text-xs" aria-label="Filter entitas">
          <option value="semua">Semua entitas</option>
          {entities.map((value) => (
            <option key={value} value={value}>{entityLabels[value] ?? value}</option>
          ))}
        </Select>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        {filtered.length === 0 ? (
          <EmptyState
            icon={Search}
            title="Tidak ada aktivitas"
            description="Belum ada catatan yang sesuai filter. Aktivitas admin akan muncul di sini."
          />
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((log) => (
              <li key={log.id} className="px-4 py-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                    <Badge tone={actionTone(log.action)}>{log.action}</Badge>
                    <Badge tone="muted">{entityLabels[log.entity] ?? log.entity}</Badge>
                    <span className="font-mono text-[10px] text-muted-foreground">{log.entityId}</span>
                  </div>
                  <span className="shrink-0 text-[10px] text-muted-foreground" title={formatDateTime(log.createdAt)}>
                    {relativeTime(log.createdAt)}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-navy">{log.description}</p>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  {log.actorName} · {formatDateTime(log.createdAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
