import { apiClient } from './apiClient';
import { Folder } from '../types';
import { CreateFolderRequest, UpdateFolderRequest, BulkDeleteRequest } from '../types/api';

export const foldersService = {
  /**
   * Получить список папок с фильтрацией
   * @param parentId ID родительской папки (null для корневых папок)
   * @param filters Опциональные фильтры (search, dateFrom, dateTo)
   * @returns Массив папок
   */
  async getFolders(
    parentId: string | null,
    filters?: { search?: string; dateFrom?: string; dateTo?: string }
  ): Promise<Folder[]> {
    const params = new URLSearchParams();

    if (parentId === null) {
      params.append('parent_id', 'null');
    } else {
      params.append('parent_id', parentId);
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

    const response = await apiClient.get<Folder[]>(
      `/folders?${params.toString()}`
    );

    return response;
  },

  /**
   * Получить одну папку по ID
   * @param id ID папки
   * @returns Папка
   */
  async getFolder(id: string): Promise<Folder> {
    const response = await apiClient.get<Folder>(`/folders/${id}`);
    return response;
  },

  /**
   * Создать новую папку
   * @param data Данные для создания папки (name, parent_id)
   * @returns Созданная папка
   */
  async createFolder(data: CreateFolderRequest): Promise<Folder> {
    const response = await apiClient.post<Folder>('/folders', data);
    return response;
  },

  /**
   * Обновить существующую папку
   * @param id ID папки
   * @param data Данные для обновления (name, parent_id, thumbnail)
   * @returns Обновленная папка
   */
  async updateFolder(id: string, data: UpdateFolderRequest): Promise<Folder> {
    const response = await apiClient.patch<Folder>(`/folders/${id}`, data);
    return response;
  },

  /**
   * Удалить папку (мягкое удаление)
   * @param id ID папки
   */
  async deleteFolder(id: string): Promise<void> {
    await apiClient.delete(`/folders/${id}`);
  },

  /**
   * Массовое удаление папок
   * @param ids Массив ID папок для удаления
   */
  async deleteFolders(ids: string[]): Promise<void> {
    const request: BulkDeleteRequest = { ids };
    await apiClient.post('/folders/bulk-delete', request);
  },

  /**
   * Переместить папку в другую папку
   * @param id ID папки для перемещения
   * @param newParentId ID новой родительской папки (null для корня)
   * @returns Обновленная папка
   */
  async moveFolder(id: string, newParentId: string | null): Promise<Folder> {
    const response = await apiClient.patch<Folder>(`/folders/${id}/move`, {
      parent_id: newParentId,
    });
    return response;
  },
};
