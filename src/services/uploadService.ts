import { apiClient } from './apiClient';
import { supabase } from './supabase';
import {
  InitUploadRequest,
  InitUploadResponse,
  UploadChunkRequest,
  CompleteUploadRequest,
} from '../types/api';
import { File as FileType } from '../types';

const CHUNK_SIZE = 5 * 1024 * 1024; // 5MB chunks

export interface UploadProgressEvent {
  uploadId: string;
  filename: string;
  progress: number;
  chunkIndex: number;
  totalChunks: number;
  bytesUploaded: number;
  totalBytes: number;
}

export interface UploadCompleteEvent {
  uploadId: string;
  filename: string;
  file: FileType;
}

export interface UploadErrorEvent {
  uploadId: string;
  filename: string;
  error: string;
  chunkIndex?: number;
}

type ProgressCallback = (event: UploadProgressEvent) => void;
type CompleteCallback = (event: UploadCompleteEvent) => void;
type ErrorCallback = (event: UploadErrorEvent) => void;

interface ActiveUpload {
  uploadId: string;
  filename: string;
  file: File;
  totalChunks: number;
  uploadedChunks: number;
  abortController: AbortController;
}

class UploadService {
  private activeUploads: Map<string, ActiveUpload> = new Map();

  async uploadFile(
    file: File,
    folderId: string | null,
    onProgress: ProgressCallback,
    onComplete: CompleteCallback,
    onError: ErrorCallback
  ): Promise<void> {
    const totalChunks = Math.ceil(file.size / CHUNK_SIZE);

    try {
      // Initialize upload
      const initRequest: InitUploadRequest = {
        filename: file.name,
        size: file.size,
        mime_type: file.type,
        folder_id: folderId,
        total_chunks: totalChunks,
      };

      const initResponse = await apiClient.post<InitUploadResponse>(
        '/uploads/init',
        initRequest
      );

      const uploadId = initResponse.upload_id;
      const abortController = new AbortController();

      // Track active upload
      this.activeUploads.set(uploadId, {
        uploadId,
        filename: file.name,
        file,
        totalChunks,
        uploadedChunks: 0,
        abortController,
      });

      // Upload chunks
      for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
        const start = chunkIndex * CHUNK_SIZE;
        const end = Math.min(start + CHUNK_SIZE, file.size);
        const chunk = file.slice(start, end);

        await this.uploadChunk(
          uploadId,
          chunkIndex,
          chunk,
          file.name,
          file.size,
          totalChunks,
          onProgress,
          abortController.signal
        );

        // Update uploaded chunks count
        const activeUpload = this.activeUploads.get(uploadId);
        if (activeUpload) {
          activeUpload.uploadedChunks = chunkIndex + 1;
        }
      }

      // Complete upload
      const completeRequest: CompleteUploadRequest = {
        upload_id: uploadId,
      };

      const fileData = await apiClient.post<FileType>(
        `/uploads/${uploadId}/complete`,
        completeRequest
      );

      // Cleanup
      this.activeUploads.delete(uploadId);

      // Call complete callback
      onComplete({
        uploadId,
        filename: file.name,
        file: fileData,
      });
    } catch (error) {
      const uploadId = Array.from(this.activeUploads.values()).find(
        (u) => u.filename === file.name
      )?.uploadId;

      if (uploadId) {
        this.activeUploads.delete(uploadId);
      }

      onError({
        uploadId: uploadId || '',
        filename: file.name,
        error: error instanceof Error ? error.message : 'Ошибка загрузки',
      });
    }
  }

  private async uploadChunk(
    uploadId: string,
    chunkIndex: number,
    chunk: Blob,
    filename: string,
    totalBytes: number,
    totalChunks: number,
    onProgress: ProgressCallback,
    signal: AbortSignal
  ): Promise<void> {
    const formData = new FormData();
    formData.append('chunk', chunk);
    formData.append('chunk_index', chunkIndex.toString());

    const xhr = new XMLHttpRequest();

    return new Promise((resolve, reject) => {
      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) {
          const chunkProgress = (event.loaded / event.total) * 100;
          const completedChunks = chunkIndex;
          const currentChunkWeight = 1 / totalChunks;
          const overallProgress = Math.round(
            ((completedChunks + chunkProgress / 100) / totalChunks) * 100
          );

          const bytesUploadedPrevious = chunkIndex * CHUNK_SIZE;
          const bytesUploadedCurrent = event.loaded;
          const bytesUploaded = bytesUploadedPrevious + bytesUploadedCurrent;

          onProgress({
            uploadId,
            filename,
            progress: overallProgress,
            chunkIndex,
            totalChunks,
            bytesUploaded,
            totalBytes,
          });
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve();
        } else {
          reject(new Error(`HTTP ${xhr.status}: ${xhr.statusText}`));
        }
      });

      xhr.addEventListener('error', () => {
        reject(new Error('Ошибка сети'));
      });

      xhr.addEventListener('abort', () => {
        reject(new Error('Загрузка отменена'));
      });

      signal.addEventListener('abort', () => {
        xhr.abort();
      });

      const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
      xhr.open('PUT', `${apiBaseUrl}/uploads/${uploadId}/chunk`);

      // Add auth token
      supabase.auth.getSession().then(({ data }) => {
        const token = data.session?.access_token;
        if (token) {
          xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        }
        xhr.send(formData);
      });
    });
  }

  cancelUpload(uploadId: string): void {
    const activeUpload = this.activeUploads.get(uploadId);
    if (activeUpload) {
      activeUpload.abortController.abort();
      this.activeUploads.delete(uploadId);
    }
  }

  cancelAllUploads(): void {
    this.activeUploads.forEach((upload) => {
      upload.abortController.abort();
    });
    this.activeUploads.clear();
  }

  getActiveUploads(): string[] {
    return Array.from(this.activeUploads.keys());
  }

  isUploading(uploadId: string): boolean {
    return this.activeUploads.has(uploadId);
  }
}

export const uploadService = new UploadService();
