import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BreadcrumbItem } from '../types';
import { formatDateMSK } from '../utils/formatters';
import Layout from '../components/Layout/Layout';

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const breadcrumbs: BreadcrumbItem[] = [
    { id: null, name: 'Главная', path: '/' },
  ];

  const handleNavigate = (item: BreadcrumbItem) => {
    if (item.path) {
      navigate(item.path);
    }
  };

  return (
    <Layout breadcrumbs={breadcrumbs} onNavigate={handleNavigate}>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-bg-elevated rounded-lg shadow-lg p-8 border border-border-primary animate-scale-in">
          <h2 className="text-3xl font-bold text-text-primary mb-4">
            Добро пожаловать, {user?.name}!
          </h2>
          <p className="text-text-secondary mb-6">
            Email: {user?.email}
          </p>

          <div className="bg-bg-secondary rounded-md p-6 border border-border-primary">
            <h3 className="text-xl font-semibold text-text-primary mb-3">
              Информация о пользователе
            </h3>
            <div className="space-y-2 text-text-secondary">
              <p>ID: {user?.id}</p>
              <p>Создан: {user?.created_at ? formatDateMSK(user.created_at) : 'Н/Д'}</p>
              <p>Обновлен: {user?.updated_at ? formatDateMSK(user.updated_at) : 'Н/Д'}</p>
            </div>
          </div>

          <div className="mt-8 p-6 bg-success bg-opacity-10 border border-success rounded-md">
            <h3 className="text-lg font-semibold text-success mb-2">
              Фаза 4 завершена
            </h3>
            <p className="text-text-primary">
              Базовая структура приложения создана. Теперь доступны Header с навигацией,
              Breadcrumbs, меню профиля, переключатель темы и часы в реальном времени.
              Страница настроек также готова к использованию.
            </p>
          </div>

          <div className="mt-6 p-6 bg-info bg-opacity-10 border border-info rounded-md">
            <h3 className="text-lg font-semibold text-info mb-3">
              Progress Animations (Фаза 13.2)
            </h3>
            <p className="text-text-primary mb-4">
              Реализованы компоненты прогресс баров с различными вариантами анимаций:
              determinate, indeterminate, success и error состояния.
            </p>
            <button
              onClick={() => navigate('/progress-demo')}
              className="px-6 py-3 rounded-md bg-info hover:bg-opacity-90 text-text-inverse font-semibold transition-all shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
            >
              Открыть демо Progress Animations
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
