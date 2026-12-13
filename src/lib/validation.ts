import { z } from 'zod';
import { normalizePhone } from '@/lib/utils';

const phoneSchema = z
  .string()
  .min(1, 'Nomor WhatsApp wajib diisi.')
  .refine((value) => /^08[1-9][0-9]{6,11}$/.test(normalizePhone(value)), {
    message: 'Nomor WhatsApp tidak valid. Contoh: 081234567890.',
  });

const emailSchema = z.string().min(1, 'Email wajib diisi.').email('Format email tidak valid.');

const passwordSchema = z
  .string()
  .min(8, 'Kata sandi minimal 8 karakter.')
  .max(64, 'Kata sandi maksimal 64 karakter.');

export const loginSchema = z.object({
  identifier: z.string().min(1, 'Email atau nomor WhatsApp wajib diisi.'),
  password: z.string().min(1, 'Kata sandi wajib diisi.'),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    ownerName: z.string().min(3, 'Nama pemilik minimal 3 karakter.').max(80),
    email: emailSchema,
    phone: phoneSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Konfirmasi kata sandi wajib diisi.'),
    storeName: z.string().min(3, 'Nama usaha minimal 3 karakter.').max(80),
    address: z.string().min(10, 'Alamat lengkap minimal 10 karakter.').max(240),
    city: z.string().min(2, 'Kota/kabupaten wajib diisi.').max(60),
    province: z.string().min(1, 'Provinsi wajib dipilih.'),
    postalCode: z.string().regex(/^[0-9]{5}$/, 'Kode pos harus 5 digit angka.'),
    description: z.string().min(10, 'Deskripsi toko minimal 10 karakter.').max(400),
    operatingHours: z.string().min(3, 'Jam operasional wajib diisi.').max(80),
    legalityType: z.enum(['NIB', 'NPWP', 'SKU', 'Lainnya']),
    legalityNumber: z.string().min(5, 'Nomor legalitas minimal 5 karakter.').max(40),
    storePhoto: z.string().min(1, 'Foto tempat usaha wajib diunggah.'),
    bankName: z.string().min(1, 'Bank tujuan wajib dipilih.'),
    accountNumber: z
      .string()
      .min(6, 'Nomor rekening minimal 6 digit.')
      .max(24)
      .regex(/^[0-9\s-]+$/, 'Nomor rekening hanya boleh angka.'),
    accountHolder: z.string().min(3, 'Nama pemilik rekening wajib diisi.').max(80),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Konfirmasi kata sandi tidak sama.',
  });
export type RegisterValues = z.infer<typeof registerSchema>;

export const productSchema = z.object({
  name: z.string().min(3, 'Nama produk minimal 3 karakter.').max(80),
  categoryId: z.string().min(1, 'Kategori wajib dipilih.'),
  price: z.coerce
    .number({ invalid_type_error: 'Harga harus berupa angka.' })
    .int('Harga harus bilangan bulat.')
    .positive('Harga harus lebih dari 0.')
    .max(1_000_000_000, 'Harga terlalu besar.'),
  stock: z.coerce
    .number({ invalid_type_error: 'Stok harus berupa angka.' })
    .int('Stok harus bilangan bulat.')
    .min(0, 'Stok tidak boleh negatif.')
    .max(1_000_000, 'Jumlah stok terlalu besar.'),
  minStock: z.coerce
    .number({ invalid_type_error: 'Batas stok harus berupa angka.' })
    .int()
    .min(0, 'Batas stok tidak boleh negatif.')
    .max(100_000),
  description: z.string().min(10, 'Deskripsi minimal 10 karakter.').max(600),
  image: z.string().min(1, 'Foto produk wajib diunggah.'),
  isActive: z.boolean(),
});
export type ProductValues = z.infer<typeof productSchema>;

export const promoSchema = z
  .object({
    code: z
      .string()
      .min(3, 'Kode promo minimal 3 karakter.')
      .max(20, 'Kode promo maksimal 20 karakter.')
      .regex(/^[A-Za-z0-9]+$/, 'Kode promo hanya boleh huruf dan angka.'),
    type: z.enum(['percentage', 'fixed']),
    value: z.coerce.number({ invalid_type_error: 'Nilai potongan harus angka.' }).positive('Nilai potongan harus lebih dari 0.'),
    minTransaction: z.coerce.number().int().min(0, 'Minimum transaksi tidak boleh negatif.'),
    quota: z.coerce.number().int().min(1, 'Kuota minimal 1 pemakaian.').max(100_000),
    startDate: z.string().min(1, 'Tanggal mulai wajib diisi.'),
    endDate: z.string().min(1, 'Tanggal berakhir wajib diisi.'),
    isActive: z.boolean(),
  })
  .refine((values) => new Date(values.endDate) >= new Date(values.startDate), {
    path: ['endDate'],
    message: 'Tanggal berakhir tidak boleh sebelum tanggal mulai.',
  })
  .refine((values) => values.type !== 'percentage' || values.value <= 100, {
    path: ['value'],
    message: 'Potongan persentase maksimal 100%.',
  })
  .refine((values) => values.type !== 'fixed' || values.minTransaction === 0 || values.value <= values.minTransaction, {
    path: ['value'],
    message: 'Potongan nominal tidak boleh melebihi minimum belanja.',
  });
