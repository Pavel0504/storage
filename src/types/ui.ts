import { File, Folder } from './database';

export interface BreadcrumbItem {
  id: string | null;
  name: string;
  path: string;
}

export interface ContentItem {
  id: string;
  name: string;
  type: 'folder' | 'file';
  created_at: string;
  updated_at: string;
  size?: number;
  thumbnail?: string | null;
  isViewed?: boolean;
  file?: File;
  folder?: Folder;
}

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
  action?: ToastAction;
}

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export interface SelectionState {
  selectedIds: Set<string>;
  isSelectionMode: boolean;
  lastSelectedIndex: number | null;
}

export interface UploadProgress {
  upload_id: string;
  filename: string;
  progress: number;
  status: 'pending' | 'uploading' | 'completed' | 'failed';
  error?: string;
}
