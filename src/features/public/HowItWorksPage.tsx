import { BadgeCheck, Boxes, CheckCircle2, CreditCard, FileSpreadsheet, Store } from 'lucide-react';
import { LinkButton } from '@/components/ui/link-button';
import { SectionHeading } from '@/components/shared/page';
import { Reveal, RevealText, Stagger, StaggerItem } from '@/components/shared/motion';
import { useDocumentTitle } from '@/hooks';

const steps = [
  {
    icon: Store,
    title: 'Daftar dan verifikasi',
    text: 'Pemilik UMKM mengisi data toko, legalitas, dan rekening. Admin meninjau pengajuan sebelum toko tampil publik.',
  },
  {
    icon: Boxes,
    title: 'Kelola produk dan stok',
    text: 'Tambahkan produk dengan foto, harga, dan batas stok minimum. Sistem memberi peringatan saat stok menipis.',
  },
  {
    icon: CreditCard,
    title: 'Terima dan verifikasi pembayaran',
    text: 'Pembeli membuat pesanan, stok ditahan 24 jam, lalu mengunggah bukti transfer. Toko memverifikasi dan stok dipotong permanen.',
  },
  {
    icon: FileSpreadsheet,
    title: 'Pantau dan laporkan',
    text: 'Pesanan diproses hingga selesai. Laporan penjualan harian/bulanan dapat diunduh dalam CSV atau Excel.',
  },
];

const faqs = [
  {
    q: 'Apakah aplikasi ini memproses uang sungguhan?',
    a: 'Aplikasi tidak terhubung ke payment gateway. Pembeli mentransfer langsung ke rekening toko, lalu pemilik toko memverifikasi bukti pembayaran. Data pesanan tersimpan di peramban dan tidak dikirim ke server.',
  },
  {
    q: 'Berapa lama stok pesanan ditahan?',
    a: 'Stok ditahan selama 24 jam sejak invoice diterbitkan. Jika pembayaran tidak diselesaikan, pesanan otomatis berstatus Kedaluwarsa dan stok dilepas.',
  },
  {
    q: 'Mengapa saya tidak bisa masuk setelah mendaftar?',
    a: 'Akun toko baru berstatus Menunggu Verifikasi. Anda tetap dapat masuk untuk memantau status, tetapi produk baru dapat dijual setelah admin menyetujui pengajuan.',
  },
  {
    q: 'Bagaimana cara masuk sebagai Admin?',
    a: 'Akun admin dibuat saat data awal dibentuk. Kredensial admin tercatat pada dokumentasi proyek di berkas README.',
  },
  {
    q: 'Apakah data bisa hilang?',
    a: 'Data tersimpan di peramban. Menghapus data situs atau membuka aplikasi di peramban lain akan memulai dari kondisi awal.',
  },
];

export function HowItWorksPage() {
  useDocumentTitle('Cara Kerja');
  return (
    <div className="container-app py-12">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
          <RevealText text="Cara kerja SIPAS-UMKM" />
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Alur dari pendaftaran toko sampai laporan penjualan, dirancang mengikuti proses bisnis UMKM
          dan kebutuhan verifikasi admin.
        </p>
      </div>

      <Stagger className="mt-10 grid gap-4 sm:grid-cols-2">
        {steps.map((step, index) => (
          <StaggerItem key={step.title} className="h-full">
            <div className="h-full rounded-2xl border border-border bg-surface p-5">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-white">
                  <step.icon className="size-5" />
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Langkah {index + 1}</span>
              </div>
              <p className="mt-3 font-semibold text-navy">{step.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </div>
          </StaggerItem>
        ))}
      </Stagger>

      <Reveal>
      <div className="mt-10 rounded-2xl border border-border bg-surface p-6">
        <div className="flex items-center gap-2">
          <BadgeCheck className="size-5 text-primary" />
          <h2 className="text-lg font-bold text-navy">Peran dan hak akses</h2>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {[
            { role: 'Pelanggan', desc: 'Menjelajah katalog, memesan, mengunggah bukti bayar, melacak pesanan, dan mengunduh struk.' },
            { role: 'Pemilik UMKM', desc: 'Mengelola profil, produk, stok, promo, pesanan, verifikasi pembayaran, dan laporan.' },
            { role: 'Admin Platform', desc: 'Memverifikasi toko, mengelola kategori, menangani keluhan, dan membekukan akun bermasalah.' },
          ].map((item) => (
            <div key={item.role} className="rounded-xl bg-canvas p-4">
              <p className="text-sm font-semibold text-navy">{item.role}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
      </Reveal>

      <div className="mt-10">
        <SectionHeading eyebrow="FAQ" title="Pertanyaan yang sering diajukan" align="left" />
        <Stagger className="mt-4 space-y-2">
          {faqs.map((faq) => (
            <StaggerItem key={faq.q}>
              <details className="group rounded-xl border border-border bg-surface p-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-navy">
                  {faq.q}
                  <CheckCircle2 className="size-4 shrink-0 text-primary transition-transform group-open:rotate-45" />
                </summary>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{faq.a}</p>
              </details>
            </StaggerItem>
          ))}
        </Stagger>
      </div>

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <LinkButton to="/daftar">Daftarkan Toko</LinkButton>
        <LinkButton to="/katalog" variant="outline">Jelajahi Katalog</LinkButton>
      </div>
    </div>
  );
}
