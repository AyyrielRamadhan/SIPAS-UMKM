export function downloadBlob(content: BlobPart, filename: string, type: string): void {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function toCsv(rows: Array<Array<string | number>>, delimiter = ';'): string {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const value = String(cell ?? '');
          const needsQuote = value.includes(delimiter) || value.includes('"') || value.includes('\n');
          return needsQuote ? `"${value.replace(/"/g, '""')}"` : value;
        })
        .join(delimiter),
    )
    .join('\r\n');
}

export function downloadCsv(filename: string, rows: Array<Array<string | number>>): void {
  // BOM agar Excel membaca karakter Indonesia dengan benar.
  const content = `\uFEFF${toCsv(rows)}`;
  downloadBlob(content, filename, 'text/csv;charset=utf-8;');
}
