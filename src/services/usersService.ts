import { supabase } from './supabase';
import { User, UserSettings } from '../types';

export const usersService = {
  /**
   * Получить профиль текущего пользователя
   * @returns Профиль пользователя
   */
  async getProfile(): Promise<User> {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (error) throw error;

    if (data) {
      return data;
    }

    return {
      id: authUser.id,
      email: authUser.email || '',
      name: authUser.email?.split('@')[0] || 'User',
      settings: {
        theme: 'dark' as any,
        viewMode: 'grid' as any,
      },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  },

  /**
   * Обновить настройки пользователя
   * @param settings Новые настройки
   * @returns Обновленный пользователь
   */
  async updateSettings(settings: Partial<UserSettings>): Promise<User> {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) throw new Error('Not authenticated');

    const currentProfile = await this.getProfile();

    const updatedSettings = {
      ...currentProfile.settings,
      ...settings,
    };

    const { data, error } = await supabase
      .from('users')
      .upsert({
        id: authUser.id,
        email: authUser.email || '',
        name: currentProfile.name,
        settings: updatedSettings,
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'id',
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Обновить профиль пользователя
   * @param data Данные для обновления (имя и т.д.)
   * @returns Обновленный пользователь
   */
  async updateProfile(data: { name?: string }): Promise<User> {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) throw new Error('Not authenticated');

    const currentProfile = await this.getProfile();

    const { data: updatedUser, error } = await supabase
      .from('users')
      .upsert({
        id: authUser.id,
        email: authUser.email || '',
        name: data.name || currentProfile.name,
        settings: currentProfile.settings,
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'id',
      })
      .select()
      .single();

    if (error) throw error;
    return updatedUser;
  },

  /**
   * Получить статистику пользователя
   * @returns Статистика (количество папок, файлов, использованное место)
   */
  async getStatistics(): Promise<{
    totalFolders: number;
    totalFiles: number;
    totalSize: number;
    videoCount: number;
    imageCount: number;
    documentCount: number;
  }> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const [foldersResult, filesResult, videoResult, imageResult, documentResult] = await Promise.all([
      supabase
        .from('folders')
        .select('id', { count: 'exact', head: true })
        .eq('owner_id', user.id)
        .eq('is_deleted', false),

      supabase
        .from('files')
        .select('size')
        .eq('owner_id', user.id)
        .eq('is_deleted', false),

      supabase
        .from('files')
        .select('id', { count: 'exact', head: true })
        .eq('owner_id', user.id)
        .eq('type', 'video')
        .eq('is_deleted', false),

      supabase
        .from('files')
        .select('id', { count: 'exact', head: true })
        .eq('owner_id', user.id)
        .eq('type', 'image')
        .eq('is_deleted', false),

      supabase
        .from('files')
        .select('id', { count: 'exact', head: true })
        .eq('owner_id', user.id)
        .eq('type', 'document')
        .eq('is_deleted', false),
    ]);

    const totalFolders = foldersResult.count || 0;
    const totalFiles = filesResult.data?.length || 0;
    const totalSize = filesResult.data?.reduce((sum, file) => sum + (file.size || 0), 0) || 0;
    const videoCount = videoResult.count || 0;
    const imageCount = imageResult.count || 0;
    const documentCount = documentResult.count || 0;

    return {
      totalFolders,
      totalFiles,
      totalSize,
      videoCount,
      imageCount,
      documentCount,
    };
  },
};
