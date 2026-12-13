import { downloadBlob } from '@/lib/csv';

/** SheetJS dimuat dinamis agar bundle awal tetap ringan. */
export async function downloadXlsx(
  filename: string,
  sheetName: string,
  rows: Array<Array<string | number>>,
): Promise<void> {
  const XLSX = await import('xlsx');
  const worksheet = XLSX.utils.aoa_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31));
  const output = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  downloadBlob(
    output,
    filename,
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  );
}
