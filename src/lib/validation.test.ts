import { describe, expect, it } from 'vitest';
import {
  categorySchema,
  checkoutSchema,
  complaintSchema,
  loginSchema,
  productSchema,
  promoSchema,
  registerSchema,
  rejectionSchema,
} from '@/lib/validation';

describe('loginSchema', () => {
  it('menerima email dan kata sandi', () => {
    expect(loginSchema.safeParse({ identifier: 'merchant@sipas.demo', password: 'merchant123' }).success).toBe(true);
  });

  it('menolak kolom kosong', () => {
    expect(loginSchema.safeParse({ identifier: '', password: '' }).success).toBe(false);
  });
});

describe('registerSchema', () => {
  const base = {
    ownerName: 'Ayu Prameswari',
    email: 'ayu@example.com',
    phone: '081234567890',
    password: 'rahasia123',
    confirmPassword: 'rahasia123',
    storeName: 'Dapur Berkah',
    address: 'Jl. Kaliurang KM 5 No. 18, Sleman',
    city: 'Sleman',
    province: 'DI Yogyakarta',
    postalCode: '55284',
    description: 'Masakan rumahan dan camilan khas Yogyakarta.',
    operatingHours: 'Senin-Sabtu, 08.00-20.00 WIB',
    legalityType: 'NIB' as const,
    legalityNumber: 'NIB-2024-0098123',
    storePhoto: 'data:image/png;base64,xxx',
    bankName: 'BCA',
    accountNumber: '1234567890',
    accountHolder: 'Ayu Prameswari',
  };

  it('menerima data pendaftaran yang lengkap', () => {
    expect(registerSchema.safeParse(base).success).toBe(true);
  });

  it('menolak konfirmasi kata sandi berbeda', () => {
    const result = registerSchema.safeParse({ ...base, confirmPassword: 'berbeda123' });
    expect(result.success).toBe(false);
  });

  it('menolak nomor WhatsApp tidak valid', () => {
    expect(registerSchema.safeParse({ ...base, phone: '12345' }).success).toBe(false);
  });

  it('menolak kode pos bukan lima digit', () => {
    expect(registerSchema.safeParse({ ...base, postalCode: '5528' }).success).toBe(false);
  });
});

describe('productSchema', () => {
  const base = {
    name: 'Nasi Goreng',
    categoryId: 'cat_kuliner',
    price: '25000',
    stock: '10',
    minStock: '5',
    description: 'Nasi goreng dengan telur dan ayam.',
    image: 'data:image/png;base64,xxx',
    isActive: true,
  };

  it('mengubah harga dan stok menjadi angka', () => {
    const result = productSchema.safeParse(base);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.price).toBe(25_000);
      expect(result.data.stock).toBe(10);
    }
  });

  it('menolak harga nol dan stok negatif', () => {
    expect(productSchema.safeParse({ ...base, price: 0 }).success).toBe(false);
    expect(productSchema.safeParse({ ...base, stock: -1 }).success).toBe(false);
  });

  it('menolak status aktif yang hilang', () => {
    const { isActive: _isActive, ...withoutActive } = base;
    expect(productSchema.safeParse(withoutActive).success).toBe(false);
  });
});

describe('promoSchema', () => {
  const base = {
    code: 'HEMAT10',
    type: 'percentage' as const,
    value: 10,
    minTransaction: 50_000,
    quota: 10,
    startDate: '2026-06-01',
    endDate: '2026-06-30',
    isActive: true,
  };

  it('menerima promo persentase yang benar', () => {
    expect(promoSchema.safeParse(base).success).toBe(true);
  });

  it('menolak tanggal berakhir sebelum mulai', () => {
    expect(promoSchema.safeParse({ ...base, endDate: '2026-05-01' }).success).toBe(false);
  });

  it('menolak persentase di atas 100', () => {
    expect(promoSchema.safeParse({ ...base, value: 150 }).success).toBe(false);
  });

  it('menolak nominal melebihi minimum transaksi', () => {
    expect(
      promoSchema.safeParse({ ...base, type: 'fixed', value: 60_000, minTransaction: 50_000 }).success,
    ).toBe(false);
  });

  it('menolak kode dengan spasi atau simbol', () => {
    expect(promoSchema.safeParse({ ...base, code: 'HEMAT 10' }).success).toBe(false);
    expect(promoSchema.safeParse({ ...base, code: 'HEMAT-10' }).success).toBe(false);
  });
});

describe('categorySchema', () => {
  it('menerima kategori valid', () => {
    expect(categorySchema.safeParse({ name: 'Kuliner', description: 'Makanan', isActive: true }).success).toBe(true);
  });

  it('menolak nama terlalu pendek', () => {
    expect(categorySchema.safeParse({ name: 'A', description: '', isActive: true }).success).toBe(false);
  });
});

describe('checkoutSchema', () => {
  it('menerima data pemesan valid', () => {
    expect(
      checkoutSchema.safeParse({
        customerName: 'Rina Kusuma',
        customerWhatsapp: '081298761234',
        customerAddress: 'Jl. Kaliurang KM 5, Sleman, DIY',
        promoCode: '',
      }).success,
    ).toBe(true);
  });

  it('menolak alamat terlalu pendek', () => {
    expect(
      checkoutSchema.safeParse({
        customerName: 'Rina Kusuma',
        customerWhatsapp: '081298761234',
        customerAddress: 'Jl. A',
        promoCode: '',
      }).success,
    ).toBe(false);
  });
});

describe('complaintSchema', () => {
  it('menolak uraian terlalu pendek', () => {
    expect(
      complaintSchema.safeParse({
        reporterName: 'Rina Kusuma',
        whatsapp: '081298761234',
        priority: 'high',
        description: 'Pesanan telat',
      }).success,
    ).toBe(false);
  });
});

describe('rejectionSchema', () => {
  it('mewajibkan alasan minimal lima karakter', () => {
    expect(rejectionSchema.safeParse({ reason: 'no' }).success).toBe(false);
    expect(rejectionSchema.safeParse({ reason: 'Nominal tidak sesuai.' }).success).toBe(true);
  });
});
