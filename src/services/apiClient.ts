import { supabase } from './supabase';
import { ApiError } from '../types/api';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

export interface ApiRequestOptions extends RequestInit {
  requiresAuth?: boolean;
  skipRetry?: boolean;
}

class ApiClient {
  private baseUrl: string;
  private isRefreshing = false;
  private refreshPromise: Promise<void> | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async getAuthToken(): Promise<string | null> {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token || null;
  }

  private async refreshToken(): Promise<void> {
    if (this.isRefreshing && this.refreshPromise) {
      return this.refreshPromise;
    }

    this.isRefreshing = true;
    this.refreshPromise = (async () => {
      try {
        const { error } = await supabase.auth.refreshSession();
        if (error) {
          throw new Error('Failed to refresh token');
        }
      } finally {
        this.isRefreshing = false;
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      let errorData: any = {
        message: 'Произошла ошибка',
      };

      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        try {
          errorData = await response.json();
        } catch {
          errorData = { message: response.statusText || 'Произошла ошибка' };
        }
      } else {
        try {
          const text = await response.text();
          errorData = { message: text || response.statusText || 'Произошла ошибка' };
        } catch {
          errorData = { message: response.statusText || 'Произошла ошибка' };
        }
      }

      const error: ApiError = {
        message: errorData.message || `HTTP ${response.status}`,
        code: errorData.code,
        status: response.status,
        details: errorData.details,
      };

      throw error;
    }

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return response.json();
    }

    return response.text() as any;
  }

  async request<T = any>(
    endpoint: string,
    options: ApiRequestOptions = {}
  ): Promise<T> {
    const { requiresAuth = true, skipRetry = false, headers = {}, ...restOptions } = options;

    const requestHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(headers as Record<string, string>),
    };

    if (requiresAuth) {
      const token = await this.getAuthToken();
      if (token) {
        requestHeaders['Authorization'] = `Bearer ${token}`;
      }
    }

    const url = endpoint.startsWith('http')
      ? endpoint
      : `${this.baseUrl}${endpoint}`;

    try {
      const response = await fetch(url, {
        ...restOptions,
        headers: requestHeaders,
      });

      if (response.status === 401 && requiresAuth && !skipRetry) {
        try {
          await this.refreshToken();
          const newToken = await this.getAuthToken();

          if (newToken) {
            requestHeaders['Authorization'] = `Bearer ${newToken}`;
            const retryResponse = await fetch(url, {
              ...restOptions,
              headers: requestHeaders,
            });
            return this.handleResponse<T>(retryResponse);
          }
        } catch (refreshError) {
          throw {
            message: 'Сессия истекла. Пожалуйста, войдите снова.',
            code: 'TOKEN_REFRESH_FAILED',
            status: 401,
          } as ApiError;
        }
      }

      return this.handleResponse<T>(response);
    } catch (error) {
      if ((error as ApiError).status) {
        throw error;
      }

      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw {
          message: 'Не удалось подключиться к серверу. Проверьте подключение к интернету.',
          code: 'NETWORK_ERROR',
          status: 0,
        } as ApiError;
      }

      throw error;
    }
  }

  async get<T = any>(endpoint: string, options?: ApiRequestOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  async post<T = any>(
    endpoint: string,
    data?: any,
    options?: ApiRequestOptions
  ): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T = any>(
    endpoint: string,
    data?: any,
    options?: ApiRequestOptions
  ): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async patch<T = any>(
    endpoint: string,
    data?: any,
    options?: ApiRequestOptions
  ): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T = any>(endpoint: string, options?: ApiRequestOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }

  getBaseUrl(): string {
    return this.baseUrl;
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
