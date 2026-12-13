/** Label sisa waktu ramah-baca untuk pesanan yang menunggu pembayaran. */
export function countdownLabel(target: string): string {
  const diff = new Date(target).getTime() - Date.now();
  if (!Number.isFinite(diff) || diff <= 0) return 'sudah kedaluwarsa';
  const hours = Math.floor(diff / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  if (hours >= 1) return `${hours} jam ${minutes} menit`;
  return `${Math.max(1, minutes)} menit`;
}

/** Jam yang ditampilkan di kartu pesanan: status bayar terakhir atau dibuat. */
export function orderTimeLabel(order: { paidAt?: string; createdAt: string }): string {
  return order.paidAt ?? order.createdAt;
}
