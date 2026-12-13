import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import bcrypt from 'bcryptjs';
import { format } from 'date-fns';
import type {
  ActionResult,
  AppNotification,
  AuditLog,
  Cart,
  Category,
  CheckoutInput,
  Complaint,
  ComplaintStatus,
  LoginAttempt,
  MerchantProfile,
  MerchantStatus,
  Order,
  OrderItem,
  OrderStatus,
  Payment,
  Product,
  PromoCode,
  PromoUsage,
  RegisterStoreInput,
  Session,
  User,
} from '@/types';
import { createSeedData } from '@/data/seed';
import {
  STORAGE_KEY,
  STORE_VERSION,
  newAuditLog,
} from '@/lib/constants';
import type { CategoryValues, ProductValues, ProfileValues, PromoValues } from '@/lib/validation';
import { generateInvoice, normalizeInvoice } from '@/lib/invoice';
import { findPromoByCode, validatePromo } from '@/lib/promo';
import { availableStock, validateStockLines } from '@/lib/stock';
import { normalizePhone, nowIso, slugify, uid } from '@/lib/utils';

interface AppData {
  version: number;
  users: User[];
  merchants: MerchantProfile[];
  verifications: import('@/types').MerchantVerification[];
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
  cart: Cart;
  session: Session | null;
  loginAttempts: Record<string, LoginAttempt>;
}

interface AppActions {
  login: (identifier: string, password: string) => Promise<ActionResult<User>>;
  logout: () => void;
  registerStore: (input: RegisterStoreInput) => ActionResult<{ merchantId: string }>;
  updateProfile: (merchantId: string, values: ProfileValues) => ActionResult;
  addProduct: (merchantId: string, values: ProductValues) => ActionResult<Product>;
  updateProduct: (productId: string, values: ProductValues) => ActionResult;
  deleteProduct: (productId: string) => ActionResult;
  toggleProductActive: (productId: string) => ActionResult;
  adjustStock: (productId: string, delta: number, note?: string) => ActionResult;
  addPromo: (merchantId: string, values: PromoValues) => ActionResult<PromoCode>;
  updatePromo: (promoId: string, values: PromoValues) => ActionResult;
  togglePromo: (promoId: string) => ActionResult;
  deletePromo: (promoId: string) => ActionResult;
  addToCart: (productId: string, qty?: number) => ActionResult<{ needsReplace?: boolean }>;
  replaceCart: (productId: string, qty?: number) => ActionResult;
  setCartQty: (productId: string, qty: number) => ActionResult;
  removeCartItem: (productId: string) => void;
  clearCart: () => void;
  setCartPromo: (code: string) => ActionResult<{ discount: number }>;
  checkout: (input: CheckoutInput) => ActionResult<Order>;
  uploadPaymentProof: (invoice: string, proofImage: string, method?: Payment['method']) => ActionResult<Order>;
  approvePayment: (orderId: string) => ActionResult;
  rejectPayment: (orderId: string, reason: string) => ActionResult;
  advanceOrder: (orderId: string, nextStatus: OrderStatus) => ActionResult;
  cancelOrder: (orderId: string) => ActionResult;
  expireOrders: () => number;
  reviewMerchant: (merchantId: string, approve: boolean, note?: string) => ActionResult;
  suspendMerchant: (merchantId: string, reason: string) => ActionResult;
  activateMerchant: (merchantId: string) => ActionResult;
  resubmitVerification: (merchantId: string) => ActionResult;
  addCategory: (values: CategoryValues) => ActionResult<Category>;
  updateCategory: (categoryId: string, values: CategoryValues) => ActionResult;
  toggleCategory: (categoryId: string) => ActionResult<{ warning?: string }>;
  submitComplaint: (input: {
    reporterName: string;
    whatsapp: string;
    description: string;
    invoice?: string;
    merchantId?: string;
    priority: Complaint['priority'];
    evidence?: string;
  }) => ActionResult<Complaint>;
  updateComplaint: (
    complaintId: string,
    values: { status: ComplaintStatus; resolution: string },
  ) => ActionResult;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: (role: Session['role'], recipientId?: string) => void;
  resetDemo: () => void;
}

export type AppStore = AppData & AppActions;

function buildInitialState(): AppData {
  const seed = createSeedData();
  return {
    version: STORE_VERSION,
    ...seed,
    cart: { merchantId: null, items: [] },
    session: null,
    loginAttempts: {},
  };
}

const initialData = buildInitialState();

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 10;

function makeNotification(
  data: Omit<AppNotification, 'id' | 'isRead' | 'createdAt'>,
): AppNotification {
  return {
    ...data,
    id: uid('ntf'),
    isRead: false,
    createdAt: nowIso(),
  };
}

function toIsoStart(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return new Date(`${value}T00:00:00`).toISOString();
  return new Date(value).toISOString();
}

function toIsoEnd(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return new Date(`${value}T23:59:59`).toISOString();
  return new Date(value).toISOString();
}

