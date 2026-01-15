import { supabase } from './supabase';
import { User } from '../types';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthError {
  message: string;
  code?: string;
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<{ user: User | null; error: AuthError | null }> {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password,
      });

      if (error) {
        return {
          user: null,
          error: { message: error.message, code: error.status?.toString() },
        };
      }

      if (!data.user) {
        return {
          user: null,
          error: { message: 'Не удалось войти в систему' },
        };
      }

      const { data: profile } = await supabase
        .from('users')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle();

      const user: User = profile || {
        id: data.user.id,
        email: data.user.email || '',
        name: data.user.email?.split('@')[0] || 'User',
        settings: {
          theme: 'dark' as any,
          viewMode: 'grid' as any,
        },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      return { user, error: null };
    } catch (err) {
      return {
        user: null,
        error: {
          message: err instanceof Error ? err.message : 'Произошла ошибка при входе',
        },
      };
    }
  },

  async logout(): Promise<{ error: AuthError | null }> {
    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        return { error: { message: error.message } };
      }

      return { error: null };
    } catch (err) {
      return {
        error: {
          message: err instanceof Error ? err.message : 'Произошла ошибка при выходе',
        },
      };
    }
  },

  async getCurrentUser(): Promise<User | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return null;

      const { data: profile } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (profile) {
        return profile;
      }

      return {
        id: user.id,
        email: user.email || '',
        name: user.email?.split('@')[0] || 'User',
        settings: {
          theme: 'dark' as any,
          viewMode: 'grid' as any,
        },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
    } catch {
      return null;
    }
  },

  async refreshToken(): Promise<{ error: AuthError | null }> {
    try {
      const { error } = await supabase.auth.refreshSession();

      if (error) {
        return { error: { message: error.message } };
      }

      return { error: null };
    } catch (err) {
      return {
        error: {
          message: err instanceof Error ? err.message : 'Не удалось обновить токен',
        },
      };
    }
  },

  getSession() {
    return supabase.auth.getSession();
  },
};
