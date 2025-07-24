import { TFile } from '@/data/api/helper/fahrschule/upload';
import docIcon from '@public/doc-icon.svg';
import pdfIcon from '@public/pdf-icon.svg';
import xmlIcon from '@public/xml-icon.svg';
import imageIcon from '@public/image-icon.svg';
import folderIcon from '@public/folder-icon.svg';

// Returns the icon url or image url for a file type
export function getFileIcon(file: TFile) {
  const imageTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml',
    'image/bmp',
    'image/tiff',
    'image/x-icon',
    'image/heic',
    'image/heif',
    'image/avif',
    'image/apng',
    'image/pjpeg',
    'image/x-ms-bmp',
    'image/vnd.microsoft.icon',
  ];
  if (file.type && imageTypes.includes(file.type)) {
    return file.url || imageIcon;
  }
  if (file.type === 'application/pdf') return pdfIcon;
  if (file.type === 'application/xml' || file.type === 'text/xml')
    return xmlIcon;
  if (
    file.type === 'application/msword' ||
    file.type ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    file.type === 'application/vnd.ms-excel' ||
    file.type ===
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
    file.type === 'application/vnd.ms-powerpoint' ||
    file.type ===
      'application/vnd.openxmlformats-officedocument.presentationml.presentation' ||
    file.type === 'text/plain' ||
    file.type === 'application/rtf'
  ) {
    return docIcon;
  }
  if (file.type === 'folder') return folderIcon;
  return docIcon;
}
