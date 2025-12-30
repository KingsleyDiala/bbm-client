import React from 'react';
import {
  FaFile,
  FaFileImage,
  FaFileWord,
  FaFileExcel,
  FaFilePowerpoint,
  FaFileAlt,
  FaFileArchive,
  FaFileAudio,
  FaFileVideo,
  FaFileCode,
} from 'react-icons/fa';
import { PiFilePdf, PiFileCsv } from 'react-icons/pi';
import {
  SiJavascript,
  SiTypescript,
  SiJson,
  SiHtml5,
  SiCss3,
  SiPython,
  SiPhp,
  SiCplusplus,
  SiCsharp,
  SiRuby,
  SiGo,
  SiSwift,
  SiKotlin,
  SiRust,
} from 'react-icons/si';

// Utility function to get file icon by MIME type or extension
export function getFileIconByType(type: string): React.ReactElement {
  const iconMap: { [key: string]: React.ReactElement } = {
    // Documents
    'application/pdf': <PiFilePdf className="h-5 w-5" />,
    'application/msword': <FaFileWord className="h-5 w-5 text-blue-600" />,
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': (
      <FaFileWord className="h-5 w-5 text-blue-600" />
    ),
    'application/vnd.ms-excel': (
      <FaFileExcel className="h-5 w-5 text-green-600" />
    ),
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': (
      <FaFileExcel className="h-5 w-5 text-green-600" />
    ),
    'application/vnd.ms-powerpoint': (
      <FaFilePowerpoint className="h-5 w-5 text-orange-600" />
    ),
    'application/vnd.openxmlformats-officedocument.presentationml.presentation':
      <FaFilePowerpoint className="h-5 w-5 text-orange-600" />,
    'text/plain': <FaFileAlt className="h-5 w-5" />,
    'text/csv': <PiFileCsv className="h-5 w-5" />,
    'application/xml': <FaFileCode className="h-5 w-5 text-purple-600" />,
    'application/json': <SiJson className="h-5 w-5 text-yellow-600" />,
    // Images
    'image/jpeg': <FaFileImage className="h-5 w-5 text-pink-500" />,
    'image/png': <FaFileImage className="h-5 w-5 text-pink-500" />,
    'image/gif': <FaFileImage className="h-5 w-5 text-pink-500" />,
    'image/webp': <FaFileImage className="h-5 w-5 text-pink-500" />,
    'image/svg+xml': <FaFileImage className="h-5 w-5 text-pink-500" />,
    'image/heic': <FaFileImage className="h-5 w-5 text-pink-500" />,
    'image/heif': <FaFileImage className="h-5 w-5 text-pink-500" />,
    // Archives
    'application/zip': <FaFileArchive className="h-5 w-5 text-yellow-700" />,
    'application/x-rar-compressed': (
      <FaFileArchive className="h-5 w-5 text-yellow-700" />
    ),
    'application/gzip': <FaFileArchive className="h-5 w-5 text-yellow-700" />,
    // Audio/Video
    'audio/mpeg': <FaFileAudio className="h-5 w-5 text-indigo-600" />,
    'audio/wav': <FaFileAudio className="h-5 w-5 text-indigo-600" />,
    'video/mp4': <FaFileVideo className="h-5 w-5 text-red-600" />,
    'video/quicktime': <FaFileVideo className="h-5 w-5 text-red-600" />,
    // Code
    'application/javascript': (
      <SiJavascript className="h-5 w-5 text-yellow-500" />
    ),
    'application/x-javascript': (
      <SiJavascript className="h-5 w-5 text-yellow-500" />
    ),
    'text/javascript': <SiJavascript className="h-5 w-5 text-yellow-500" />,
    'text/typescript': <SiTypescript className="h-5 w-5 text-blue-500" />,
    'text/html': <SiHtml5 className="h-5 w-5 text-orange-500" />,
    'text/css': <SiCss3 className="h-5 w-5 text-blue-500" />,
    'text/x-python': <SiPython className="h-5 w-5 text-blue-400" />,
    'text/x-php': <SiPhp className="h-5 w-5 text-indigo-700" />,
    'text/x-c++src': <SiCplusplus className="h-5 w-5 text-blue-700" />,
    'text/x-csharp': <SiCsharp className="h-5 w-5 text-purple-700" />,
    'text/x-ruby': <SiRuby className="h-5 w-5 text-red-500" />,
    'text/x-go': <SiGo className="h-5 w-5 text-cyan-700" />,
    'text/x-swift': <SiSwift className="h-5 w-5 text-orange-400" />,
    'text/x-kotlin': <SiKotlin className="h-5 w-5 text-purple-400" />,
    'text/x-rustsrc': <SiRust className="h-5 w-5 text-orange-700" />,
    // Fallback
    default: <FaFile className="h-5 w-5 text-gray-400" />,
  };
  return iconMap[type] || iconMap.default;
}