export type PromoValues = z.infer<typeof promoSchema>;

export const stockUpdateSchema = z.object({
  delta: z.coerce
    .number({ invalid_type_error: 'Jumlah harus berupa angka.' })
    .int('Jumlah harus bilangan bulat.')
    .refine((value) => value !== 0, 'Jumlah penyesuaian tidak boleh 0.'),
  note: z.string().max(120).optional(),
});
export type StockUpdateValues = z.infer<typeof stockUpdateSchema>;

export const checkoutSchema = z.object({
  customerName: z.string().min(3, 'Nama pemesan minimal 3 karakter.').max(80),
  customerWhatsapp: phoneSchema,
  customerAddress: z.string().min(10, 'Alamat tujuan minimal 10 karakter.').max(300),
  promoCode: z.string().max(20).optional().or(z.literal('')),
});
export type CheckoutValues = z.infer<typeof checkoutSchema>;

export const profileSchema = z.object({
  storeName: z.string().min(3, 'Nama usaha minimal 3 karakter.').max(80),
  ownerName: z.string().min(3, 'Nama pemilik minimal 3 karakter.').max(80),
  phone: phoneSchema,
  email: emailSchema,
  address: z.string().min(10, 'Alamat lengkap minimal 10 karakter.').max(240),
  city: z.string().min(2, 'Kota/kabupaten wajib diisi.').max(60),
  province: z.string().min(1, 'Provinsi wajib dipilih.'),
  postalCode: z.string().regex(/^[0-9]{5}$/, 'Kode pos harus 5 digit angka.'),
  description: z.string().min(10, 'Deskripsi toko minimal 10 karakter.').max(400),
  operatingHours: z.string().min(3, 'Jam operasional wajib diisi.').max(80),
  legalityType: z.enum(['NIB', 'NPWP', 'SKU', 'Lainnya']),
  legalityNumber: z.string().min(5, 'Nomor legalitas minimal 5 karakter.').max(40),
  bankName: z.string().min(1, 'Bank tujuan wajib dipilih.'),
  accountNumber: z
    .string()
    .min(6, 'Nomor rekening minimal 6 digit.')
    .max(24)
    .regex(/^[0-9\s-]+$/, 'Nomor rekening hanya boleh angka.'),
  accountHolder: z.string().min(3, 'Nama pemilik rekening wajib diisi.').max(80),
  storePhoto: z.string().min(1, 'Foto tempat usaha wajib diunggah.'),
  qrisImage: z.string().optional(),
});
export type ProfileValues = z.infer<typeof profileSchema>;

export const categorySchema = z.object({
  name: z.string().min(2, 'Nama kategori minimal 2 karakter.').max(40),
  description: z.string().max(160).optional().or(z.literal('')),
  isActive: z.boolean(),
});
export type CategoryValues = z.infer<typeof categorySchema>;

export const complaintSchema = z.object({
  reporterName: z.string().min(3, 'Nama pelapor minimal 3 karakter.').max(80),
  whatsapp: phoneSchema,
  invoice: z.string().max(24).optional().or(z.literal('')),
  merchantId: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']),
  description: z.string().min(15, 'Uraian keluhan minimal 15 karakter.').max(700),
  evidence: z.string().optional(),
});
export type ComplaintValues = z.infer<typeof complaintSchema>;

export const rejectionSchema = z.object({
  reason: z.string().min(5, 'Alasan wajib diisi minimal 5 karakter.').max(240),
});
export type RejectionValues = z.infer<typeof rejectionSchema>;

export const resolutionSchema = z.object({
  resolution: z.string().min(5, 'Catatan penyelesaian minimal 5 karakter.').max(400),
  status: z.enum(['open', 'waiting', 'resolved', 'rejected']),
});
export type ResolutionValues = z.infer<typeof resolutionSchema>;
