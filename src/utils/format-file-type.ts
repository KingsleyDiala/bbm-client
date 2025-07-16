// Maps MIME types and extensions to user-friendly labels
const typeLabels: Record<string, string> = {
  // Images
  'image/jpeg': 'JPEG-Bild',
  'image/png': 'PNG-Bild',
  'image/webp': 'WebP-Bild',
  'image/gif': 'GIF-Bild',
  'image/svg+xml': 'SVG-Bild',
  'image/heic': 'HEIC-Bild',
  'image/heif': 'HEIF-Bild',
  // Documents
  'application/pdf': 'PDF-Dokument',
  'application/msword': 'Word-Dokument',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
    'Word-Dokument',
  'application/vnd.ms-excel': 'Excel-Tabelle',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
    'Excel-Tabelle',
  'application/vnd.ms-powerpoint': 'PowerPoint-Präsentation',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation':
    'PowerPoint-Präsentation',
  // Archives
  'application/zip': 'ZIP-Archiv',
  'application/x-rar-compressed': 'RAR-Archiv',
  // Audio/Video
  'audio/mpeg': 'MP3-Audio',
  'audio/wav': 'WAV-Audio',
  'video/mp4': 'MP4-Video',
  'video/quicktime': 'MOV-Video',
  // Plain text
  'text/plain': 'Textdatei',
  'text/csv': 'CSV-Datei',
  'application/xml': 'XML-Datei',
};

export function formatFileType(type: string, fallback?: string): string {
  if (!type) return fallback || 'Unknown';
  if (typeLabels[type]) return typeLabels[type];
  // Try to format e.g. application/vnd.custom-type -> Custom Type
  if (type.includes('/')) {
    const [main, sub] = type.split('/');
    if (sub) {
      return (
        sub
          .replace(/vnd\.|x-|openxmlformats-officedocument\.|\./g, ' ')
          .replace(/\s+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase()) +
        ' ' +
        main.charAt(0).toUpperCase() +
        main.slice(1)
      ).trim();
    }
    return main.charAt(0).toUpperCase() + main.slice(1);
  }
  return fallback || type;
}
