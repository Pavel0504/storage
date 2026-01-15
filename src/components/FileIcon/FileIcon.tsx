import {
  Folder,
  FileVideo,
  FileImage,
  FileText,
  File,
  FileArchive,
  FileAudio,
  FileCode,
  FileSpreadsheet
} from 'lucide-react';
import { FileType } from '../../types';

interface FileIconProps {
  type: 'folder' | FileType;
  mimeType?: string;
  size?: number;
  className?: string;
}

export default function FileIcon({
  type,
  mimeType = '',
  size = 48,
  className = ''
}: FileIconProps) {
  if (type === 'folder') {
    return <Folder size={size} className={`${className || 'text-accent-primary'}`} />;
  }

  if (type === 'video' || mimeType.startsWith('video/')) {
    return <FileVideo size={size} className={`${className || 'text-info'}`} />;
  }

  if (type === 'image' || mimeType.startsWith('image/')) {
    return <FileImage size={size} className={`${className || 'text-success'}`} />;
  }

  if (type === 'document' || mimeType.includes('pdf') ||
      mimeType.includes('document') || mimeType.includes('text') ||
      mimeType.includes('msword') || mimeType.includes('wordprocessingml')) {
    return <FileText size={size} className={`${className || 'text-warning'}`} />;
  }

  if (mimeType.includes('spreadsheet') || mimeType.includes('excel') ||
      mimeType.includes('sheet')) {
    return <FileSpreadsheet size={size} className={`${className || 'text-success'}`} />;
  }

  if (mimeType.includes('audio') || mimeType.startsWith('audio/')) {
    return <FileAudio size={size} className={`${className || 'text-accent-primary'}`} />;
  }

  if (mimeType.includes('zip') || mimeType.includes('archive') ||
      mimeType.includes('compressed') || mimeType.includes('rar') ||
      mimeType.includes('7z') || mimeType.includes('tar') || mimeType.includes('gz')) {
    return <FileArchive size={size} className={`${className || 'text-warning'}`} />;
  }

  if (mimeType.includes('javascript') || mimeType.includes('typescript') ||
      mimeType.includes('html') || mimeType.includes('css') ||
      mimeType.includes('json') || mimeType.includes('xml')) {
    return <FileCode size={size} className={`${className || 'text-info'}`} />;
  }

  return <File size={size} className={`${className || 'text-text-tertiary'}`} />;
}
