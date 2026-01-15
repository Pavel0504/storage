import { apiClient } from './apiClient';
import { File } from '../types';
import { BulkDeleteRequest } from '../types/api';

export const filesService = {
  /**
   * Получить список файлов с фильтрацией
   * @param folderId ID папки (null для корневых файлов)
   * @param filters Опциональные фильтры (search, dateFrom, dateTo)
   * @returns Массив файлов
   */
  async getFiles(
    folderId: string | null,
    filters?: { search?: string; dateFrom?: string; dateTo?: string }
  ): Promise<File[]> {
    const params = new URLSearchParams();

    if (folderId === null) {
      params.append('folder_id', 'null');
    } else {
      params.append('folder_id', folderId);
    }

    if (filters?.search) {
      params.append('search', filters.search);
    }

    if (filters?.dateFrom) {
      params.append('dateFrom', filters.dateFrom);
    }

    if (filters?.dateTo) {
      params.append('dateTo', filters.dateTo);
    }

    const response = await apiClient.get<File[]>(
      `/files?${params.toString()}`
    );

    return response;
  },

  /**
   * Получить один файл по ID
   * @param id ID файла
   * @returns Файл
   */
  async getFile(id: string): Promise<File> {
    const response = await apiClient.get<File>(`/files/${id}`);
    return response;
  },

  /**
   * Обновить файл
   * @param id ID файла
   * @param data Данные для обновления
   * @returns Обновленный файл
   */
  async updateFile(id: string, data: { name?: string; folder_id?: string | null }): Promise<File> {
    const response = await apiClient.patch<File>(`/files/${id}`, data);
    return response;
  },

  /**
   * Удалить файл (мягкое удаление)
   * @param id ID файла
   */
  async deleteFile(id: string): Promise<void> {
    await apiClient.delete(`/files/${id}`);
  },

  /**
   * Массовое удаление файлов
   * @param ids Массив ID файлов для удаления
   */
  async deleteFiles(ids: string[]): Promise<void> {
    const request: BulkDeleteRequest = { ids };
    await apiClient.post('/files/bulk-delete', request);
  },

  /**
   * Переместить файл в другую папку
   * @param id ID файла для перемещения
   * @param newFolderId ID новой папки (null для корня)
   * @returns Обновленный файл
   */
  async moveFile(id: string, newFolderId: string | null): Promise<File> {
    const response = await apiClient.patch<File>(`/files/${id}/move`, {
      folder_id: newFolderId,
    });
    return response;
  },

  /**
   * Получить URL для скачивания файла
   * @param id ID файла
   * @returns URL для скачивания
   */
  async getDownloadUrl(id: string): Promise<string> {
    const response = await apiClient.get<{ url: string }>(`/files/${id}/download`);
    return response.url;
  },

  /**
   * Получить URL для потоковой передачи файла (видео)
   * @param id ID файла
   * @returns URL для стриминга
   */
  async getStreamUrl(id: string): Promise<string> {
    const response = await apiClient.get<{ url: string }>(`/files/${id}/stream`);
    return response.url;
  },
};
