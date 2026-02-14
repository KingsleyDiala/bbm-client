/**
 * Export utilities for multiple formats (CSV, Excel, JSON, PDF)
 * Supports German-localized headers and values
 */

export type ExportFormat = 'csv' | 'excel' | 'json' | 'pdf';

export interface ExportColumn {
  key: string;
  header: string;
  formatter?: (value: any, row: any) => string;
}

export interface ExportOptions {
  filename: string;
  title?: string;
  columns: ExportColumn[];
  data: any[];
  /** Label for "Created at" in PDF footer (for i18n support) */
  createdAtLabel?: string;
}

/**
 * Escape CSV special characters
 */
function escapeCSVValue(value: any): string {
  if (value === null || value === undefined) {
    return '';
  }
  const stringValue = String(value);
  // Escape quotes and wrap in quotes if contains special characters
  if (
    stringValue.includes(',') ||
    stringValue.includes('"') ||
    stringValue.includes('\n') ||
    stringValue.includes('\r')
  ) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  return stringValue;
}

/**
 * Format a single row of data according to column definitions
 */
function formatRow(row: any, columns: ExportColumn[]): Record<string, string> {
  const formattedRow: Record<string, string> = {};
  columns.forEach((col) => {
    const rawValue = row[col.key];
    formattedRow[col.header] = col.formatter
      ? col.formatter(rawValue, row)
      : rawValue ?? '';
  });
  return formattedRow;
}

/**
 * Export data to CSV format
 */
export function exportToCSV(options: ExportOptions): void {
  const { filename, columns, data } = options;

  // Create header row
  const headers = columns.map((col) => escapeCSVValue(col.header)).join(',');

  // Create data rows
  const rows = data.map((row) => {
    return columns
      .map((col) => {
        const value = col.formatter
          ? col.formatter(row[col.key], row)
          : row[col.key];
        return escapeCSVValue(value);
      })
      .join(',');
  });

  // Add BOM for proper UTF-8 encoding in Excel
  const BOM = '\uFEFF';
  const csvContent = BOM + headers + '\n' + rows.join('\n');

  // Create and trigger download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, `${filename}.csv`);
}

/**
 * Export data to JSON format
 */
export function exportToJSON(options: ExportOptions): void {
  const { filename, columns, data } = options;

  // Format data with translated headers
  const formattedData = data.map((row) => formatRow(row, columns));

  const jsonContent = JSON.stringify(formattedData, null, 2);
  const blob = new Blob([jsonContent], {
    type: 'application/json;charset=utf-8;',
  });
  downloadBlob(blob, `${filename}.json`);
}

/**
 * Export data to Excel format (XLSX via HTML table)
 * Uses Excel-compatible HTML table format
 */
export function exportToExcel(options: ExportOptions): void {
  const { filename, title, columns, data } = options;

  // Create Excel-compatible HTML
  let html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:x="urn:schemas-microsoft-com:office:excel"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="UTF-8">
      <!--[if gte mso 9]>
      <xml>
        <x:ExcelWorkbook>
          <x:ExcelWorksheets>
            <x:ExcelWorksheet>
              <x:Name>${title || filename}</x:Name>
              <x:WorksheetOptions>
                <x:DisplayGridlines/>
              </x:WorksheetOptions>
            </x:ExcelWorksheet>
          </x:ExcelWorksheets>
        </x:ExcelWorkbook>
      </xml>
      <![endif]-->
      <style>
        table { border-collapse: collapse; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #4472C4; color: white; font-weight: bold; }
        tr:nth-child(even) { background-color: #f2f2f2; }
      </style>
    </head>
    <body>
      <table>
        <thead>
          <tr>
            ${columns
              .map((col) => `<th>${escapeHTML(col.header)}</th>`)
              .join('')}
          </tr>
        </thead>
        <tbody>
  `;

  data.forEach((row) => {
    html += '<tr>';
    columns.forEach((col) => {
      const value = col.formatter
        ? col.formatter(row[col.key], row)
        : row[col.key];
      html += `<td>${escapeHTML(value ?? '')}</td>`;
    });
    html += '</tr>';
  });

  html += `
        </tbody>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob([html], {
    type: 'application/vnd.ms-excel;charset=utf-8;',
  });
  downloadBlob(blob, `${filename}.xls`);
}

/**
 * Export data to PDF format (via print dialog)
 * Opens a print dialog with formatted table
 */
export function exportToPDF(options: ExportOptions): void {
  const { title, columns, data, createdAtLabel } = options;

  // Create print-friendly HTML
  const printContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>${title || 'Export'}</title>
      <style>
        @media print {
          @page {
            size: A4 landscape;
            margin: 10mm;
          }
        }
        body {
          font-family: Arial, sans-serif;
          font-size: 10px;
          padding: 20px;
        }
        h1 {
          font-size: 16px;
          margin-bottom: 20px;
          color: #333;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 10px;
        }
        th, td {
          border: 1px solid #ddd;
          padding: 6px 8px;
          text-align: left;
          font-size: 9px;
        }
        th {
          background-color: #4472C4;
          color: white;
          font-weight: bold;
        }
        tr:nth-child(even) {
          background-color: #f9f9f9;
        }
        .footer {
          margin-top: 20px;
          font-size: 8px;
          color: #666;
          text-align: right;
        }
      </style>
    </head>
    <body>
      ${title ? `<h1>${escapeHTML(title)}</h1>` : ''}
      <table>
        <thead>
          <tr>
            ${columns
              .map((col) => `<th>${escapeHTML(col.header)}</th>`)
              .join('')}
          </tr>
        </thead>
        <tbody>
          ${data
            .map(
              (row) => `
            <tr>
              ${columns
                .map((col) => {
                  const value = col.formatter
                    ? col.formatter(row[col.key], row)
                    : row[col.key];
                  return `<td>${escapeHTML(value ?? '')}</td>`;
                })
                .join('')}
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
      <div class="footer">
        ${createdAtLabel || 'Created at'}: ${new Date().toLocaleDateString(
          'de-DE',
          {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          }
        )}
      </div>
    </body>
    </html>
  `;

  // Open print window
  const printWindow = window.open('', '_blank', 'width=1200,height=800');
  if (printWindow) {
    printWindow.document.write(printContent);
    printWindow.document.close();
    // Wait for content to load before printing
    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
    };
  }
}

/**
 * Unified export function that handles all formats
 */
export function exportData(format: ExportFormat, options: ExportOptions): void {
  switch (format) {
    case 'csv':
      exportToCSV(options);
      break;
    case 'excel':
      exportToExcel(options);
      break;
    case 'json':
      exportToJSON(options);
      break;
    case 'pdf':
      exportToPDF(options);
      break;
    default:
      console.error(`Unknown export format: ${format}`);
  }
}

/**
 * Helper function to escape HTML special characters
 */
function escapeHTML(str: any): string {
  if (str === null || str === undefined) {
    return '';
  }
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Helper function to trigger file download
 */
function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
