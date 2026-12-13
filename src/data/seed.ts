import { addDays, addHours, subDays, subHours, subMinutes } from 'date-fns';
import type {
  AppNotification,
  AuditLog,
  Category,
  Complaint,
  MerchantProfile,
  MerchantVerification,
  Order,
  OrderItem,
  Payment,
  Product,
  PromoCode,
  PromoUsage,
  User,
} from '@/types';
import { DEFAULT_CATEGORIES } from '@/lib/constants';
import { generateInvoice } from '@/lib/invoice';
import { formatDateTime } from '@/lib/utils';

const unsplash = (id: string, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=70`;

const storePhotos = {
  berkah: unsplash('photo-1555396273-367ea4eb4db5', 1200),
  tenun: unsplash('photo-1441986300917-64674bd600d8', 1200),
  kriya: unsplash('photo-1528698827591-e19ccd7bc23d', 1200),
  kopi: unsplash('photo-1501339847302-ac426a4a7cbb', 1200),
  frozen: unsplash('photo-1604719312566-8912e9227c6a', 1200),
};

/** QRIS simulasi: pola kotak deterministik, bukan kode QRIS sungguhan. */
export function createDemoQris(label: string): string {
  const grid = 21;
  const cell = 8;
  const padding = 14;
  const size = grid * cell + padding * 2;
  let seed = 7;
  const random = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  let cells = '';
  for (let row = 0; row < grid; row += 1) {
    for (let col = 0; col < grid; col += 1) {
      const finder =
        (row < 6 && col < 6) || (row < 6 && col > grid - 7) || (row > grid - 7 && col < 6);
      const border =
        ((row < 6 && col < 6) || (row < 6 && col > grid - 7) || (row > grid - 7 && col < 6)) &&
        (row === 0 || row === 5 || col === 0 || col === 5 || row === grid - 1 || row === grid - 6 || col === grid - 1 || col === grid - 6);
      if (border || (!finder && random() > 0.55)) {
        cells += `<rect x="${padding + col * cell}" y="${padding + row * cell}" width="${cell}" height="${cell}" fill="#14213D"/>`;
      }
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size + 46}" viewBox="0 0 ${size} ${size + 46}">
    <rect width="${size}" height="${size + 46}" fill="#ffffff"/>
    <rect width="${size}" height="34" fill="#3157D5"/>
    <text x="${size / 2}" y="23" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="bold" fill="#ffffff">QRIS DEMO</text>
    ${cells}
    <text x="${size / 2}" y="${size + 22}" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" fill="#64708c">${label}</text>
    <text x="${size / 2}" y="${size + 38}" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" fill="#dc2626">SIMULASI - BUKAN PEMBAYARAN NYATA</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/** Bukti transfer simulasi untuk data demo. */
export function createDemoProof(params: {
  bank: string;
  amount: number;
  date: string;
  reference: string;
  status?: 'BERHASIL' | 'DITOLAK';
}): string {
  const status = params.status ?? 'BERHASIL';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="560" viewBox="0 0 420 560">
    <rect width="420" height="560" fill="#F7F8FC"/>
    <rect x="24" y="24" width="372" height="512" rx="18" fill="#ffffff" stroke="#e3e8f4"/>
    <rect x="24" y="24" width="372" height="92" rx="18" fill="#3157D5"/>
    <text x="48" y="66" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#ffffff">Transfer ${params.bank}</text>
    <text x="48" y="92" font-family="Arial, sans-serif" font-size="12" fill="#dde5ff">SIPAS-UMKM · Mode Demonstrasi</text>
    <text x="48" y="160" font-family="Arial, sans-serif" font-size="12" fill="#64708c">Nominal transfer</text>
    <text x="48" y="192" font-family="Arial, sans-serif" font-size="26" font-weight="bold" fill="#14213d">Rp ${params.amount.toLocaleString('id-ID')}</text>
    <line x1="48" y1="222" x2="372" y2="222" stroke="#e3e8f4" stroke-dasharray="4 4"/>
    <text x="48" y="252" font-family="Arial, sans-serif" font-size="12" fill="#64708c">Tanggal transaksi</text>
    <text x="48" y="274" font-family="Arial, sans-serif" font-size="14" fill="#14213d">${params.date}</text>
    <text x="48" y="312" font-family="Arial, sans-serif" font-size="12" fill="#64708c">Nomor referensi</text>
    <text x="48" y="334" font-family="Arial, sans-serif" font-size="14" fill="#14213d">${params.reference}</text>
    <text x="48" y="372" font-family="Arial, sans-serif" font-size="12" fill="#64708c">Status</text>
    <rect x="48" y="386" width="98" height="30" rx="15" fill="${status === 'BERHASIL' ? '#ecfdf3' : '#fef2f2'}"/>
    <text x="97" y="406" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="${status === 'BERHASIL' ? '#16a34a' : '#dc2626'}">${status}</text>
    <line x1="48" y1="440" x2="372" y2="440" stroke="#e3e8f4" stroke-dasharray="4 4"/>
    <text x="48" y="468" font-family="Arial, sans-serif" font-size="11" fill="#dc2626">Dokumen simulasi akademik.</text>
    <text x="48" y="486" font-family="Arial, sans-serif" font-size="11" fill="#dc2626">Bukan bukti transaksi keuangan nyata.</text>
    <text x="48" y="512" font-family="Arial, sans-serif" font-size="10" fill="#64708c">Dibuat otomatis oleh SIPAS-UMKM</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const random = mulberry32(20260613);
const pick = <T,>(items: T[]): T => items[Math.floor(random() * items.length)];
const randomInt = (min: number, max: number) => Math.floor(random() * (max - min + 1)) + min;

// Hash bcrypt (cost 8) untuk akun demo. Dihitung sekali saat pengembangan agar
// pemuatan pertama tidak menunggu proses hashing; pendaftaran baru tetap di-hash saat runtime.
const DEMO_HASH = {
  merchant: '$2b$08$/WZnvuVJoZ5c5yFOFeeSWeV2KhgpMiUFn81Mh9xtBYjC2wRoDMssa',
  admin: '$2b$08$hwidTS4.J8g5tUxpc.TkHuykyLFdHk3XAMOc5Sq5FrCfyxZece.bO',
  pending: '$2b$08$pYzuUySTFxtF.IYFI.NbhO8p8ICeba69TC0GMci.FPREK/zhwrvRa',
  frozen: '$2b$08$s6/Ok8/Lz8Utoytqo9S8wOQw.C8MEltgsjT2dw9CAOdXwEDl1Vx9e',
};

export interface SeedData {
  users: User[];
  merchants: MerchantProfile[];
  verifications: MerchantVerification[];
  categories: Category[];
  products: Product[];
  promos: PromoCode[];
  promoUsages: PromoUsage[];
  orders: Order[];
  orderItems: OrderItem[];
  payments: Payment[];
  complaints: Complaint[];
  notifications: AppNotification[];
  auditLogs: AuditLog[];
}

export function createSeedData(): SeedData {
  const now = new Date();
  const at = (hoursAgo: number) => new Date(now.getTime() - hoursAgo * 3600_000).toISOString();
  const createdAt = at(24 * 120);

  const users: User[] = [
    {
      id: 'usr_merchant',
      name: 'Ayu Prameswari',
      email: 'merchant@sipas.demo',
      phone: '081234567801',
      passwordHash: DEMO_HASH.merchant,
      role: 'merchant',
      createdAt,
    },
    {
      id: 'usr_admin',
      name: 'Raka Pratama',
      email: 'admin@sipas.demo',
      phone: '081234567802',
      passwordHash: DEMO_HASH.admin,
      role: 'admin',
      createdAt,
    },
    {
      id: 'usr_pending',
      name: 'Dewi Lestari',
      email: 'pending@sipas.demo',
      phone: '081234567803',
      passwordHash: DEMO_HASH.pending,
      role: 'merchant',
      createdAt: at(24 * 3),
    },
    {
      id: 'usr_frozen',
      name: 'Bambang Sutrisno',
      email: 'frozen@sipas.demo',
      phone: '081234567804',
      passwordHash: DEMO_HASH.frozen,
      role: 'merchant',
      createdAt: at(24 * 90),
    },
  ];

  const merchants: MerchantProfile[] = [
    {
      id: 'mch_berkah',
      userId: 'usr_merchant',
      storeName: 'Dapur Berkah',
      slug: 'dapur-berkah',
      ownerName: 'Ayu Prameswari',
      phone: '081234567801',
      email: 'merchant@sipas.demo',
      address: 'Jl. Kaliurang KM 5 No. 18, Sinduadi, Mlati',
      city: 'Sleman',
      province: 'DI Yogyakarta',
      postalCode: '55284',
      description:
        'Dapur Berkah menyajikan masakan rumahan, kopi lokal, dan camilan khas Yogyakarta. Semua produk dibuat harian dengan bahan segar dari pasar lokal.',
      operatingHours: 'Senin–Sabtu, 08.00–20.00 WIB',
      legalityType: 'NIB',
      legalityNumber: 'NIB-2024-0098123',
      storePhoto: storePhotos.berkah,
      payment: {
        bankName: 'BCA',
        accountNumber: '1234567890',
        accountHolder: 'Ayu Prameswari',
        qrisImage: createDemoQris('Dapur Berkah'),
      },
      status: 'verified',
      createdAt,
      updatedAt: at(24 * 20),
    },
    {
      id: 'mch_tenun',
      userId: 'usr_tenun',
      storeName: 'Tenun Ayu',
      slug: 'tenun-ayu',
      ownerName: 'Sri Wahyuni',
      phone: '081234567805',
      email: 'tenun@sipas.demo',
      address: 'Jl. Slamet Riyadi No. 102, Laweyan',
      city: 'Surakarta',
      province: 'Jawa Tengah',
      postalCode: '57142',
      description:
        'Tenun Ayu memproduksi kain tenun, batik tulis, dan aksesori fashion buatan pengrajin lokal Solo dengan pewarna alami.',
      operatingHours: 'Senin–Sabtu, 09.00–17.00 WIB',
      legalityType: 'NIB',
      legalityNumber: 'NIB-2023-7712034',
      storePhoto: storePhotos.tenun,
      payment: {
        bankName: 'BRI',
        accountNumber: '0021012345678',
        accountHolder: 'Sri Wahyuni',
        qrisImage: createDemoQris('Tenun Ayu'),
      },
      status: 'verified',
      createdAt: at(24 * 110),
      updatedAt: at(24 * 30),
    },
    {
      id: 'mch_kriya',
      userId: 'usr_kriya',
      storeName: 'Kriya Kayu Nusantara',
      slug: 'kriya-kayu-nusantara',
      ownerName: 'Joko Susilo',
      phone: '081234567806',
      email: 'kriya@sipas.demo',
      address: 'Jl. Raya Jepara–Kudus KM 8, Bawu',
      city: 'Jepara',
      province: 'Jawa Tengah',
      postalCode: '59453',
      description:
        'Kerajinan kayu dan rotan buatan pengrajin Jepara: vas, lampu meja, piring ukir, hingga aksesori etnik.',
      operatingHours: 'Setiap hari, 08.00–18.00 WIB',
      legalityType: 'NPWP',
      legalityNumber: 'NPWP-09.254.123.4-506.000',
      storePhoto: storePhotos.kriya,
      payment: {
        bankName: 'Mandiri',
        accountNumber: '1370012345678',
        accountHolder: 'Joko Susilo',
      },
      status: 'verified',
      createdAt: at(24 * 80),
      updatedAt: at(24 * 10),
    },
    {
      id: 'mch_pending',
      userId: 'usr_pending',
      storeName: 'Kopi Rakyat',
      slug: 'kopi-rakyat',
      ownerName: 'Dewi Lestari',
      phone: '081234567803',
      email: 'pending@sipas.demo',
      address: 'Jl. Godean KM 3 No. 45, Sidoarum',
      city: 'Sleman',
      province: 'DI Yogyakarta',
      postalCode: '55564',
      description: 'Kedai kopi rakyat dengan biji kopi robusta dan arabika dari petani Merapi.',
      operatingHours: 'Senin–Minggu, 07.00–22.00 WIB',
      legalityType: 'SKU',
      legalityNumber: 'SKU-2026-004571',
      storePhoto: storePhotos.kopi,
      payment: {
        bankName: 'BSI',
        accountNumber: '7212345678',
        accountHolder: 'Dewi Lestari',
      },
      status: 'pending',
      createdAt: at(24 * 3),
      updatedAt: at(24 * 3),
    },
    {
      id: 'mch_frozen',
      userId: 'usr_frozen',
      storeName: 'Sumber Rejeki',
      slug: 'sumber-rejeki',
      ownerName: 'Bambang Sutrisno',
      phone: '081234567804',
      email: 'frozen@sipas.demo',
      address: 'Jl. Magelang KM 7 No. 2, Sinduadi',
      city: 'Sleman',
      province: 'DI Yogyakarta',
      postalCode: '55285',
      description: 'Toko kelontong dan sembako.',
      operatingHours: 'Setiap hari, 06.00–21.00 WIB',
      legalityType: 'Lainnya',
      legalityNumber: 'IZIN-2022-1198',
      storePhoto: storePhotos.frozen,
      payment: {
        bankName: 'BNI',
        accountNumber: '0123456789',
        accountHolder: 'Bambang Sutrisno',
      },
      status: 'suspended',
      suspendedReason: 'Terbukti melakukan pelanggaran: pesanan tidak dikirim setelah pembayaran diverifikasi.',
      createdAt: at(24 * 90),
      updatedAt: at(24 * 8),
    },
  ];

  const verifications: MerchantVerification[] = [
    {
      id: 'ver_berkah',
      merchantId: 'mch_berkah',
      submittedAt: createdAt,
      status: 'approved',
      reviewedAt: at(24 * 119),
      reviewedBy: 'usr_admin',
      reviewerName: 'Raka Pratama',
      note: 'Dokumen legalitas dan foto tempat usaha sesuai.',
    },
    {
      id: 'ver_tenun',
      merchantId: 'mch_tenun',
      submittedAt: at(24 * 110),
      status: 'approved',
      reviewedAt: at(24 * 109),
      reviewedBy: 'usr_admin',
      reviewerName: 'Raka Pratama',
      note: 'Toko pengrajin terverifikasi.',
    },
    {
      id: 'ver_kriya',
      merchantId: 'mch_kriya',
      submittedAt: at(24 * 80),
      status: 'approved',
      reviewedAt: at(24 * 79),
      reviewedBy: 'usr_admin',
      reviewerName: 'Raka Pratama',
    },
    {
      id: 'ver_pending',
      merchantId: 'mch_pending',
      submittedAt: at(24 * 3),
      status: 'pending',
    },
    {
      id: 'ver_frozen',
      merchantId: 'mch_frozen',
      submittedAt: at(24 * 90),
      status: 'approved',
      reviewedAt: at(24 * 89),
      reviewedBy: 'usr_admin',
      reviewerName: 'Raka Pratama',
      note: 'Dokumen awal lengkap.',
    },
  ];

  const categories: Category[] = DEFAULT_CATEGORIES.map((category) => ({
    ...category,
    createdAt,
    updatedAt: createdAt,
  }));

  const productDefinitions: Array<{
    id: string;
    merchantId: string;
    categoryId: string;
    name: string;
    price: number;
    stock: number;
    minStock: number;
    description: string;
    image: string;
  }> = [
    {
      id: 'prd_nasgor',
      merchantId: 'mch_berkah',
      categoryId: 'cat_kuliner',
      name: 'Nasi Goreng Kampung',
      price: 25000,
      stock: 42,
      minStock: 10,
      description: 'Nasi goreng dengan telur, ayam suwir, dan sambal terasi khas Dapur Berkah. Porsi mengenyangkan.',
      image: unsplash('photo-1512058564366-18510be2db19'),
    },
    {
      id: 'prd_geprek',
      merchantId: 'mch_berkah',
      categoryId: 'cat_kuliner',
      name: 'Ayam Geprek Sambal Bawang',
      price: 22000,
      stock: 28,
      minStock: 8,
      description: 'Ayam krispi digeprek dengan sambal bawang pedas, disajikan bersama nasi hangat dan lalapan.',
      image: unsplash('photo-1562967914-608f82629710'),
    },
    {
      id: 'prd_kopi',
      merchantId: 'mch_berkah',
      categoryId: 'cat_kuliner',
      name: 'Kopi Arabika Gayo 250g',
      price: 65000,
      stock: 18,
      minStock: 5,
      description: 'Biji kopi arabika Gayo sangrai medium, aroma cokelat dan jeruk. Dikemas 250 gram.',
      image: unsplash('photo-1447933601403-0c6688de566e'),
    },
    {
      id: 'prd_brownies',
      merchantId: 'mch_berkah',
      categoryId: 'cat_kuliner',
      name: 'Brownies Cokelat Fudgy',
      price: 45000,
      stock: 14,
      minStock: 5,
      description: 'Brownies panggang cokelat pekat bertekstur fudgy, satu loyang 20x10 cm. Cocok untuk hampers.',
      image: unsplash('photo-1606313564200-e75d5e30476c'),
    },
    {
      id: 'prd_sambal',
      merchantId: 'mch_berkah',
      categoryId: 'cat_kuliner',
      name: 'Sambal Bawang Botol',
      price: 28000,
      stock: 6,
      minStock: 10,
      description: 'Sambal bawang pedas gurih dalam botol 150 ml. Tahan 2 minggu di kulkas.',
      image: unsplash('photo-1596040033229-a9821ebd058d'),
    },
    {
      id: 'prd_keripik',
      merchantId: 'mch_berkah',
      categoryId: 'cat_kuliner',
      name: 'Keripik Pisang Cokelat',
      price: 18000,
      stock: 55,
      minStock: 10,
      description: 'Keripik pisang renyah dengan lapisan cokelat manis, kemasan 200 gram.',
      image: unsplash('photo-1566478989037-eec170784d0b'),
    },
    {
      id: 'prd_kue',
      merchantId: 'mch_berkah',
      categoryId: 'cat_kuliner',
      name: 'Paket Kue Kering Lebaran',
      price: 85000,
      stock: 9,
      minStock: 4,
      description: 'Paket 4 toples kue kering: nastar, kastengel, putri salju, dan sagu keju.',
      image: unsplash('photo-1558961363-fa8fdf82db35'),
    },
    {
      id: 'prd_eskopi',
      merchantId: 'mch_berkah',
      categoryId: 'cat_kuliner',
      name: 'Es Kopi Susu Gula Aren',
      price: 18000,
      stock: 0,
      minStock: 6,
      description: 'Es kopi susu dengan gula aren asli, tersedia dingin. Sedang habis, menunggu produksi berikutnya.',
      image: unsplash('photo-1461023058943-07fcbe16d735'),
    },
    {
      id: 'prd_batik',
      merchantId: 'mch_tenun',
      categoryId: 'cat_fashion',
      name: 'Kemeja Batik Parang',
      price: 185000,
      stock: 14,
      minStock: 4,
      description: 'Kemeja batik cap motif parang, bahan katun primisima. Tersedia ukuran M, L, XL.',
      image: unsplash('photo-1596755094514-f87e34085b2c'),
    },
    {
      id: 'prd_selendang',
      merchantId: 'mch_tenun',
      categoryId: 'cat_fashion',
      name: 'Selendang Tenun Lurik',
      price: 120000,
      stock: 10,
      minStock: 3,
      description: 'Selendang tenun lurik pewarna alami, panjang 180 cm. Cocok untuk acara adat maupun sehari-hari.',
      image: unsplash('photo-1601924994987-69e26d50dc26'),
    },
    {
      id: 'prd_tas',
      merchantId: 'mch_tenun',
      categoryId: 'cat_kerajinan',
      name: 'Tas Rotan Bulat',
      price: 95000,
      stock: 8,
      minStock: 3,
      description: 'Tas rotan bundar anyaman tangan dengan lining kain batik, diameter 24 cm.',
      image: unsplash('photo-1590874103328-eac38a683ce7'),
    },
    {
      id: 'prd_kaos',
      merchantId: 'mch_tenun',
      categoryId: 'cat_fashion',
      name: 'Kaos Katun Premium',
      price: 75000,
      stock: 30,
      minStock: 6,
      description: 'Kaos katun combed 30s dengan sablon manual motif budaya lokal. Tersedia semua ukuran.',
      image: unsplash('photo-1521572163474-6864f9cf17ab'),
    },
    {
      id: 'prd_vas',
      merchantId: 'mch_kriya',
      categoryId: 'cat_kerajinan',
      name: 'Vas Keramik Handmade',
      price: 88000,
      stock: 7,
      minStock: 3,
      description: 'Vas keramik bakar buatan tangan, tinggi 20 cm. Setiap produk memiliki karakter unik.',
      image: unsplash('photo-1578749556568-bc2c40e68b61'),
    },
    {
      id: 'prd_lampu',
      merchantId: 'mch_kriya',
      categoryId: 'cat_kerajinan',
      name: 'Lampu Meja Rotan',
      price: 150000,
      stock: 5,
      minStock: 2,
      description: 'Lampu meja anyaman rotan dengan cahaya hangat, tinggi 32 cm. Termasuk fitting E27.',
      image: unsplash('photo-1513506003901-1e6a229e2d15'),
    },
    {
      id: 'prd_gelang',
      merchantId: 'mch_kriya',
      categoryId: 'cat_kerajinan',
      name: 'Gelang Manik Etnik',
      price: 35000,
      stock: 24,
      minStock: 5,
      description: 'Gelang manik-manik etnik dengan kombinasi warna earth tone, panjang dapat disesuaikan.',
      image: unsplash('photo-1611652022419-a9419f74343d'),
    },
    {
      id: 'prd_piring',
      merchantId: 'mch_kriya',
      categoryId: 'cat_kerajinan',
      name: 'Piring Kayu Ukir',
      price: 65000,
      stock: 11,
      minStock: 4,
      description: 'Piring kayu jati ukir motif daun, diameter 22 cm. Finishing food grade.',
      image: unsplash('photo-1584589167171-541ce45f1eea'),
    },
    {
      id: 'prd_kopi_rakyat',
      merchantId: 'mch_pending',
      categoryId: 'cat_kuliner',
      name: 'Kopi Robusta Merapi 200g',
      price: 48000,
      stock: 20,
      minStock: 5,
      description: 'Kopi robusta dari lereng Merapi, sangrai dark. Menunggu verifikasi toko.',
      image: unsplash('photo-1509042239860-f550ce710b93'),
    },
    {
      id: 'prd_kopi_tubruk',
      merchantId: 'mch_pending',
      categoryId: 'cat_kuliner',
      name: 'Kopi Tubruk Gula Batu',
      price: 15000,
      stock: 35,
      minStock: 8,
      description: 'Kopi tubruk tradisional dengan gula batu, diseduh segar.',
      image: unsplash('photo-1495474472287-4d71bcdd2085'),
    },
    {
      id: 'prd_sembako',
      merchantId: 'mch_frozen',
      categoryId: 'cat_pertanian',
      name: 'Beras Pandan Wangi 5kg',
      price: 72000,
      stock: 15,
      minStock: 5,
      description: 'Beras pandan wangi premium kemasan 5 kg.',
      image: unsplash('photo-1586201375761-83865001e31c'),
    },
    {
      id: 'prd_gula',
      merchantId: 'mch_frozen',
      categoryId: 'cat_pertanian',
      name: 'Gula Aren Cair 500ml',
      price: 32000,
      stock: 12,
      minStock: 4,
      description: 'Gula aren cair murni tanpa pengawet, kemasan 500 ml.',
      image: unsplash('photo-1587049352846-4a222e784d38'),
    },
  ];

  const products: Product[] = productDefinitions.map((product) => ({
    ...product,
    isActive: true,
    createdAt,
    updatedAt: at(24 * 7),
  }));

  const promos: PromoCode[] = [
    {
      id: 'prm_hemat10',
      merchantId: 'mch_berkah',
      code: 'HEMAT10',
      type: 'percentage',
      value: 10,
      minTransaction: 50000,
      quota: 50,
      startDate: subDays(now, 20).toISOString(),
      endDate: addDays(now, 40).toISOString(),
      isActive: true,
      createdAt: subDays(now, 20).toISOString(),
      updatedAt: subDays(now, 20).toISOString(),
    },
    {
      id: 'prm_kopi5',
      merchantId: 'mch_berkah',
      code: 'KOPI5',
      type: 'fixed',
      value: 5000,
      minTransaction: 30000,
      quota: 20,
      startDate: subDays(now, 10).toISOString(),
      endDate: addDays(now, 25).toISOString(),
      isActive: true,
      createdAt: subDays(now, 10).toISOString(),
      updatedAt: subDays(now, 10).toISOString(),
    },
    {
      id: 'prm_akhirbulan',
      merchantId: 'mch_berkah',
      code: 'AKHIRBULAN',
      type: 'percentage',
      value: 15,
      minTransaction: 100000,
      quota: 30,
      startDate: subDays(now, 60).toISOString(),
      endDate: subDays(now, 5).toISOString(),
      isActive: true,
      createdAt: subDays(now, 60).toISOString(),
      updatedAt: subDays(now, 60).toISOString(),
    },
    {
      id: 'prm_nonaktif',
      merchantId: 'mch_berkah',
      code: 'PROMOLAMA',
      type: 'fixed',
      value: 10000,
      minTransaction: 60000,
      quota: 10,
      startDate: subDays(now, 30).toISOString(),
      endDate: addDays(now, 30).toISOString(),
      isActive: false,
      createdAt: subDays(now, 30).toISOString(),
      updatedAt: subDays(now, 12).toISOString(),
    },
    {
      id: 'prm_tenun',
      merchantId: 'mch_tenun',
      code: 'TENUN15',
      type: 'percentage',
      value: 15,
      minTransaction: 150000,
      quota: 25,
      startDate: subDays(now, 5).toISOString(),
      endDate: addDays(now, 30).toISOString(),
      isActive: true,
      createdAt: subDays(now, 5).toISOString(),
      updatedAt: subDays(now, 5).toISOString(),
    },
    {
      id: 'prm_kriya',
      merchantId: 'mch_kriya',
      code: 'KRIYA20',
      type: 'fixed',
      value: 20000,
      minTransaction: 100000,
      quota: 15,
      startDate: subDays(now, 15).toISOString(),
      endDate: addDays(now, 15).toISOString(),
      isActive: true,
      createdAt: subDays(now, 15).toISOString(),
      updatedAt: subDays(now, 15).toISOString(),
    },
  ];

  const orders: Order[] = [];
  const orderItems: OrderItem[] = [];
  const payments: Payment[] = [];
  const promoUsages: PromoUsage[] = [];

  const customers = [
    { name: 'Rina Kusuma', wa: '081298761234', address: 'Jl. Merapi No. 12, Sleman, DI Yogyakarta' },
    { name: 'Dimas Prakoso', wa: '081377889900', address: 'Jl. Sisingamangaraja No. 8, Yogyakarta' },
    { name: 'Sari Melati', wa: '082133445566', address: 'Jl. Godean KM 4, Sleman, DI Yogyakarta' },
    { name: 'Bagas Wirawan', wa: '085712349876', address: 'Jl. Magelang KM 6, Sleman, DI Yogyakarta' },
    { name: 'Nadia Safitri', wa: '081945678123', address: 'Jl. Kaliurang KM 9, Sleman, DI Yogyakarta' },
    { name: 'Yoga Pratama', wa: '087812345678', address: 'Jl. Solo KM 7, Yogyakarta' },
    { name: 'Intan Permata', wa: '081222334455', address: 'Jl. Parangtritis No. 21, Bantul' },
    { name: 'Fajar Nugroho', wa: '089612345789', address: 'Jl. Wates KM 3, Yogyakarta' },
  ];

  const invoices: string[] = [];

  const merchantProducts = (merchantId: string) => products.filter((product) => product.merchantId === merchantId);

  interface SeedOrderParams {
    merchantId: string;
    status: Order['status'];
    hoursAgo: number;
    priceBasis?: number;
    promo?: PromoCode;
    paymentStatus?: Payment['status'];
    withProof?: boolean;
    rejectionReason?: string;
  }

  function seedOrder(params: SeedOrderParams): Order {
    const pool = merchantProducts(params.merchantId).filter((product) => product.price > 0);
    const itemCount = randomInt(1, 2);
    const chosen: Product[] = [];
    while (chosen.length < itemCount) {
      const candidate = pick(pool);
      if (!chosen.some((product) => product.id === candidate.id)) chosen.push(candidate);
    }
    const created = subMinutes(now, Math.round(params.hoursAgo * 60));
    const invoice = generateInvoice(invoices, created);
    invoices.push(invoice);
    const orderId = `ord_${invoice.slice(4).replace(/-/g, '')}`;

    const lines = chosen.map((product) => {
      const qty = randomInt(1, 2);
      return { product, qty, lineTotal: product.price * qty };
    });
    const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
    const discount = params.promo ? Math.max(0, Math.min(Math.floor((subtotal * params.promo.value) / 100), subtotal)) : 0;
    const total = subtotal - discount;
    const customer = pick(customers);

    const paidAt = new Date(created.getTime() + 2 * 3600_000);
    const processedAt = new Date(paidAt.getTime() + 6 * 3600_000);
    const completedAt = new Date(processedAt.getTime() + 18 * 3600_000);
    const clampFuture = (date: Date) => (date.getTime() > now.getTime() ? new Date(now.getTime() - 30 * 60_000) : date);

    const events: Order['events'] = [
      { at: created.toISOString(), status: 'MENUNGGU_PEMBAYARAN', note: 'Invoice diterbitkan, stok ditahan 24 jam.', actor: 'Sistem' },
    ];

    let paymentStatus: Payment['status'] = 'BELUM_UNGGAH';
    let paidIso: string | undefined;
    let processedIso: string | undefined;
    let completedIso: string | undefined;
    let cancelledIso: string | undefined;

    const isCompleted = params.status === 'PESANAN_SELESAI';
    const isPaid = isCompleted || params.status === 'PEMBAYARAN_BERHASIL' || params.status === 'PESANAN_DIBUAT';

    if (isPaid) {
      const paid = clampFuture(paidAt);
      paidIso = paid.toISOString();
      paymentStatus = 'DISETUJUI';
      events.push({ at: paidIso, status: 'PEMBAYARAN_BERHASIL', note: 'Bukti pembayaran diverifikasi oleh toko.', actor: 'Ayu Prameswari' });
    } else {
      paymentStatus = params.paymentStatus ?? 'BELUM_UNGGAH';
    }

    if (params.status === 'PESANAN_DIBUAT' || isCompleted) {
      const processed = clampFuture(processedAt);
      processedIso = processed.toISOString();
      events.push({ at: processedIso, status: 'PESANAN_DIBUAT', note: 'Pesanan sedang disiapkan.', actor: 'Ayu Prameswari' });
    }
    if (isCompleted) {
      const completed = clampFuture(completedAt);
      completedIso = completed.toISOString();
      events.push({ at: completedIso, status: 'PESANAN_SELESAI', note: 'Pesanan telah diterima pembeli.', actor: 'Ayu Prameswari' });
    }
    if (params.status === 'DIBATALKAN') {
      cancelledIso = new Date(created.getTime() + 3600_000).toISOString();
      paymentStatus = 'BELUM_UNGGAH';
      events.push({ at: cancelledIso, status: 'DIBATALKAN', note: 'Dibatalkan oleh pemilik toko.', actor: 'Ayu Prameswari' });
    }
    if (params.status === 'KEDALUWARSA') {
      cancelledIso = addHours(created, 24).toISOString();
      paymentStatus = 'KEDALUWARSA';
      events.push({ at: cancelledIso, status: 'KEDALUWARSA', note: 'Tidak ada pembayaran sah dalam 24 jam. Stok dilepas.', actor: 'Sistem' });
    }
    if (paymentStatus === 'MENUNGGU_VERIFIKASI') {
      events.push({ at: new Date(created.getTime() + 40 * 60_000).toISOString(), status: 'BUKTI_DIUNGGAH', note: 'Pelanggan mengunggah bukti pembayaran.', actor: 'Pelanggan' });
    }
    if (paymentStatus === 'DITOLAK') {
      events.push({ at: new Date(created.getTime() + 60 * 60_000).toISOString(), status: 'PEMBAYARAN_DITOLAK', note: params.rejectionReason ?? 'Bukti pembayaran tidak valid.', actor: 'Ayu Prameswari' });
    }

    const order: Order = {
      id: orderId,
      invoice,
      merchantId: params.merchantId,
      customerName: customer.name,
      customerWhatsapp: customer.wa,
      customerAddress: customer.address,
      subtotal,
      discount,
      total,
      promoId: params.promo?.id,
      promoCode: params.promo?.code,
      status: params.status,
      paymentStatus,
      createdAt: created.toISOString(),
      expiresAt: addHours(created, 24).toISOString(),
      paidAt: paidIso,
      processedAt: processedIso,
      completedAt: completedIso,
      cancelledAt: cancelledIso,
      rejectionReason: paymentStatus === 'DITOLAK' ? params.rejectionReason : undefined,
      events,
    };
    orders.push(order);

    lines.forEach((line, index) => {
      orderItems.push({
        id: `itm_${orderId}_${index + 1}`,
        orderId,
        productId: line.product.id,
        name: line.product.name,
        price: line.product.price,
        qty: line.qty,
        lineTotal: line.lineTotal,
        image: line.product.image,
      });
    });

    if (params.promo) {
      promoUsages.push({
        id: `use_${orderId}`,
        promoId: params.promo.id,
        orderId,
        merchantId: params.merchantId,
        discount,
        usedAt: created.toISOString(),
      });
    }

    if (isPaid || paymentStatus === 'MENUNGGU_VERIFIKASI' || paymentStatus === 'DITOLAK' || (params.withProof && params.status !== 'KEDALUWARSA')) {
      const merchant = merchants.find((item) => item.id === params.merchantId);
      payments.push({
        id: `pay_${orderId}`,
        orderId,
        method: 'transfer',
        proofImage: createDemoProof({
          bank: merchant?.payment.bankName ?? 'BCA',
          amount: total,
          date: formatDateTime(created.toISOString()),
          reference: orderId.toUpperCase(),
          status: paymentStatus === 'DITOLAK' ? 'DITOLAK' : 'BERHASIL',
        }),
        amount: total,
        status: paymentStatus,
        uploadedAt: new Date(created.getTime() + 40 * 60_000).toISOString(),
        verifiedAt: paidIso,
        verifiedBy: paidIso ? 'Ayu Prameswari' : undefined,
        rejectionReason: order.rejectionReason,
      });
    }

    return order;
  }

  // Riwayat transaksi selesai 90 hari terakhir untuk grafik laporan.
  const berkahPromos = promos.filter((promo) => promo.merchantId === 'mch_berkah' && promo.isActive);
  for (let index = 0; index < 46; index += 1) {
    const daysAgo = Math.floor(Math.pow(random(), 1.35) * 90);
    const hoursAgo = daysAgo * 24 + randomInt(1, 20);
    const usePromo = random() < 0.22;
    seedOrder({
      merchantId: 'mch_berkah',
      status: 'PESANAN_SELESAI',
      hoursAgo,
      promo: usePromo ? pick(berkahPromos) : undefined,
    });
  }
  for (let index = 0; index < 8; index += 1) {
    seedOrder({
      merchantId: 'mch_tenun',
      status: 'PESANAN_SELESAI',
      hoursAgo: randomInt(12, 24 * 55),
    });
  }
  for (let index = 0; index < 6; index += 1) {
    seedOrder({
      merchantId: 'mch_kriya',
      status: 'PESANAN_SELESAI',
      hoursAgo: randomInt(24, 24 * 40),
    });
  }

  // Pesanan aktif dengan beragam status.
  seedOrder({
    merchantId: 'mch_berkah',
    status: 'MENUNGGU_PEMBAYARAN',
    hoursAgo: 2,
    paymentStatus: 'MENUNGGU_VERIFIKASI',
    withProof: true,
  });
  seedOrder({
    merchantId: 'mch_berkah',
    status: 'MENUNGGU_PEMBAYARAN',
    hoursAgo: 5,
    paymentStatus: 'BELUM_UNGGAH',
  });
  seedOrder({
    merchantId: 'mch_berkah',
    status: 'MENUNGGU_PEMBAYARAN',
    hoursAgo: 23,
    paymentStatus: 'BELUM_UNGGAH',
  });
  seedOrder({
    merchantId: 'mch_berkah',
    status: 'MENUNGGU_PEMBAYARAN',
    hoursAgo: 9,
    paymentStatus: 'DITOLAK',
    rejectionReason: 'Nominal transfer kurang Rp 5.000 dari total tagihan. Mohon unggah ulang bukti yang sesuai.',
    withProof: true,
  });
  seedOrder({ merchantId: 'mch_berkah', status: 'PEMBAYARAN_BERHASIL', hoursAgo: 26 });
  seedOrder({ merchantId: 'mch_berkah', status: 'PESANAN_DIBUAT', hoursAgo: 40 });
  seedOrder({ merchantId: 'mch_berkah', status: 'PESANAN_DIBUAT', hoursAgo: 60 });
  seedOrder({ merchantId: 'mch_berkah', status: 'DIBATALKAN', hoursAgo: 30 });
  seedOrder({ merchantId: 'mch_berkah', status: 'KEDALUWARSA', hoursAgo: 50 });
  seedOrder({
    merchantId: 'mch_tenun',
    status: 'MENUNGGU_PEMBAYARAN',
    hoursAgo: 14,
    paymentStatus: 'MENUNGGU_VERIFIKASI',
    withProof: true,
  });

  const sortedOrders = [...orders].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  const notifications: AppNotification[] = [
    {
      id: 'ntf_1',
      role: 'merchant',
      recipientId: 'mch_berkah',
      type: 'payment',
      title: 'Bukti pembayaran baru',
      message: `Pesanan ${sortedOrders.find((order) => order.paymentStatus === 'MENUNGGU_VERIFIKASI')?.invoice ?? ''} menunggu verifikasi pembayaran.`,
      link: '/merchant/pesanan',
      isRead: false,
      createdAt: at(1),
    },
    {
      id: 'ntf_2',
      role: 'merchant',
      recipientId: 'mch_berkah',
      type: 'order',
      title: 'Pesanan baru masuk',
      message: 'Ada pesanan baru yang menunggu pembayaran dari pelanggan.',
      link: '/merchant/pesanan',
      isRead: false,
      createdAt: at(3),
    },
    {
      id: 'ntf_3',
      role: 'merchant',
      recipientId: 'mch_berkah',
      type: 'system',
      title: 'Peringatan stok minimum',
      message: 'Sambal Bawang Botol tersisa 6 unit, di bawah batas minimum 10 unit.',
      link: '/merchant/stok',
      isRead: false,
      createdAt: at(6),
    },
    {
      id: 'ntf_4',
      role: 'merchant',
      recipientId: 'mch_berkah',
      type: 'system',
      title: 'Produk habis',
      message: 'Es Kopi Susu Gula Aren kehabisan stok dan tidak dapat dipesan pelanggan.',
      link: '/merchant/produk',
      isRead: true,
      createdAt: at(9),
    },
    {
      id: 'ntf_5',
      role: 'admin',
      type: 'verification',
      title: 'Pengajuan UMKM baru',
      message: 'Kopi Rakyat mengirim pengajuan verifikasi toko dan menunggu tinjauan.',
      link: '/admin/verifikasi',
      isRead: false,
      createdAt: at(2),
    },
    {
      id: 'ntf_6',
      role: 'admin',
      type: 'complaint',
      title: 'Keluhan pelanggan baru',
      message: 'Tiket keluhan baru terkait pesanan yang belum diterima.',
      link: '/admin/keluhan',
      isRead: false,
      createdAt: at(5),
    },
  ];

  const berkahCompleted = sortedOrders.filter(
    (order) => order.merchantId === 'mch_berkah' && order.status === 'PESANAN_SELESAI',
  );
  const tenunCompleted = sortedOrders.filter(
    (order) => order.merchantId === 'mch_tenun' && order.status === 'PESANAN_SELESAI',
  );

  const complaints: Complaint[] = [
    {
      id: 'cmp_1',
      ticketNo: 'TKT-260612-001',
      invoice: berkahCompleted[0]?.invoice,
      merchantId: 'mch_berkah',
      reporterName: 'Rina Kusuma',
      whatsapp: '081298761234',
      description:
        'Pesanan saya sudah berstatus selesai, tetapi paket belum saya terima. Mohon dibantu pengecekan nomor resi dan konfirmasi ke toko.',
      priority: 'high',
      status: 'open',
      createdAt: at(5),
      updatedAt: at(5),
    },
    {
      id: 'cmp_2',
      ticketNo: 'TKT-260611-002',
      invoice: tenunCompleted[0]?.invoice,
      merchantId: 'mch_tenun',
      reporterName: 'Nadia Safitri',
      whatsapp: '081945678123',
      description:
        'Warna selendang yang diterima sedikit berbeda dari foto. Saya ingin menanyakan kemungkinan penukaran barang.',
      priority: 'medium',
      status: 'waiting',
      createdAt: at(28),
      updatedAt: at(20),
    },
    {
      id: 'cmp_3',
      ticketNo: 'TKT-260610-003',
      invoice: berkahCompleted[1]?.invoice,
      merchantId: 'mch_berkah',
      reporterName: 'Dimas Prakoso',
      whatsapp: '081377889900',
      description: 'Bukti transfer saya ditolak padahal nominal sudah sesuai. Mohon dicek kembali.',
      priority: 'medium',
      status: 'resolved',
      resolution: 'Toko telah memverifikasi ulang bukti transfer dan pesanan diproses. Pelanggan mengonfirmasi pesanan diterima.',
      createdAt: at(52),
      updatedAt: at(30),
      resolvedAt: at(30),
      resolvedBy: 'Raka Pratama',
    },
    {
      id: 'cmp_4',
      ticketNo: 'TKT-260609-004',
      merchantId: 'mch_frozen',
      reporterName: 'Fajar Nugroho',
      whatsapp: '089612345789',
      description:
        'Toko tidak merespons pesan dan pesanan tidak dikirim setelah pembayaran diverifikasi. Mohon ditindaklanjuti.',
      priority: 'high',
      status: 'resolved',
      resolution: 'Toko terbukti melanggar ketentuan platform. Akun dibekukan dan produk disembunyikan dari katalog.',
      createdAt: at(24 * 8),
      updatedAt: at(24 * 8),
      resolvedAt: at(24 * 8),
      resolvedBy: 'Raka Pratama',
    },
  ];

  const auditLogs: AuditLog[] = [
    {
      id: 'log_1',
      actorId: 'usr_admin',
      actorName: 'Raka Pratama',
      action: 'APPROVE_MERCHANT',
      entity: 'merchant',
      entityId: 'mch_kriya',
      description: 'Menyetujui verifikasi toko Kriya Kayu Nusantara.',
      createdAt: at(24 * 79),
    },
    {
      id: 'log_2',
      actorId: 'usr_admin',
      actorName: 'Raka Pratama',
      action: 'APPROVE_MERCHANT',
      entity: 'merchant',
      entityId: 'mch_tenun',
      description: 'Menyetujui verifikasi toko Tenun Ayu.',
      createdAt: at(24 * 109),
    },
    {
      id: 'log_3',
      actorId: 'usr_admin',
      actorName: 'Raka Pratama',
      action: 'SUSPEND_MERCHANT',
      entity: 'merchant',
      entityId: 'mch_frozen',
      description: 'Membekukan akun Sumber Rejeki karena pelanggaran pengiriman.',
      createdAt: at(24 * 8),
    },
    {
      id: 'log_4',
      actorId: 'usr_admin',
      actorName: 'Raka Pratama',
      action: 'RESOLVE_COMPLAINT',
      entity: 'complaint',
      entityId: 'cmp_3',
      description: 'Menandai tiket TKT-260610-003 selesai setelah mediasi.',
      createdAt: at(30),
    },
    {
      id: 'log_5',
      actorId: 'usr_admin',
      actorName: 'Raka Pratama',
      action: 'UPDATE_CATEGORY',
      entity: 'category',
      entityId: 'cat_kecantikan',
      description: 'Memperbarui deskripsi kategori Kecantikan.',
      createdAt: at(24 * 12),
    },
    {
      id: 'log_6',
      actorId: 'usr_admin',
      actorName: 'Raka Pratama',
      action: 'RESOLVE_COMPLAINT',
      entity: 'complaint',
      entityId: 'cmp_4',
      description: 'Menyelesaikan tiket TKT-260609-004 dan membekukan toko terlapor.',
      createdAt: at(24 * 8),
    },
  ];

  return {
    users,
    merchants,
    verifications,
    categories,
    products,
    promos,
    promoUsages,
    orders: sortedOrders,
    orderItems,
    payments,
    complaints,
    notifications,
    auditLogs,
  };
}
