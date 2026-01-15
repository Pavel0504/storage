import { supabase } from './supabase';
import { UserFileProgress, File } from '../types';

export const videoService = {
  /**
   * Получить прогресс просмотра видео для текущего пользователя
   * @param fileId ID видео файла
   * @returns Прогресс просмотра или null если видео не начато
   */
  async getVideoProgress(fileId: string): Promise<UserFileProgress | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('user_file_progress')
        .select('*')
        .eq('file_id', fileId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error getting video progress:', error);
      return null;
    }
  },

  /**
   * Обновить позицию просмотра видео
   * @param fileId ID видео файла
   * @param positionSeconds Позиция в секундах
   * @param durationSeconds Общая длительность видео в секундах
   * @returns Обновленный прогресс
   */
  async updateVideoProgress(
    fileId: string,
    positionSeconds: number,
    durationSeconds: number
  ): Promise<UserFileProgress> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const isViewed = positionSeconds >= durationSeconds * 0.95;

    const { data, error } = await supabase
      .from('user_file_progress')
      .upsert({
        user_id: user.id,
        file_id: fileId,
        position_seconds: positionSeconds,
        duration_seconds: durationSeconds,
        is_viewed: isViewed,
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'user_id,file_id',
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Отметить видео как просмотренное полностью
   * @param fileId ID видео файла
   * @returns Обновленный прогресс
   */
  async markAsComplete(fileId: string): Promise<UserFileProgress> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const progress = await this.getVideoProgress(fileId);

    const { data, error } = await supabase
      .from('user_file_progress')
      .upsert({
        user_id: user.id,
        file_id: fileId,
        position_seconds: progress?.duration_seconds || 0,
        duration_seconds: progress?.duration_seconds || 0,
        is_viewed: true,
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'user_id,file_id',
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Получить последние незавершенные видео
   * @param limit Максимальное количество видео (по умолчанию 10)
   * @returns Массив прогрессов с информацией о файлах
   */
  async getUnfinishedVideos(limit: number = 10): Promise<Array<UserFileProgress & { file: File }>> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('user_file_progress')
      .select(`
        *,
        file:files(*)
      `)
      .eq('user_id', user.id)
      .eq('is_viewed', false)
      .order('updated_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return (data || []) as Array<UserFileProgress & { file: File }>;
  },

  /**
   * Получить последнее незавершенное видео
   * @returns Прогресс с информацией о файле или null
   */
  async getLastUnfinishedVideo(): Promise<(UserFileProgress & { file: File }) | null> {
    try {
      const videos = await this.getUnfinishedVideos(1);
      return videos.length > 0 ? videos[0] : null;
    } catch (error) {
      console.error('Error getting last unfinished video:', error);
      return null;
    }
  },

  /**
   * Сбросить прогресс видео (начать просмотр заново)
   * @param fileId ID видео файла
   */
  async resetProgress(fileId: string): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
      .from('user_file_progress')
      .delete()
      .eq('file_id', fileId)
      .eq('user_id', user.id);

    if (error) throw error;
  },

  /**
   * Получить URL для потоковой передачи видео
   * @param fileId ID видео файла
   * @returns URL для стриминга
   */
  async getStreamUrl(fileId: string): Promise<string> {
    const { data: file, error: fileError } = await supabase
      .from('files')
      .select('path')
      .eq('id', fileId)
      .single();

    if (fileError) throw fileError;

    const { data } = supabase.storage
      .from('media')
      .getPublicUrl(file.path);

    return data.publicUrl;
  },
};