function promoIsDuplicate(promos: PromoCode[], merchantId: string, code: string, excludeId?: string): boolean {
  const normalized = code.trim().toUpperCase();
  return promos.some(
    (promo) =>
      promo.id !== excludeId &&
      promo.merchantId === merchantId &&
      promo.code.toUpperCase() === normalized,
  );
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      ...initialData,

      login: async (identifier, password) => {
        const key = identifier.trim().toLowerCase();
        if (!key || !password) {
          return { ok: false, message: 'Email/nomor WhatsApp dan kata sandi wajib diisi.' };
        }

        const attempts = get().loginAttempts[key];
        if (attempts?.lockedUntil && attempts.lockedUntil > Date.now()) {
          const minutes = Math.max(1, Math.ceil((attempts.lockedUntil - Date.now()) / 60000));
          return {
            ok: false,
            message: `Terlalu banyak percobaan gagal. Coba lagi dalam ${minutes} menit.`,
          };
        }

        const digits = normalizePhone(identifier);
        const user = get().users.find(
          (item) =>
            item.email.toLowerCase() === key ||
            (digits.length >= 9 && normalizePhone(item.phone) === digits),
        );

        const recordFailure = (): number => {
          const previous = get().loginAttempts[key];
          const withinWindow = previous && Date.now() - previous.firstAt < LOCK_MINUTES * 60_000;
          const count = withinWindow ? previous.count + 1 : 1;
          const firstAt = withinWindow ? previous.firstAt : Date.now();
          const lockedUntil = count >= MAX_ATTEMPTS ? Date.now() + LOCK_MINUTES * 60_000 : undefined;
          set({
            loginAttempts: {
              ...get().loginAttempts,
              [key]: { count, firstAt, ...(lockedUntil ? { lockedUntil } : {}) },
            },
          });
          return count;
        };

        if (!user) {
          const count = recordFailure();
          return {
            ok: false,
            message:
              count >= MAX_ATTEMPTS
                ? 'Akun terkunci sementara selama 10 menit karena 5 percobaan gagal.'
                : `Email/nomor WhatsApp atau kata sandi salah. Sisa percobaan: ${MAX_ATTEMPTS - count}.`,
          };
        }

        let valid = false;
        try {
          valid = await bcrypt.compare(password, user.passwordHash);
        } catch {
          valid = false;
        }

        if (!valid) {
          const count = recordFailure();
          return {
            ok: false,
            message:
              count >= MAX_ATTEMPTS
                ? 'Akun terkunci sementara selama 10 menit karena 5 percobaan gagal.'
                : `Email/nomor WhatsApp atau kata sandi salah. Sisa percobaan: ${MAX_ATTEMPTS - count}.`,
          };
        }

        const nextAttempts = { ...get().loginAttempts };
        delete nextAttempts[key];
        set({ session: { userId: user.id, role: user.role }, loginAttempts: nextAttempts });
        return { ok: true, message: 'Berhasil masuk.', data: user };
      },

      logout: () => set({ session: null }),

      registerStore: (input) => {
        const users = get().users;
        const emailTaken = users.some((user) => user.email.toLowerCase() === input.email.trim().toLowerCase());
        if (emailTaken) {
          return { ok: false, message: 'Email sudah terdaftar. Silakan masuk menggunakan akun tersebut.' };
        }
        const phoneTaken = users.some((user) => normalizePhone(user.phone) === normalizePhone(input.phone));
        if (phoneTaken) {
          return { ok: false, message: 'Nomor WhatsApp sudah terdaftar. Silakan masuk menggunakan akun tersebut.' };
        }

        const timestamp = nowIso();
        const userId = uid('usr');
        const merchantId = uid('mch');
        const user: User = {
          id: userId,
          name: input.ownerName.trim(),
          email: input.email.trim().toLowerCase(),
          phone: normalizePhone(input.phone),
          passwordHash: bcrypt.hashSync(input.password, 8),
          role: 'merchant',
          createdAt: timestamp,
        };
        const merchant: MerchantProfile = {
          id: merchantId,
          userId,
          storeName: input.storeName.trim(),
          slug: slugify(input.storeName),
          ownerName: input.ownerName.trim(),
          phone: normalizePhone(input.phone),
          email: input.email.trim().toLowerCase(),
          address: input.address.trim(),
          city: input.city.trim(),
          province: input.province,
          postalCode: input.postalCode,
          description: input.description.trim(),
          operatingHours: input.operatingHours.trim(),
          legalityType: input.legalityType,
          legalityNumber: input.legalityNumber.trim(),
          storePhoto: input.storePhoto,
          payment: {
            bankName: input.bankName,
            accountNumber: input.accountNumber.trim(),
            accountHolder: input.accountHolder.trim(),
          },
          status: 'pending',
          createdAt: timestamp,
          updatedAt: timestamp,
        };

        set({
          users: [...users, user],
          merchants: [...get().merchants, merchant],
          verifications: [
            {
              id: uid('ver'),
              merchantId,
              submittedAt: timestamp,
              status: 'pending',
            },
            ...get().verifications,
          ],
          notifications: [
            makeNotification({
              role: 'admin',
              type: 'verification',
              title: 'Pengajuan UMKM baru',
              message: `${merchant.storeName} mengirim pengajuan verifikasi toko.`,
              link: '/admin/verifikasi',
            }),
            ...get().notifications,
          ],
        });

        return {
          ok: true,
          message: 'Pendaftaran berhasil dikirim. Menunggu verifikasi Admin Platform.',
          data: { merchantId },
        };
      },

      updateProfile: (merchantId, values) => {
        const merchant = get().merchants.find((item) => item.id === merchantId);
        if (!merchant) return { ok: false, message: 'Toko tidak ditemukan.' };
        if (merchant.status === 'suspended') {
          return { ok: false, message: 'Akun toko sedang dibekukan. Profil tidak dapat diubah.' };
        }
        const updated: MerchantProfile = {
          ...merchant,
          storeName: values.storeName.trim(),
          slug: slugify(values.storeName),
          ownerName: values.ownerName.trim(),
          phone: normalizePhone(values.phone),
          email: values.email.trim().toLowerCase(),
          address: values.address.trim(),
          city: values.city.trim(),
          province: values.province,
          postalCode: values.postalCode,
          description: values.description.trim(),
          operatingHours: values.operatingHours.trim(),
          legalityType: values.legalityType,
          legalityNumber: values.legalityNumber.trim(),
          storePhoto: values.storePhoto,
          payment: {
            ...merchant.payment,
            bankName: values.bankName,
            accountNumber: values.accountNumber.trim(),
            accountHolder: values.accountHolder.trim(),
            qrisImage: values.qrisImage || undefined,
          },
          updatedAt: nowIso(),
        };
        set({
          merchants: get().merchants.map((item) => (item.id === merchantId ? updated : item)),
          users: get().users.map((user) =>
            user.id === merchant.userId
              ? {
                  ...user,
                  name: updated.ownerName,
                  email: updated.email,
                  phone: updated.phone,
                }
              : user,
          ),
        });
        return { ok: true, message: 'Profil toko berhasil diperbarui.' };
      },

      addProduct: (merchantId, values) => {
        const merchant = get().merchants.find((item) => item.id === merchantId);
        if (!merchant) return { ok: false, message: 'Toko tidak ditemukan.' };
        if (merchant.status !== 'verified') {
          return { ok: false, message: 'Hanya toko terverifikasi yang dapat menambah produk.' };
        }
        const category = get().categories.find((item) => item.id === values.categoryId);
        if (!category || !category.isActive) {
          return { ok: false, message: 'Kategori tidak tersedia atau sudah dinonaktifkan.' };
        }
        const timestamp = nowIso();
        const product: Product = {
          id: uid('prd'),
          merchantId,
          categoryId: values.categoryId,
          name: values.name.trim(),
          description: values.description.trim(),
          price: values.price,
          stock: values.stock,
          minStock: values.minStock,
          image: values.image,
          isActive: values.isActive,
          createdAt: timestamp,
          updatedAt: timestamp,
        };
        set({ products: [product, ...get().products] });
        return { ok: true, message: 'Produk berhasil ditambahkan.', data: product };
      },

      updateProduct: (productId, values) => {
        const product = get().products.find((item) => item.id === productId);
        if (!product) return { ok: false, message: 'Produk tidak ditemukan.' };
        const reserved =
          product.stock - availableStock(product, get().orders, get().orderItems);
        if (values.stock < reserved) {
          return {
            ok: false,
            message: `Stok tidak boleh lebih kecil dari stok yang ditahan (${reserved} unit).`,
          };
        }
        const category = get().categories.find((item) => item.id === values.categoryId);
        if (!category) return { ok: false, message: 'Kategori tidak ditemukan.' };
        if (!category.isActive && category.id !== product.categoryId) {
          return { ok: false, message: 'Kategori sudah dinonaktifkan.' };
        }
        set({
          products: get().products.map((item) =>
            item.id === productId
              ? {
                  ...item,
                  categoryId: values.categoryId,
                  name: values.name.trim(),
                  description: values.description.trim(),
                  price: values.price,
                  stock: values.stock,
                  minStock: values.minStock,
                  image: values.image,
                  isActive: values.isActive,
                  updatedAt: nowIso(),
                }
              : item,
          ),
        });
        return { ok: true, message: 'Produk berhasil diperbarui.' };
      },

      deleteProduct: (productId) => {
        const product = get().products.find((item) => item.id === productId);
        if (!product) return { ok: false, message: 'Produk tidak ditemukan.' };
        const hasHistory = get().orderItems.some((item) => item.productId === productId);
        set({
          products: hasHistory
            ? get().products.map((item) =>
                item.id === productId ? { ...item, isActive: false, updatedAt: nowIso() } : item,
              )
            : get().products.filter((item) => item.id !== productId),
          cart: {
            ...get().cart,
            items: get().cart.items.filter((item) => item.productId !== productId),
          },
        });
        return {
          ok: true,
          message: hasHistory
            ? 'Produk memiliki riwayat pesanan, sehingga dinonaktifkan (bukan dihapus permanen).'
            : 'Produk berhasil dihapus.',
        };
      },

      toggleProductActive: (productId) => {
        const product = get().products.find((item) => item.id === productId);
        if (!product) return { ok: false, message: 'Produk tidak ditemukan.' };
        set({
          products: get().products.map((item) =>
            item.id === productId ? { ...item, isActive: !item.isActive, updatedAt: nowIso() } : item,
          ),
        });
        return {
          ok: true,
          message: product.isActive ? 'Produk dinonaktifkan dari katalog.' : 'Produk diaktifkan kembali.',
        };
      },

      adjustStock: (productId, delta, note) => {
        const state = get();
        const product = state.products.find((item) => item.id === productId);
        if (!product) return { ok: false, message: 'Produk tidak ditemukan.' };
        const nextStock = product.stock + delta;
        if (nextStock < 0) return { ok: false, message: 'Stok tidak boleh bernilai negatif.' };
        const reserved = product.stock - availableStock(product, state.orders, state.orderItems);
        if (nextStock < reserved) {
          return {
            ok: false,
            message: `Stok tidak boleh lebih kecil dari jumlah yang sedang ditahan (${reserved} unit).`,
          };
        }
        const merchant = state.merchants.find((item) => item.id === product.merchantId);
        set({
          products: state.products.map((item) =>
            item.id === productId ? { ...item, stock: nextStock, updatedAt: nowIso() } : item,
          ),
          auditLogs: note
            ? [
                newAuditLog(
                  merchant?.id ?? 'merchant',
                  merchant?.ownerName ?? 'Pemilik UMKM',
                  'ADJUST_STOCK',
                  'product',
                  productId,
                  `Penyesuaian stok ${product.name} ${delta > 0 ? '+' : ''}${delta} → ${nextStock} unit. Catatan: ${note}`,
                ),
                ...state.auditLogs,
              ]
            : state.auditLogs,
        });
        return { ok: true, message: `Stok diperbarui menjadi ${nextStock} unit.` };
      },

      addPromo: (merchantId, values) => {
        const merchant = get().merchants.find((item) => item.id === merchantId);
        if (!merchant || merchant.status !== 'verified') {
          return { ok: false, message: 'Hanya toko terverifikasi yang dapat membuat kode promo.' };
        }
        if (promoIsDuplicate(get().promos, merchantId, values.code)) {
          return { ok: false, message: 'Kode promo sudah digunakan pada toko ini.' };
        }
        const timestamp = nowIso();
        const promo: PromoCode = {
          id: uid('prm'),
          merchantId,
          code: values.code.trim().toUpperCase(),
          type: values.type,
          value: values.value,
          minTransaction: values.minTransaction,
          quota: values.quota,
          startDate: toIsoStart(values.startDate),
          endDate: toIsoEnd(values.endDate),
          isActive: values.isActive,
          createdAt: timestamp,
          updatedAt: timestamp,
        };
        set({ promos: [promo, ...get().promos] });
        return { ok: true, message: 'Kode promo berhasil dibuat.', data: promo };
      },

      updatePromo: (promoId, values) => {
        const promo = get().promos.find((item) => item.id === promoId);
        if (!promo) return { ok: false, message: 'Kode promo tidak ditemukan.' };
        if (promoIsDuplicate(get().promos, promo.merchantId, values.code, promoId)) {
          return { ok: false, message: 'Kode promo sudah digunakan pada toko ini.' };
        }
        const used = get().promoUsages.filter((usage) => usage.promoId === promoId).length;
        if (values.quota < used) {
          return { ok: false, message: `Kuota tidak boleh lebih kecil dari pemakaian saat ini (${used}).` };
        }
        set({
          promos: get().promos.map((item) =>
            item.id === promoId
              ? {
                  ...item,
                  code: values.code.trim().toUpperCase(),
                  type: values.type,
                  value: values.value,
                  minTransaction: values.minTransaction,
                  quota: values.quota,
                  startDate: toIsoStart(values.startDate),
                  endDate: toIsoEnd(values.endDate),
                  isActive: values.isActive,
                  updatedAt: nowIso(),
                }
              : item,
          ),
        });
        return { ok: true, message: 'Kode promo berhasil diperbarui.' };
      },

      togglePromo: (promoId) => {
        const promo = get().promos.find((item) => item.id === promoId);
        if (!promo) return { ok: false, message: 'Kode promo tidak ditemukan.' };
        set({
          promos: get().promos.map((item) =>
            item.id === promoId ? { ...item, isActive: !item.isActive, updatedAt: nowIso() } : item,
          ),
        });
        return { ok: true, message: promo.isActive ? 'Kode promo dinonaktifkan.' : 'Kode promo diaktifkan.' };
      },

      deletePromo: (promoId) => {
        const promo = get().promos.find((item) => item.id === promoId);
        if (!promo) return { ok: false, message: 'Kode promo tidak ditemukan.' };
        const hasUsage = get().promoUsages.some((usage) => usage.promoId === promoId);
        if (hasUsage) {
          set({
            promos: get().promos.map((item) =>
              item.id === promoId ? { ...item, isActive: false, updatedAt: nowIso() } : item,
            ),
          });
          return {
            ok: true,
            message: 'Kode promo sudah pernah dipakai, sehingga dinonaktifkan agar riwayat tetap utuh.',
          };
        }
        set({ promos: get().promos.filter((item) => item.id !== promoId) });
        return { ok: true, message: 'Kode promo berhasil dihapus.' };
      },

      addToCart: (productId, qty = 1) => {
        const state = get();
        const product = state.products.find((item) => item.id === productId);
        if (!product || !product.isActive) return { ok: false, message: 'Produk tidak tersedia.' };
        const merchant = state.merchants.find((item) => item.id === product.merchantId);
        if (!merchant || merchant.status !== 'verified') {
          return { ok: false, message: 'Toko sedang tidak aktif atau belum terverifikasi.' };
        }
        if (state.cart.merchantId && state.cart.merchantId !== product.merchantId) {
          const current = state.merchants.find((item) => item.id === state.cart.merchantId);
          return {
            ok: false,
            message: `Keranjang berisi produk dari ${current?.storeName ?? 'toko lain'}. Satu pesanan hanya dapat berisi produk dari satu toko.`,
            data: { needsReplace: true },
          };
        }
        const available = availableStock(product, state.orders, state.orderItems);
        if (available <= 0) return { ok: false, message: 'Stok produk habis.' };
        const existing = state.cart.items.find((item) => item.productId === productId);
        const nextQty = (existing?.qty ?? 0) + qty;
        if (nextQty > available) {
          return { ok: false, message: `Stok tersedia hanya ${available} unit.` };
        }
        set({
          cart: {
            merchantId: product.merchantId,
            promoCode: state.cart.promoCode,
            items: existing
              ? state.cart.items.map((item) => (item.productId === productId ? { ...item, qty: nextQty } : item))
              : [...state.cart.items, { productId, qty: nextQty }],
          },
        });
        return { ok: true, message: `${product.name} ditambahkan ke keranjang.` };
      },

      replaceCart: (productId, qty = 1) => {
        const product = get().products.find((item) => item.id === productId);
        if (!product || !product.isActive) return { ok: false, message: 'Produk tidak tersedia.' };
        const available = availableStock(product, get().orders, get().orderItems);
        if (available <= 0) return { ok: false, message: 'Stok produk habis.' };
        set({
          cart: {
            merchantId: product.merchantId,
            items: [{ productId, qty: Math.min(qty, available) }],
          },
        });
        return { ok: true, message: 'Keranjang diganti dengan produk dari toko ini.' };
      },

      setCartQty: (productId, qty) => {
        const state = get();
        if (qty <= 0) {
          set({
            cart: {
              ...state.cart,
              items: state.cart.items.filter((item) => item.productId !== productId),
            },
          });
          return { ok: true };
        }
        const product = state.products.find((item) => item.id === productId);
        if (!product) return { ok: false, message: 'Produk tidak ditemukan.' };
        const available = availableStock(product, state.orders, state.orderItems);
        const clamped = Math.min(qty, available);
        set({
          cart: {
            ...state.cart,
            items: state.cart.items.map((item) =>
              item.productId === productId ? { ...item, qty: clamped } : item,
            ),
          },
        });
        return clamped < qty
          ? { ok: true, message: `Jumlah disesuaikan dengan stok tersedia (${available} unit).` }
          : { ok: true };
      },

      removeCartItem: (productId) =>
        set({
          cart: {
            ...get().cart,
            items: get().cart.items.filter((item) => item.productId !== productId),
          },
        }),

      clearCart: () => set({ cart: { merchantId: null, items: [] } }),

      setCartPromo: (code) => {
        const state = get();
        if (!code.trim()) {
          set({ cart: { ...state.cart, promoCode: undefined } });
          return { ok: true, message: 'Kode promo dihapus.', data: { discount: 0 } };
        }
        if (!state.cart.merchantId) return { ok: false, message: 'Keranjang masih kosong.' };
        const lines = state.cart.items;
        const subtotal = lines.reduce((sum, line) => {
          const product = state.products.find((item) => item.id === line.productId);
          return sum + (product ? product.price * line.qty : 0);
        }, 0);
        const promo = findPromoByCode(state.promos, state.cart.merchantId, code);
        const result = validatePromo({ promo, subtotal, usages: state.promoUsages });
        if (!result.ok) {
          set({ cart: { ...state.cart, promoCode: undefined } });
          return { ok: false, message: result.message };
        }
        set({ cart: { ...state.cart, promoCode: promo?.code } });
        return { ok: true, message: result.message, data: { discount: result.discount } };
      },

      checkout: (input) => {
        const state = get();
        const cart = state.cart;
        if (cart.items.length === 0 || !cart.merchantId) {
          return { ok: false, message: 'Keranjang belanja masih kosong.' };
        }
        const merchant = state.merchants.find((item) => item.id === cart.merchantId);
        if (!merchant || merchant.status !== 'verified') {
          return { ok: false, message: 'Toko tidak tersedia untuk menerima pesanan saat ini.' };
        }

        const lines = cart.items
          .map((item) => {
            const product = state.products.find((entry) => entry.id === item.productId);
            return product ? { product, qty: item.qty } : null;
          })
          .filter((line): line is { product: Product; qty: number } => line !== null);

        if (lines.length === 0) return { ok: false, message: 'Produk pada keranjang tidak ditemukan.' };

        const inactive = lines.find((line) => !line.product.isActive);
        if (inactive) {
          return { ok: false, message: `${inactive.product.name} sudah tidak dijual.` };
        }

        const stockCheck = validateStockLines(
          lines.map((line) => ({ productId: line.product.id, qty: line.qty })),
          state.products,
          state.orders,
          state.orderItems,
        );
        if (!stockCheck.ok) {
          const issue = stockCheck.issues[0];
          return {
            ok: false,
            message: `Stok ${issue.name} tidak mencukupi. Tersedia ${issue.available} unit, diminta ${issue.requested} unit.`,
          };
        }

        const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.qty, 0);
        let discount = 0;
        let promo: PromoCode | undefined;
        if (input.promoCode?.trim()) {
          promo = findPromoByCode(state.promos, merchant.id, input.promoCode);
          const validation = validatePromo({ promo, subtotal, usages: state.promoUsages });
          if (!validation.ok) return { ok: false, message: validation.message };
          discount = validation.discount;
        }

        const timestamp = new Date();
        const iso = timestamp.toISOString();
        const invoice = generateInvoice(state.orders.map((order) => order.invoice), timestamp);
        const orderId = uid('ord');
        const order: Order = {
          id: orderId,
          invoice,
          merchantId: merchant.id,
          customerName: input.customerName.trim(),
          customerWhatsapp: normalizePhone(input.customerWhatsapp),
          customerAddress: input.customerAddress.trim(),
          subtotal,
          discount,
          total: subtotal - discount,
          promoId: promo?.id,
          promoCode: promo?.code,
          status: 'MENUNGGU_PEMBAYARAN',
          paymentStatus: 'BELUM_UNGGAH',
          createdAt: iso,
          expiresAt: new Date(timestamp.getTime() + 24 * 3600_000).toISOString(),
          events: [
            {
              at: iso,
              status: 'MENUNGGU_PEMBAYARAN',
              note: 'Invoice diterbitkan. Stok ditahan selama 24 jam.',
              actor: 'Pelanggan',
            },
          ],
        };

        const items: OrderItem[] = lines.map((line, index) => ({
          id: `${uid('itm')}_${index}`,
          orderId,
          productId: line.product.id,
          name: line.product.name,
          price: line.product.price,
          qty: line.qty,
          lineTotal: line.product.price * line.qty,
          image: line.product.image,
        }));

        const usages: PromoUsage[] = promo
          ? [
              {
                id: uid('use'),
                promoId: promo.id,
                orderId,
                merchantId: merchant.id,
                discount,
                usedAt: iso,
              },
              ...state.promoUsages,
            ]
          : state.promoUsages;

        set({
          orders: [order, ...state.orders],
          orderItems: [...items, ...state.orderItems],
          promoUsages: usages,
          cart: { merchantId: null, items: [] },
          notifications: [
            makeNotification({
              role: 'merchant',
              recipientId: merchant.id,
              type: 'order',
              title: 'Pesanan baru masuk',
              message: `Pesanan ${invoice} dari ${order.customerName} menunggu pembayaran.`,
              link: '/merchant/pesanan',
            }),
            ...state.notifications,
          ],
        });

        return { ok: true, message: 'Pesanan berhasil dibuat.', data: order };
      },

      uploadPaymentProof: (invoice, proofImage, method = 'transfer') => {
        const state = get();
        const order = state.orders.find(
          (item) => item.invoice.toUpperCase() === normalizeInvoice(invoice),
        );
        if (!order) return { ok: false, message: 'Nomor invoice tidak ditemukan.' };

        if (order.status === 'KEDALUWARSA' || new Date(order.expiresAt).getTime() < Date.now()) {
          get().expireOrders();
          return { ok: false, message: 'Invoice telah kedaluwarsa. Stok pesanan telah dilepas.' };
        }
        if (order.status !== 'MENUNGGU_PEMBAYARAN') {
          return { ok: false, message: 'Pesanan tidak berada pada tahap menunggu pembayaran.' };
        }
        if (order.paymentStatus === 'MENUNGGU_VERIFIKASI') {
          return { ok: false, message: 'Bukti pembayaran sedang diperiksa oleh pemilik toko.' };
        }

        const iso = nowIso();
        const payment: Payment = {
          id: uid('pay'),
          orderId: order.id,
          method,
          proofImage,
          amount: order.total,
          status: 'MENUNGGU_VERIFIKASI',
          uploadedAt: iso,
        };

        set({
          payments: [payment, ...state.payments],
          orders: state.orders.map((item) =>
            item.id === order.id
              ? {
                  ...item,
                  paymentStatus: 'MENUNGGU_VERIFIKASI',
                  rejectionReason: undefined,
                  events: [
                    ...item.events,
                    {
                      at: iso,
                      status: 'BUKTI_DIUNGGAH',
                      note: 'Pelanggan mengunggah bukti pembayaran. Menunggu verifikasi toko.',
                      actor: 'Pelanggan',
                    },
                  ],
                }
              : item,
          ),
          notifications: [
            makeNotification({
              role: 'merchant',
              recipientId: order.merchantId,
              type: 'payment',
              title: 'Bukti pembayaran baru',
              message: `Bukti pembayaran untuk ${order.invoice} menunggu verifikasi.`,
              link: '/merchant/pesanan',
            }),
            ...state.notifications,
          ],
        });

        return { ok: true, message: 'Bukti pembayaran berhasil dikirim. Menunggu verifikasi toko.' };
      },

      approvePayment: (orderId) => {
        const state = get();
        const order = state.orders.find((item) => item.id === orderId);
        if (!order) return { ok: false, message: 'Pesanan tidak ditemukan.' };
        if (order.status !== 'MENUNGGU_PEMBAYARAN' || order.paymentStatus !== 'MENUNGGU_VERIFIKASI') {
          return { ok: false, message: 'Pesanan tidak memiliki bukti pembayaran yang menunggu verifikasi.' };
        }
        if (new Date(order.expiresAt).getTime() < Date.now()) {
          get().expireOrders();
          return { ok: false, message: 'Invoice sudah kedaluwarsa. Pembayaran tidak dapat diverifikasi.' };
        }

        const items = state.orderItems.filter((item) => item.orderId === order.id);
        for (const item of items) {
          const product = state.products.find((entry) => entry.id === item.productId);
          if (!product || product.stock < item.qty) {
            return {
              ok: false,
              message: `Stok fisik ${item.name} tidak mencukupi untuk dipotong. Perbarui stok terlebih dahulu.`,
            };
          }
        }

        const iso = nowIso();
        const latestPayment = state.payments.find(
          (payment) => payment.orderId === order.id && payment.status === 'MENUNGGU_VERIFIKASI',
        );

        set({
          products: state.products.map((product) => {
            const line = items.find((item) => item.productId === product.id);
            return line
              ? { ...product, stock: Math.max(0, product.stock - line.qty), updatedAt: iso }
              : product;
          }),
          orders: state.orders.map((item) =>
            item.id === order.id
              ? {
                  ...item,
                  status: 'PEMBAYARAN_BERHASIL',
                  paymentStatus: 'DISETUJUI',
                  paidAt: iso,
                  rejectionReason: undefined,
                  events: [
                    ...item.events,
                    {
                      at: iso,
                      status: 'PEMBAYARAN_BERHASIL',
                      note: 'Pembayaran diverifikasi. Stok dipotong permanen dan struk digital diterbitkan.',
                      actor: 'Pemilik UMKM',
                    },
                  ],
                }
              : item,
          ),
          payments: latestPayment
            ? state.payments.map((payment) =>
                payment.id === latestPayment.id
                  ? {
                      ...payment,
                      status: 'DISETUJUI',
                      verifiedAt: iso,
                      verifiedBy: state.merchants.find((merchant) => merchant.id === order.merchantId)?.ownerName,
                      rejectionReason: undefined,
                    }
                  : payment,
              )
            : state.payments,
        });

        return { ok: true, message: 'Pembayaran diverifikasi. Struk digital telah diterbitkan.' };
      },

      rejectPayment: (orderId, reason) => {
        const state = get();
        const order = state.orders.find((item) => item.id === orderId);
        if (!order) return { ok: false, message: 'Pesanan tidak ditemukan.' };
        if (order.status !== 'MENUNGGU_PEMBAYARAN') {
          return { ok: false, message: 'Pesanan tidak berada pada tahap menunggu pembayaran.' };
        }
        if (order.paymentStatus !== 'MENUNGGU_VERIFIKASI') {
          return { ok: false, message: 'Tidak ada bukti pembayaran yang menunggu verifikasi.' };
        }
        if (!reason.trim()) return { ok: false, message: 'Alasan penolakan wajib diisi.' };

        const iso = nowIso();
        const latestPayment = state.payments.find(
          (payment) => payment.orderId === order.id && payment.status === 'MENUNGGU_VERIFIKASI',
        );

        set({
          orders: state.orders.map((item) =>
            item.id === order.id
              ? {
                  ...item,
                  paymentStatus: 'DITOLAK',
                  rejectionReason: reason.trim(),
                  events: [
                    ...item.events,
                    {
                      at: iso,
                      status: 'PEMBAYARAN_DITOLAK',
                      note: `Bukti pembayaran ditolak: ${reason.trim()}`,
                      actor: 'Pemilik UMKM',
                    },
                  ],
                }
              : item,
          ),
          payments: latestPayment
            ? state.payments.map((payment) =>
                payment.id === latestPayment.id
                  ? { ...payment, status: 'DITOLAK', rejectionReason: reason.trim() }
                  : payment,
              )
            : state.payments,
        });

        return { ok: true, message: 'Bukti pembayaran ditolak. Pelanggan dapat mengunggah ulang.' };
      },

      advanceOrder: (orderId, nextStatus) => {
        const state = get();
        const order = state.orders.find((item) => item.id === orderId);
        if (!order) return { ok: false, message: 'Pesanan tidak ditemukan.' };
        const allowed: Partial<Record<OrderStatus, OrderStatus[]>> = {
          PEMBAYARAN_BERHASIL: ['PESANAN_DIBUAT'],
          PESANAN_DIBUAT: ['PESANAN_SELESAI'],
        };
        if (!allowed[order.status]?.includes(nextStatus)) {
          return { ok: false, message: 'Perubahan status tidak sesuai alur pesanan.' };
        }
        const iso = nowIso();
        set({
          orders: state.orders.map((item) =>
            item.id === orderId
              ? {
                  ...item,
                  status: nextStatus,
                  processedAt: nextStatus === 'PESANAN_DIBUAT' ? iso : item.processedAt,
                  completedAt: nextStatus === 'PESANAN_SELESAI' ? iso : item.completedAt,
                  events: [
                    ...item.events,
                    {
                      at: iso,
                      status: nextStatus,
                      note:
                        nextStatus === 'PESANAN_DIBUAT'
                          ? 'Pesanan mulai disiapkan/dikemas.'
                          : 'Pesanan telah diterima pembeli.',
                      actor: 'Pemilik UMKM',
                    },
                  ],
                }
              : item,
          ),
        });
        return {
          ok: true,
          message:
            nextStatus === 'PESANAN_DIBUAT'
              ? 'Status diperbarui: pesanan sedang disiapkan.'
              : 'Status diperbarui: pesanan selesai.',
        };
      },

      cancelOrder: (orderId) => {
        const state = get();
        const order = state.orders.find((item) => item.id === orderId);
        if (!order) return { ok: false, message: 'Pesanan tidak ditemukan.' };
        if (order.status !== 'MENUNGGU_PEMBAYARAN') {
          return { ok: false, message: 'Hanya pesanan yang menunggu pembayaran dapat dibatalkan.' };
        }
        const iso = nowIso();
        set({
          orders: state.orders.map((item) =>
            item.id === orderId
              ? {
                  ...item,
                  status: 'DIBATALKAN',
                  paymentStatus: item.paymentStatus === 'MENUNGGU_VERIFIKASI' ? 'DITOLAK' : item.paymentStatus,
                  cancelledAt: iso,
                  events: [
                    ...item.events,
                    {
                      at: iso,
                      status: 'DIBATALKAN',
                      note: 'Pesanan dibatalkan oleh pemilik toko. Stok yang ditahan dilepas.',
                      actor: 'Pemilik UMKM',
                    },
                  ],
                }
              : item,
          ),
          promoUsages: state.promoUsages.filter((usage) => usage.orderId !== orderId),
        });
        return { ok: true, message: 'Pesanan dibatalkan dan stok telah dilepas.' };
      },

      expireOrders: () => {
        const state = get();
        const now = Date.now();
        const expired = state.orders.filter(
          (order) =>
            order.status === 'MENUNGGU_PEMBAYARAN' && new Date(order.expiresAt).getTime() < now,
        );
        if (expired.length === 0) return 0;

        const expiredIds = new Set(expired.map((order) => order.id));
        const iso = new Date(now).toISOString();
        const notifications = expired.map((order) =>
          makeNotification({
            role: 'merchant',
            recipientId: order.merchantId,
            type: 'order',
            title: 'Pesanan kedaluwarsa',
            message: `Pesanan ${order.invoice} dibatalkan otomatis karena melewati batas 24 jam. Stok telah dilepas.`,
            link: '/merchant/pesanan',
          }),
        );

        set({
          orders: state.orders.map((order) =>
            expiredIds.has(order.id)
              ? {
                  ...order,
                  status: 'KEDALUWARSA',
                  paymentStatus: 'KEDALUWARSA',
                  cancelledAt: iso,
                  events: [
                    ...order.events,
                    {
                      at: iso,
                      status: 'KEDALUWARSA',
                      note: 'Tidak ada pembayaran sah dalam 24 jam. Pesanan dibatalkan dan stok dilepas.',
                      actor: 'Sistem',
                    },
                  ],
                }
              : order,
          ),
          promoUsages: state.promoUsages.filter((usage) => !expiredIds.has(usage.orderId)),
          notifications: [...notifications, ...state.notifications],
        });

        return expired.length;
      },

      reviewMerchant: (merchantId, approve, note) => {
        const state = get();
        if (state.session?.role !== 'admin') return { ok: false, message: 'Akses ditolak.' };
        const merchant = state.merchants.find((item) => item.id === merchantId);
        if (!merchant) return { ok: false, message: 'Toko tidak ditemukan.' };
        if (merchant.status !== 'pending') {
          return { ok: false, message: 'Pengajuan ini sudah diproses sebelumnya.' };
        }
        if (!approve && !note?.trim()) {
          return { ok: false, message: 'Alasan penolakan wajib diisi.' };
        }

        const admin = state.users.find((user) => user.id === state.session?.userId);
        const iso = nowIso();
        const nextStatus: MerchantStatus = approve ? 'verified' : 'rejected';

        set({
          merchants: state.merchants.map((item) =>
            item.id === merchantId
              ? {
                  ...item,
                  status: nextStatus,
                  statusNote: note?.trim() || undefined,
                  updatedAt: iso,
                }
              : item,
          ),
          verifications: state.verifications.map((record) =>
            record.merchantId === merchantId && record.status === 'pending'
              ? {
                  ...record,
                  status: approve ? 'approved' : 'rejected',
                  reviewedAt: iso,
                  reviewedBy: admin?.id,
                  reviewerName: admin?.name,
                  note: note?.trim(),
                }
              : record,
          ),
          notifications: [
            makeNotification({
              role: 'merchant',
              recipientId: merchantId,
              type: 'verification',
              title: approve ? 'Toko terverifikasi' : 'Pengajuan verifikasi ditolak',
              message: approve
                ? 'Selamat! Toko Anda telah terverifikasi dan produk dapat tampil di katalog publik.'
                : `Pengajuan ditolak. Catatan admin: ${note}`,
              link: '/merchant/profil',
            }),
            ...state.notifications,
          ],
          auditLogs: [
            newAuditLog(
              admin?.id ?? 'admin',
              admin?.name ?? 'Admin',
              approve ? 'APPROVE_MERCHANT' : 'REJECT_MERCHANT',
              'merchant',
              merchantId,
              `${approve ? 'Menyetujui' : 'Menolak'} verifikasi toko ${merchant.storeName}.${note ? ` Catatan: ${note}` : ''}`,
            ),
            ...state.auditLogs,
          ],
        });

        return {
          ok: true,
          message: approve ? 'Toko berhasil diverifikasi.' : 'Pengajuan ditolak dengan catatan.',
        };
      },

      suspendMerchant: (merchantId, reason) => {
        const state = get();
        if (state.session?.role !== 'admin') return { ok: false, message: 'Akses ditolak.' };
        const merchant = state.merchants.find((item) => item.id === merchantId);
        if (!merchant) return { ok: false, message: 'Toko tidak ditemukan.' };
        if (!reason.trim()) return { ok: false, message: 'Alasan pembekuan wajib diisi.' };
        const admin = state.users.find((user) => user.id === state.session?.userId);
        const iso = nowIso();

        set({
          merchants: state.merchants.map((item) =>
            item.id === merchantId
              ? { ...item, status: 'suspended', suspendedReason: reason.trim(), updatedAt: iso }
              : item,
          ),
          notifications: [
            makeNotification({
              role: 'merchant',
              recipientId: merchantId,
              type: 'system',
              title: 'Akun toko dibekukan',
              message: `Akun dibekukan oleh admin. Alasan: ${reason}`,
              link: '/merchant/status',
            }),
            ...state.notifications,
          ],
          auditLogs: [
            newAuditLog(
              admin?.id ?? 'admin',
              admin?.name ?? 'Admin',
              'SUSPEND_MERCHANT',
              'merchant',
              merchantId,
              `Membekukan toko ${merchant.storeName}. Alasan: ${reason}`,
            ),
            ...state.auditLogs,
          ],
        });
        return { ok: true, message: 'Akun toko dibekukan dan produk disembunyikan dari katalog.' };
      },

      activateMerchant: (merchantId) => {
        const state = get();
        if (state.session?.role !== 'admin') return { ok: false, message: 'Akses ditolak.' };
        const merchant = state.merchants.find((item) => item.id === merchantId);
        if (!merchant) return { ok: false, message: 'Toko tidak ditemukan.' };
        const admin = state.users.find((user) => user.id === state.session?.userId);
        set({
          merchants: state.merchants.map((item) =>
            item.id === merchantId
              ? {
                  ...item,
                  status: 'verified',
                  suspendedReason: undefined,
                  statusNote: undefined,
                  updatedAt: nowIso(),
                }
              : item,
          ),
          auditLogs: [
            newAuditLog(
              admin?.id ?? 'admin',
              admin?.name ?? 'Admin',
              'ACTIVATE_MERCHANT',
              'merchant',
              merchantId,
              `Mengaktifkan kembali toko ${merchant.storeName}.`,
            ),
            ...state.auditLogs,
          ],
        });
        return { ok: true, message: 'Akun toko diaktifkan kembali.' };
      },

      resubmitVerification: (merchantId) => {
        const state = get();
        const merchant = state.merchants.find((item) => item.id === merchantId);
        if (!merchant) return { ok: false, message: 'Toko tidak ditemukan.' };
        if (merchant.status !== 'rejected') {
          return { ok: false, message: 'Hanya pengajuan yang ditolak yang dapat diajukan ulang.' };
        }
        const iso = nowIso();
        set({
          merchants: state.merchants.map((item) =>
            item.id === merchantId
              ? { ...item, status: 'pending', statusNote: undefined, updatedAt: iso }
              : item,
          ),
          verifications: [
            { id: uid('ver'), merchantId, submittedAt: iso, status: 'pending' },
            ...state.verifications,
          ],
          notifications: [
            makeNotification({
              role: 'admin',
              type: 'verification',
              title: 'Pengajuan ulang verifikasi',
              message: `${merchant.storeName} mengajukan ulang verifikasi toko.`,
              link: '/admin/verifikasi',
            }),
            ...state.notifications,
          ],
        });
        return { ok: true, message: 'Pengajuan verifikasi dikirim ulang. Menunggu tinjauan admin.' };
      },

      addCategory: (values) => {
        const state = get();
        if (state.session?.role !== 'admin') return { ok: false, message: 'Akses ditolak.' };
        const name = values.name.trim();
        if (state.categories.some((category) => category.name.toLowerCase() === name.toLowerCase())) {
          return { ok: false, message: 'Nama kategori sudah ada.' };
        }
        const admin = state.users.find((user) => user.id === state.session?.userId);
        const iso = nowIso();
        const category: Category = {
          id: uid('cat'),
          name,
          slug: slugify(name),
          description: values.description?.trim() ?? '',
          isActive: values.isActive,
          createdAt: iso,
          updatedAt: iso,
        };
        set({
          categories: [...state.categories, category],
          auditLogs: [
            newAuditLog(admin?.id ?? 'admin', admin?.name ?? 'Admin', 'CREATE_CATEGORY', 'category', category.id, `Menambah kategori ${name}.`),
            ...state.auditLogs,
          ],
        });
        return { ok: true, message: 'Kategori berhasil ditambahkan.', data: category };
      },

      updateCategory: (categoryId, values) => {
        const state = get();
        if (state.session?.role !== 'admin') return { ok: false, message: 'Akses ditolak.' };
        const category = state.categories.find((item) => item.id === categoryId);
        if (!category) return { ok: false, message: 'Kategori tidak ditemukan.' };
        const name = values.name.trim();
        if (
          state.categories.some(
            (item) => item.id !== categoryId && item.name.toLowerCase() === name.toLowerCase(),
          )
        ) {
          return { ok: false, message: 'Nama kategori sudah ada.' };
        }
        const admin = state.users.find((user) => user.id === state.session?.userId);
        set({
          categories: state.categories.map((item) =>
            item.id === categoryId
              ? {
                  ...item,
                  name,
                  slug: slugify(name),
                  description: values.description?.trim() ?? '',
                  isActive: values.isActive,
                  updatedAt: nowIso(),
                }
              : item,
          ),
          auditLogs: [
            newAuditLog(admin?.id ?? 'admin', admin?.name ?? 'Admin', 'UPDATE_CATEGORY', 'category', categoryId, `Memperbarui kategori ${name}.`),
            ...state.auditLogs,
          ],
        });
        return { ok: true, message: 'Kategori berhasil diperbarui.' };
      },

      toggleCategory: (categoryId) => {
        const state = get();
        if (state.session?.role !== 'admin') return { ok: false, message: 'Akses ditolak.' };
        const category = state.categories.find((item) => item.id === categoryId);
        if (!category) return { ok: false, message: 'Kategori tidak ditemukan.' };
        const productCount = state.products.filter((product) => product.categoryId === categoryId && product.isActive).length;
        const admin = state.users.find((user) => user.id === state.session?.userId);
        const nextActive = !category.isActive;
        set({
          categories: state.categories.map((item) =>
            item.id === categoryId ? { ...item, isActive: nextActive, updatedAt: nowIso() } : item,
          ),
          auditLogs: [
            newAuditLog(
              admin?.id ?? 'admin',
              admin?.name ?? 'Admin',
              nextActive ? 'ACTIVATE_CATEGORY' : 'DEACTIVATE_CATEGORY',
              'category',
              categoryId,
              `${nextActive ? 'Mengaktifkan' : 'Menonaktifkan'} kategori ${category.name}.`,
            ),
            ...state.auditLogs,
          ],
        });
        return {
          ok: true,
          message: nextActive
            ? 'Kategori diaktifkan kembali.'
            : 'Kategori dinonaktifkan untuk produk baru. Produk lama tetap tampil di katalog.',
          data: {
            warning:
              !nextActive && productCount > 0
                ? `${productCount} produk aktif masih menggunakan kategori ini.`
                : undefined,
          },
        };
      },

      submitComplaint: (input) => {
        const state = get();
        const timestamp = new Date();
        const iso = timestamp.toISOString();
        const datePart = format(timestamp, 'yyMMdd');
        const sameDay = state.complaints.filter((item) => item.ticketNo.includes(datePart)).length;
        const ticketNo = `TKT-${datePart}-${String(sameDay + 1).padStart(3, '0')}`;
        const normalizedInvoice = input.invoice?.trim().toUpperCase() || undefined;
        const linkedOrder = normalizedInvoice
          ? state.orders.find((order) => order.invoice.toUpperCase() === normalizedInvoice)
          : undefined;
        const complaint: Complaint = {
          id: uid('cmp'),
          ticketNo,
          invoice: normalizedInvoice,
          merchantId: input.merchantId ?? linkedOrder?.merchantId,
          reporterName: input.reporterName.trim(),
          whatsapp: normalizePhone(input.whatsapp),
          description: input.description.trim(),
          priority: input.priority,
          evidence: input.evidence,
          status: 'open',
          createdAt: iso,
          updatedAt: iso,
        };
        set({
          complaints: [complaint, ...state.complaints],
          notifications: [
            makeNotification({
              role: 'admin',
              type: 'complaint',
              title: 'Keluhan pelanggan baru',
              message: `${ticketNo} dari ${complaint.reporterName} menunggu penanganan.`,
              link: '/admin/keluhan',
            }),
            ...state.notifications,
          ],
        });
        return { ok: true, message: `Keluhan terkirim dengan nomor tiket ${ticketNo}.`, data: complaint };
      },

      updateComplaint: (complaintId, values) => {
        const state = get();
        if (state.session?.role !== 'admin') return { ok: false, message: 'Akses ditolak.' };
        const complaint = state.complaints.find((item) => item.id === complaintId);
        if (!complaint) return { ok: false, message: 'Tiket keluhan tidak ditemukan.' };
        const admin = state.users.find((user) => user.id === state.session?.userId);
        const iso = nowIso();
        const resolved = values.status === 'resolved' || values.status === 'rejected';

        set({
          complaints: state.complaints.map((item) =>
            item.id === complaintId
              ? {
                  ...item,
                  status: values.status,
                  resolution: values.resolution.trim() || item.resolution,
                  resolvedAt: resolved ? iso : item.resolvedAt,
                  resolvedBy: resolved ? admin?.name : item.resolvedBy,
                  updatedAt: iso,
                }
              : item,
          ),
          notifications: complaint.merchantId
            ? [
                makeNotification({
                  role: 'merchant',
                  recipientId: complaint.merchantId,
                  type: 'complaint',
                  title: 'Pembaruan tiket keluhan',
                  message: `Tiket ${complaint.ticketNo} diperbarui menjadi ${values.status}.`,
                  link: '/merchant/pesanan',
                }),
                ...state.notifications,
              ]
            : state.notifications,
          auditLogs: [
            newAuditLog(
              admin?.id ?? 'admin',
              admin?.name ?? 'Admin',
              'UPDATE_COMPLAINT',
              'complaint',
              complaintId,
              `Menangani tiket ${complaint.ticketNo} menjadi ${values.status}. ${values.resolution ? `Catatan: ${values.resolution}` : ''}`,
            ),
            ...state.auditLogs,
          ],
        });
        return { ok: true, message: 'Tiket keluhan berhasil diperbarui.' };
      },

      markNotificationRead: (notificationId) =>
        set({
          notifications: get().notifications.map((item) =>
            item.id === notificationId ? { ...item, isRead: true } : item,
          ),
        }),

      markAllNotificationsRead: (role, recipientId) =>
        set({
          notifications: get().notifications.map((item) => {
            const matchesRole = item.role === role;
            const matchesRecipient = !recipientId || item.recipientId === recipientId || !item.recipientId;
            return matchesRole && matchesRecipient ? { ...item, isRead: true } : item;
          }),
        }),

      resetDemo: () => {
        const fresh = buildInitialState();
        const currentSession = get().session;
        const session = currentSession && fresh.users.some((user) => user.id === currentSession.userId)
          ? currentSession
          : null;
        set({ ...fresh, session });
      },
    }),
    {
      name: STORAGE_KEY,
      version: STORE_VERSION,
      migrate: (persisted, version) =>
        version === STORE_VERSION ? (persisted as AppStore) : ({ ...initialData } as AppStore),
    },
  ),
);
