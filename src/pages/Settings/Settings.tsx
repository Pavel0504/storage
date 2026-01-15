import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, ArrowLeft, User as UserIcon, BarChart3, Zap } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { Theme, ViewMode } from '../../types';
import Layout from '../../components/Layout/Layout';
import { BreadcrumbItem } from '../../types';
import { usersService } from '../../services';
import { formatFileSize } from '../../utils/formatters';

interface Statistics {
  totalFolders: number;
  totalFiles: number;
  totalSize: number;
  videoCount: number;
  imageCount: number;
  documentCount: number;
}

export default function Settings() {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();

  const [localTheme, setLocalTheme] = useState<Theme>(theme);
  const [viewMode, setViewMode] = useState<ViewMode>(
    user?.settings?.viewMode || ViewMode.Grid
  );
  const [userName, setUserName] = useState(user?.name || '');
  const [enableAnimations, setEnableAnimations] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  const breadcrumbs: BreadcrumbItem[] = [
    { id: null, name: 'Главная', path: '/' },
    { id: 'settings', name: 'Настройки', path: '/settings' },
  ];

  useEffect(() => {
    loadStatistics();
  }, []);

  useEffect(() => {
    const changed =
      localTheme !== theme ||
      viewMode !== (user?.settings?.viewMode || ViewMode.Grid) ||
      userName !== (user?.name || '');
    setHasChanges(changed);
  }, [localTheme, viewMode, userName, theme, user]);

  const loadStatistics = async () => {
    try {
      const stats = await usersService.getStatistics();
      setStatistics(stats);
    } catch (error) {
      console.error('Error loading statistics:', error);
      showToast('error', 'Не удалось загрузить статистику', 3000);
    } finally {
      setIsLoadingStats(false);
    }
  };

  const handleNavigate = (item: BreadcrumbItem) => {
    if (item.path) {
      navigate(item.path);
    }
  };

  const handleBack = () => {
    navigate('/');
  };

  const handleSave = async () => {
    setIsSaving(true);

    try {
      if (userName !== user?.name) {
        await usersService.updateProfile({ name: userName });
      }

      if (
        localTheme !== theme ||
        viewMode !== (user?.settings?.viewMode || ViewMode.Grid)
      ) {
        await usersService.updateSettings({
          theme: localTheme,
          viewMode: viewMode,
        });
        setTheme(localTheme);
      }

      await refreshUser();

      showToast('success', 'Настройки успешно сохранены', 3000);
      setHasChanges(false);
    } catch (error) {
      console.error('Error saving settings:', error);
      showToast(
        'error',
        error instanceof Error ? error.message : 'Не удалось сохранить настройки',
        5000
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Layout
      breadcrumbs={breadcrumbs}
      onNavigate={handleNavigate}
      onBack={handleBack}
      showBackButton={true}
    >
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-bg-elevated rounded-lg shadow-lg border border-border-primary overflow-hidden animate-scale-in">
          <div className="border-b border-border-primary p-6">
            <h1 className="text-3xl font-bold text-text-primary">Настройки</h1>
            <p className="text-text-secondary mt-2">
              Настройте параметры приложения под себя
            </p>
          </div>

          <div className="p-6 space-y-8">
            <section>
              <div className="flex items-center gap-2 mb-4">
                <UserIcon size={24} className="text-accent-primary" />
                <h2 className="text-xl font-semibold text-text-primary">
                  Профиль
                </h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="user-name"
                    className="block text-text-primary font-medium mb-2"
                  >
                    Имя пользователя
                  </label>
                  <input
                    id="user-name"
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="w-full px-4 py-3 rounded-md bg-bg-secondary border border-border-primary text-text-primary placeholder-text-tertiary focus:outline-none focus:border-accent-primary focus:ring-2 focus:ring-accent-primary focus:ring-opacity-50 transition-all"
                    placeholder="Введите ваше имя"
                  />
                </div>

                <div className="bg-bg-secondary rounded-lg p-4 border border-border-primary space-y-2">
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Email:</span>
                    <span className="text-text-primary font-medium">{user?.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">ID:</span>
                    <span className="text-text-tertiary text-sm font-mono truncate max-w-xs">
                      {user?.id}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-text-primary mb-4">
                Внешний вид
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-text-primary font-medium mb-3">
                    Тема оформления
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { value: Theme.Light, label: 'Светлая', desc: 'Светлый фон' },
                      { value: Theme.Dark, label: 'Темная', desc: 'Темный фон' },
                      { value: Theme.Auto, label: 'Авто', desc: 'Системная' },
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() => setLocalTheme(option.value)}
                        className={`p-4 rounded-lg border-2 transition-all text-left ${
                          localTheme === option.value
                            ? 'border-accent-primary bg-accent-primary bg-opacity-10'
                            : 'border-border-primary hover:border-accent-primary hover:bg-bg-hover'
                        }`}
                      >
                        <div className="font-semibold text-text-primary">
                          {option.label}
                        </div>
                        <div className="text-sm text-text-secondary mt-1">
                          {option.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-text-primary font-medium mb-3">
                    Режим отображения по умолчанию
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { value: ViewMode.Grid, label: 'Сетка', desc: 'Крупные плитки' },
                      { value: ViewMode.List, label: 'Список', desc: 'Компактный список' },
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() => setViewMode(option.value)}
                        className={`p-4 rounded-lg border-2 transition-all text-left ${
                          viewMode === option.value
                            ? 'border-accent-primary bg-accent-primary bg-opacity-10'
                            : 'border-border-primary hover:border-accent-primary hover:bg-bg-hover'
                        }`}
                      >
                        <div className="font-semibold text-text-primary">
                          {option.label}
                        </div>
                        <div className="text-sm text-text-secondary mt-1">
                          {option.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section>
              <div className="flex items-center gap-2 mb-4">
                <Zap size={24} className="text-accent-primary" />
                <h2 className="text-xl font-semibold text-text-primary">
                  Поведение
                </h2>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 bg-bg-secondary rounded-lg border border-border-primary">
                  <div className="flex-1">
                    <p className="text-text-primary font-medium">
                      Анимации интерфейса
                    </p>
                    <p className="text-text-tertiary text-sm mt-1">
                      Плавные переходы и анимации элементов
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={enableAnimations}
                      onChange={(e) => setEnableAnimations(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-bg-tertiary rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent-primary"></div>
                  </label>
                </div>

                <div className="bg-info bg-opacity-10 border border-info rounded-lg p-4">
                  <p className="text-sm text-info">
                    <span className="font-semibold">Совет:</span> Отключение анимаций может
                    улучшить производительность на слабых устройствах
                  </p>
                </div>
              </div>
            </section>

            <section>
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 size={24} className="text-accent-primary" />
                <h2 className="text-xl font-semibold text-text-primary">
                  Статистика использования
                </h2>
              </div>

              {isLoadingStats ? (
                <div className="flex items-center justify-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-accent-primary border-t-transparent"></div>
                </div>
              ) : statistics ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-bg-secondary rounded-lg p-4 border border-border-primary">
                    <p className="text-text-tertiary text-sm mb-1">Всего папок</p>
                    <p className="text-2xl font-bold text-accent-primary">
                      {statistics.totalFolders}
                    </p>
                  </div>

                  <div className="bg-bg-secondary rounded-lg p-4 border border-border-primary">
                    <p className="text-text-tertiary text-sm mb-1">Всего файлов</p>
                    <p className="text-2xl font-bold text-accent-primary">
                      {statistics.totalFiles}
                    </p>
                  </div>

                  <div className="bg-bg-secondary rounded-lg p-4 border border-border-primary">
                    <p className="text-text-tertiary text-sm mb-1">Использовано места</p>
                    <p className="text-2xl font-bold text-accent-primary">
                      {formatFileSize(statistics.totalSize)}
                    </p>
                  </div>

                  <div className="bg-bg-secondary rounded-lg p-4 border border-border-primary">
                    <p className="text-text-tertiary text-sm mb-1">По типам файлов</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {statistics.videoCount > 0 && (
                        <span className="px-2 py-1 rounded bg-info bg-opacity-20 text-info text-xs font-medium">
                          Видео: {statistics.videoCount}
                        </span>
                      )}
                      {statistics.imageCount > 0 && (
                        <span className="px-2 py-1 rounded bg-success bg-opacity-20 text-success text-xs font-medium">
                          Изображения: {statistics.imageCount}
                        </span>
                      )}
                      {statistics.documentCount > 0 && (
                        <span className="px-2 py-1 rounded bg-warning bg-opacity-20 text-warning text-xs font-medium">
                          Документы: {statistics.documentCount}
                        </span>
                      )}
                      {statistics.videoCount === 0 &&
                        statistics.imageCount === 0 &&
                        statistics.documentCount === 0 && (
                          <span className="text-text-tertiary text-xs">
                            Нет файлов
                          </span>
                        )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-error bg-opacity-10 border border-error rounded-lg p-4">
                  <p className="text-sm text-error">
                    Не удалось загрузить статистику
                  </p>
                </div>
              )}
            </section>
          </div>

          <div className="border-t border-border-primary p-6 bg-bg-secondary flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-sm text-text-tertiary">
              {hasChanges && (
                <span className="text-warning">Есть несохраненные изменения</span>
              )}
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleBack}
                className="px-6 py-2 rounded-md border border-border-primary text-text-primary hover:bg-bg-hover transition-all flex items-center gap-2"
              >
                <ArrowLeft size={18} />
                Назад
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving || !hasChanges}
                className="px-6 py-2 rounded-md bg-accent-primary hover:bg-accent-hover text-text-inverse font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Save size={18} />
                {isSaving ? 'Сохранение...' : 'Сохранить'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
