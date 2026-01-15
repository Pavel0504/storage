export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
  details?: Record<string, any>;
}

export interface FilterOptions {
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  sortBy?: SortField;
  sortOrder?: SortOrder;
  type?: string;
}

export type SortField = 'name' | 'created_at' | 'updated_at' | 'size';
export type SortOrder = 'asc' | 'desc';

export interface CreateFolderRequest {
  name: string;
  parent_id?: string | null;
}

export interface UpdateFolderRequest {
  name?: string;
  parent_id?: string | null;
  thumbnail?: string | null;
}

export interface InitUploadRequest {
  filename: string;
  size: number;
  mime_type: string;
  folder_id?: string | null;
  total_chunks: number;
}

export interface InitUploadResponse {
  upload_id: string;
  chunk_size: number;
}

export interface UploadChunkRequest {
  upload_id: string;
  chunk_index: number;
  chunk: Blob;
}

export interface CompleteUploadRequest {
  upload_id: string;
}

export interface UpdateVideoProgressRequest {
  position_seconds: number;
  duration_seconds: number;
}

export interface BulkDeleteRequest {
  ids: string[];
}
