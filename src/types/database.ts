export interface User {
  id: string;
  email: string;
  name: string;
  settings: UserSettings;
  created_at: string;
  updated_at: string;
}

export interface UserSettings {
  theme: Theme;
  viewMode: ViewMode;
}

export interface Folder {
  id: string;
  name: string;
  parent_id: string | null;
  owner_id: string;
  thumbnail: string | null;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
}

export interface File {
  id: string;
  name: string;
  folder_id: string | null;
  owner_id: string;
  type: FileType;
  size: number;
  path: string;
  mime_type: string;
  thumbnail_path: string | null;
  duration_seconds: number | null;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserFileProgress {
  id: string;
  user_id: string;
  file_id: string;
  position_seconds: number;
  duration_seconds: number;
  is_viewed: boolean;
  updated_at: string;
}

export interface Upload {
  upload_id: string;
  file_id: string | null;
  user_id: string;
  filename: string;
  status: UploadStatus;
  total_chunks: number;
  uploaded_chunks: number;
  created_at: string;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  action: ActivityAction;
  target_type: TargetType;
  target_id: string | null;
  details: Record<string, any> | null;
  created_at: string;
}

export type FileType = 'video' | 'image' | 'document' | 'other';

export type UploadStatus = 'pending' | 'uploading' | 'completed' | 'failed';

export type ActivityAction = 'create' | 'update' | 'delete' | 'view';

export type TargetType = 'folder' | 'file';

export enum ViewMode {
  Grid = 'grid',
  List = 'list',
}

export enum Theme {
  Light = 'light',
  Dark = 'dark',
  Auto = 'auto',
}
